const Team = require("../models/Team");
const User = require("../models/User");
const Match = require("../models/Match");
const mongoose = require("mongoose");

/**
 * @desc    Create a new team
 * @route   POST /api/teams
 * @access  Private
 */
exports.createTeam = async (req, res) => {
  try {
    const { name, description, logo, maxPlayers, isPublic, captainEmail } = req.body;
    const creator = req.user.id;

    // Check if the team name already exists
    const existingTeam = await Team.findOne({ name });
    if (existingTeam) return res.status(400).json({ msg: "Team name already exists." });

    // Find the captain by email
    const captain = await User.findOne({ email: captainEmail });
    if (!captain) return res.status(404).json({ msg: "Captain email not found." });

    // Create the team and add the captain to the members list
    const team = new Team({
      name,
      description,
      logo,
      creator,
      captain: captain._id,
      members: [{ user: captain._id, position: "CAPTAIN" }],
      maxPlayers,
      isPublic,
    });

    await team.save();
    return res.status(201).json(team);
  } catch (err) {
    return res.status(500).json({ msg: err.message });
  }
};

/**
 * @desc    Delete an existing team
 * @route   DELETE /api/teams/:id
 * @access  Private
 */
/**
 * @desc    Delete an existing team
 * @route   DELETE /api/teams/:id
 * @access  Private
 */
exports.deleteTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ msg: "Team not found." });
    }

    // Check if the logged-in user is the captain
    if (team.captain.toString() !== req.user.id) {
      return res.status(403).json({ msg: "Only the captain can delete the team." });
    }

    // Find and delete all matches where this team is involved
    const matches = await Match.find({
      $or: [
        { team1: team._id },
        { team2: team._id },
        { teams: team._id }
      ]
    });

    if (matches.length > 0) {
      await Match.deleteMany({
        $or: [
          { team1: team._id },
          { team2: team._id },
          { teams: team._id }
        ]
      });
      console.log(`Deleted ${matches.length} matches associated with team ${team._id}`);
    }

    // Delete the team
    await Team.findByIdAndDelete(team._id);
    
    return res.json({ 
      msg: "Team and associated matches deleted successfully.",
      deletedTeam: team,
      deletedMatchesCount: matches.length
    });
  } catch (err) {
    console.error("Error in deleteTeam:", err.message);
    return res.status(500).json({ msg: "Server error." });
  }
};
/**
 * @desc    Update team details
 * @route   PUT /api/teams/:id
 * @access  Private
 */
exports.updateTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, logo } = req.body;

    const team = await Team.findByIdAndUpdate(
      id,
      { name, description, logo },
      { new: true } // Return the updated document
    );

    if (!team) {
      return res.status(404).json({ msg: "Team not found." });
    }

    return res.status(200).json({ msg: "Team updated successfully.", team });
  } catch (err) {
    return res.status(500).json({ msg: "Failed to update team." });
  }
};

/**
 * @desc    Retrieve a team's details along with its members
 * @route   GET /api/teams/:id
 * @access  Private
 */
exports.getTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate("members.user", "firstname lastname email avatar")
      .populate("captain", "firstname lastname email")
      .populate("creator", "firstname lastname")
      .populate("pendingRequests", "firstname lastname email"); // Include pending requests

    if (!team) return res.status(404).json({ msg: "Team not found." });

    return res.json(team);
  } catch (err) {
    return res.status(500).json({ msg: err.message });
  }
};
exports.getAllPublicTeams = async (req, res) => {
  try {
    const teams = await Team.find({ isPublic: true })
      .populate("members.user", "firstname lastname email")
      .populate("captain", "firstname lastname")
      .populate("creator", "firstname lastname");
    return res.json(teams);
  } catch (err) {
    return res.status(500).json({ msg: "Failed to fetch public teams." });
  }
};

exports.getAllJoinableTeams = async (req, res) => {
  try {
    const teams = await Team.find({ isPublic: true });
    const joinableTeams = teams.filter((team) => team.members.length < team.maxPlayers);
    return res.json(joinableTeams);
  } catch (err) {
    return res.status(500).json({ msg: "Failed to fetch joinable teams." });
  }
};

