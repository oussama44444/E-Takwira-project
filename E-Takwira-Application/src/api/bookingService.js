import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "http://192.168.100.23:5000/api";
const BOOKING_API_URL = `${BASE_URL}/bookings`;
const FIELD_API_URL = `${BASE_URL}/fields`;

const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem('userToken');
  console.log("token", token);
  return {
    headers: { Authorization: `Bearer ${token}` }
  };
};

const getUpcomingBookings = async () => {
  try {
    const headers = await getAuthHeaders();

    if (!headers) {
      throw new Error("No auth token found");
    }

    const response = await axios.get(`${BOOKING_API_URL}/user/upcoming`, headers);
    return response.data;
  } catch (error) {
    console.error("Error fetching upcoming bookings:", error.response?.data || error.message);
    throw error;
  }
};

const getPastBookings = async () => {
  try {
    const headers = await getAuthHeaders();

    if (!headers) {
      throw new Error("No auth token found");
    }

    const response = await axios.get(`${BOOKING_API_URL}/user/history`, headers);
    return response.data;
  } catch (error) {
    console.error("Error fetching past bookings:", error.response?.data || error.message);
    throw error;
  }
};

const getFieldDetails = async (fieldId) => {
  try {
    const headers = await getAuthHeaders();

    if (!headers) {
      throw new Error("No auth token found");
    }

    const response = await axios.get(`${FIELD_API_URL}/get-field/${fieldId}`, headers);
    return response.data;
  } catch (error) {
    console.error("Error fetching field details:", error.response?.data || error.message);
    throw error;
  }
};

// Export the functions
export default {
  getUpcomingBookings,
  getPastBookings,
  getFieldDetails,
};