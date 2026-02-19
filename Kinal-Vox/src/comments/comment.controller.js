'use strict';

import Comment from './comment.model.js';
import Post from '../posts/post.model.js';

/**
 * Listar todos los comentarios de una publicación.
 * GET /comments?postId=xxx
 * @access Cualquier usuario autenticado
 */
export const getCommentsByPost = async (req, res) => {
    try {
        const { postId, page = 1, limit = 20 } = req.query;

        if (!postId) {
            return res.status(400).json({ success: false, message: 'postId es requerido como query param' });
        }

        // Verificar que la publicación exista
        const post = await Post.findOne({ _id: postId, isActive: true });
        if (!post) {
            return res.status(404).json({ success: false, message: 'Publicación no encontrada' });
        }

        const comments = await Comment.find({ postId, isActive: true })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: 1 });

        const total = await Comment.countDocuments({ postId, isActive: true });

        res.status(200).json({
            success: true,
            data: comments,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalRecords: total,
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al obtener comentarios', error: error.message });
    }
};

/**
 * Obtener un comentario por ID.
 * GET /comments/:id
 * @access Cualquier usuario autenticado
 */
export const getCommentById = async (req, res) => {
    try {
        const comment = await Comment.findOne({ _id: req.params.id, isActive: true });

        if (!comment) {
            return res.status(404).json({ success: false, message: 'Comentario no encontrado' });
        }

        res.status(200).json({ success: true, data: comment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al obtener comentario', error: error.message });
    }
};

/**
 * Crear un comentario en una publicación.
 * POST /comments
 * Body: { postId, content }
 * @access USER | ADMIN
 */
export const createComment = async (req, res) => {
    try {
        const { postId, content } = req.body;

        if (!postId || !content) {
            return res.status(400).json({ success: false, message: 'postId y content son requeridos' });
        }

        // Verificar que la publicación exista y esté activa
        const post = await Post.findOne({ _id: postId, isActive: true });
        if (!post) {
            return res.status(404).json({ success: false, message: 'Publicación no encontrada o inactiva' });
        }

        const comment = new Comment({
            content,
            postId,
            authorId:       req.user.id,
            authorName:     req.user.name,
            authorUsername: req.user.username
        });

        await comment.save();

        res.status(201).json({ success: true, message: 'Comentario creado', data: comment });
    } catch (error) {
        res.status(400).json({ success: false, message: 'Error al crear comentario', error: error.message });
    }
};

/**
 * Editar un comentario.
 * Solo el autor puede editar su comentario.
 * PUT /comments/:id
 * @access El autor | ADMIN
 */
export const updateComment = async (req, res) => {
    try {
        const comment = await Comment.findOne({ _id: req.params.id, isActive: true });

        if (!comment) {
            return res.status(404).json({ success: false, message: 'Comentario no encontrado' });
        }

        const isAdmin  = req.user.role === 'ADMIN';
        const isAuthor = comment.authorId === req.user.id;

        if (!isAdmin && !isAuthor) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para editar este comentario'
            });
        }

        const { content } = req.body;

        if (!content) {
            return res.status(400).json({ success: false, message: 'El content es requerido' });
        }

        const updated = await Comment.findByIdAndUpdate(
            req.params.id,
            { content },
            { new: true, runValidators: true }
        );

        res.status(200).json({ success: true, message: 'Comentario actualizado', data: updated });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al actualizar comentario', error: error.message });
    }
};

/**
 * Eliminar un comentario (soft delete).
 * Solo el autor puede eliminar su comentario.
 * DELETE /comments/:id
 * @access El autor | ADMIN
 */
export const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findOne({ _id: req.params.id, isActive: true });

        if (!comment) {
            return res.status(404).json({ success: false, message: 'Comentario no encontrado' });
        }

        const isAdmin  = req.user.role === 'ADMIN';
        const isAuthor = comment.authorId === req.user.id;

        if (!isAdmin && !isAuthor) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para eliminar este comentario'
            });
        }

        await Comment.findByIdAndUpdate(req.params.id, { isActive: false });

        res.status(200).json({ success: true, message: 'Comentario eliminado correctamente' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al eliminar comentario', error: error.message });
    }
};

/**
 * Ver mis comentarios.
 * GET /comments/my-comments
 * @access USER | ADMIN (solo los propios)
 */
export const getMyComments = async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;

        const comments = await Comment.find({ authorId: req.user.id, isActive: true })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const total = await Comment.countDocuments({ authorId: req.user.id, isActive: true });

        res.status(200).json({
            success: true,
            data: comments,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalRecords: total,
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al obtener mis comentarios', error: error.message });
    }
};
