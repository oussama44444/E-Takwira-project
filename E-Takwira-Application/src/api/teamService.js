import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "http://192.168.100.23:5000/api/teams";

const getAllPublicTeams = async () => {
  try {
    const token = await AsyncStorage.getItem('userToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await axios.get(`${API_URL}/public`, { headers });
    return response.data;
  } catch (error) {
    console.error("Error fetching public teams:", error.response?.data || error.message);
    return [];
  }
};

const createTeam = async (teamData) => {
  const token = await AsyncStorage.getItem('userToken');
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.post(`${API_URL}`, teamData, { headers });
  return response.data;
};
const saveChanges = async () => {
  setIsLoading(true);
  try {
    await teamService.updateTeam(teamId, team); // Call the update API
    Alert.alert('Success', 'Team details updated successfully!');
  } catch (error) {
    console.error('Failed to update team:', error);
    Alert.alert('Error', 'Failed to update team details.');
  } finally {
    setIsLoading(false);
    toggleEdit();
  }
};
const declineJoinRequest = async (teamId, userId) => {
  const token = await AsyncStorage.getItem("userToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.delete(`${API_URL}/${teamId}/requests/${userId}`, { headers });
  return response.data;
};
const getTeam = async (teamId) => {
  try {
    console.log("Fetching team with ID:", teamId); // Debug log
    const token = await AsyncStorage.getItem("userToken");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await axios.get(`${API_URL}/${teamId}`, { headers });
    console.log("Fetched Team Data:", response.data); // Debug log
    return response.data;
  } catch (error) {
    console.error("Error fetching team details:", error.response?.data || error.message);
    throw error;
  }
};
const updateTeam = async (teamId, teamData) => {
  const token = await AsyncStorage.getItem('userToken');
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.put(`${API_URL}/${teamId}`, teamData, { headers });
  return response.data;
};
const removeMember = async (teamId, userId) => {
  try {
    const token = await AsyncStorage.getItem('userToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await axios.delete(`${API_URL}/${teamId}/members/${userId}`, { headers });
    return response.data;
  } catch (error) {
    console.error('Error in removeMember API:', error.response?.data || error.message);
    throw error;
  }
};
const updateMaxPlayers = async (teamId, maxPlayers) => {
  const token = await AsyncStorage.getItem('userToken');
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.patch(`${API_URL}/${teamId}/maxPlayers`, { maxPlayers }, { headers });
  return response.data;
};

const updateIsPublic = async (teamId, isPublic) => {
  const token = await AsyncStorage.getItem('userToken');
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.patch(`${API_URL}/${teamId}/isPublic`, { isPublic }, { headers });
  return response.data;
};
const getPendingRequests = async (teamId) => {
  const token = await AsyncStorage.getItem('userToken');
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.get(`${API_URL}/${teamId}/requests`, { headers });
  return response.data;
};
const updateTeamMembers = async (teamId, members) => {
  const token = await AsyncStorage.getItem('userToken');
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.put(`${API_URL}/${teamId}/members`, { members }, { headers });
  return response.data;
};
const addJoinRequest = async (teamId) => {
  const token = await AsyncStorage.getItem('userToken'); // Retrieve the user's token
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.post(`${API_URL}/${teamId}/join`, {}, { headers });
  return response.data;
};
const acceptJoinRequest = async (teamId, userId) => {
  const token = await AsyncStorage.getItem("userToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.post(`${API_URL}/${teamId}/requests/${userId}/accept`, {}, { headers });
  return response.data;
};
const updateCaptain = async (teamId, captainData) => {
  const token = await AsyncStorage.getItem("userToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.put(`${API_URL}/${teamId}/captain`, captainData, { headers });
  return response.data;
};
const isCaptain = async (teamId) => {
  const token = await AsyncStorage.getItem("userToken"); // Retrieve the token
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.get(`${API_URL}/${teamId}/is-captain`, { headers }); // Corrected URL
  return response.data; // Returns { isCaptain: true/false }
};
const deleteTeam = async (teamId) => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    
    // The backend will handle cascade deletion of matches
    const response = await axios.delete(`${API_URL}/${teamId}`, { headers });
    
    console.log("Team and associated matches deleted:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error in deleteTeam:", error.response?.data || error.message);
    throw error;
  }
};
const removeCaptain = async (teamId) => {
  const response = await fetch(`${API_URL}/${teamId}/remove-captain`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to remove captain.');
  }

  return await response.json();
};
// Cancel a join request to a team
const cancelJoinRequest = async (teamId) => {
  const token = await AsyncStorage.getItem("userToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.delete(`http://192.168.100.23:5000/api/teams/${teamId}/join`, { headers });
  return response.data;
};

const checkUserEmail = async (email) => {
  const token = await AsyncStorage.getItem('userToken');
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.post(`http://192.168.100.23:5000/api/user/check-email`, { email }, { headers });
  return response.data; // The backend should return { exists: true/false }
};
const changeMemberPosition = async (teamId, userId, newPosition) => {
  const token = await AsyncStorage.getItem('userToken');
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.put(
    `${API_URL}/${teamId}/members/${userId}/position`,
    { newPosition },
    { headers }
  );
  return response.data;
};
const getTeamsWhereUserIsCaptain = async () => {
  const token = await AsyncStorage.getItem("userToken");
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await axios.get(`${API_URL}/my-teams/captain`, { headers });
  return response.data;
};

export default {
  getTeamsWhereUserIsCaptain,
  changeMemberPosition,
  isCaptain,
  cancelJoinRequest,
  deleteTeam,
  checkUserEmail,
  getAllPublicTeams,
  createTeam,
  getTeam,
  removeMember,
updateTeam,saveChanges,
updateMaxPlayers,
updateIsPublic,
addJoinRequest,
getPendingRequests,
updateTeamMembers,
acceptJoinRequest,
updateCaptain,
removeCaptain,
declineJoinRequest,
};
