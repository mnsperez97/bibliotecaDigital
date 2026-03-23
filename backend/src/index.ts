import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import bcrypt from "bcryptjs";
import { body, param, query, validationResult } from "express-validator";
import multer from "multer";
import { prisma } from "./lib/prisma.js";
import { registrarLog } from "./lib/log.js";
import { requireAdmin, signToken, type ReqWithUser } from "./middleware/auth.js";
import type { Prisma, TipoArchivo } from "@prisma/client";

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");
const publicBase = process.env.PUBLIC_BASE_URL || `http://localhost:${PORT}`;

/** Express 5 puede tipar query/params como string | string[] */
function qp(v: string | string[] | undefined): string | undefined {
  if (v === undefined) return undefined;
  return Array.isArray(v) ? v[0] : v;
}

fs.mkdirSync(uploadDir, { recursive: true });

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safe = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    cb(null, safe);
  },
});

const modelExts = new Set([".glb", ".gltf", ".usdz"]);
const mediaExts = new Set([".jpg", ".jpeg", ".png", ".webp", ".mp3", ".wav", ".mp4", ".webm"]);

const upload = multer({
  storage,
  limits: { fileSize: 80 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (modelExts.has(ext) || mediaExts.has(ext)) {
      cb(null, true);
      return;
    }
    cb(new Error("Tipo de archivo no permitido"));
  },
});

app.use("/uploads", express.static(uploadDir));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, servicio: "Biblioteca Viva API" });
});

app.post(
  "/api/auth/login",
  body("email").isEmail(),
  body("password").isString().isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const { email, password } = req.body as { email: string; password: string };
    const user = await prisma.usuario.findUnique({ where: { email } });
    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      res.status(401).json({ error: "Credenciales inválidas" });
      return;
    }
    const token = signToken({ sub: user.id, rol: user.rol });
    await registrarLog(user.id, "LOGIN", email);
    res.json({
      token,
      usuario: { id: user.id, email: user.email, rol: user.rol },
    });
  }
);

app.get("/api/categorias", async (_req, res) => {
  const rows = await prisma.categoria.findMany({ orderBy: { nombre: "asc" } });
  res.json(rows);
});

app.get(
  "/api/saberes",
  query("categoria").optional().isString(),
  query("q").optional().isString(),
  async (req, res) => {
    const categoriaSlug = qp(req.query?.categoria);
    const q = qp(req.query?.q)?.trim();
    const partes: Prisma.SaberWhereInput[] = [];
    if (categoriaSlug) partes.push({ categoria: { slug: categoriaSlug } });
    if (q) {
      partes.push({
        OR: [
          { titulo: { contains: q, mode: "insensitive" } },
          { descripcion: { contains: q, mode: "insensitive" } },
        ],
      });
    }
    const where: Prisma.SaberWhereInput = partes.length ? { AND: partes } : {};
    const rows = await prisma.saber.findMany({
      where,
      include: { categoria: true },
      orderBy: { actualizadoEn: "desc" },
    });
    res.json(rows);
  }
);

app.get("/api/saberes/:id", param("id").isUUID(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  const id = qp(req.params?.id);
  if (!id) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }
  const saber = await prisma.saber.findUnique({
    where: { id },
    include: { categoria: true, archivos: true },
  });
  if (!saber) {
    res.status(404).json({ error: "Saber no encontrado" });
    return;
  }
  res.json(saber);
});

app.post(
  "/api/saberes",
  requireAdmin,
  body("titulo").isString().isLength({ min: 2 }),
  body("descripcion").optional().isString(),
  body("categoriaId").isUUID(),
  body("previewUrl").optional().isString(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const { titulo, descripcion, categoriaId, previewUrl } = req.body as Record<string, string>;
    const created = await prisma.saber.create({
      data: { titulo, descripcion, categoriaId, previewUrl },
      include: { categoria: true },
    });
    await registrarLog((req as ReqWithUser).user?.sub, "SABER_CREADO", created.id);
    res.status(201).json(created);
  }
);

app.patch(
  "/api/saberes/:id",
  requireAdmin,
  param("id").isUUID(),
  body("titulo").optional().isString(),
  body("descripcion").optional().isString(),
  body("categoriaId").optional().isUUID(),
  body("previewUrl").optional().isString(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    const raw = req.body as Record<string, unknown>;
    const data: Prisma.SaberUpdateInput = {};
    if (raw.titulo !== undefined) data.titulo = String(raw.titulo);
    if (raw.descripcion !== undefined) data.descripcion = raw.descripcion === null ? null : String(raw.descripcion);
    if (raw.categoriaId !== undefined) data.categoria = { connect: { id: String(raw.categoriaId) } };
    if (raw.previewUrl !== undefined) data.previewUrl = raw.previewUrl === null ? null : String(raw.previewUrl);
    const sid = qp(req.params?.id);
    if (!sid) {
      res.status(400).json({ error: "ID inválido" });
      return;
    }
    const updated = await prisma.saber.update({
      where: { id: sid },
      data,
      include: { categoria: true },
    });
    await registrarLog((req as ReqWithUser).user?.sub, "SABER_ACTUALIZADO", updated.id);
    res.json(updated);
  }
);

