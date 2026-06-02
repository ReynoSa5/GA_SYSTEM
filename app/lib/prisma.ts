//import { PrismaClient } from '@prisma/client';

//const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

// Buat kosongan tanpa parameter objek. 
// Prisma secara default akan otomatis membaca string koneksi dari process.env.DATABASE_URL
//export const prisma = globalForPrisma.prisma || new PrismaClient();

//if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;