import {
  users,
  rides,
  rideBookings,
  messages,
  userRatings,
  universitySettings,
  type User,
  type UpsertUser,
  type InsertUser,
  type Ride,
  type InsertRide,
  type RideBooking,
  type InsertRideBooking,
  type Message,
  type InsertMessage,
  type UserRating,
  type UniversitySettings,
  type InsertUniversitySettings,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, asc, gte, lte, count, avg, sum } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (Required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Extended user operations
  getUserByEmail(email: string): Promise<User | undefined>;
  updateUserVerification(id: string, updates: { 
    isUniversityVerified?: boolean; 
    universityDomain?: string; 
    universityName?: string;
    status?: 'pending' | 'verified' | 'suspended';
  }): Promise<User>;
  updateUserSafetyScore(id: string, score: number): Promise<User>;
  
  // University settings operations
  getUniversitySettings(domain: string): Promise<UniversitySettings | undefined>;
  createUniversitySettings(settings: InsertUniversitySettings): Promise<UniversitySettings>;
  updateUniversitySettings(domain: string, updates: Partial<InsertUniversitySettings>): Promise<UniversitySettings>;
  
  // Ride operations
  createRide(ride: InsertRide & { driverId: string }): Promise<Ride>;
  getRide(id: string): Promise<Ride | undefined>;
  getRidesByDriver(driverId: string): Promise<Ride[]>;
  searchRides(filters: {
    fromLocation?: string;
    toLocation?: string;
    departureDate?: Date;
    availableSeats?: number;
  }): Promise<Ride[]>;
  updateRideSeats(rideId: string, seatsChange: number): Promise<Ride>;
  
  // Booking operations
  createBooking(booking: InsertRideBooking): Promise<RideBooking>;
  getBookingsByUser(userId: string): Promise<RideBooking[]>;
  getBookingsByRide(rideId: string): Promise<RideBooking[]>;
  updateBookingStatus(bookingId: string, status: 'pending' | 'confirmed' | 'cancelled' | 'completed'): Promise<RideBooking>;
  
  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesByRide(rideId: string): Promise<Message[]>;
  
  // Rating operations
  createRating(rating: {
    ratedUserId: string;
    raterUserId: string;
    rideId: string;
    rating: number;
    comment?: string;
  }): Promise<UserRating>;
  getUserRatings(userId: string): Promise<UserRating[]>;
  updateUserAverageRating(userId: string): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  // User operations (Required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Extended user operations
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async updateUserVerification(id: string, updates: {
    isUniversityVerified?: boolean;
    universityDomain?: string;
    universityName?: string;
    status?: 'pending' | 'verified' | 'suspended';
  }): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserSafetyScore(id: string, score: number): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        safetyScore: score,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // University settings operations
  async getUniversitySettings(domain: string): Promise<UniversitySettings | undefined> {
    const [settings] = await db
      .select()
      .from(universitySettings)
      .where(eq(universitySettings.domain, domain));
    return settings;
  }

  async createUniversitySettings(settings: InsertUniversitySettings): Promise<UniversitySettings> {
    const [created] = await db
      .insert(universitySettings)
      .values(settings)
      .returning();
    return created;
  }

  async updateUniversitySettings(domain: string, updates: Partial<InsertUniversitySettings>): Promise<UniversitySettings> {
    const [updated] = await db
      .update(universitySettings)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(universitySettings.domain, domain))
      .returning();
    return updated;
  }

  // Ride operations
  async createRide(rideData: InsertRide & { driverId: string }): Promise<Ride> {
    const [ride] = await db
      .insert(rides)
      .values({
        ...rideData,
        availableSeats: rideData.totalSeats, // Initialize available seats to total seats
      })
      .returning();
    return ride;
  }

  async getRide(id: string): Promise<Ride | undefined> {
    const [ride] = await db.select().from(rides).where(eq(rides.id, id));
    return ride;
  }

  async getRidesByDriver(driverId: string): Promise<Ride[]> {
    return await db
      .select()
      .from(rides)
      .where(eq(rides.driverId, driverId))
      .orderBy(desc(rides.createdAt));
  }

  async searchRides(filters: {
    fromLocation?: string;
    toLocation?: string;
    departureDate?: Date;
    availableSeats?: number;
  }): Promise<Ride[]> {
    let query = db.select().from(rides).where(eq(rides.status, 'active'));

    // Build dynamic where conditions
    const conditions = [eq(rides.status, 'active')];
    
    if (filters.fromLocation) {
      conditions.push(eq(rides.fromLocation, filters.fromLocation));
    }
    
    if (filters.toLocation) {
      conditions.push(eq(rides.toLocation, filters.toLocation));
    }
    
    if (filters.departureDate) {
      const startOfDay = new Date(filters.departureDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(filters.departureDate);
      endOfDay.setHours(23, 59, 59, 999);
      
      const timeRange = and(
        gte(rides.departureTime, startOfDay),
        lte(rides.departureTime, endOfDay)
      );
      
      if (timeRange) {
        conditions.push(timeRange);
      }
    }
    
    if (filters.availableSeats) {
      conditions.push(gte(rides.availableSeats, filters.availableSeats));
    }

    return await db
      .select()
      .from(rides)
      .where(and(...conditions))
      .orderBy(asc(rides.departureTime));
  }

  async updateRideSeats(rideId: string, seatsChange: number): Promise<Ride> {
    // First get the current ride
    const currentRide = await this.getRide(rideId);
    if (!currentRide) {
      throw new Error('Ride not found');
    }

    const newAvailableSeats = currentRide.availableSeats + seatsChange;
    
    const [ride] = await db
      .update(rides)
      .set({
        availableSeats: newAvailableSeats,
        updatedAt: new Date(),
      })
      .where(eq(rides.id, rideId))
      .returning();
    return ride;
  }

  // Booking operations
  async createBooking(bookingData: InsertRideBooking): Promise<RideBooking> {
    const [booking] = await db
      .insert(rideBookings)
      .values(bookingData)
      .returning();
    return booking;
  }

  async getBookingsByUser(userId: string): Promise<RideBooking[]> {
    return await db
      .select()
      .from(rideBookings)
      .where(eq(rideBookings.passengerId, userId))
      .orderBy(desc(rideBookings.createdAt));
  }

  async getBookingsByRide(rideId: string): Promise<RideBooking[]> {
    return await db
      .select()
      .from(rideBookings)
      .where(eq(rideBookings.rideId, rideId))
      .orderBy(desc(rideBookings.createdAt));
  }

  async updateBookingStatus(bookingId: string, status: 'pending' | 'confirmed' | 'cancelled' | 'completed'): Promise<RideBooking> {
    const [booking] = await db
      .update(rideBookings)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(eq(rideBookings.id, bookingId))
      .returning();
    return booking;
  }

  // Message operations
  async createMessage(messageData: InsertMessage): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values(messageData)
      .returning();
    return message;
  }

  async getMessagesByRide(rideId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.rideId, rideId))
      .orderBy(asc(messages.createdAt));
  }

  // Rating operations
  async createRating(ratingData: {
    ratedUserId: string;
    raterUserId: string;
    rideId: string;
    rating: number;
    comment?: string;
  }): Promise<UserRating> {
    const [rating] = await db
      .insert(userRatings)
      .values(ratingData)
      .returning();
    return rating;
  }

  async getUserRatings(userId: string): Promise<UserRating[]> {
    return await db
      .select()
      .from(userRatings)
      .where(eq(userRatings.ratedUserId, userId))
      .orderBy(desc(userRatings.createdAt));
  }

  async updateUserAverageRating(userId: string): Promise<User> {
    // Calculate average rating
    const [result] = await db
      .select({
        avgRating: avg(userRatings.rating),
        totalRatings: count(userRatings.id),
      })
      .from(userRatings)
      .where(eq(userRatings.ratedUserId, userId));

    const avgRating = result.avgRating ? parseFloat(result.avgRating) : 0;

    // Update user's average rating
    const [user] = await db
      .update(users)
      .set({
        averageRating: avgRating.toFixed(2),
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    return user;
  }

  async getPlatformStats(): Promise<{
    totalSavings: number;
    totalRides: number;
    verifiedDrivers: number;
    activeStudents: number;
  }> {
    try {
      // Get counts from database
      const [ridesCount] = await db
        .select({ count: count(rides.id) })
        .from(rides);
      
      const [verifiedDriversCount] = await db
        .select({ count: count(users.id) })
        .from(users)
        .where(eq(users.isUniversityVerified, true));
      
      const [activeStudentsCount] = await db
        .select({ count: count(users.id) })
        .from(users);

      // Calculate total savings from completed bookings
      const [savingsResult] = await db
        .select({ 
          totalPrice: sum(rideBookings.totalPrice)
        })
        .from(rideBookings)
        .where(eq(rideBookings.status, 'confirmed'));

      const totalBookings = parseFloat(savingsResult.totalPrice || '0');
      // Estimate savings assuming rides are 40% cheaper than alternatives
      const totalSavings = Math.round(totalBookings * 0.4);

      return {
        totalSavings,
        totalRides: ridesCount.count,
        verifiedDrivers: verifiedDriversCount.count,
        activeStudents: activeStudentsCount.count,
      };
    } catch (error) {
      console.error('Error calculating platform stats:', error);
      return {
        totalSavings: 0,
        totalRides: 0,
        verifiedDrivers: 0,
        activeStudents: 0,
      };
    }
  }
}

export const storage = new DatabaseStorage();