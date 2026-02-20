import { Router } from 'express';
import { getCommentsByPost, getCommentById, createComment, updateComment, deleteComment, getMyComments } from './comment.controller.js';
import { verifyToken } from '../../middlewares/auth-integration.middleware.js';

const router = Router();

// Todas las rutas requieren autenticación
router.use(verifyToken);

// @route  GET /kinalVox/v1/comments/my-comments
// @desc   Ver mis comentarios
// @access USER | ADMIN
router.get('/my-comments', getMyComments);

// @route  GET /kinalVox/v1/comments?postId=xxx
// @desc   Listar comentarios de una publicación
// @access USER | ADMIN
router.get('/', getCommentsByPost);

// @route  GET /kinalVox/v1/comments/:id
// @desc   Ver un comentario por ID
// @access USER | ADMIN
router.get('/:id', getCommentById);

// @route  POST /kinalVox/v1/comments
// @desc   Crear un comentario en una publicación
// @access USER | ADMIN
router.post('/', createComment);

// @route  PUT /kinalVox/v1/comments/:id
// @desc   Editar un comentario (solo el autor o ADMIN)
// @access El autor | ADMIN
router.put('/:id', updateComment);

// @route  DELETE /kinalVox/v1/comments/:id
// @desc   Eliminar un comentario (solo el autor o ADMIN)
// @access El autor | ADMIN
router.delete('/:id', deleteComment);

export default router;
