const Match = require("../models/Match");
const Team = require("../models/Team");
const User = require("../models/User");
const Booking = require("../models/Booking");
const DEFAULT_FORMATION = {
  "Goalkeeper": 1,
  "Defender": 4,
  "Midfielder": 3,
  "Forward": 3
};
const ROLE_MAP = {
  GK: "Goalkeeper",
  RB: "Right Back",
  CB: "Center Back",
  LB: "Left Back",
  CDM: "Central Defensive Midfielder",
  CM: "Central Midfielder",
  CAM: "Central Attacking Midfielder",
  RM: "Right Midfielder",
  RW: "Right Winger",
  LM: "Left Midfielder",
  LW: "Left Winger",
  ST: "Striker",
  SUB: "Substitute",
  NONE: "Without Position"
};
const POSITION_COORDINATES = {
  GK:  { x: 50, y: 95 }, // Goalkeeper

  LB:  { x: 20, y: 80 }, // Left Back
  CB:  [                 // Center Backs (can be 2)
    { x: 40, y: 85 },
    { x: 60, y: 85 }
  ],
  RB:  { x: 80, y: 80 }, // Right Back

  CDM: { x: 50, y: 70 }, // Central Defensive Midfielder

  LM:  { x: 30, y: 60 }, // Left Midfielder
  CM:  { x: 50, y: 60 }, // Central Midfielder
  RM:  { x: 70, y: 60 }, // Right Midfielder

  CAM: { x: 50, y: 45 }, // Central Attacking Midfielder

  LW:  { x: 25, y: 30 }, // Left Winger
  ST:  [                 // Striker (can be 1 or 2)
    { x: 50, y: 20 },
    { x: 50, y: 30 }
  ],
  RW:  { x: 75, y: 30 }, // Right Winger

  SUB: { x: 10, y: 100 }, // Substitute (off field)
  NONE: { x: 90, y: 100 } // Without Position (off field)
};
const POSITION_NUMBERS = {
  GK: 1,
  RB: 2,
  LB: 3,
  CB: [4, 5], // Will assign 4 to first CB, 5 to second
  CDM: 6,
  CM: 8,
  CAM: 10,
  RM: 7,
  RW: 7,
  LM: 11,
  LW: 11,
  ST: 9,
  SUB: null,
  NONE: null
};
/**
 * @desc    Create a new match (team-based or random players)
 * @route   POST /api/matches
 * @access  Private
 * This endpoint creates a new match, either between teams or random players. It also sends match requests
 * to invited teams or players depending on the match type.
 */
const createMatch = async (req, res) => {
  try {
    const { name, description, teamAId, invitedTeamId, bookingId } = req.body;

    // Validate required fields
    if (!name || !description || !teamAId || !invitedTeamId || !bookingId) {
      return res.status(400).json({ message: "All fields are required." });
    }

    // Validate the booking
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    if (booking.user?.toString() !== req.user.id) {
      return res.status(403).json({ message: "You do not own this booking." });
    }

    // Validate that the match creator is the captain of the selected team (Team A)
    const teamA = await Team.findById(teamAId);
    if (!teamA) {
      return res.status(404).json({ message: "Team A not found." });
    }
    if (teamA.captain?.toString() !== req.user.id) {
      return res.status(403).json({ message: "You are not the captain of this team." });
    }

    // Validate the invited team
    const invitedTeam = await Team.findById(invitedTeamId);
    if (!invitedTeam) {
      return res.status(404).json({ message: "Invited team not found." });
    }

    // Create the match with only Team A and initialize lineups as empty
    const match = new Match({
      name,
      description,
      stadium: booking.field,
      teams: [teamAId], // Only add Team A for now
      date: booking.date,
      booking: bookingId,
      createdBy: req.user.id,
      status: 'Pending',
      invitationStatus: 'pending',
      lineups: {
        homeTeam: teamAId,  // Just store the team IDs
        awayTeam: null      // Will be set when invited team accepts
      }
    });

    await match.save();

    // Add the match request to the invited team's matchRequests
    invitedTeam.matchRequests = invitedTeam.matchRequests || [];
    invitedTeam.matchRequests.push({
      matchId: match._id,
      status: "Pending",
    });
    await invitedTeam.save();

    // Return response with debug information
    console.log("Match created:", {
      id: match._id,
      teams: match.teams,
      invitationStatus: match.invitationStatus
    });

    res.status(201).json({ 
      message: "Match created successfully. Request sent to the invited team.", 
      match,
      debug: {
        teamsCount: match.teams.length,
        invitationStatus: match.invitationStatus,
        lineups: match.lineups
      }
    });
  } catch (err) {
    console.error("Error creating match:", err.message);
    res.status(500).json({ message: "Server error." });
  }
};
/**
 * @desc    Delete a match by its ID
 * @route   DELETE /api/matches/:matchId
 * @access  Private
 * This endpoint deletes a match from the database using its matchId. It returns an error if the match does not exist.
 */
