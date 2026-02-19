'use strict';

/**
 * UserProfile — modelo de MongoDB para Kinal-Vox
 *
 * Guarda datos de perfil extendido del usuario.
 * La autenticación vive en AuthOpiniones (PostgreSQL, puerto 3005).
 * Este modelo se sincroniza usando el authId (UUID de AuthOpiniones).
 */

import mongoose from 'mongoose';

const userProfileSchema = mongoose.Schema(
    {
        // UUID asignado por AuthOpiniones
        authId: {
            type: String,
            required: [true, 'El ID de AuthOpiniones es requerido'],
            unique: true,
            trim: true
        },
        name: {
            type: String,
            required: [true, 'El nombre es requerido'],
            trim: true,
            maxLength: [100, 'El nombre no puede exceder 100 caracteres']
        },
        username: {
            type: String,
            required: [true, 'El username es requerido'],
            unique: true,
            trim: true,
            maxLength: [50, 'El username no puede exceder 50 caracteres']
        },
        email: {
            type: String,
            required: [true, 'El email es requerido'],
            unique: true,
            trim: true,
            lowercase: true
        },
        role: {
            type: String,
            enum: ['USER', 'ADMIN'],
            default: 'USER'
        },
        bio: {
            type: String,
            trim: true,
            maxLength: [300, 'La biografía no puede exceder 300 caracteres'],
            default: null
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

userProfileSchema.index({ isActive: 1 });
userProfileSchema.index({ role: 1 });

export default mongoose.model('UserProfile', userProfileSchema);
