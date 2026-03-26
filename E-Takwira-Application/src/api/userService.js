import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "http://192.168.100.23:5000/api/user";
const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem('userToken');
  console.log("token",token);
  return {
    headers: { Authorization: `Bearer ${token}` }
  };
};

const getUserProfile = async () => {
  try {
    const headers = await getAuthHeaders();

    if (!headers) {
      throw new Error("No auth token found");
    }
console.log("headers",headers);
    const response = await axios.get(`${API_URL}/profile`, headers);

    return response.data;
  } catch (error) {
    console.error("Profile fetch error:", error.response?.data || error.message);
    throw error;
  }
};

// Add other user-related API calls here

const getUserById = async (userId) => {
  try {
    const headers = await getAuthHeaders();
    const response = await axios.get(`${API_URL}/${userId}`, headers);
    return response.data;
  } catch (error) {
    console.error("User fetch error:", error.response?.data || error.message);
    throw error;
  }
};

export default {
  getUserProfile,
  getUserById, // Add this export
};