const deleteMatch = async (req, res) => {
    try {
        const { matchId } = req.params;

        const match = await Match.findById(matchId);
        if (!match) {
            return res.status(404).json({ message: "Match not found." });
        }

        // Ensure the authenticated user is the match creator
        if (match.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ message: "You are not authorized to delete this match." });
        }

        await Match.findByIdAndDelete(matchId);
        res.status(200).json({ message: "Match deleted successfully." });
    } catch (err) {
        console.error("Error in deleteMatch:", err.message);
        res.status(500).json({ message: "Server error." });
    }
};

/**
 * @desc    Update an existing match before it starts
 * @route   PUT /api/matches/:matchId
 * @access  Private
 * This endpoint updates match details like players, invited teams, or match type. It only allows changes
 * if the match has not yet started, based on the associated booking time.
 */
const mongoose = require("mongoose");
const getMatchLineup = async (req, res) => {
  try {
    const { matchId } = req.params;
    
    const match = await Match.findById(matchId)
  .populate({
    path: 'teams',
    populate: {
      path: 'members.user',
      select: 'firstname lastname email' // <--- add email here
    }
  });

    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

const formatTeamLineup = (team) => {
  // Group players by position
  const positionGroups = {};
  team.members.forEach(member => {
    const pos = member.position || "NONE";
    if (!positionGroups[pos]) positionGroups[pos] = [];
    positionGroups[pos].push(member);
  });

  // Assign coordinates and numbers for each player
  const mainLineup = [];
  Object.entries(positionGroups).forEach(([position, members]) => {
    if (position === "SUB" || position === "NONE") return; // Skip substitutes here

    const coords = POSITION_COORDINATES[position];
    const numbers = POSITION_NUMBERS[position];

    members.forEach((member, idx) => {
      let playerCoords;
      if (Array.isArray(coords)) {
        playerCoords = coords[idx % coords.length];
      } else if (coords) {
        playerCoords = coords;
      } else {
        playerCoords = { x: 90, y: 100 }; // fallback
      }

      // Assign number: for CB, use 4 and 5; for others, use the number directly
      let playerNumber = null;
      if (Array.isArray(numbers)) {
        playerNumber = numbers[idx % numbers.length];
      } else {
        playerNumber = numbers;
      }
mainLineup.push({
  id: member.user._id,
  name: `${member.user.firstname} ${member.user.lastname}`,
  email: member.user.email,
  position,
  positionFull: ROLE_MAP[position] || position, // <-- Add this line
  number: playerNumber,
  coordinates: playerCoords
});
    });
  });

  // Substitutes
// Substitutes
const substitutes = (positionGroups["SUB"] || []).map((member, idx) => ({
  id: member.user._id,
  name: `${member.user.firstname} ${member.user.lastname}`, // <-- Add this line
  email: member.user.email, // Optional: add email if you want
  position: "SUB",
  positionFull: ROLE_MAP["SUB"], // Optional: add full position name
  number: null,
  coordinates: {
    x: 10 + (idx * 15),
    y: 100
  }
}));

  // Players without position
  const noPosition = (positionGroups["NONE"] || []).map((member, idx) => ({
    id: member.user._id,
    position: "NONE",
    number: null,
    coordinates: {
      x: 90,
      y: 100
    }
  }));

  return {
    mainLineup,
    substitutes,
    noPosition
  };
};
    const lineups = {
      homeTeam: formatTeamLineup(match.teams[0]),
      awayTeam: formatTeamLineup(match.teams[1])
    };

  res.status(200).json({
  lineups
});
  } catch (error) {
    console.error('Error getting match lineup:', error);
    res.status(500).json({ message: "Error fetching lineup" });
  }
};

