import 'dotenv/config';
import { defineConfig } from "@prisma/config";

// After loading dotenv/config above, DATABASE_URL is available
const databaseUrl = process.env.DATABASE_URL || "";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: databaseUrl,
  },
});
