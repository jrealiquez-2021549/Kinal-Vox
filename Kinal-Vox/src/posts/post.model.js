'use strict';

import mongoose from 'mongoose';

const CATEGORIES = [
    'Tecnología',
    'Política',
    'Deportes',
    'Entretenimiento',
    'Ciencia',
    'Educación',
    'Salud',
    'Economía',
    'Cultura',
    'Otros'
];

const postSchema = mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'El título es requerido'],
            trim: true,
            minLength: [5,   'El título debe tener al menos 5 caracteres'],
            maxLength: [150, 'El título no puede exceder 150 caracteres']
        },
        category: {
            type: String,
            required: [true, 'La categoría es requerida'],
            enum: {
                values: CATEGORIES,
                message: `La categoría debe ser una de: ${CATEGORIES.join(', ')}`
            }
        },
        content: {
            type: String,
            required: [true, 'El contenido es requerido'],
            trim: true,
            minLength: [10, 'El contenido debe tener al menos 10 caracteres']
        },
        // authId del usuario que publicó (viene de AuthOpiniones)
        authorId: {
            type: String,
            required: [true, 'El autor es requerido']
        },
        authorName: {
            type: String,
            required: [true, 'El nombre del autor es requerido']
        },
        authorUsername: {
            type: String,
            required: [true, 'El username del autor es requerido']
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

postSchema.index({ authorId:  1 });
postSchema.index({ category:  1 });
postSchema.index({ isActive:  1 });
postSchema.index({ createdAt: -1 });

export default mongoose.model('Post', postSchema);

export { CATEGORIES };
