const mongoose = require("mongoose");

const BookingSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    field: { type: mongoose.Schema.Types.ObjectId, ref: "Field", required: true },
    date: { type: Date, required: true },
    timeSlot:[ {  startTime: { type: String, required: true }, 
    endTime: { type: String, required: true }   }], 
    Price: { type: Number, required: true },
    players: { type: Number, required: false },
   
}, { timestamps: true });

module.exports = mongoose.model("Booking", BookingSchema);
