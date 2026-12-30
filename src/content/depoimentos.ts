import type { MarcaSlug } from "./marcas";

export type Depoimento = {
  nome: string;
  cargo: string;
  marca: MarcaSlug;
  /** Texto aprovado pela pessoa. Enquanto for null, o depoimento não vai para produção. */
  texto: string | null;
  /** Pergunta para enviar à pessoa. Só aparece no ambiente de desenvolvimento. */
  pauta: string;
};

/**
 * Para publicar: cole em `texto` a fala aprovada, entre aspas simples ou duplas.
 * Um depoimento atribuído a alguém só entra no ar com as palavras dessa pessoa.
 */
export const depoimentos: Depoimento[] = [
  {
    nome: "Fernando Guilhem",
    cargo: "CEO do Clubinho",
    marca: "clubinho",
    texto: null,
    pauta: "Fernando, qual problema a MaIA resolveu no Clubinho e o que mudou na rotina da equipe depois da entrega?",
  },
  {
    nome: "Pierre",
    cargo: "CEO da ShipSmart",
    marca: "shipsmart",
    texto: null,
    pauta: "Pierre, por que a ShipSmart escolheu a MaIA e qual resultado você mostraria para outro CEO?",
  },
  {
    nome: "Nome a confirmar",
    cargo: "AUVP Capital",
    marca: "auvp-capital",
    texto: null,
    pauta: "Como foi trabalhar com a MaIA no dia a dia do projeto?",
  },
  {
    nome: "Nome a confirmar",
    cargo: "Capim",
    marca: "capim",
    texto: null,
    pauta: "O que a sua equipe consegue fazer hoje que não conseguia antes?",
  },
];

const mostrarPendentes =
  process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview";

export function depoimentosVisiveis(): Depoimento[] {
  return depoimentos.filter((item) => item.texto !== null || mostrarPendentes);
}
