const Booking = require("../models/Booking");
const Field = require("../models/Field");
const generateTimeSlots = require("../functions/generateTimeSlots");
const calculateBookingPrice = require("../functions/calculateBookingPrice");
/**
 * @desc    Get all booked time slots for a field in the next 7 days
 * @route   GET /api/bookings/:fieldId/booked-slots
 * @access  Public
 */
exports.getBookedSlots = async (req, res) => {
    try {
        const { fieldId } = req.params;
        const today = new Date();
        const nextWeek = new Date();
        nextWeek.setDate(today.getDate() + 7);

        const bookings = await Booking.find({
            field: fieldId,
            date: { $gte: today, $lte: nextWeek }
        }).select("date timeSlot price");

        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Create a booking (Reserve a field)
 * @route   POST /api/bookings/new
 * @access  Private (User)
 * @param   {string} fieldId - The ID of the field to book
 * @param   {string} date - The date of the booking (YYYY-MM-DD)
 * @param   {Array<{ startTime: string, endTime: string }>} timeSlot - List of time slots for the booking
 */
exports.createBooking = async (req, res) => {
    try {
        const { fieldId, date, timeSlot,players } = req.body;
        const userId = req.user.id; 

        const field = await Field.findById(fieldId);
        if (!field) return res.status(404).json({ message: "Field not found" });

        // Get the day of the week in English
        const bookingDay = new Date(date).toLocaleDateString("en-US", { weekday: "long" });
        console.log(bookingDay);

        // Find field availability for that day
        const fieldAvailability = field.availability.find(a => a.day === bookingDay);
        console.log(fieldAvailability);
        if (!fieldAvailability) {
            return res.status(400).json({ message: "Field is not available on this day" });
        }

        // Convert opening and closing times to Date objects for accurate comparison
        const openingTime = new Date(`1970-01-01T${fieldAvailability.openingTime}:00Z`);
        const closingTime = new Date(`1970-01-01T${fieldAvailability.closingTime}:00Z`);

        for (let slot of timeSlot) {
            const slotStart = new Date(`1970-01-01T${slot.startTime}:00Z`);
            const slotEnd = new Date(`1970-01-01T${slot.endTime}:00Z`);

            if (slotStart < openingTime || slotEnd > closingTime) {
                return res.status(400).json({ message: "Time slot is outside field availability" });
            }
        }

        // Check for conflicting bookings
        const existingBookings = await Booking.find({ field: fieldId, date });

        for (let booking of existingBookings) {
            for (let bookedSlot of booking.timeSlot) {
                for (let slot of timeSlot) {
                    const slotStart = new Date(`1970-01-01T${slot.startTime}:00Z`);
                    const slotEnd = new Date(`1970-01-01T${slot.endTime}:00Z`);
                    const bookedStart = new Date(`1970-01-01T${bookedSlot.startTime}:00Z`);
                    const bookedEnd = new Date(`1970-01-01T${bookedSlot.endTime}:00Z`);

                    if (!(slotEnd <= bookedStart || slotStart >= bookedEnd)) {
                        return res.status(400).json({ message: "Time slot overlaps with an existing booking" });
                    }
                }
            }
        }

        // Calculate price
        const price =  await calculateBookingPrice(fieldId, timeSlot);
console.log(price);
        // Create the booking
    const booking = new Booking({
    user: userId,
    field: fieldId,
    date,
    timeSlot,
    Price: price,
    players, // <-- add this line
});
        await booking.save();
        res.status(201).json({ message: "Booking created successfully", booking });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


/**
 * @desc    Remove a booking (Cancel a reservation)
 * @route   DELETE /api/bookings/:bookingId
 * @access  Private (User)
 */
exports.removeBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const booking = await Booking.findById(bookingId);
        if (!booking) return res.status(404).json({ message: "Booking not found" });
        if (booking.user.toString() !== req.user.id) return res.status(403).json({ message: "Unauthorized" });
        await booking.deleteOne();
        res.status(200).json({ message: "Booking removed successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Get a user’s booking history for the last 6 months
 * @route   GET /api/bookings/user/history
 * @access  Private (User)
 */
exports.getUserBookings = async (req, res) => {
    try {
        const userId = req.user.id;
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const bookings = await Booking.find({ user: userId, date: { $gte: sixMonthsAgo } })
            .populate("field", "name location")
            .sort({ date: -1 });

        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Get booking history of a field for the last 6 months
 * @route   GET /api/bookings/:fieldId/history
 * @access  Private (Field Owner)
 */
/**
 * @desc    Get all bookings for a specific field
 * @route   GET /api/bookings/:fieldId/booked-slots
 * @access  Private (Field Owner)
 */
exports.getFieldBookings = async (req, res) => {
    try {
        const { fieldId } = req.params;
        const bookings = await Booking.find({ field: fieldId })
            .populate('user', 'name email phone') // Add this line to include user details
            .populate('field', 'name price')
            .sort({ date: 1 });

        if (!bookings) {
            return res.status(404).json({ message: "No bookings found for this field" });
        }

        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Get available time slots for a field in the next 7 days
 * @route   GET /api/bookings/:fieldId/available-slots
 * @access  Public
 */
exports.getAvailableSlots = async (req, res) => {
    try {
        const { fieldId } = req.params;
        const field = await Field.findById(fieldId);
        if (!field) return res.status(404).json({ message: "Field not found" });
        
        const today = new Date();
        const nextWeek = new Date();
        nextWeek.setDate(today.getDate() + 7);
        
        const bookings = await Booking.find({
            field: fieldId,
            date: { $gte: today, $lte: nextWeek },
        });
        
        let availableSlots = {};
        
        for (let i = 0; i <= 7; i++) {
            let date = new Date();
            date.setDate(today.getDate() + i);
            let dateStr = date.toISOString().split("T")[0];
            let dayName = date.toLocaleString("en-US", { weekday: "long" });
            
            const dayAvailability = field.availability.find(a => a.day === dayName);
            if (!dayAvailability) {
                availableSlots[dateStr] = [];
                continue;
            }
            
            let allSlots = generateTimeSlots(dayAvailability.openingTime, dayAvailability.closingTime, field.reservationDuration);
            let bookedSlots = bookings.filter(b => b.date.toISOString().split("T")[0] === dateStr).flatMap(b => b.timeSlot);
            availableSlots[dateStr] = allSlots.filter(slot => 
                !bookedSlots.some(bookedSlot => 
                    slot.start < bookedSlot.endTime && slot.end > bookedSlot.startTime
                )
            );
            
        }
        
        res.status(200).json(availableSlots);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


/**
 * @desc    Get upcoming bookings by a user
 * @route   GET /api/bookings/user/upcoming
 * @access  Private (User)
 */
exports.getUpcomingBookings = async (req, res) => {
    try {
        const userId = req.user.id;
        const today = new Date();
        
        const bookings = await Booking.find({
            user: userId,
            date: { $gte: today }
        }).populate("field", "name location").sort({ date: 1 });
        
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Get bookings by date
 * @route   GET /api/bookings/date/:date
 * @access  Private (Admin/Owner)
 */
exports.getBookingsByDate = async (req, res) => {
    try {
        const { date } = req.params;
        
        const bookings = await Booking.find({
            date: new Date(date)
        }).populate("field user", "name location email");
        
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Get bookings by date and beginning time
 * @route   GET /api/bookings/date/:date/time/:time
 * @access  Private (Admin/Owner)
 */
exports.getBookingsByDateAndTime = async (req, res) => {
    try {
        const { date, time } = req.params;
        
        const bookings = await Booking.find({
            date: new Date(date),
            "timeSlot.startTime": time,
        }).populate("field user", "name location email");
        
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};