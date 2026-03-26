const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    firstname: { type: String, required: true },
    lastname: { type: String, required: true },
    description: { type: String },
    birthdate: { type: Date, required: true },
    city: { type: String, enum: [
        "Ariana", "Béja", "Ben Arous", "Bizerte", "Gabès", "Gafsa", 
        "Jendouba", "Kairouan", "Kasserine", "Kébili", "Kef", "Mahdia", 
        "Manouba", "Médenine", "Monastir", "Nabeul", "Sfax", "Sidi Bouzid", 
        "Siliana", "Sousse", "Tataouine", "Tozeur", "Tunis", "Zaghouan"
    ], required: true },
    image: { type: String },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    requestTeams: [{ type: mongoose.Schema.Types.ObjectId, ref: "Team" }],
    matchRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: "Match" }],
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);

module.exports = User;