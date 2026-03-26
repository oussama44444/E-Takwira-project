import axios from "axios";
import Cookies from 'js-cookie';

const API_URL = "http://localhost:5000/api/bookings";

const getAuthHeaders = () => {
    const token = Cookies.get("token");
    return { headers: { Authorization: `Bearer ${token}` } };
};

const getFieldBookings = async (fieldId) => {
    try {
        const response = await axios.get(`${API_URL}/${fieldId}/history`, getAuthHeaders());
        return response.data;
    } catch (error) {
        throw error;
    }
};

export default {
    getFieldBookings
};