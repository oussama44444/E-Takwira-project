const express = require("express");
const {checkUserEmail,
    getUserById,
    getUsers,
    getUserFirstNameANDCity,
    updateUser,
    deleteUser,
    searchUsers,
    acceptUserRequestTeam,
    rejectUserRequestTeam,
    getUserRequestTeams,
    getUserTeams,
    acceptPlayerMatchRequest,
    declinePlayerMatchRequest,
    getUserMatchRequests,
    deleteUserById
} = require("../controllers/UserController");
const isAuth = require("../middleware/authMiddleware");
const protect1 = require("../middleware/authFieldOwnerMiddleware");
const protect1autho = require("../middleware/authoFieldOwnerMiddleware");

const router = express.Router();

// Get the profile of the logged-in user
router.get("/profile", isAuth, getUserById);

// Get all users (admin only)
router.get("/allusers", protect1, protect1autho(["admin"]), getUsers);
// Check if user email exists
router.post('/check-email', checkUserEmail);
// Update the profile of the logged-in user
router.put("/profile", isAuth, updateUser);

// Delete the profile of the logged-in user
router.delete("/profile", isAuth, deleteUser);

// Get the first name and city of the logged-in user
router.get("/profile/firstnameandcity", isAuth, getUserFirstNameANDCity);

// Search for users by name
router.get("/search", protect1, protect1autho(["admin"]), searchUsers);

// Accept a user's request to join a team
router.post("/teams/:teamId/accept/:userId", isAuth, acceptUserRequestTeam);

// Reject a user's request to join a team
router.post("/teams/:teamId/reject/:userId", isAuth, rejectUserRequestTeam);

// Get all teams the user has requested to join
router.get("/request-teams", isAuth, getUserRequestTeams);

// Get all teams where the user is a member
router.get("/myteams", isAuth, getUserTeams);

// Accept a player's request to join a match
router.post("/matches/accept-player", isAuth, acceptPlayerMatchRequest);

// Decline a player's request to join a match
router.post("/matches/decline-player", isAuth, declinePlayerMatchRequest);

// Get all match requests received by a user
router.get("/:userId/match-requests", isAuth, getUserMatchRequests);

// Delete a user by ID (admin only)
router.delete("/:id", deleteUserById);
module.exports = router;
