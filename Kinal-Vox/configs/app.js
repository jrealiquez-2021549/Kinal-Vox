'use strict';

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { dbConnection } from './db.js';
import { corsOptions } from './cors-configuration.js';
import { helmetConfiguration } from './helmet-configuration.js';

import authRoutes    from '../src/auth/auth.routes.js';
import userRoutes    from '../src/users/user.routes.js';
import postRoutes    from '../src/posts/post.routes.js';
import commentRoutes from '../src/comments/comment.routes.js';

const BASE_PATH = '/kinalVox/v1';

const middlewares = (app) => {
    app.use(express.urlencoded({ extended: false, limit: '10mb' }));
    app.use(express.json({ limit: '10mb' }));
    app.use(cors(corsOptions));
    app.use(helmet(helmetConfiguration));
    app.use(morgan('dev'));
};

const routes = (app) => {
    app.get(`${BASE_PATH}/health`, (req, res) => {
        res.status(200).json({
            status: 'Healthy',
            timestamp: new Date().toISOString(),
            service: 'Kinal-Vox Server'
        });
    });

    app.use(`${BASE_PATH}/auth`,     authRoutes);
    app.use(`${BASE_PATH}/users`,    userRoutes);
    app.use(`${BASE_PATH}/posts`,    postRoutes);
    app.use(`${BASE_PATH}/comments`, commentRoutes);

    app.use((req, res) => {
        res.status(404).json({ success: false, message: 'Endpoint no encontrado' });
    });
};

export const initServer = async () => {
    const app = express();
    const PORT = process.env.PORT || 3006;
    app.set('trust proxy', 1);

    try {
        await dbConnection();
        middlewares(app);
        routes(app);

        app.listen(PORT, () => {
            console.log(`Kinal-Vox Server corriendo en el puerto ${PORT}`);
            console.log(`Health check: http://localhost:${PORT}${BASE_PATH}/health`);
        });
    } catch (error) {
        console.error(`Error al iniciar Kinal-Vox Server: ${error.message}`);
        process.exit(1);
    }
};
