import express from 'express';
import authRouter from './routes/auth.routes.js';
import courseRoutes from './routes/course.routes.js';

const app = express();

// Middleware pour parser le JSON
app.use(express.json());

// Routes
app.use('/api/auth', authRouter);
app.use('/api/courses', courseRoutes);


export default app;