exports.getTeamsByCreator = async (req, res) => {
  try {
    const { userId } = req.params;
    const teams = await Team.find({ creator: userId });
    return res.json(teams);
  } catch (err) {
    return res.status(500).json({ msg: "Failed to fetch teams by creator." });
  }
};
// Retrieve a team's statistics
exports.getTeamStats = async (req, res) => {
  try {
    const { teamId } = req.params;
    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ msg: "Team not found." });

    return res.status(200).json(team.stats);
  } catch (err) {
    return res.status(500).json({ msg: "Failed to retrieve team statistics." });
  }
};
// Check if a team name is already taken
exports.isTeamNameTaken = async (req, res) => {
  try {
    const { name } = req.params;
    const exists = await Team.findOne({ name });
    return res.status(200).json({ exists: !!exists });
  } catch (err) {
    return res.status(500).json({ msg: "Failed to check team name availability." });
  }
};
// Get all match requests received by a team
exports.getTeamMatchRequests = async (req, res) => {
  try {
    const { teamId } = req.params;
    const team = await Team.findById(teamId).populate("matchRequests");

    if (!team) return res.status(404).json({ msg: "Team not found." });

    return res.status(200).json(team.matchRequests);
  } catch (err) {
    return res.status(500).json({ msg: "Failed to retrieve match requests." });
  }
};
/**
 * @desc    Get pending join requests for a team
 * @route   GET /api/teams/:id/requests
 * @access  Private
 */
exports.getRequests = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).populate(
      "pendingRequests",
      "firstname lastname email"
    ); // Ensure firstname, lastname, and email are included
    if (!team) return res.status(404).json({ msg: "Team not found." });

    return res.json(team.pendingRequests);
  } catch (err) {
    return res.status(500).json({ msg: err.message });
  }
};

/**
 * @desc    Accept a user's join request to the team
 * @route   POST /api/teams/:id/requests/:userId/accept
 * @access  Private
 */
exports.acceptRequest = async (req, res) => {
  try {
    const { id: teamId, userId } = req.params;

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ msg: "Team not found." });

    const index = team.pendingRequests.indexOf(userId);
    if (index === -1) return res.status(404).json({ msg: "No such request." });

    if (team.members.length >= team.maxPlayers) {
      return res.status(400).json({ msg: "Team is full." });
    }

    team.members.push({ user: userId, position: "Without Position" });
    team.pendingRequests.splice(index, 1);

    await team.save();
    return res.json({ msg: "Request accepted.", team });
  } catch (err) {
    return res.status(500).json({ msg: err.message });
  }
};

/**
 * @desc    Decline a user's join request to the team
 * @route   DELETE /api/teams/:id/requests/:userId
 * @access  Private
 */
exports.declineRequest = async (req, res) => {
  try {
    const { id: teamId, userId } = req.params;

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ msg: "Team not found." });

    team.pendingRequests = team.pendingRequests.filter((id) => id.toString() !== userId);
    await team.save();

    return res.json({ msg: "Request declined." });
  } catch (err) {
    return res.status(500).json({ msg: err.message });
  }
};

/**
 * @desc    Retrieve the captain of a team
 * @route   GET /api/teams/:id/captain
 * @access  Private
 */
exports.getCaptain = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).populate("captain", "firstname lastname");
    if (!team) return res.status(404).json({ msg: "Team not found." });

    return res.json(team.captain);
  } catch (err) {
    return res.status(500).json({ msg: err.message });
  }
};
/**
 * @desc    Check if the logged-in user is the captain of a team
 * @route   GET /api/teams/:id/is-captain
 * @access  Private
 */
exports.isCaptain = async (req, res) => {
  try {
    const { id: teamId } = req.params; // Get team ID from the route
    const userId = req.user.id; // Get the logged-in user's ID from the token

    // Find the team by ID
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ msg: "Team not found." });
    }

    // Check if the logged-in user is the captain
    const isCaptain = team.captain?.toString() === userId;
    return res.status(200).json({ isCaptain });
  } catch (err) {
    console.error("Error in isCaptain:", err.message);
    return res.status(500).json({ msg: "Failed to check captain status." });
  }
};
/**
 * @desc    Cancel a join request to a team
 * @route   DELETE /api/teams/:teamId/join
 * @access  Private
 */
exports.cancelJoinRequest = async (req, res) => {
  try {
    const { teamId } = req.params;
    const userId = req.user.id;

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ msg: "Team not found." });

    // Remove the user from the pendingRequests array
    team.pendingRequests = team.pendingRequests.filter((id) => id.toString() !== userId);

    await team.save();

    // Remove the team from the user's requestTeams array
    const user = await User.findById(userId);
    user.requestTeams = user.requestTeams.filter((id) => id.toString() !== teamId);
    await user.save();

    return res.status(200).json({ msg: "Join request canceled successfully." });
  } catch (err) {
    return res.status(500).json({ msg: "Failed to cancel join request." });
  }
};
/**
 * @desc    Update the captain of a team
 * @route   PUT /api/teams/:id/captain
 * @access  Private
 */
