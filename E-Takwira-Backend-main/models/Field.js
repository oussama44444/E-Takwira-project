const mongoose = require("mongoose");

const FieldSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true }, 
    location: { type: String, required: true },
    city: { type: String, },
    approval: { type: Boolean, default: false }, 
    existance: { type: Boolean, default: true }, 
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "FieldOwner", required: true },
    images: [{ type: String }], 
    idealNumberOfPlayers: { 
        type: Number, 
        enum: [8, 10, 12, 14, 16, 18, 20, 22] 
    },
    reservationDuration: { type: String, required: true },
    availability: [{
        day: { 
            type: String, 
            enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], 
            required: true 
        },
        openingTime: { type: String, required: true }, 
        closingTime: { type: String, required: true }  
    }]
}, { timestamps: true });


module.exports = mongoose.model("Field", FieldSchema);
