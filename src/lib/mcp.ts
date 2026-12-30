import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

const HASH = /^[0-9a-f]{64}$/;

/** Só a impressão digital do token fica no servidor: quem ler as variáveis não consegue usar o MCP */
const hashes = () =>
  (process.env.MCP_TOKEN_HASH ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter((h) => HASH.test(h));

export const mcpLigado = () => hashes().length > 0;

export function tokenCerto(cabecalho: string | null) {
  const token = /^Bearer ([\w-]{40,200})$/i.exec(cabecalho ?? "")?.[1];
  if (!token) return false;
  const veio = createHash("sha256").update(token).digest();
  // Compara com todos, sem parar no primeiro, para o tempo não contar nada
  return hashes().reduce((certo, h) => timingSafeEqual(veio, Buffer.from(h, "hex")) || certo, false);
}