const updateMatch = async (req, res) => {
    try {
        const { matchId } = req.params;
        const updates = req.body;

        // Validate matchId
        if (!mongoose.Types.ObjectId.isValid(matchId)) {
            return res.status(400).json({ message: "Invalid match ID." });
        }

        const match = await Match.findById(matchId);
        if (!match) {
            return res.status(404).json({ message: "Match not found." });
        }

        // Ensure the authenticated user is the match creator
        if (match.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ message: "You are not authorized to update this match." });
        }

        // Validate booking
        if (!match.booking) {
            return res.status(400).json({ message: "Match does not have an associated booking." });
        }

        const booking = await Booking.findById(match.booking);
        if (!booking) {
            return res.status(404).json({ message: "Booking not found." });
        }

        // Prevent updates after the match has started
        const matchStart = new Date(booking.date);
        const now = new Date();
        if (now >= matchStart) {
            return res.status(403).json({ message: "Cannot update match after it has started." });
        }

        const updatedMatch = await Match.findByIdAndUpdate(matchId, updates, { new: true });
        res.status(200).json(updatedMatch);
    } catch (err) {
        console.error("Error in updateMatch:", err.message);
        res.status(500).json({ message: "Server error." });
    }
};
const getUpcomingMatchesForTeam = async (req, res) => {
  try {
    const teamId = req.params.teamId;
    const now = new Date();
    const matches = await Match.find({
      teams: teamId,
      date: { $gte: now }
    })
    .sort({ date: 1 })
    .populate({
      path: 'booking',
      populate: {
        path: 'field',
        select: 'name'
      }
    })
    .populate({
      path: 'teams',
      select: 'name'
    });

    // Format matches to include stadium name and teams with names
    const formatted = matches.map(match => ({
      ...match.toObject(),
      stadiumName: match.booking?.field?.name || 'TBD',
      teams: match.teams // now populated with { _id, name }
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
/**
 * @desc    Get a single match by its ID
 * @route   GET /api/matches/:matchId
 * @access  Public
 * This endpoint retrieves a match with full details (teams, players, booking info, creator).
 * It also automatically updates the match status to "In Progress" if the booking time has passed.
 */
const getMatchById = async (req, res) => {
    try {
      const { matchId } = req.params;
      console.log("Fetching match with ID:", matchId); // Debug log
  
      // Validate matchId
      if (!mongoose.Types.ObjectId.isValid(matchId)) {
        return res.status(400).json({ message: "Invalid match ID." });
      }
  
      // Fetch the match and populate related fields
      const match = await Match.findById(matchId)
        .populate("teams", "name") // Populate the teams array with team names
        .populate("booking", "field date") // Populate the booking details
        .populate("createdBy", "firstname lastname email"); // Populate the creator details
  
      if (!match) {
        console.log("Match not found for ID:", matchId); // Debug log
        return res.status(404).json({ message: "Match not found" });
      }
  
      console.log("Fetched Match Details:", match); // Debug log
      res.status(200).json(match);
    } catch (err) {
      console.error("Error fetching match:", err.message); // Debug log
      res.status(500).json({ message: "Server error." });
    }
  };

/**
 * @desc    Get all matches related to a user
 * @route   GET /api/matches/user/:userId
 * @access  Private
 * This endpoint retrieves all matches where the user is the creator, a player, or has been invited.
 * It auto-updates the match status from "Pending" to "In Progress" or "Finished" based on booking time.
 */
const getMatchesForUser = async (req, res) => {
    try {
        const { userId } = req.params;

        const matches = await Match.find({
            $or: [
                { matchCreator: userId },
                { players: userId },
                { playerRequests: userId },
            ]
        }).populate("booking");

        const now = new Date();

        // Auto-update match statuses
        for (const match of matches) {
            const bookingTime = new Date(match.booking.date);
            if (now > bookingTime && match.status === "Pending") {
                match.status = "In Progress";
                await match.save();
            } else if (now > bookingTime && match.status === "In Progress") {
                match.status = "Finished";
                await match.save();
            }
        }

        res.status(200).json(matches);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching matches" });
    }
};
const getAllMatches = async (req, res) => {
  try {
    // Filter by invitationStatus instead of status
    const matches = await Match.find({ invitationStatus: 'accepted' })
      .populate({
        path: 'teams',
        select: 'name logo'
      })
      .populate({
        path: 'booking',
        populate: {
          path: 'field',
          select: 'name'
        }
      })
      .sort({ date: 1 });

    const formattedMatches = matches.map(match => ({
      id: match._id,
      date: match.date,
      name: match.name,
      description: match.description,
      stadium: match.booking?.field?.name || 'TBD',
      homeTeam: match.teams[0]?.name || 'TBD',
      awayTeam: match.teams[1]?.name || 'TBD',
      homeLogo: match.teams[0]?.logo || 'default_logo_url',
      awayLogo: match.teams[1]?.logo || 'default_logo_url',
      isLive: new Date() >= new Date(match.date),
      homeScore: match.result?.teamAScore || 0,
      awayScore: match.result?.teamBScore || 0,
      status: match.status // This is the match progress status (Pending/In Progress/Finished)
    }));

    console.log("Formatted matches:", formattedMatches); // Debug log
    res.status(200).json(formattedMatches);
  } catch (error) {
    console.error("Error in getAllMatches:", error);
    res.status(500).json({ message: "Error fetching matches" });
  }
};
/**
 * @desc    Add players to a random player match
 * @route   POST /api/matches/:matchId/add-players
 * @access  Private
 * This endpoint adds players to a match of type "RandomPlayers". It also updates the players' match requests,
 * and marks the match as not joinable if the number of players reaches the limit.
 */
const addPlayersToMatch = async (req, res) => {
    try {
        const { matchId } = req.params;
        const { playerIds } = req.body; // array of user ids

        const match = await Match.findById(matchId);
        if (!match) {
            return res.status(404).json({ message: "Match not found" });
        }

        if (match.matchType !== "RandomPlayers") {
            return res.status(400).json({ message: "Players can only be added to RandomPlayers matches." });
        }

        for (const playerId of playerIds) {
            if (!match.players.includes(playerId)) {
                match.players.push(playerId);
            }

            if (!match.playerRequests.includes(playerId)) {
                match.playerRequests.push(playerId);
                await User.findByIdAndUpdate(playerId, {
                    $push: { matchRequests: match._id }
                });
            }
        }

        // Auto-close match if full
        if (match.players.length >= match.numberOfPlayers) {
            match.joinable = false;
        }

        await match.save();
        res.status(200).json(match);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error adding players to match" });
    }
};

/**
 * @desc    Add a team to a team match (as Team B)
 * @route   POST /api/matches/:matchId/add-team
 * @access  Private
 * This endpoint adds a second team (Team B) to a match of type "Teams", if a slot is available.
 * It also removes the match request from other invited teams once a team joins.
 */
const addTeamToMatch = async (req, res) => {
    try {
        const { matchId } = req.params;
        const { teamId } = req.body;

        const match = await Match.findById(matchId);
        if (!match) return res.status(404).json({ message: "Match not found" });

        if (match.matchType !== "Teams") {
            return res.status(400).json({ message: "Only team matches can accept teams." });
        }

        if (match.teams.teamA && match.teams.teamB) {
            return res.status(400).json({ message: "Both teams already set." });
        }

        // Add as teamB
        match.teams.teamB = teamId;

        // Remove other pending match requests from this match
        await Team.updateMany(
            { matchRequests: match._id },
            { $pull: { matchRequests: match._id } }
        );

        await match.save();
        res.status(200).json({ message: "Team added to match", match });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error adding team to match" });
    }
};

/**
 * @desc    Remove a user from a random player match
 * @route   DELETE /api/matches/:matchId/quit/:userId
 * @access  Private
 * This endpoint allows a user to quit a match of type "RandomPlayers".
 */
const quitMatch = async (req, res) => {
    try {
        const { matchId, userId } = req.params;

        const match = await Match.findById(matchId);
        if (!match) return res.status(404).json({ message: "Match not found" });

        if (match.matchType !== "RandomPlayers") {
            return res.status(400).json({ message: "Only random player matches support quitting." });
        }

        match.players = match.players.filter(p => p.toString() !== userId);
        await match.save();

        res.status(200).json({ message: "User removed from match", match });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error quitting match" });
    }
};

/**
 * @desc    Modify the booking associated with a match
 * @route   PUT /api/matches/:matchId/booking
 * @access  Private
 * This endpoint updates the booking (date/time) of a given match.
 */
const modifyBooking = async (req, res) => {
    try {
        const { matchId } = req.params;
        const { bookingId } = req.body;

        const match = await Match.findById(matchId);
        if (!match) return res.status(404).json({ message: "Match not found" });

        match.booking = bookingId;
        await match.save();

        res.status(200).json({ message: "Booking modified successfully", match });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error modifying booking" });
    }
};

/**
 * @desc    Get all matches involving a specific team
 * @route   GET /api/matches/team/:teamId
 * @access  Private
 * This endpoint fetches matches where the specified team is either teamA or teamB.
 * It also auto-updates the matchStatus if the match date is in the past.
 */
const getMatchesForTeam = async (req, res) => {
    try {
        const { teamId } = req.params;

        const matches = await Match.find({
            $or: [{ "teams.teamA": teamId }, { "teams.teamB": teamId }],
        }).populate("booking");

        const now = new Date();
        matches.forEach(match => {
            const matchTime = new Date(match.booking.date);
            if (matchTime < now && match.matchStatus === "Before") {
                match.matchStatus = "Finished";
                match.save(); // async but non-blocking
            }
        });

        res.status(200).json(matches);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error retrieving team matches" });
    }
};

/**
 * @desc    Send a request to join a random player match
 * @route   POST /api/matches/:matchId/request
 * @access  Private
 * This endpoint lets a user request to join a match of type "RandomPlayers".
 * It verifies that the match is joinable and not already full.
 */
const requestToJoinMatch = async (req, res) => {
    try {
        const { matchId } = req.params;
        const { userId } = req.body;

        const match = await Match.findById(matchId);
        if (!match) return res.status(404).json({ message: "Match not found" });

        if (match.matchType !== "RandomPlayers" || !match.joinable) {
            return res.status(400).json({ message: "Match not joinable." });
        }

        if (match.players.length >= match.numberOfPlayers) {
            match.joinable = false;
            await match.save();
            return res.status(400).json({ message: "Match full." });
        }

        if (match.requests.includes(userId)) {
            return res.status(400).json({ message: "Request already sent." });
        }

        match.requests.push(userId);
        await match.save();

        res.status(200).json({ message: "Join request sent", match });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error sending join request" });
    }
};

/**
 * @desc    Accept a user's join request to a random player match
 * @route   POST /api/matches/:matchId/accept
 * @access  Private
 * This endpoint adds a user to the match's players list if they had requested to join.
 * It also ensures the match has space and updates joinable status if full.
 */
const acceptJoinRequest = async (req, res) => {
    try {
        const { matchId } = req.params;
        const { userId } = req.body;

        const match = await Match.findById(matchId);
        if (!match) return res.status(404).json({ message: "Match not found" });

        if (match.matchType !== "RandomPlayers") {
            return res.status(400).json({ message: "Only random player matches can accept requests" });
        }

        if (!match.playerRequests.includes(userId)) {
            return res.status(400).json({ message: "User did not request to join" });
        }

        if (match.players.includes(userId)) {
            return res.status(400).json({ message: "User already in match" });
        }

        if (match.players.length >= match.numberOfPlayers) {
            match.joinable = false;
            await match.save();
            return res.status(400).json({ message: "Match already full" });
        }

        match.players.push(userId);
        match.playerRequests = match.playerRequests.filter(id => id.toString() !== userId);
        
        if (match.players.length >= match.numberOfPlayers) {
            match.joinable = false;
        }

        await match.save();
        res.status(200).json({ message: "User added to match", match });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error accepting join request" });
    }
};

/**
 * @desc    Update the final result of a match
 * @route   PUT /api/matches/:matchId/stats
 * @access  Private
 * This endpoint sets the final score for both teams in a finished match,
 * and determines the winner or if it's a draw.
 */
const updateMatchStats = async (req, res) => {
    try {
        const { matchId } = req.params;
        const { teamAScore, teamBScore } = req.body;

        const match = await Match.findById(matchId).populate("booking");
        if (!match) return res.status(404).json({ message: "Match not found" });

        const now = new Date();
        const matchDate = new Date(match.booking.date);
        const endTime = new Date(matchDate);
        const [endHour, endMin] = match.booking.timeSlot[0].endTime.split(":");
        endTime.setHours(endHour, endMin);

        if (match.matchStatus !== "Finished" && endTime < now) {
            match.matchStatus = "Finished";
        }

        if (match.matchStatus !== "Finished") {
            return res.status(400).json({ message: "Match is not finished yet" });
        }

        match.result.teamAScore = teamAScore;
        match.result.teamBScore = teamBScore;

        // Detect winner automatically
        if (teamAScore > teamBScore) {
            match.result.winner = "teamA";
        } else if (teamBScore > teamAScore) {
            match.result.winner = "teamB";
        } else {
            match.result.winner = "Draw";
        }

        await match.save();

        res.status(200).json({ message: "Match stats updated", result: match.result });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error updating match stats" });
    }
};
const respondToMatchRequest = async (req, res) => {
    try {
        const { matchId } = req.params;
        const { response } = req.body; // "Accepted" or "Rejected"

        // Find the match
        const match = await Match.findById(matchId);
        if (!match) {
            return res.status(404).json({ message: "Match not found." });
        }

        // Find the team with the match request
        const team = await Team.findOne({ "matchRequests.matchId": matchId });
        if (!team) {
            return res.status(404).json({ message: "Team not found." });
        }

        // Ensure the authenticated user is the captain
        if (!team.captain || team.captain.toString() !== req.user.id) {
            return res.status(403).json({ message: "You are not authorized to respond to this request." });
        }

        // Find the match request
        const requestIndex = team.matchRequests.findIndex(
            (req) => req.matchId && req.matchId.toString() === matchId
        );

        if (requestIndex === -1) {
            return res.status(404).json({ message: "Match request not found." });
        }

        if (response === "Accepted") {
            // Add the team to the match's teams array if not already there
            if (!match.teams.includes(team._id)) {
                match.teams.push(team._id);
                // Update invitation status to accepted since both teams are now in
                if (match.teams.length === 2) {
                    match.invitationStatus = 'accepted';
                }
                await match.save();
            }

            // Update the match request status
            team.matchRequests[requestIndex].status = "Accepted";
        } else if (response === "Rejected") {
            team.matchRequests[requestIndex].status = "Rejected";
            match.invitationStatus = 'rejected';
            await match.save();
        }

        await team.save();

        // Debug logs
        console.log("Updated match:", {
            teams: match.teams,
            invitationStatus: match.invitationStatus
        });

        res.status(200).json({ 
            message: `Match request ${response.toLowerCase()} successfully.`,
            match: {
                id: match._id,
                teams: match.teams,
                invitationStatus: match.invitationStatus
            }
        });
    } catch (err) {
        console.error("Error responding to match request:", err.message);
        res.status(500).json({ message: "Server error." });
    }
};
module.exports = {
    createMatch,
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
    acceptJoinRequest,
    respondToMatchRequest,
    getAllMatches,
    getMatchLineup,
getUpcomingMatchesForTeam};
