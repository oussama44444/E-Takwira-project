const Field = require("../models/Field");

const calculateBookingPrice = async (fieldId, timeSlot) => {
    const field = await Field.findById(fieldId);
    if (!field) throw new Error("Field not found");

    const pricePerDuration = field.price;
    const durationParts = field.reservationDuration.split(":"); // Assuming format HH:MM
    const durationInMinutes = parseInt(durationParts[0]) * 60 + parseInt(durationParts[1]);
    let totalPrice = 0;
    
    for (const slot of timeSlot) {
        const startTimeParts = slot.startTime.split(":").map(Number);
        const endTimeParts = slot.endTime.split(":").map(Number);
        
        
        const startMinutes = startTimeParts[0] * 60 + startTimeParts[1];
        const endMinutes = endTimeParts[0] * 60 + endTimeParts[1];
        
        const bookingDuration = (endMinutes - startMinutes) / durationInMinutes;
        totalPrice += bookingDuration * pricePerDuration;
    }

    return totalPrice;
};
module.exports = calculateBookingPrice;