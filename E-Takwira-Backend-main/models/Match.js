const mongoose = require("mongoose");

const MatchSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  stadium: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Field",
    required: true,
  },
  teams: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Team",
    required: true,
  }],
  date: {
    type: Date,
    required: true,
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Booking",
    required: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Finished'],
    default: 'Pending'
  },
  invitationStatus: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  },
  result: {
    teamAScore: { type: Number, default: 0 },
    teamBScore: { type: Number, default: 0 }
  },
   lineups: {
    homeTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
     
    },
    awayTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
     
    }
  }
}, { timestamps: true });

module.exports = mongoose.model("Match", MatchSchema);