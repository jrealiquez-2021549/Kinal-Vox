'use strict';

import UserProfile from './user.model.js';
import axios from 'axios';

const AUTH_API_URL = process.env.AUTH_API_URL || 'http://localhost:3005';

/**
 * Sincronizar perfil de usuario que ya existe en AuthOpiniones.
 * Normalmente se llama automáticamente al primer login del usuario.
 * POST /users/sync
 * @access ADMIN
 */
export const createUser = async (req, res) => {
    try {
        const { authId, name, username, email, role } = req.body;

        if (!authId || !name || !username || !email) {
            return res.status(400).json({
                success: false,
                message: 'authId, name, username y email son requeridos'
            });
        }

        const exists = await UserProfile.findOne({ $or: [{ authId }, { email }, { username }] });
        if (exists) {
            return res.status(409).json({ success: false, message: 'El usuario ya está sincronizado' });
        }

        const user = new UserProfile({ authId, name, username, email, role: role || 'USER' });
        await user.save();

        res.status(201).json({ success: true, message: 'Perfil de usuario registrado', data: user });
    } catch (error) {
        res.status(400).json({ success: false, message: 'Error al registrar usuario', error: error.message });
    }
};

/**
 * Listar todos los usuarios con paginación y filtros.
 * GET /users
 * @access ADMIN
 */
export const getUsers = async (req, res) => {
    try {
        const { page = 1, limit = 10, isActive, role } = req.query;
        const filter = {};
        if (isActive !== undefined) filter.isActive = isActive === 'true';
        if (role) filter.role = role;

        const users = await UserProfile.find(filter)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const total = await UserProfile.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: users,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalRecords: total,
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al obtener usuarios', error: error.message });
    }
};

/**
 * Obtener un usuario por su authId.
 * GET /users/:authId
 * @access ADMIN o el propio usuario
 */
export const getUserById = async (req, res) => {
    try {
        const { authId } = req.params;

        // Solo el admin puede ver cualquier usuario; el usuario solo puede verse a sí mismo
        const isAdmin = req.user.role === 'ADMIN';
        const isOwner = req.user.id === authId;

        if (!isAdmin && !isOwner) {
            return res.status(403).json({ success: false, message: 'No tienes permisos para ver este perfil' });
        }

        const user = await UserProfile.findOne({ authId });

        if (!user) {
            return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
        }

        res.status(200).json({ success: true, data: user });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al obtener usuario', error: error.message });
    }
};

/**
 * Actualizar perfil de usuario (bio, name, username).
 * Solo el propio usuario puede editar su perfil.
 * Para cambiar password se usa AuthOpiniones directamente.
 * PUT /users/:authId
 * @access USER (solo el propio) | ADMIN (cualquiera)
 */
export const updateUser = async (req, res) => {
    try {
        const { authId } = req.params;

        const isAdmin = req.user.role === 'ADMIN';
        const isOwner = req.user.id === authId;

        if (!isAdmin && !isOwner) {
            return res.status(403).json({ success: false, message: 'Solo puedes editar tu propio perfil' });
        }

        // Campos permitidos para actualizar aquí
        const { name, username, bio } = req.body;
        const updateData = {};
        if (name)     updateData.name     = name;
        if (username) updateData.username = username;
        if (bio !== undefined) updateData.bio = bio;

        // Verificar que el username no esté en uso por otro
        if (username) {
            const taken = await UserProfile.findOne({ username, authId: { $ne: authId } });
            if (taken) {
                return res.status(409).json({ success: false, message: 'El username ya está en uso' });
            }
        }

        const user = await UserProfile.findOneAndUpdate(
            { authId },
            updateData,
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
        }

        res.status(200).json({ success: true, message: 'Perfil actualizado', data: user });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al actualizar usuario', error: error.message });
    }
};

/**
 * Cambiar contraseña del usuario (reenvía a AuthOpiniones).
 * PATCH /users/:authId/change-password
 * @access USER (solo el propio)
 */
export const changePassword = async (req, res) => {
    try {
        const { authId } = req.params;

        if (req.user.id !== authId) {
            return res.status(403).json({ success: false, message: 'Solo puedes cambiar tu propia contraseña' });
        }

        const token = req.header('Authorization')?.replace('Bearer ', '').trim();

        const response = await axios.patch(
            `${AUTH_API_URL}/api/users/change-password`,
            req.body,
            { headers: { Authorization: `Bearer ${token}` } }
        );

        return res.status(response.status).json(response.data);
    } catch (error) {
        const status = error.response?.status || 500;
        const msg    = error.response?.data?.error || 'Error al cambiar contraseña';
        return res.status(status).json({ success: false, message: msg });
    }
};

/**
 * Desactivar (soft delete) un usuario.
 * No se eliminan perfiles para mantener integridad de opiniones/comentarios.
 * DELETE /users/:authId
 * @access ADMIN
 */
export const deactivateUser = async (req, res) => {
    try {
        const { authId } = req.params;

        const user = await UserProfile.findOneAndUpdate(
            { authId },
            { isActive: false },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
        }

        res.status(200).json({ success: true, message: 'Usuario desactivado correctamente', data: user });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al desactivar usuario', error: error.message });
    }
};
