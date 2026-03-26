function generateTimeSlots(openingTime, closingTime, duration) {
    const slots = [];
    let [openHour, openMinute] = openingTime.split(":").map(Number);
    let [closeHour, closeMinute] = closingTime.split(":").map(Number);
    let [durationHour, durationMinute] = duration.split(":").map(Number);

    let start = new Date();
    start.setHours(openHour, openMinute, 0, 0);

    let end = new Date();
    end.setHours(closeHour, closeMinute, 0, 0);

    const durationInMinutes = durationHour * 60 + durationMinute;

    while (start.getTime() + durationInMinutes * 60000 <= end.getTime()) {
        let slotEnd = new Date(start.getTime() + durationInMinutes * 60000);
        slots.push({
            start: `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`,
            end: `${String(slotEnd.getHours()).padStart(2, "0")}:${String(slotEnd.getMinutes()).padStart(2, "0")}`
        });
        start = slotEnd;
    }

    return slots;
}

module.exports = generateTimeSlots;

