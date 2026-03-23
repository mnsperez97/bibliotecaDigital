import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { RolUsuario } from "@prisma/client";

export type JwtPayload = { sub: string; rol: RolUsuario };

const secret = () => {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET no configurado");
  return s;
};

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, secret(), { expiresIn: "7d" });
}

export type ReqWithUser = Request & { user?: JwtPayload };

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const r = req as ReqWithUser;
  const h = r.headers.authorization;
  const token = h?.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) {
    res.status(401).json({ error: "Token requerido" });
    return;
  }
  try {
    const decoded = jwt.verify(token, secret()) as JwtPayload;
    r.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Token inválido" });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    const r = req as ReqWithUser;
    if (r.user?.rol !== "ADMIN") {
      res.status(403).json({ error: "Se requiere rol administrador" });
      return;
    }
    next();
  });
}
