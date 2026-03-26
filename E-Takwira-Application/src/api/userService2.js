import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "http://192.168.100.23:5000/api";
const USER_API_URL = `${BASE_URL}/user`;
const BOOKING_API_URL = `${BASE_URL}/bookings`;

const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem('userToken');
  console.log("token", token);
  return {
    headers: { Authorization: `Bearer ${token}` }
  };
};

const getUserProfile2 = async () => {
  try {
    const headers = await getAuthHeaders();

    if (!headers) {
      throw new Error("No auth token found");
    }
    console.log("headers", headers);
    const response = await axios.get(`${USER_API_URL}/profile`, headers);

    return response.data;
  } catch (error) {
    console.error("Profile fetch error:", error.response?.data || error.message);
    throw error;
  }
};

const createBooking = async (fieldId, date, timeSlot,players) => {
  try {
    const headers = await getAuthHeaders();
    
    if (!headers) {
      throw new Error("No auth token found");
    }

    // Get user ID from profile
    const profile = await getUserProfile2();
    if (!profile || !profile._id) {
      throw new Error('User profile not found');
    }

    console.log('Original timeSlot:', timeSlot);

    // Format timeSlot to ensure startTime and endTime are strings
    const formattedTimeSlot = timeSlot.map(slot => ({
      startTime: `${slot.startTime}`,
      endTime: `${slot.endTime}`
    }));

    console.log('Formatted timeSlot:', formattedTimeSlot);

    // Prepare booking data
  const bookingData = {
  fieldId: fieldId,
  date: new Date(date).toISOString(),
  timeSlot: formattedTimeSlot,
  players: players // <-- add this line
};

    console.log('Sending booking request:', {
      url: `${BOOKING_API_URL}/new`,
      data: bookingData,
      headers: headers.headers
    });

    const response = await axios.post(
      `${BOOKING_API_URL}/new`,
      bookingData,
      headers
    );

    return response.data;
  } catch (error) {
    console.error("Booking creation error:", {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      data: error.config?.data
    });
    throw error;
  }
};
// Add other user-related API calls here

export default {
  getUserProfile2,
  createBooking,
};