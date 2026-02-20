import { Router } from 'express';
import { createUser, getUsers, getUserById, updateUser, changePassword, deactivateUser } from './user.controller.js';
import { verifyToken } from '../../middlewares/auth-integration.middleware.js';
import { isAdmin } from '../../middlewares/role.middleware.js';

const router = Router();

// Todas las rutas requieren autenticación
router.use(verifyToken);

// @route  POST /kinalVox/v1/users/sync
// @desc   Sincronizar perfil de usuario (crearlo en MongoDB)
// @access ADMIN
router.post('/sync', isAdmin, createUser);

// @route  GET /kinalVox/v1/users
// @desc   Listar todos los usuarios con filtros
// @access ADMIN
router.get('/', isAdmin, getUsers);

// @route  GET /kinalVox/v1/users/:authId
// @desc   Ver perfil de un usuario (admin ve cualquiera, usuario solo el suyo)
// @access ADMIN | el propio usuario
router.get('/:authId', getUserById);

// @route  PUT /kinalVox/v1/users/:authId
// @desc   Actualizar datos de perfil (name, username, bio)
// @access El propio usuario | ADMIN
router.put('/:authId', updateUser);

// @route  PATCH /kinalVox/v1/users/:authId/change-password
// @desc   Cambiar contraseña (reenvía a AuthOpiniones)
// @access Solo el propio usuario
router.patch('/:authId/change-password', changePassword);

// @route  DELETE /kinalVox/v1/users/:authId
// @desc   Desactivar usuario (soft delete, no se elimina por integridad)
// @access ADMIN
router.delete('/:authId', isAdmin, deactivateUser);

export default router;
