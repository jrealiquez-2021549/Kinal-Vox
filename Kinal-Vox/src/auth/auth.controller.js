'use strict';

import axios from 'axios';

const AUTH_API_URL = process.env.AUTH_API_URL || 'http://localhost:3005';

const authError = (res, error) => {
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
        return res.status(503).json({
            success: false,
            message: 'AuthOpiniones no disponible. ¿Está corriendo en el puerto 3005?'
        });
    }
    const status = error.response?.status || 500;
    const msg    = error.response?.data?.message || error.response?.data?.error || 'Error de autenticación';
    return res.status(status).json({ success: false, message: msg });
};

/**
 * POST /kinalVox/v1/auth/login
 * Body: { identifier, password }  ← identifier puede ser email o username
 */
export const login = async (req, res) => {
    try {
        const response = await axios.post(`${AUTH_API_URL}/api/auth/login`, req.body);
        return res.status(response.status).json(response.data);
    } catch (error) {
        return authError(res, error);
    }
};

/**
 * POST /kinalVox/v1/auth/register
 * Body: { name, username, email, password }
 */
export const register = async (req, res) => {
    try {
        const response = await axios.post(`${AUTH_API_URL}/api/auth/register`, req.body);
        return res.status(response.status).json(response.data);
    } catch (error) {
        return authError(res, error);
    }
};

/**
 * GET /kinalVox/v1/auth/profile
 * Devuelve el perfil del usuario autenticado (requiere token).
 */
export const profile = async (req, res) => {
    return res.status(200).json({
        success: true,
        data: req.user
    });
};

/**
 * GET /kinalVox/v1/auth/verify/:token
 * Reenvía la verificación de cuenta a AuthOpiniones.
 */
export const verifyAccount = async (req, res) => {
    try {
        const { token } = req.params;
        const response = await axios.get(`${AUTH_API_URL}/api/auth/verify/${token}`);
        return res.status(response.status).json(response.data);
    } catch (error) {
        return authError(res, error);
    }
};
