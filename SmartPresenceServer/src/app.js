import express from 'express';
import authRouter from './routes/auth.routes.js';
import courseRoutes from './routes/course.routes.js';
import userRoutes from './routes/user.routes.js';
import sessionRoutes from './routes/session.routes.js';
import attendanceRoutes from './routes/attendace.routes.js';
import departmentRoutes from './routes/department.routes.js';
import enrollmentRoutes from './routes/enrollement.routes.js';

const app = express();

// Middleware pour parser le JSON
app.use(express.json());
// Middleware pour parser les URL encodées
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRouter);
app.use('/api/courses', courseRoutes);
app.use('/api/users', userRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/attendances', attendanceRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/enrollments', enrollmentRoutes);

export default app;
