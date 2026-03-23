import { prisma } from "./prisma.js";

export async function registrarLog(
  usuarioId: string | undefined,
  accion: string,
  detalle?: string
): Promise<void> {
  try {
    await prisma.logActividad.create({
      data: { usuarioId: usuarioId ?? null, accion, detalle: detalle ?? null },
    });
  } catch {
    // no bloquear la petición principal
  }
}
