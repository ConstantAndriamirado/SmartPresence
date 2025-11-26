import 'dotenv/config';
import 'dotenv/config';
// Use the published client package and pass a Postgres driver adapter factory
// so the runtime has a compatible driver adapter (required for engine type
// "client").
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const databaseUrl = process.env.DATABASE_URL || '';
// Create the adapter factory using the connection string. The factory will
// create and manage a pg Pool internally when Prisma needs to connect.
const adapterFactory = new PrismaPg({ connectionString: databaseUrl });

const prisma = new PrismaClient({ adapter: adapterFactory });

export default prisma;
