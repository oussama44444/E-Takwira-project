import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = 'http://localhost:5000/api/fieldowners';

const register = async (firstName, lastName, phone, email, password) => {
    try {
        const response = await axios.post(`${API_URL}/register`, {
            firstName,
            lastName,
            phone,
            email,
            password
        });
        Cookies.set('token', response.data.token);
        return response.data; 
    } catch (error) {
        throw new Error(error.response ? error.response.data.message : error.message);
    }
};

const login = async (identifier, password) => {
    try {
        const response = await axios.post(`${API_URL}/login`, {
            identifier,
            password
        });
        Cookies.set('token', response.data.token);
        return response.data;  
    } catch (error) {
        throw new Error(error.response ? error.response.data.message : error.message);
    }
};

const logout = () => {
    Cookies.remove('token');
};

const getProfile = async () => {
    try {
        const token = Cookies.get('token');
        if (!token) throw new Error("No token found, please log in");
        
        const response = await axios.get(`${API_URL}/profile`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;  
    } catch (error) {
        throw new Error(error.response ? error.response.data.message : error.message);
    }
};

const checkEmail = async (email) => {
    try {
        const response = await axios.post(`${API_URL}/check-email`, { email });
        return response.data;  
    } catch (error) {
        throw new Error(error.response ? error.response.data.message : error.message);
    }
};

const checkPhone = async (phone) => {
    try {
        const response = await axios.post(`${API_URL}/check-phone`, { phone });
        return response.data;  
    } catch (error) {
        throw new Error(error.response ? error.response.data.message : error.message);
    }
};

export default {
    register,
    login,
    logout,
    getProfile,
    checkEmail,
    checkPhone
};
