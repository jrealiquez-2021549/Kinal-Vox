import { Router } from 'express';
import { login, register, profile, verifyAccount } from './auth.controller.js';
import { verifyToken } from '../../middlewares/auth-integration.middleware.js';

const router = Router();

// @route  POST /kinalVox/v1/auth/register
// @desc   Registro de nuevos usuarios
// @access Público
router.post('/register', register);

// @route  POST /kinalVox/v1/auth/login
// @desc   Login con email o username + password → devuelve token JWT
// @access Público
router.post('/login', login);

// @route  GET /kinalVox/v1/auth/verify/:token
// @desc   Verificar cuenta por email
// @access Público
router.get('/verify/:token', verifyAccount);

// @route  GET /kinalVox/v1/auth/profile
// @desc   Ver perfil del usuario autenticado
// @access Privado (cualquier rol)
router.get('/profile', verifyToken, profile);

export default router;
