const User = require("../models/User");
const Team = require("../models/Team");
const Match = require("../models/Match");

/**
 * @desc    Retrieve all users from the database
 * @route   GET /allusers
 * @access  Public
 * This function fetches all users from the database and returns them in the response.
 */
const getUsers = async (req, res) => {
    try {
        const users = await User.find();
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Get the currently logged-in user's information
 * @route   GET /profile
 * @access  Public
 * This function fetches and returns the user's complete profile using their authenticated ID.
 */
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Update the currently logged-in user's information
 * @route   PUT /profile
 * @access  Public
 * This function allows a user to update their profile fields with the provided data in the request body.
 */
const updateUser = async (req, res) => {
    try {
        const updatedUser = await User.findByIdAndUpdate(req.user.id, req.body, { new: true, runValidators: true });
        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(updatedUser);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

/**
 * @desc    Delete the currently logged-in user's account
 * @route   DELETE /profile
 * @access  Public
 * This function removes the user's account and all associated data from the database.
 */
const deleteUser = async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.user.id);
        if (!deletedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({ message: "User deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * @desc    Get a user's first name and city
 * @route   GET /profile/firstnameandcity
 * @access  Public
 * This function retrieves only the `firstname` and `city` fields of the authenticated user.
 */
const getUserFirstNameANDCity = async (req, res) => {
  try {
      const user = await User.findById(req.user.id, "firstname city");
      if (!user) {
        console.log("fffffffffffffffffffffffff");
          return res.status(404).json({ message: "User not found" });
      }
      res.status(200).json(user);
  } catch (error) {
      res.status(500).json({ error: error.message });
  }
};

/**
 * @desc    Search for users by first name, last name, or both
 * @route   GET /api/users/search
 * @access  Public
 * This function allows users to search for others using either their first name, last name, or both.
 * If a full name ("FirstName LastName") is provided, it searches for an exact match of the first and last name.
 * If only one name is provided, it searches for users whose first name or last name starts with the given input.
 */
const searchUsers = async (req, res) => {
    const { name } = req.query;

    try {
        let searchQuery = {};
        console.log("name", name);
        
        if (name.includes(" ")) {
            const [first, last] = name.split(" ");
            searchQuery = {
                firstname: { $regex: `^${first}`, $options: "i" },
                lastname: { $regex: `^${last}`, $options: "i" }
            };
        } else {
            searchQuery = {
                $or: [
                    { firstname: { $regex: `^${name}`, $options: "i" } },
                    { lastname: { $regex: `^${name}`, $options: "i" } }
                ]
            };
        }

        console.log("searchQuery", searchQuery);
        const users = await User.find(searchQuery).select("_id firstname lastname email");

        res.status(200).json(users);
    } catch (error) {
        console.error("Error searching Users:", error);
        res.status(500).json({ message: "Error searching Users" });
    }
};

/**
 * @desc    Accept a user's request to join a team
 * @route   POST /teams/:teamId/accept/:userId
 * @access  Public
 * This function removes the team from the user's `requestTeams` list and adds the user to the team members.
 * If the user is already a member, they won't be added again.
 */
const acceptUserRequestTeam = async (req, res) => {
    try {
        const { teamId, userId } = req.params;

        const team = await Team.findById(teamId);
        const user = await User.findById(userId);
        if (!team || !user) return res.status(404).json({ message: "Team or user not found" });

        if (!user.requestTeams.includes(team._id)) {
            return res.status(400).json({ message: "No such request exists" });
        }

        user.requestTeams = user.requestTeams.filter(t => t.toString() !== teamId);
        await user.save();

        const alreadyMember = team.members.find(m => m.user.toString() === userId);
        if (!alreadyMember) {
            team.members.push({ user: userId });
            await team.save();
        }

        res.status(200).json({ message: "User added to team" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/**
 * @desc    Reject a user's request to join a team
 * @route   POST /teams/:teamId/reject/:userId
 * @access  Public
 * This function removes the team from the user's `requestTeams` list, effectively rejecting the join request.
 */
const rejectUserRequestTeam = async (req, res) => {
    try {
        const { teamId, userId } = req.params;

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.requestTeams = user.requestTeams.filter(t => t.toString() !== teamId);
        await user.save();

        res.status(200).json({ message: "User request rejected" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/**
 * @desc    Get all teams the user has requested to join
 * @route   GET /users/request-teams
 * @access  Public
 * This function retrieves the list of teams that the authenticated user has sent join requests to.
 */
const getUserRequestTeams = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).populate("requestTeams");
        if (!user) return res.status(404).json({ message: "User not found" });

        res.status(200).json(user.requestTeams);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/**
 * @desc    Get all teams where the user is a member
 * @route   GET /users/myteams
 * @access  Public
 * This function returns the teams the authenticated user is part of, including their position and captain status.
 */
const getUserTeams = async (req, res) => {
    try {
        const userId = req.user.id;

        const teams = await Team.find({ "members.user": userId })
            .populate("creator", "firstname lastname")
            .populate("captain", "firstname lastname")
            .select("name description logo members captain");

        const result = teams.map(team => {
            const member = team.members.find(m => m.user.toString() === userId);
            return {
                teamId: team._id,
                name: team.name,
                description: team.description,
                logo: team.logo,
                position: member?.position || "Unknown",
                isCaptain: team.captain?.toString() === userId,
                creator: team.creator,
            };
        });

        res.status(200).json(result);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/**
 * @desc    Accept a player's request to join a match
 * @route   POST /api/matches/accept-player
 * @access  Private
 * Adds the user to the match's players list, removes the request from both match and user,
 * and disables joinability if the match is full.
 */
const acceptPlayerMatchRequest = async (req, res) => {
    try {
        const { matchId, userId } = req.body;

        const match = await Match.findById(matchId);
        const user = await User.findById(userId);

        if (!match || !user) {
            return res.status(404).json({ message: "Match or User not found" });
        }

        if (!match.playerRequests.includes(userId)) {
            return res.status(400).json({ message: "User has not requested to join this match" });
        }

        if (!match.joinable || match.players.length >= match.numberOfPlayers) {
            return res.status(400).json({ message: "Match is not joinable or already full" });
        }

        // Add user to players list
        match.players.push(userId);

        // Remove request from match and user
        match.playerRequests = match.playerRequests.filter(id => id.toString() !== userId);
        user.matchRequests = user.matchRequests.filter(id => id.toString() !== matchId);

        // Auto-close match if full
        if (match.players.length >= match.numberOfPlayers) {
            match.joinable = false;
        }

        await match.save();
        await user.save();

        res.status(200).json({ message: "Player added to match successfully" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/**
 * @desc    Decline a player's request to join a match
 * @route   POST /api/matches/decline-player
 * @access  Private
 * Removes the match request from both the match's and the user's pending requests.
 */
const declinePlayerMatchRequest = async (req, res) => {
    try {
        const { matchId, userId } = req.body;

        const match = await Match.findById(matchId);
        const user = await User.findById(userId);

        if (!match || !user) {
            return res.status(404).json({ message: "Match or User not found" });
        }

        match.playerRequests = match.playerRequests.filter(id => id.toString() !== userId);
        user.matchRequests = user.matchRequests.filter(id => id.toString() !== matchId);

        await match.save();
        await user.save();

        res.status(200).json({ message: "Player match request declined successfully" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/**
 * @desc    Get all match requests received by a user
 * @route   GET /api/users/:userId/match-requests
 * @access  Private
 * Retrieves the list of matches the user has requested to join.
 */
const getUserMatchRequests = async (req, res) => {
    try {
        const userId = req.params.userId;
        const user = await User.findById(userId).populate("matchRequests");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json(user.matchRequests);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/**
 * @desc    Delete a user by ID
 * @route   DELETE /api/users/:id
 * @access  Private
 * Deletes a user and removes their references from matches and teams if necessary.
 */
const deleteUserById = async (req, res) => {
    try {
        const userId = req.params.id;
        const user = await User.findByIdAndDelete(userId);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Clean up references from matches or teams if necessary
        await Team.updateMany(
            { $or: [{ players: userId }, { requests: userId }] },
            {
                $pull: {
                    players: userId,
                    requests: userId
                }
            }
        );

        // Remove user from all matches' players and playerRequests arrays
        await Match.updateMany(
            { $or: [{ players: userId }, { playerRequests: userId }] },
            {
                $pull: {
                    players: userId,
                    playerRequests: userId
                }
            }
        );

        res.status(200).json({ message: "User deleted successfully", user });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
const checkUserEmail = async (req, res) => {
    try {
      const { email } = req.body;
      const user = await User.findOne({ email });
      if (user) {
        return res.json({ exists: true });
      } else {
        return res.json({ exists: false });
      }
    } catch (error) {
      console.error('Error checking user email:', error.message);
      res.status(500).json({ message: 'Server error' });
    }
  };
  
  

module.exports = {
    checkUserEmail,
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
    getUserFirstNameANDCity,
    searchUsers,
    acceptUserRequestTeam,
    rejectUserRequestTeam,
    getUserRequestTeams,
    getUserTeams,
    acceptPlayerMatchRequest,
    declinePlayerMatchRequest,
    getUserMatchRequests,
    deleteUserById
};