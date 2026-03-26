// Import necessary modules and middleware
const express = require("express");
const router = express.Router();
const {
    createMatch,
    getAllMatches,
    deleteMatch,
    updateMatch,
    getMatchById,
    getMatchesForUser,
    addPlayersToMatch,
    addTeamToMatch,
    quitMatch,
    updateMatchStats,
    modifyBooking,
    getMatchesForTeam,
    requestToJoinMatch,
    getUpcomingMatchesForTeam,
    getMatchLineup,
    respondToMatchRequest, // Import the new controller function
} = require("../controllers/matchController");
const isAuth = require("../middleware/authMiddleware");

// Route to create a new match
router.post("/", isAuth, createMatch);
// Route to get all matches with their dates, status, and teams
router.get("/", getAllMatches);
// Route to delete a match by ID
router.delete("/:matchId", isAuth, deleteMatch);

// Route to update a match by ID
router.put("/:matchId", isAuth, updateMatch);

// Route to get a match by ID
router.get("/:matchId", getMatchById);

// Route to get all matches for a specific user
router.get("/user/:userId", getMatchesForUser);
router.get("/team/:teamId/upcoming", getUpcomingMatchesForTeam);
// Route to add players to a random player match
router.post("/:matchId/add-players", addPlayersToMatch);

// Route to add a team to a team match
router.post("/:matchId/add-team", addTeamToMatch);

// Route to allow a user to quit a random player match
router.delete("/:matchId/quit/:userId", quitMatch);

// Route to update the final result of a match
router.put("/:matchId/stats", updateMatchStats);

// Route to modify the booking associated with a match
router.put("/:matchId/booking", modifyBooking);

// Route to get all matches involving a specific team
router.get("/team/:teamId", getMatchesForTeam);

// Route to send a request to join a random player match
router.post("/:matchId/request", requestToJoinMatch);

// Get match lineup based on team positions
router.get('/:matchId/lineup', getMatchLineup);

// Route to accept or reject a match request by a team captain
router.post("/:matchId/accept", isAuth, respondToMatchRequest);
router.post("/:matchId/respond-request", isAuth, respondToMatchRequest);
module.exports = router;