'use strict';

import Post, { CATEGORIES } from './post.model.js';
import Comment from '../comments/comment.model.js';

/**
 * Listar todas las publicaciones activas con paginación y filtros.
 * GET /posts
 * @access Cualquier usuario autenticado
 */
export const getPosts = async (req, res) => {
    try {
        const { page = 1, limit = 10, category, authorId } = req.query;
        const filter = { isActive: true };
        if (category)  filter.category = category;
        if (authorId)  filter.authorId = authorId;

        const posts = await Post.find(filter)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const total = await Post.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: posts,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalRecords: total,
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al obtener publicaciones', error: error.message });
    }
};

/**
 * Obtener una publicación por ID, incluyendo sus comentarios.
 * GET /posts/:id
 * @access Cualquier usuario autenticado
 */
export const getPostById = async (req, res) => {
    try {
        const post = await Post.findOne({ _id: req.params.id, isActive: true });

        if (!post) {
            return res.status(404).json({ success: false, message: 'Publicación no encontrada' });
        }

        // Traer comentarios activos de esta publicación
        const comments = await Comment.find({ postId: req.params.id, isActive: true })
            .sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            data: { ...post.toObject(), comments }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al obtener publicación', error: error.message });
    }
};

/**
 * Crear una nueva publicación.
 * POST /posts
 * @access USER | ADMIN
 */
export const createPost = async (req, res) => {
    try {
        const { title, category, content } = req.body;

        if (!title || !category || !content) {
            return res.status(400).json({
                success: false,
                message: 'title, category y content son requeridos'
            });
        }

        if (!CATEGORIES.includes(category)) {
            return res.status(400).json({
                success: false,
                message: `Categoría inválida. Opciones: ${CATEGORIES.join(', ')}`
            });
        }

        const post = new Post({
            title,
            category,
            content,
            authorId:       req.user.id,
            authorName:     req.user.name,
            authorUsername: req.user.username
        });

        await post.save();

        res.status(201).json({ success: true, message: 'Publicación creada', data: post });
    } catch (error) {
        res.status(400).json({ success: false, message: 'Error al crear publicación', error: error.message });
    }
};

/**
 * Actualizar una publicación existente.
 * Solo el autor puede editar su publicación.
 * PUT /posts/:id
 * @access El autor | ADMIN
 */
export const updatePost = async (req, res) => {
    try {
        const post = await Post.findOne({ _id: req.params.id, isActive: true });

        if (!post) {
            return res.status(404).json({ success: false, message: 'Publicación no encontrada' });
        }

        const isAdmin  = req.user.role === 'ADMIN';
        const isAuthor = post.authorId === req.user.id;

        if (!isAdmin && !isAuthor) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para editar esta publicación'
            });
        }

        const { title, category, content } = req.body;

        if (category && !CATEGORIES.includes(category)) {
            return res.status(400).json({
                success: false,
                message: `Categoría inválida. Opciones: ${CATEGORIES.join(', ')}`
            });
        }

        const updateData = {};
        if (title)   updateData.title    = title;
        if (category) updateData.category = category;
        if (content) updateData.content  = content;

        const updated = await Post.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json({ success: true, message: 'Publicación actualizada', data: updated });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al actualizar publicación', error: error.message });
    }
};

/**
 * Eliminar una publicación (soft delete).
 * Solo el autor puede eliminar su publicación.
 * Al eliminar la publicación también se desactivan sus comentarios.
 * DELETE /posts/:id
 * @access El autor | ADMIN
 */
export const deletePost = async (req, res) => {
    try {
        const post = await Post.findOne({ _id: req.params.id, isActive: true });

        if (!post) {
            return res.status(404).json({ success: false, message: 'Publicación no encontrada' });
        }

        const isAdmin  = req.user.role === 'ADMIN';
        const isAuthor = post.authorId === req.user.id;

        if (!isAdmin && !isAuthor) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para eliminar esta publicación'
            });
        }

        // Soft delete: desactivar publicación y sus comentarios
        await Post.findByIdAndUpdate(req.params.id, { isActive: false });
        await Comment.updateMany({ postId: req.params.id }, { isActive: false });

        res.status(200).json({ success: true, message: 'Publicación eliminada correctamente' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al eliminar publicación', error: error.message });
    }
};

/**
 * Obtener las publicaciones del usuario autenticado.
 * GET /posts/my-posts
 * @access USER | ADMIN (solo las propias)
 */
export const getMyPosts = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;

        const posts = await Post.find({ authorId: req.user.id, isActive: true })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const total = await Post.countDocuments({ authorId: req.user.id, isActive: true });

        res.status(200).json({
            success: true,
            data: posts,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalRecords: total,
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al obtener mis publicaciones', error: error.message });
    }
};

/**
 * Listar categorías disponibles.
 * GET /posts/categories
 * @access Cualquier usuario autenticado
 */
export const getCategories = async (req, res) => {
    res.status(200).json({ success: true, data: CATEGORIES });
};
