import axios from 'axios';

const AUTH_API_URL = process.env.AUTH_API_URL || 'http://localhost:3005';

export const getUserById = async (userId, token) => {
    try {
        const response = await axios.get(`${AUTH_API_URL}/api/auth/profile`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    } catch (error) {
        console.error('Error obteniendo usuario:', error.message);
        return null;
    }
};

export const verifyUserToken = async (token) => {
    try {
        const response = await axios.get(`${AUTH_API_URL}/api/auth/profile`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data?.user || null;
    } catch (error) {
        console.error('Error verificando token:', error.message);
        return null;
    }
};