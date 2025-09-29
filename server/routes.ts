import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, requireUniversityVerification } from "./replitAuth";
import { insertUniversitySettingsSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware - Must be setup first
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // University verification endpoint
  app.post('/api/auth/verify-university', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { universityEmail } = req.body;

      if (!universityEmail) {
        return res.status(400).json({ message: "University email is required" });
      }

      // Extract domain from email
      const emailParts = universityEmail.split('@');
      if (emailParts.length !== 2) {
        return res.status(400).json({ message: "Invalid email format" });
      }

      const domain = emailParts[1];

      // Secure domain validation using allowlist
      const VERIFIED_UNIVERSITY_DOMAINS = new Set([
        // US Universities (.edu)
        'stanford.edu', 'mit.edu', 'harvard.edu', 'berkeley.edu', 'ucla.edu',
        'caltech.edu', 'princeton.edu', 'yale.edu', 'columbia.edu', 'uchicago.edu',
        // UK Universities
        'ox.ac.uk', 'cam.ac.uk', 'imperial.ac.uk', 'ucl.ac.uk', 'kcl.ac.uk',
        // Add more verified domains as needed...
      ]);

      const universityMap: Record<string, { name: string; displayName: string }> = {
        'stanford.edu': { name: 'Stanford University', displayName: 'Stanford' },
        'mit.edu': { name: 'Massachusetts Institute of Technology', displayName: 'MIT' },
        'harvard.edu': { name: 'Harvard University', displayName: 'Harvard' },
        'berkeley.edu': { name: 'University of California, Berkeley', displayName: 'UC Berkeley' },
        'ucla.edu': { name: 'University of California, Los Angeles', displayName: 'UCLA' },
        'ox.ac.uk': { name: 'University of Oxford', displayName: 'Oxford' },
        'cam.ac.uk': { name: 'University of Cambridge', displayName: 'Cambridge' },
        // Add more mappings as needed...
      };

      if (!VERIFIED_UNIVERSITY_DOMAINS.has(domain)) {
        return res.status(400).json({ 
          message: `Domain "${domain}" is not currently supported. Please contact support to add your university.`,
          code: "UNIVERSITY_NOT_SUPPORTED" 
        });
      }

      const universityInfo = universityMap[domain];
      const universityName = universityInfo?.name || `${domain} University`;

      // Update user with university information
      const updatedUser = await storage.updateUserVerification(userId, {
        universityDomain: domain,
        universityName,
        isUniversityVerified: true,
        status: 'verified'
      });

      res.json({ 
        message: "University verification successful",
        user: updatedUser 
      });
    } catch (error) {
      console.error("Error verifying university:", error);
      res.status(500).json({ message: "Failed to verify university" });
    }
  });

  // University settings routes
  app.get('/api/university/settings/:domain', async (req, res) => {
    try {
      const { domain } = req.params;
      const settings = await storage.getUniversitySettings(domain);
      
      if (!settings) {
        // Return default settings if none exist
        return res.json({
          domain,
          name: `${domain.charAt(0).toUpperCase() + domain.slice(1)} University`,
          displayName: domain.charAt(0).toUpperCase() + domain.slice(1),
          primaryColor: '#1e40af',
          logoUrl: null,
          isActive: true
        });
      }
      
      res.json(settings);
    } catch (error) {
      console.error("Error fetching university settings:", error);
      res.status(500).json({ message: "Failed to fetch university settings" });
    }
  });

  app.post('/api/university/settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.universityDomain) {
        return res.status(400).json({ message: "User must be verified with a university" });
      }

      // Validate input
      const settingsData = insertUniversitySettingsSchema.parse({
        ...req.body,
        domain: user.universityDomain
      });

      let settings;
      const existingSettings = await storage.getUniversitySettings(user.universityDomain);
      
      if (existingSettings) {
        settings = await storage.updateUniversitySettings(user.universityDomain, settingsData);
      } else {
        settings = await storage.createUniversitySettings(settingsData);
      }

      res.json(settings);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error updating university settings:", error);
      res.status(500).json({ message: "Failed to update university settings" });
    }
  });

  // Get user's university settings
  app.get('/api/auth/university-settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.universityDomain) {
        return res.json(null);
      }

      const settings = await storage.getUniversitySettings(user.universityDomain);
      res.json(settings);
    } catch (error) {
      console.error("Error fetching user's university settings:", error);
      res.status(500).json({ message: "Failed to fetch university settings" });
    }
  });

  // Stats endpoint for dashboard
  app.get('/api/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // TODO: Calculate actual stats from database
      const stats = {
        totalSavings: user.ridesCompleted * 12, // Mock calculation
        ridesCompleted: user.ridesCompleted,
        safetyScore: user.safetyScore,
        averageRating: user.averageRating || '0.00'
      };

      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Ride Management Routes
  
  // Get rides with optional filters
  app.get('/api/rides', isAuthenticated, requireUniversityVerification, async (req: any, res) => {
    try {
      const { fromLocation, toLocation, departureDate, availableSeats } = req.query;
      
      const filters: any = {};
      if (fromLocation) filters.fromLocation = fromLocation;
      if (toLocation) filters.toLocation = toLocation;
      if (availableSeats) filters.availableSeats = parseInt(availableSeats);
      if (departureDate) {
        filters.departureDate = new Date(departureDate);
      }

      const rides = await storage.searchRides(filters);
      
      // Get driver information for each ride
      const ridesWithDrivers = await Promise.all(
        rides.map(async (ride) => {
          const driver = await storage.getUser(ride.driverId);
          return {
            ...ride,
            driver: driver ? {
              id: driver.id,
              firstName: driver.firstName,
              lastName: driver.lastName,
              profileImageUrl: driver.profileImageUrl,
              averageRating: driver.averageRating,
              ridesCompleted: driver.ridesCompleted,
              isUniversityVerified: driver.isUniversityVerified,
            } : null
          };
        })
      );

      res.json(ridesWithDrivers);
    } catch (error) {
      console.error("Error fetching rides:", error);
      res.status(500).json({ message: "Failed to fetch rides" });
    }
  });

  // Create a new ride
  app.post('/api/rides', isAuthenticated, requireUniversityVerification, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const rideData = req.body;

      // Validate required fields
      const requiredFields = ['fromLocation', 'toLocation', 'departureTime', 'totalSeats', 'pricePerSeat'];
      for (const field of requiredFields) {
        if (!rideData[field]) {
          return res.status(400).json({ message: `${field} is required` });
        }
      }

      // Validate departure time is in the future
      const departureTime = new Date(rideData.departureTime);
      if (departureTime < new Date()) {
        return res.status(400).json({ message: "Departure time must be in the future" });
      }

      const ride = await storage.createRide({
        ...rideData,
        driverId: userId,
        departureTime: departureTime,
      });

      res.status(201).json(ride);
    } catch (error) {
      console.error("Error creating ride:", error);
      res.status(500).json({ message: "Failed to create ride" });
    }
  });

  // Get rides by current user (as driver)
  app.get('/api/rides/my-drives', isAuthenticated, requireUniversityVerification, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const rides = await storage.getRidesByDriver(userId);
      res.json(rides);
    } catch (error) {
      console.error("Error fetching user's rides:", error);
      res.status(500).json({ message: "Failed to fetch your rides" });
    }
  });

  // Get bookings by current user (as passenger)
  app.get('/api/bookings', isAuthenticated, requireUniversityVerification, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookings = await storage.getBookingsByUser(userId);
      
      // Get ride and driver details for each booking
      const bookingsWithDetails = await Promise.all(
        bookings.map(async (booking) => {
          const ride = await storage.getRide(booking.rideId);
          const driver = ride ? await storage.getUser(ride.driverId) : null;
          
          return {
            ...booking,
            ride: ride ? {
              ...ride,
              driver: driver ? {
                firstName: driver.firstName,
                lastName: driver.lastName,
                profileImageUrl: driver.profileImageUrl,
              } : null
            } : null
          };
        })
      );

      res.json(bookingsWithDetails);
    } catch (error) {
      console.error("Error fetching user bookings:", error);
      res.status(500).json({ message: "Failed to fetch your bookings" });
    }
  });

  // Book a ride
  app.post('/api/rides/:rideId/book', isAuthenticated, requireUniversityVerification, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { rideId } = req.params;
      const { seatsBooked = 1 } = req.body;

      // Get the ride
      const ride = await storage.getRide(rideId);
      if (!ride) {
        return res.status(404).json({ message: "Ride not found" });
      }

      // Check if user is trying to book their own ride
      if (ride.driverId === userId) {
        return res.status(400).json({ message: "Cannot book your own ride" });
      }

      // Check if enough seats are available
      if (ride.availableSeats < seatsBooked) {
        return res.status(400).json({ message: "Not enough seats available" });
      }

      // Check if user has already booked this ride
      const existingBookings = await storage.getBookingsByRide(rideId);
      const userBooking = existingBookings.find(booking => booking.passengerId === userId);
      
      if (userBooking) {
        return res.status(400).json({ message: "You have already booked this ride" });
      }

      // Calculate total price
      const totalPrice = parseFloat(ride.pricePerSeat) * seatsBooked;

      // Create booking
      const booking = await storage.createBooking({
        rideId,
        passengerId: userId,
        seatsBooked,
        totalPrice: totalPrice.toString(),
      });

      // Update available seats
      await storage.updateRideSeats(rideId, -seatsBooked);

      res.status(201).json(booking);
    } catch (error) {
      console.error("Error booking ride:", error);
      res.status(500).json({ message: "Failed to book ride" });
    }
  });

  // Get platform statistics
  app.get('/api/stats', async (req, res) => {
    try {
      const stats = await storage.getPlatformStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}