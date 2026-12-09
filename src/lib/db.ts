import "server-only";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

/**
 * Client Prisma unique. En développement, le rechargement à chaud recrée les modules :
 * on garde l'instance sur globalThis pour ne pas ouvrir une connexion à chaque modification.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  // Valeur par défaut identique à .env.example : le build n'échoue pas si la variable est absente
  const url = process.env.DATABASE_URL ?? "file:./data/site.db";
  return new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
}

export const db = globalForPrisma.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
