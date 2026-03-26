import axios from "axios";
import Cookies from 'js-cookie';

const API_URL = "http://localhost:5000/api/fields";

const getAuthHeaders = () => {
    const token = Cookies.get("token");
    return { headers: { Authorization: `Bearer ${token}` } };
};

const createField = async (fieldData) => {
    try {
        const token = Cookies.get("token");
        if (!token) {
            throw new Error("No authentication token found");
        }

        const response = await axios.post(`${API_URL}/new`, fieldData, {
            headers: {
                "Content-Type": "multipart/form-data",
                Authorization: `Bearer ${token}`,
            },
        });

        // If the response contains a message about successful creation
        if (response.data?.message === "Field created successfully") {
            return response.data.field;
        }

        // If we have direct field data
        if (response.data && response.data._id) {
            let availability = response.data.availability;
            if (typeof availability === 'string') {
                availability = JSON.parse(availability);
            }

            return {
                _id: response.data._id,
                name: response.data.name,
                price: response.data.price,
                location: response.data.location,
                city: response.data.city,
                owner: response.data.owner,
                images: response.data.images || [],
                idealNumberOfPlayers: response.data.idealNumberOfPlayers,
                reservationDuration: response.data.reservationDuration,
                availability: availability || [],
                approval: response.data.approval,
                existance: response.data.existance,
                isActive: response.data.isActive
            };
        }

        throw new Error("Invalid response format from server");
    } catch (error) {
        console.error("Error in createField:", error);
        throw error;
    }
};

const getMyFields = async () => {
    const response = await axios.get(`${API_URL}/owner`, getAuthHeaders());
    return response.data;
};

const deleteField = async (fieldId) => {
    await axios.delete(`${API_URL}/${fieldId}`, getAuthHeaders());
};

const getUnapprovedFields = async () => {
    const response = await axios.get(`${API_URL}/unapproved`, getAuthHeaders());
    return response.data;
};

const getApprovedFields = async () => {
    const response = await axios.get(`${API_URL}/approved`, getAuthHeaders());
    return response.data;
};

const toggleApproval = async (id) => {
    const response = await axios.put(`${API_URL}/toggle-approval/${id}`, {}, getAuthHeaders());
    return response.data;
};

const toggleExistence = async (id) => {
    const response = await axios.put(`${API_URL}/toggle-existance/${id}`, {}, getAuthHeaders());
    return response.data;
};
const getField= async (id) => {
    const response = await axios.get(`${API_URL}/get-field/${id}`, getAuthHeaders());
    return response.data;
};
// Function to update a field
const updateField = async (fieldId, fieldData) => {
    try {
        const token = Cookies.get("token");
        if (!token) {
            throw new Error("No authentication token found");
        }
        
        const response = await axios.put(
            `${API_URL}/update-field/${fieldId}`,
            fieldData,  // Send as JSON, not FormData
            {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                }
            }
        );
        
        return response.data;
    } catch (error) {
        console.error("API Error:", error.response?.data || error.message);
        throw new Error(error.response?.data?.message || error.message || "Field update failed");
    }
};

const checkFieldExistence = async (name, location) => {
    try {
        const response = await axios.post(
            `${API_URL}/check-field`,
            { name, location },
            getAuthHeaders()
        );
        console.log(response.data);
        return response.data;
    } catch (error) {
        throw new Error(error.response ? error.response.data.message : error.message);
    }
};

export default {
    createField,
    getMyFields,
    deleteField,
    getUnapprovedFields,
    getApprovedFields,
    toggleApproval,toggleExistence,getField,updateField,
    checkFieldExistence
};
