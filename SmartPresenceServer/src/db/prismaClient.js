import 'dotenv/config';
// Use default import for CommonJS package compatibility with ESM runtime
import pkg from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const { PrismaClient } = pkg;

const databaseUrl = process.env.DATABASE_URL || '';
// Create the adapter factory using the connection string. The factory will
// create and manage a pg Pool internally when Prisma needs to connect.
const adapterFactory = new PrismaPg({ connectionString: databaseUrl });

const prisma = new PrismaClient({ adapter: adapterFactory });

export default prisma;