app.delete("/api/saberes/:id", requireAdmin, param("id").isUUID(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  const delId = qp(req.params?.id);
  if (!delId) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }
  await prisma.saber.delete({ where: { id: delId } });
  await registrarLog((req as ReqWithUser).user?.sub, "SABER_ELIMINADO", delId);
  res.status(204).send();
});

function tipoPorExtension(ext: string): TipoArchivo | null {
  const e = ext.toLowerCase();
  if ([".glb", ".gltf", ".usdz"].includes(e)) return "MODELO_3D";
  if ([".jpg", ".jpeg", ".png", ".webp"].includes(e)) return "IMAGEN";
  if ([".mp3", ".wav"].includes(e)) return "AUDIO";
  if ([".mp4", ".webm"].includes(e)) return "VIDEO";
  return null;
}

app.post(
  "/api/saberes/:id/archivos",
  requireAdmin,
  param("id").isUUID(),
  upload.single("archivo"),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: "Archivo requerido" });
      return;
    }
    const ext = path.extname(req.file.originalname);
    const tipo = tipoPorExtension(ext);
    if (!tipo) {
      fs.unlinkSync(req.file.path);
      res.status(400).json({ error: "Extensión no soportada" });
      return;
    }
    const rel = `/uploads/${req.file.filename}`;
    const url = `${publicBase}${rel}`;
    const saberId = qp(req.params?.id);
    if (!saberId) {
      res.status(400).json({ error: "ID inválido" });
      return;
    }
    const archivo = await prisma.archivo.create({
      data: {
        saberId,
        tipo,
        url,
        mime: req.file.mimetype,
        nombre: req.file.originalname,
      },
    });
    await registrarLog((req as ReqWithUser).user?.sub, "ARCHIVO_SUBIDO", archivo.id);
    res.status(201).json(archivo);
  }
);

app.delete(
  "/api/archivos/:id",
  requireAdmin,
  param("id").isUUID(),
  async (req, res) => {
    const aid = qp(req.params?.id);
    if (!aid) {
      res.status(400).json({ error: "ID inválido" });
      return;
    }
    const row = await prisma.archivo.findUnique({ where: { id: aid } });
    if (!row) {
      res.status(404).json({ error: "Archivo no encontrado" });
      return;
    }
    const localPath = row.url.replace(publicBase, "");
    const abs = path.join(uploadDir, path.basename(localPath));
    if (fs.existsSync(abs)) fs.unlinkSync(abs);
    await prisma.archivo.delete({ where: { id: aid } });
    await registrarLog((req as ReqWithUser).user?.sub, "ARCHIVO_ELIMINADO", aid);
    res.status(204).send();
  }
);

app.get("/api/admin/metricas", requireAdmin, async (_req, res) => {
  const [totalSaberes, totalCategorias, totalArchivos, totalLogs] = await Promise.all([
    prisma.saber.count(),
    prisma.categoria.count(),
    prisma.archivo.count(),
    prisma.logActividad.count(),
  ]);
  res.json({ totalSaberes, totalCategorias, totalArchivos, totalLogs });
});

app.get("/api/admin/logs", requireAdmin, async (req, res) => {
  const take = Math.min(Number(req.query.limit) || 50, 200);
  const logs = await prisma.logActividad.findMany({
    orderBy: { creadoEn: "desc" },
    take,
    include: { usuario: { select: { email: true } } },
  });
  res.json(logs);
});

app.post(
  "/api/admin/categorias",
  requireAdmin,
  body("nombre").isString().isLength({ min: 2 }),
  async (req, res) => {
    const nombre = (req.body as { nombre: string }).nombre.trim();
    const slug = nombre
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const created = await prisma.categoria.create({
      data: { nombre, slug: `${slug}-${Date.now().toString(36)}` },
    });
    await registrarLog((req as ReqWithUser).user?.sub, "CATEGORIA_CREADA", created.id);
    res.status(201).json(created);
  }
);

app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(err);
    res.status(500).json({ error: "Error interno" });
  }
);

app.listen(PORT, () => {
  console.log(`API Biblioteca Viva en http://localhost:${PORT}`);
});
