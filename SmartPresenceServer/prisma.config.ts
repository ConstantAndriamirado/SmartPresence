// Load environment variables from a local .env file early so the
// Prisma config can read DATABASE_URL when this module is imported.
// We use the lightweight `dotenv` package for this.
import 'dotenv/config';
import { defineConfig, env } from "@prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  engine: "classic",
  datasource: {
    url: env("DATABASE_URL"),
  },
});
