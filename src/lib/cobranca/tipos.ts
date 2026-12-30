export const FORMAS = ["pix", "boleto", "card"] as const;
export type Forma = (typeof FORMAS)[number];

export const NOME_FORMA: Record<Forma, string> = { pix: "Pix", boleto: "Boleto", card: "Cartão de crédito" };

/**
 * conferencia: um agente criou e uma pessoa da MaIA ainda não liberou. O link não abre a cobrança.
 * aberta: falta escolher como pagar. pix e boleto: código emitido, à espera do pagamento.
 * processando: a Stripe recebeu e ainda confirma.
 */
export type Estado = "conferencia" | "aberta" | "pix" | "boleto" | "processando" | "paga" | "cancelada";

export const NOME_ESTADO: Record<Estado, string> = {
  conferencia: "Esperando você liberar",
  aberta: "Aguardando cliente",
  pix: "Pix gerado",
  boleto: "Boleto gerado",
  processando: "Confirmando",
  paga: "Paga",
  cancelada: "Cancelada",
};

export type Qr = { lado: number; traco: string };

/** O que a página de pagamento pode saber de uma cobrança. Nada de identificador ou segredo da Stripe */
export type Cobranca = {
  codigo: string;
  cliente: string;
  email: string;
  descricao: string;
  /** Em centavos */
  valor: number;
  /** AAAA-MM-DD, ou vazio */
  vencimento: string;
  criada: number;
  formas: Forma[];
  estado: Estado;
  /** Criada por um agente de IA, pelo MCP */
  agente: boolean;
  pix?: { copia: string; expira: number; expirou: boolean; qr: Qr };
  boleto?: { numero: string; pdf: string; expira: number; expirou: boolean };
  pagamento?: { em: number; forma: string };
};

/** Limites da Stripe para boleto, em centavos */
export const BOLETO_MIN = 500;
export const BOLETO_MAX = 4_999_999;

export const reais = (centavos: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(centavos / 100);

/** "2027-01-15" vira "15 de janeiro de 2027", sem deslizar um dia pelo fuso */
export const dia = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

const EM_GOIAS = { timeZone: "America/Sao_Paulo" } as const;
/** Segundos desde 1970, como a Stripe manda */
export const diaDe = (s: number) => new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", ...EM_GOIAS }).format(new Date(s * 1000));
export const horaDe = (s: number) => new Intl.DateTimeFormat("pt-BR", { timeStyle: "short", ...EM_GOIAS }).format(new Date(s * 1000));
export const hoje = () => new Intl.DateTimeFormat("en-CA", EM_GOIAS).format(new Date());

/** "4.800,00", "4800" ou "R$ 4.800" em centavos. Nulo quando não dá para ter certeza */
export function centavos(texto: string): number | null {
  const limpo = texto.replace(/[R$\s]/g, "");
  if (!/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(limpo)) return null;
  const [inteiro, fracao = ""] = limpo.replace(/\./g, "").split(",");
  const total = Number(inteiro) * 100 + Number(fracao.padEnd(2, "0"));
  return Number.isSafeInteger(total) ? total : null;
}

export const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

export type Pagador = { nome: string; documento: string; cep: string; endereco: string; cidade: string; uf: string };
export type FaltasPagador = Partial<Record<keyof Pagador, string>>;

/** Tira pontos e traços. O CNPJ novo pode ter letras, então elas ficam */
export const soDocumento = (v: string) => v.replace(/[^0-9a-z]/gi, "").toUpperCase();

/** A mesma conferência roda no navegador e no servidor. Dígito verificador é com a Stripe */
export function conferirPagador(p: Pagador): FaltasPagador {
  const documento = soDocumento(p.documento);
  return {
    ...(p.nome.trim().length < 3 ? { nome: "Escreva o nome completo ou a razão social." } : {}),
    ...(/^(\d{11}|[0-9A-Z]{12}\d{2})$/.test(documento) ? {} : { documento: "Confira: CPF tem 11 dígitos e CNPJ tem 14." }),
    ...(/^\d{8}$/.test(p.cep.replace(/\D/g, "")) ? {} : { cep: "O CEP tem 8 dígitos." }),
    ...(p.endereco.trim().length < 5 ? { endereco: "Escreva a rua e o número." } : {}),
    ...(p.cidade.trim().length < 2 ? { cidade: "Escreva a cidade." } : {}),
    ...(UFS.includes(p.uf) ? {} : { uf: "Escolha o estado." }),
  };
}
