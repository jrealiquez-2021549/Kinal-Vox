'use strict';

import mongoose from 'mongoose';

const commentSchema = mongoose.Schema(
    {
        content: {
            type: String,
            required: [true, 'El contenido del comentario es requerido'],
            trim: true,
            minLength: [2,    'El comentario debe tener al menos 2 caracteres'],
            maxLength: [1000, 'El comentario no puede exceder 1000 caracteres']
        },
        // Referencia a la publicación
        postId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Post',
            required: [true, 'El ID de la publicación es requerido']
        },
        // authId del usuario que comentó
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

commentSchema.index({ postId:   1 });
commentSchema.index({ authorId: 1 });
commentSchema.index({ isActive: 1 });

export default mongoose.model('Comment', commentSchema);
