import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "http://192.168.100.23:5000/api/matches";

// Create a new match
const createMatch = async (matchData) => {
  const token = await AsyncStorage.getItem("userToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  try {
    console.log("Creating match with data:", matchData);
    const response = await axios.post(API_URL, {
      ...matchData,
      status: 'pending' // Set initial status as pending
    }, { headers });
    return response.data;
  } catch (error) {
    console.error("Error creating match:", error);
    throw error;
  }
};

// Update an existing match
const updateMatch = async (matchId, matchData) => {
  const token = await AsyncStorage.getItem("userToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.put(`${API_URL}/${matchId}`, matchData, { headers });
  return response.data;
};

// Delete a match
const deleteMatch = async (matchId) => {
  const token = await AsyncStorage.getItem("userToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.delete(`${API_URL}/${matchId}`, { headers });
  return response.data;
};
const deleteMatchWithTeam = async (matchId) => {
  const token = await AsyncStorage.getItem("userToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  try {
    const response = await axios.delete(`${API_URL}/${matchId}`, { headers });
    console.log("Match deleted successfully:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error deleting match:", error.response?.data || error.message);
    throw error;
  }
};

// Get match details by ID
const getMatchById = async (matchId) => {
    const token = await AsyncStorage.getItem("userToken");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const response = await axios.get(`http://192.168.100.23:5000/api/matches/${matchId}`, { headers });
      console.log("Match Data Fetched:", response.data); // Debug log
      return response.data;
    } catch (error) {
      console.error("Error fetching match by ID:", error.response?.data || error.message);
      throw error;
    }
  };
 const getAllMatches = async () => {
  try {
    const response = await axios.get(API_URL);
    console.log("Raw response from backend:", response.data);

    return response.data.map(match => ({
      id: match.id || match._id,
      date: match.date,
      name: match.name,
      description: match.description,
      stadium: match.stadium,
      homeTeam: match.homeTeam || "TBD",
      awayTeam: match.awayTeam || "TBD",
      homeLogo: match.homeLogo || "https://via.placeholder.com/32",
      awayLogo: match.awayLogo || "https://via.placeholder.com/32",
      isLive: new Date() >= new Date(match.date),
      homeScore: match.homeScore || 0,
      awayScore: match.awayScore || 0,
      status: match.status,
      // Default to 'pending' if invitationStatus is undefined
      invitationStatus: match.invitationStatus || 'pending'
    }));
  } catch (error) {
    console.error("Error in getAllMatches:", error);
    throw error;
  }
};
const getLineup = async (matchId) => {
  const token = await AsyncStorage.getItem("userToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  try {
    const response = await axios.get(`${API_URL}/${matchId}/lineup`, { headers });
    return response.data;
  } catch (error) {
    console.error("Error fetching lineup:", error);
    throw error;
  }
};
  const respondToMatchRequest = async (matchId, response) => {
    const token = await AsyncStorage.getItem("userToken");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const res = await axios.post(
        `${API_URL}/${matchId}/respond-request`,
        { response },
        { headers }
      );
      console.log("Response to Match Request:", res.data); // Debug log
      return res.data;
    } catch (error) {
      console.error("Error responding to match request:", error.response?.data || error.message);
      throw error;
    }
  };
const getUpcomingMatchesForTeam = async (teamId) => {
  const token = await AsyncStorage.getItem("userToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  try {
    const response = await axios.get(`${API_URL}/team/${teamId}/upcoming`, { headers });
    return response.data;
  } catch (error) {
    console.error("Error fetching upcoming matches:", error.response?.data || error.message);
    throw error;
  }
};

export default {
    respondToMatchRequest,
  createMatch,
  updateMatch,
  deleteMatch,
  getMatchById,
  getAllMatches,
   deleteMatchWithTeam,
   getLineup,
   getUpcomingMatchesForTeam,
};