exports.updateCaptain = async (req, res) => {
  try {
    const { id: teamId } = req.params; // Get team ID from the route
    const { email } = req.body; // Get captain email from the request body

    console.log("Updating captain for team:", teamId, "with email:", email); // Debug log

    // Check if the team exists
    const team = await Team.findById(teamId);
    if (!team) {
      console.error("Team not found:", teamId); // Debug log
      return res.status(404).json({ msg: "Team not found." });
    }

    // Check if the user with the provided email exists
    const newCaptain = await User.findOne({ email });
    if (!newCaptain) {
      console.error("User with email not found:", email); // Debug log
      return res.status(404).json({ msg: "User with the provided email not found." });
    }

    // Add the new captain to the members list if not already present
    const isAlreadyMember = team.members.some(
      (member) => member.user.toString() === newCaptain._id.toString()
    );
    if (!isAlreadyMember) {
      console.log("Adding new captain to members list:", newCaptain._id); // Debug log
      team.members.push({ user: newCaptain._id, position: "Captain" });
    } else {
      // Update the position of the existing member to "Captain"
      team.members = team.members.map((member) =>
        member.user.toString() === newCaptain._id.toString()
          ? { ...member, position: "Captain" }
          : member
      );
    }

    // Update the captain field
    team.captain = newCaptain._id;

    // Save the updated team document
    await team.save();

    console.log("Captain updated successfully:", newCaptain); // Debug log
    return res.status(200).json({ msg: "Captain updated successfully.", captain: newCaptain });
  } catch (err) {
    console.error("Error in updateCaptain:", err.message); // Debug log
    return res.status(500).json({ msg: "Failed to update captain." });
  }
};

/**
 * @desc    Remove a member from the team
 * @route   DELETE /api/teams/:teamId/members/:userId
 * @access  Private
 */
exports.removeMember = async (req, res) => {
  try {
    const { teamId, userId } = req.params;

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ msg: "Team not found." });

    const memberIndex = team.members.findIndex((member) => member.user.toString() === userId);
    if (memberIndex === -1) return res.status(404).json({ msg: "Member not found in team." });

    team.members.splice(memberIndex, 1);
    if (team.captain?.toString() === userId) {
      team.captain = null;
    }

    await team.save();
    return res.json({ msg: "Member removed successfully.", team });
  } catch (err) {
    return res.status(500).json({ msg: "Failed to remove member." });
  }
};

/**
 * @desc    Update the maximum number of players
 * @route   PATCH /api/teams/:teamId/maxPlayers
 * @access  Private
 */
exports.updateMaxPlayers = async (req, res) => {
  try {
    const { maxPlayers } = req.body;

    const team = await Team.findById(req.params.teamId);
    if (!team) return res.status(404).json({ msg: "Team not found." });

    if (maxPlayers < team.members.length) {
      return res.status(400).json({ msg: "Max players cannot be less than the current number of members." });
    }

    team.maxPlayers = maxPlayers;
    await team.save();

    return res.json({ msg: "Max players updated successfully.", maxPlayers: team.maxPlayers });
  } catch (err) {
    return res.status(500).json({ msg: "Failed to update max players." });
  }
};

/**
 * @desc    Update the team's visibility (isPublic)
 * @route   PATCH /api/teams/:teamId/isPublic
 * @access  Private
 */
exports.updateIsPublic = async (req, res) => {
  try {
    const { isPublic } = req.body;

    const team = await Team.findById(req.params.teamId);
    if (!team) return res.status(404).json({ msg: "Team not found." });

    team.isPublic = isPublic;
    await team.save();

    return res.json({ msg: "Team visibility updated successfully.", isPublic: team.isPublic });
  } catch (err) {
    return res.status(500).json({ msg: "Failed to update team visibility." });
  }
};
exports.updateTeamMembers = async (req, res) => {
  try {
    const { id } = req.params;
    const { members } = req.body;

    const team = await Team.findById(id);
    if (!team) return res.status(404).json({ msg: "Team not found." });

    team.members = members.map((member) => ({
      user: member.user,
      position: member.position || 'Without Position',
    }));
    await team.save();

    return res.status(200).json({ msg: "Team members updated successfully.", team });
  } catch (err) {
    return res.status(500).json({ msg: "Failed to update team members." });
  }
};
exports.changeMemberPosition = async (req, res) => {
  try {
    const { teamId, userId } = req.params;
    const { newPosition } = req.body;

    console.log("Change position:", { teamId, userId, newPosition });

    const team = await Team.findById(teamId);
    if (!team) {
      console.log("Team not found");
      return res.status(404).json({ msg: "Team not found." });
    }

    const member = team.members.find((m) => m.user.toString() === userId);
    if (!member) {
      console.log("Member not found in team");
      return res.status(404).json({ msg: "Member not found in team." });
    }

    member.position = newPosition;
    await team.save();

    console.log("Position updated successfully");
    return res.status(200).json({ msg: "Member position updated successfully.", team });
  } catch (err) {
    console.error("Error in changeMemberPosition:", err);
    return res.status(500).json({ msg: "Failed to update member position." });
  }
};

