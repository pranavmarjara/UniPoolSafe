import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  boolean,
  decimal,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userStatusEnum = pgEnum('user_status', ['pending', 'verified', 'suspended']);
export const rideStatusEnum = pgEnum('ride_status', ['active', 'full', 'completed', 'cancelled']);
export const bookingStatusEnum = pgEnum('booking_status', ['pending', 'confirmed', 'cancelled', 'completed']);

// Session storage table (Required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table (Enhanced for university verification)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  
  // University verification fields
  universityEmail: varchar("university_email").unique(),
  universityDomain: varchar("university_domain"),
  universityName: varchar("university_name"),
  status: userStatusEnum("status").default('pending').notNull(),
  
  // Safety and verification fields
  safetyScore: integer("safety_score").default(100).notNull(),
  ridesCompleted: integer("rides_completed").default(0).notNull(),
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }).default('0.00'),
  isEmailVerified: boolean("is_email_verified").default(false).notNull(),
  isUniversityVerified: boolean("is_university_verified").default(false).notNull(),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// University settings table (for branding and configuration)
export const universitySettings = pgTable("university_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  domain: varchar("domain").unique().notNull(), // e.g., 'stanford.edu'
  name: varchar("name").notNull(), // e.g., 'Stanford University'
  displayName: varchar("display_name").notNull(), // e.g., 'Stanford'
  primaryColor: varchar("primary_color").default('#1e40af').notNull(),
  logoUrl: varchar("logo_url"),
  isActive: boolean("is_active").default(true).notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Rides table
export const rides = pgTable("rides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  driverId: varchar("driver_id").references(() => users.id).notNull(),
  
  // Location details
  fromLocation: varchar("from_location").notNull(),
  toLocation: varchar("to_location").notNull(),
  fromCoordinates: jsonb("from_coordinates"), // {lat, lng}
  toCoordinates: jsonb("to_coordinates"), // {lat, lng}
  
  // Ride details
  departureTime: timestamp("departure_time").notNull(),
  arrivalTime: timestamp("arrival_time"),
  totalSeats: integer("total_seats").notNull(),
  availableSeats: integer("available_seats").notNull(),
  pricePerSeat: decimal("price_per_seat", { precision: 8, scale: 2 }).notNull(),
  
  // Status and metadata
  status: rideStatusEnum("status").default('active').notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Ride bookings table
export const rideBookings = pgTable("ride_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rideId: varchar("ride_id").references(() => rides.id).notNull(),
  passengerId: varchar("passenger_id").references(() => users.id).notNull(),
  
  seatsBooked: integer("seats_booked").default(1).notNull(),
  totalPrice: decimal("total_price", { precision: 8, scale: 2 }).notNull(),
  status: bookingStatusEnum("status").default('pending').notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Messages table (for ride-specific messaging)
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rideId: varchar("ride_id").references(() => rides.id).notNull(),
  senderId: varchar("sender_id").references(() => users.id).notNull(),
  
  content: text("content").notNull(),
  isSystem: boolean("is_system").default(false).notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User ratings table
export const userRatings = pgTable("user_ratings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ratedUserId: varchar("rated_user_id").references(() => users.id).notNull(),
  raterUserId: varchar("rater_user_id").references(() => users.id).notNull(),
  rideId: varchar("ride_id").references(() => rides.id).notNull(),
  
  rating: integer("rating").notNull(), // 1-5 stars
  comment: text("comment"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  ridesAsDriver: many(rides, { relationName: "driverRides" }),
  bookingsAsPassenger: many(rideBookings, { relationName: "passengerBookings" }),
  sentMessages: many(messages, { relationName: "senderMessages" }),
  ratingsGiven: many(userRatings, { relationName: "raterRatings" }),
  ratingsReceived: many(userRatings, { relationName: "ratedRatings" }),
}));

export const ridesRelations = relations(rides, ({ one, many }) => ({
  driver: one(users, {
    fields: [rides.driverId],
    references: [users.id],
    relationName: "driverRides",
  }),
  bookings: many(rideBookings, { relationName: "rideBookings" }),
  messages: many(messages, { relationName: "rideMessages" }),
  ratings: many(userRatings, { relationName: "rideRatings" }),
}));

export const rideBookingsRelations = relations(rideBookings, ({ one }) => ({
  ride: one(rides, {
    fields: [rideBookings.rideId],
    references: [rides.id],
    relationName: "rideBookings",
  }),
  passenger: one(users, {
    fields: [rideBookings.passengerId],
    references: [users.id],
    relationName: "passengerBookings",
  }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  ride: one(rides, {
    fields: [messages.rideId],
    references: [rides.id],
    relationName: "rideMessages",
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
    relationName: "senderMessages",
  }),
}));

export const userRatingsRelations = relations(userRatings, ({ one }) => ({
  ratedUser: one(users, {
    fields: [userRatings.ratedUserId],
    references: [users.id],
    relationName: "ratedRatings",
  }),
  raterUser: one(users, {
    fields: [userRatings.raterUserId],
    references: [users.id],
    relationName: "raterRatings",
  }),
  ride: one(rides, {
    fields: [userRatings.rideId],
    references: [rides.id],
    relationName: "rideRatings",
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
  universityEmail: true,
  universityDomain: true,
  universityName: true,
});

export const upsertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
}).extend({
  universityEmail: z.string().email().optional(),
  universityDomain: z.string().optional(),
  universityName: z.string().optional(),
});

export const insertRideSchema = createInsertSchema(rides).omit({
  id: true,
  driverId: true,
  availableSeats: true,
  status: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRideBookingSchema = createInsertSchema(rideBookings).omit({
  id: true,
  status: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  isSystem: true,
  createdAt: true,
});

export const insertUniversitySettingsSchema = createInsertSchema(universitySettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Ride = typeof rides.$inferSelect;
export type InsertRide = z.infer<typeof insertRideSchema>;
export type RideBooking = typeof rideBookings.$inferSelect;
export type InsertRideBooking = z.infer<typeof insertRideBookingSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type UserRating = typeof userRatings.$inferSelect;
export type UniversitySettings = typeof universitySettings.$inferSelect;
export type InsertUniversitySettings = z.infer<typeof insertUniversitySettingsSchema>;