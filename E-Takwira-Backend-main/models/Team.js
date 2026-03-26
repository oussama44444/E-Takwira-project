const mongoose = require("mongoose");
const ROLE_MAP = {
    CAPTAIN: "Captain",
    GK: "Goalkeeper",
    RB: "Right Back",
    CB: "Center Back",
    LB: "Left Back",
    CDM: "Central Defensive Midfielder",
    CM: "Central Midfielder",
    CAM: "Central Attacking Midfielder",
    RM: "Right Midfielder",
    LM: "Left Midfielder",
    ST: "Striker",
    RW: "Right Winger",
    LW: "Left Winger",
    SUB: "Substitute",
    NONE: "Without Position"
};
const TeamSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    description: { type: String },
    logo: { type: String, default: "default.png" },
    
    creator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    captain: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, 

    members: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        position: { 
            type: String, 
            enum: Object.keys(ROLE_MAP),
            default: "NONE"
        }
    }],
    stats: {
        matchesPlayed: { type: Number, default: 0 },
        wins: { type: Number, default: 0 },
        losses: { type: Number, default: 0 },
        draws: { type: Number, default: 0 }
    },
    isPublic: { type: Boolean, default: false },
    maxPlayers: { type: Number, default: 11},
    pendingRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    matchRequests: [
        {
          matchId: { type: mongoose.Schema.Types.ObjectId, ref: "Match" }, // Reference to the match
          status: { type: String, enum: ["Pending", "Accepted", "Rejected"], default: "Pending" }, // Request status
        },
      ], 

    
}, { timestamps: true });
TeamSchema.statics.ROLE_MAP = ROLE_MAP;
const Team = mongoose.model("Team", TeamSchema);

module.exports = Team;