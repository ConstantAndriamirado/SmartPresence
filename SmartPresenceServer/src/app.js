import express from 'express';
import authRouter from './routes/auth.routes.js';
import courseRoutes from './routes/course.routes.js';
import userRoutes from './routes/user.routes.js';
import sessionRoutes from './routes/session.routes.js';
import attendanceRoutes from './routes/attendace.routes.js';
import departmentRoutes from './routes/department.routes.js';
import classroomRoutes from './routes/classroom.routes.js';
import enrollmentRoutes from './routes/enrollement.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import groupRoutes from './routes/group.routes.js';
import adminRoutes from './routes/admin.routes.js';
import swaggerUi from 'swagger-ui-express';
import { startSessionReminderCron } from './cron/sessionReminder.js';
import cors from 'cors';
import fs from 'fs';

// Load the OpenAPI spec JSON file
const openapiPath = new URL('./docs/openapi.json', import.meta.url);
let openapiSpec = {};
try {
	const raw = fs.readFileSync(openapiPath, 'utf-8');
	openapiSpec = JSON.parse(raw);
} catch (err) {
	console.warn('Warning: could not load OpenAPI spec from src/docs/openapi.json', err.message);
}

const app = express();

// touch file to trigger nodemon reload when Prisma client is regenerated
// (no-op comment)

// Middleware pour parser le JSON
app.use(express.json());
// Middleware pour parser les URL encodées
app.use(express.urlencoded({ extended: true }));

// Enable CORS for specified origin
app.use(cors(
	{
		origin: '*',
		methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
		allowedHeaders: ['Content-Type', 'Authorization'],
	}
));

startSessionReminderCron();

// Routes
app.use('/api/auth', authRouter);
app.use('/api/courses', courseRoutes);
app.use('/api/users', userRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/attendances', attendanceRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/classrooms', classroomRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);

// Swagger UI - interactive API docs
if (openapiSpec && Object.keys(openapiSpec).length) {
	app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec));
	// Raw JSON for tooling / CI
	app.get('/api/docs.json', (req, res) => res.json(openapiSpec));
}

export default app;
