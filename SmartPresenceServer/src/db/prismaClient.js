import 'dotenv/config';
import { PrismaClient } from "../../genereted/prisma/index.js";

// Prisma 7: use the DATABASE_URL environment variable directly
// PrismaClient will read it automatically if set, or pass an adapter explicitly
const prisma = new PrismaClient({
  // The DATABASE_URL env var is read automatically for PostgreSQL connections
  // No need to pass it here; Prisma 7 handles it internally
});

export default prisma;
