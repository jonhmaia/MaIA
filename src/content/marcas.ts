/**
 * Marcas parceiras. Os arquivos em /public/marcas são silhuetas monocromáticas
 * (só o canal alfa conta), por isso acompanham o tema claro e escuro.
 */
export const marcas = {
  "auvp-capital": { nome: "AUVP Capital", w: 640, h: 138 },
  "aventos-btg": { nome: "Aventos BTG Pactual", w: 640, h: 90 },
  capim: { nome: "Capim", w: 556, h: 197 },
  shipsmart: { nome: "ShipSmart", w: 285, h: 200 },
  watrix: { nome: "Watrix", w: 640, h: 121 },
  ceia: { nome: "CEIA, Centro de Excelência em Inteligência Artificial", w: 231, h: 79 },
  clubinho: { nome: "Clubinho Corações Preciosos", w: 346, h: 200 },
  aktoria: { nome: "Aktoria", w: 640, h: 120 },
  flexon: { nome: "Flexon", w: 640, h: 156 },
  mint: { nome: "Mint", w: 456, h: 200 },
  "artur-camapum": { nome: "Artur Camapum Advogados Associados", w: 221, h: 65 },
  "flam-studio": { nome: "Flam Studio", w: 640, h: 144 },
} as const;

export type MarcaSlug = keyof typeof marcas;