/**
 * @desc    Add a join request to a team
 * @route   POST /api/teams/:teamId/join
 * @access  Private
 */
exports.addJoinRequest = async (req, res) => {
  try {
    const { teamId } = req.params;
    const userId = req.user.id;

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ msg: "Team not found." });

    if (!team.isPublic || team.members.length >= team.maxPlayers) {
      return res.status(403).json({ msg: "Team not available for join." });
    }

    if (!team.pendingRequests.includes(userId)) {
      team.pendingRequests.push(userId);
      await team.save();
    }

    const user = await User.findById(userId);
    if (!user.requestTeams.includes(team._id)) {
      user.requestTeams.push(team._id);
      await user.save();
    }

    return res.status(200).json({ msg: "Join request sent." });
  } catch (err) {
    return res.status(500).json({ msg: "Failed to send join request." });
  }
};
/**
 * @desc    Accept a match request sent to a team
 * @route   POST /api/teams/:teamId/matches/:matchId/accept
 * @access  Private
 */
exports.acceptMatchRequest = async (req, res) => {
  try {
    const { teamId, matchId } = req.params;

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ msg: "Team not found." });

    const match = await Match.findById(matchId);
    if (!match) return res.status(404).json({ msg: "Match not found." });

    // Add logic to accept the match request (e.g., update match status)
    match.status = "Accepted";
    await match.save();

    return res.status(200).json({ msg: "Match request accepted.", match });
  } catch (err) {
    return res.status(500).json({ msg: "Failed to accept match request." });
  }
};
/**
 * @desc    Decline a match request sent to a team
 * @route   DELETE /api/teams/:teamId/matches/:matchId/decline
 * @access  Private
 */
exports.declineMatchRequest = async (req, res) => {
  try {
    const { teamId, matchId } = req.params;

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ msg: "Team not found." });

    const match = await Match.findById(matchId);
    if (!match) return res.status(404).json({ msg: "Match not found." });

    // Add logic to decline the match request (e.g., update match status)
    match.status = "Declined";
    await match.save();

    return res.status(200).json({ msg: "Match request declined.", match });
  } catch (err) {
    return res.status(500).json({ msg: "Failed to decline match request." });
  }
};
exports.getTeamsForCaptain = async (req, res) => {
  try {
    const { captainId } = req.params; // Get the captain ID from the route parameters

    // Validate the captain ID
    if (!mongoose.Types.ObjectId.isValid(captainId)) {
      return res.status(400).json({ msg: "Invalid captain ID." });
    }

    // Query the database for teams where the captain matches the given ID
    const teams = await Team.find({ captain: captainId });

    // Check if any teams were found
    if (!teams || teams.length === 0) {
      return res.status(404).json({ msg: "No teams found for the specified captain." });
    }

    // Return the teams
    return res.status(200).json(teams);
  } catch (err) {
    console.error("Error fetching teams for captain:", err.message);
    return res.status(500).json({ msg: "Server error." });
  }
};
exports.getTeamsWhereUserIsCaptain = async (req, res) => {
  try {
    const userId = req.user.id; // Get the logged-in user's ID from the authentication middleware

    // Validate the user ID
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ msg: "Invalid user ID." });
    }

    // Query the database for teams where the captain matches the logged-in user's ID
    const teams = await Team.find({ captain: userId });

    // Check if any teams were found
    if (!teams || teams.length === 0) {
      return res.status(404).json({ msg: "No teams found where you are the captain." });
    }

    // Return the teams
    return res.status(200).json(teams);
  } catch (err) {
    console.error("Error fetching teams for logged-in user as captain:", err.message);
    return res.status(500).json({ msg: "Server error." });
  }
};