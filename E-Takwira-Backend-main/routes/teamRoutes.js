const express = require("express");
const router = express.Router();
const teamController = require("../controllers/teamController");

const authenticateUser = require("../middleware/authMiddleware");

// Create a new team
router.post("/", authenticateUser, teamController.createTeam);

// Delete an existing team
router.delete("/:id", authenticateUser, teamController.deleteTeam);
// Update team members
router.put("/:id/members", authenticateUser, teamController.updateTeamMembers);
// Update team details
router.put("/:id", authenticateUser, teamController.updateTeam);

// Get all public teams
router.get("/public", teamController.getAllPublicTeams);

// Get all joinable teams for a user
router.get("/joinable", teamController.getAllJoinableTeams);

// Get all teams created by a user
router.get("/user/:userId", authenticateUser, teamController.getTeamsByCreator);
// Get all teams where the logged-in user is the captain
router.get("/my-teams/captain", authenticateUser, teamController.getTeamsWhereUserIsCaptain);

// Retrieve a team's details along with its members
router.get("/:id", authenticateUser, teamController.getTeam);
// Retrieve a team's details along with its members
router.get("/:id", authenticateUser, teamController.getTeam);

// Get pending join requests for a team
router.get("/:id/requests", authenticateUser, teamController.getRequests);

// Accept a user's join request to the team
router.post("/:id/requests/:userId/accept", authenticateUser, teamController.acceptRequest);

// Decline a user's join request to the team
router.delete("/:id/requests/:userId", authenticateUser, teamController.declineRequest);

// Retrieve the captain of a team
router.get("/:id/captain", authenticateUser, teamController.getCaptain);

// Update the captain of a team
router.put("/:id/captain", authenticateUser, teamController.updateCaptain);
// Cancel a join request to a team
router.delete("/:teamId/join", authenticateUser, teamController.cancelJoinRequest);
// Change a team member's position
router.put("/:teamId/members/:userId/position", authenticateUser, teamController.changeMemberPosition);

// Remove a member from the team
router.delete("/:teamId/members/:userId", authenticateUser, teamController.removeMember);

// Retrieve a team's statistics
router.get("/:teamId/stats", authenticateUser, teamController.getTeamStats);

// Check if a team name is already taken
router.get("/name/:name/exists", teamController.isTeamNameTaken);

// Add a join request to a team
router.post("/:teamId/join", authenticateUser, teamController.addJoinRequest);

// Accept a match request sent to a team
router.post("/:teamId/matches/:matchId/accept", authenticateUser, teamController.acceptMatchRequest);

// Decline a match request sent to a team
router.delete("/:teamId/matches/:matchId/decline", authenticateUser, teamController.declineMatchRequest);
// Check if the logged-in user is the captain of a team
router.get("/:id/is-captain", authenticateUser, teamController.isCaptain);
// Get all match requests received by a team
router.get("/:teamId/match-requests", authenticateUser, teamController.getTeamMatchRequests);
router.patch("/:teamId/maxPlayers", authenticateUser, teamController.updateMaxPlayers);
router.patch("/:teamId/isPublic", authenticateUser, teamController.updateIsPublic);
// Get all teams for a specific captain
router.get("/captain/:captainId", authenticateUser, teamController.getTeamsForCaptain);

module.exports = router;