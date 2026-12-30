import "server-only";
import { headers } from "next/headers";

const HORA = 60 * 60 * 1000;
/** Contagem por instância do servidor: segura abuso simples, não substitui um firewall */
const usos = new Map<string, number[]>();

export function passou(chave: string, limite: number, agora = Date.now()) {
  const recentes = (usos.get(chave) ?? []).filter((t) => agora - t < HORA);
  if (recentes.length >= limite) return false;
  usos.set(chave, [...recentes, agora]);
  if (usos.size > 5000) usos.delete(usos.keys().next().value!);
  return true;
}

export const ipDoPedido = async () => (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
