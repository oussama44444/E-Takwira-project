import axios from 'axios';

/**
 * Fetch all time slots for a specific field.
 *
 * @param {string} fieldId - The ID of the field to fetch time slots for.
 * @returns {Promise<Object>} - All available time slots for the next 7 days.
 */
export const getAllTimeSlots = async (fieldId) => {
  try {
    const response = await axios.get(`http://192.168.100.23:5000/api/fields/${fieldId}/available-slots`);
    console.log('Fetched Time Slots:', response.data); // Debug log
    return response.data.allSlots;
  } catch (error) {
    console.error('Error fetching time slots:', error.message);
    throw error;
  }
};