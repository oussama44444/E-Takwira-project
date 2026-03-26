const express = require("express");
const router = express.Router();
const { 
    getBookedSlots, 
    createBooking, 
    removeBooking, 
    getUserBookings, 
    getFieldBookings ,
    getAvailableSlots, 
    getUpcomingBookings, 
    getBookingsByDate, 
    getBookingsByDateAndTime 
} = require("../controllers/bookingController");
const  fieldOwnerProtect = require("../middleware/authFieldOwnerMiddleware");
const  protect = require("../middleware/authMiddleware");

// Get all booked time slots for a field in the next 7 days
router.get("/:fieldId/booked-slots", getBookedSlots);

// Create a booking (Reserve a field) - Protected route
router.post("/new", protect, createBooking);

// Remove a booking (Cancel a reservation) - Protected route
router.delete("/:bookingId", protect, removeBooking);

// Get a user’s booking history for the last 6 months - Protected route
router.get("/user/history", protect, getUserBookings);

// Get booking history of a field for the last 6 months - Protected route (Field Owner)
router.get("/:fieldId/history",  fieldOwnerProtect, getFieldBookings);

// Get available slots for a field in the next 7 days
router.get("/:fieldId/available-slots", getAvailableSlots);

// Get upcoming bookings for a user - Protected route
router.get("/user/upcoming", protect, getUpcomingBookings);

// Get bookings by date
router.get("/:fieldId/bookings/:date", getBookingsByDate);

// Get bookings by date and start time
router.get("/:fieldId/bookings/:date/:startTime", getBookingsByDateAndTime);

module.exports = router;