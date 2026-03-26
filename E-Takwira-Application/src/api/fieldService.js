import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "http://192.168.100.23:5000/api/fields";

const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem('userToken');
  return {
    headers: { Authorization: `Bearer ${token}` }
  };
};

const getFieldCity = async (fieldId) => {
    try {
        const headers = await getAuthHeaders();
        const response = await axios.get(`${API_URL}/${fieldId}/city`, headers);
        return response.data.city || 'Unknown Location';
    } catch (error) {
        console.error("Error fetching city:", error.message);
        if (error.response?.status === 401) {
            // Handle unauthorized error
            throw new Error('Authentication required');
        }
        return 'Unknown Location';
    }
};

const getAllFields = async () => {
    try {
        const headers = await getAuthHeaders();
        const response = await axios.get(`${API_URL}/all`, headers);
        const fields = response.data;

        // Process fields to handle base64 images
        const processedFields = fields.map(field => {
            if (Array.isArray(field.images) && field.images.length > 0 && typeof field.images[0] === 'string') {
                return {
                    ...field,
                    imageType: field.images[0].startsWith('data:image') ? 'base64' : 'url'
                };
            }
            return { ...field, imageType: 'unknown' };
        });
        return processedFields;

    } catch (error) {
        console.error("Error fetching fields:", error.response?.data || error.message);
        throw error;
    }
};

export default { getAllFields, getFieldCity };