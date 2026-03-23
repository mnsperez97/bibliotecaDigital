import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@bibliotecaviva.local";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "admin123456";
  const hash = bcrypt.hashSync(password, 10);

  await prisma.usuario.upsert({
    where: { email },
    create: { email, passwordHash: hash, rol: "ADMIN" },
    update: { passwordHash: hash, rol: "ADMIN" },
  });

  const cats = [
    { nombre: "Artesanías", slug: "artesanias" },
    { nombre: "Oralidad", slug: "oralidad" },
    { nombre: "Medicina tradicional", slug: "medicina-tradicional" },
  ];

  for (const c of cats) {
    await prisma.categoria.upsert({
      where: { slug: c.slug },
      create: c,
      update: { nombre: c.nombre },
    });
  }

  console.log("Seed OK. Admin:", email, "| contraseña (solo desarrollo):", password);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => void prisma.$disconnect());
