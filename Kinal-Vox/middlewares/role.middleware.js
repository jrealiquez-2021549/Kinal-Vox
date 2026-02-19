export const checkRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'No autenticado. Se requiere token válido.'
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permisos para esta acción',
                requiredRoles: allowedRoles,
                yourRole: req.user.role
            });
        }

        next();
    };
};

// Solo ADMIN puede realizar esta acción
export const isAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'ADMIN') {
        return res.status(403).json({
            success: false,
            message: 'Acceso denegado. Solo el Administrador puede realizar esta acción.'
        });
    }
    next();
};

// Solo USER puede realizar esta acción
export const isUser = (req, res, next) => {
    if (!req.user || req.user.role !== 'USER') {
        return res.status(403).json({
            success: false,
            message: 'Acceso denegado. Solo para usuarios registrados.'
        });
    }
    next();
};

// Cualquier usuario autenticado (sin importar rol) puede continuar
export const isAuthenticated = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'No autenticado. Se requiere token válido.'
        });
    }
    next();
};
