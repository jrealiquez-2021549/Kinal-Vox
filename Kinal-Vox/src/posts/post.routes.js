import { Router } from 'express';
import { getPosts, getPostById, createPost, updatePost, deletePost, getMyPosts, getCategories } from './post.controller.js';
import { verifyToken } from '../../middlewares/auth-integration.middleware.js';

const router = Router();

// Todas las rutas requieren autenticación
router.use(verifyToken);

// @route  GET /kinalVox/v1/posts/categories
// @desc   Listar categorías disponibles
// @access USER | ADMIN
router.get('/categories', getCategories);

// @route  GET /kinalVox/v1/posts/my-posts
// @desc   Ver mis propias publicaciones
// @access USER | ADMIN
router.get('/my-posts', getMyPosts);

// @route  GET /kinalVox/v1/posts
// @desc   Listar todas las publicaciones (con filtros opcionales: category, authorId)
// @access USER | ADMIN
router.get('/', getPosts);

// @route  GET /kinalVox/v1/posts/:id
// @desc   Ver una publicación con sus comentarios
// @access USER | ADMIN
router.get('/:id', getPostById);

// @route  POST /kinalVox/v1/posts
// @desc   Crear nueva publicación
// @access USER | ADMIN
router.post('/', createPost);

// @route  PUT /kinalVox/v1/posts/:id
// @desc   Editar publicación (solo el autor o ADMIN)
// @access USER (solo el autor) | ADMIN
router.put('/:id', updatePost);

// @route  DELETE /kinalVox/v1/posts/:id
// @desc   Eliminar publicación (solo el autor o ADMIN)
// @access USER (solo el autor) | ADMIN
router.delete('/:id', deletePost);

export default router;
