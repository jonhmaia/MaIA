export const EMAIL = "contato@maiainteligencia.com.br";

export type Opcao = { nome: string; ajuda?: string };

export type Respostas = {
  objetivos: string[];
  hoje: string[];
  relato: string;
  prazo: string;
  nome: string;
  empresa: string;
  email: string;
  whatsapp: string;
};

export const VAZIO: Respostas = {
  objetivos: [],
  hoje: [],
  relato: "",
  prazo: "",
  nome: "",
  empresa: "",
  email: "",
  whatsapp: "",
};

/** Resposta que anula as outras: quem não sabe por onde começar não precisa marcar mais nada */
export const NAO_SEI = "Ainda não sei";

export const objetivos: Opcao[] = [
  { nome: "Inteligência artificial agêntica", ajuda: "Agentes que consultam sistemas e executam tarefas" },
  { nome: "Diagnóstico e estruturação digital", ajuda: "Mapear gargalos e estruturar setores estratégicos" },
  { nome: "Sistemas e ecossistemas sob medida", ajuda: "Plataformas, painéis, portais e integrações" },
  { nome: "Sites profissionais", ajuda: "Institucional, landing page ou lançamento" },
  { nome: "Refatoração", ajuda: "Estabilizar e evoluir um sistema que já existe" },
  { nome: "Implementação e treinamento", ajuda: "Colocar em operação e capacitar a equipe" },
  { nome: NAO_SEI, ajuda: "O diagnóstico serve para descobrir" },
];

export const cenarios: Opcao[] = [
  { nome: "Planilhas" },
  { nome: "Papel" },
  { nome: "WhatsApp" },
  { nome: "Sistemas que não se falam" },
  { nome: "Um sistema antigo" },
  { nome: "Ainda não existe" },
];

export const prazos: Opcao[] = [
  { nome: "O quanto antes", ajuda: "Esperar já está custando caro" },
  { nome: "Em até três meses", ajuda: "Existe uma data no horizonte" },
  { nome: "Em até seis meses", ajuda: "Faz parte do planejamento" },
  { nome: "Sem data definida", ajuda: "Quero entender o caminho primeiro" },
];

export type Erros = Partial<Record<keyof Respostas, string>>;

const FORMA_EMAIL = /^[^\s@<>()[\],;:"\\]+@[^\s@<>()[\],;:"\\]+\.[^\s@<>()[\],;:"\\]{2,}$/;

/** O que falta para sair de um passo. Vale na tela e de novo no servidor */
export function conferir(passo: number, r: Respostas): Erros {
  if (passo === 0 && r.objetivos.length === 0) return { objetivos: "Marque pelo menos uma opção." };
  if (passo === 1 && r.hoje.length === 0 && !r.relato.trim()) {
    return { hoje: "Marque uma opção ou escreva uma frase sobre o cenário." };
  }
  if (passo === 2 && !r.prazo) return { prazo: "Escolha um prazo." };
  if (passo === 3) {
    return {
      ...(r.nome.trim() ? {} : { nome: "Escreva o seu nome." }),
      ...(FORMA_EMAIL.test(r.email.trim())
        ? {}
        : { email: r.email.trim() ? "Confira o e-mail: parece faltar alguma parte." : "Escreva o seu e-mail." }),
    };
  }
  return {};
}

/** Lê dados vindos de fora: só opções das listas, textos aparados e com tamanho limitado */
export function validar(dados: unknown): Respostas | null {
  if (!dados || typeof dados !== "object") return null;
  const d = dados as Record<string, unknown>;
  const texto = (v: unknown, limite: number) => (typeof v === "string" ? v.trim().slice(0, limite) : "");
  const linha = (v: unknown, limite: number) => texto(v, limite).replace(/\s+/g, " ");
  const daLista = (v: unknown, lista: Opcao[]) =>
    Array.isArray(v) ? lista.map((o) => o.nome).filter((nome) => v.includes(nome)) : [];
  const r: Respostas = {
    objetivos: daLista(d.objetivos, objetivos),
    hoje: daLista(d.hoje, cenarios),
    relato: texto(d.relato, 1500),
    prazo: daLista([d.prazo], prazos)[0] ?? "",
    nome: linha(d.nome, 120),
    empresa: linha(d.empresa, 120),
    email: linha(d.email, 200),
    whatsapp: linha(d.whatsapp, 40),
  };
  return [0, 1, 2, 3].every((passo) => Object.keys(conferir(passo, r)).length === 0) ? r : null;
}

const juntar = (...partes: string[]) => partes.map((v) => v.trim()).filter(Boolean).join(", ");

/** Resumo legível, usado na revisão, no e-mail e no botão de copiar */
export function resumir(r: Respostas) {
  return [
    { passo: 0, rotulo: "Quero resolver", linhas: [r.objetivos.join(", ")] },
    { passo: 1, rotulo: "Como é hoje", linhas: [r.hoje.join(", "), r.relato.trim()] },
    { passo: 2, rotulo: "Prazo", linhas: [r.prazo] },
    { passo: 3, rotulo: "Contato", linhas: [juntar(r.nome, r.empresa), juntar(r.email, r.whatsapp)] },
  ].map((item) => ({ ...item, linhas: item.linhas.filter(Boolean) }));
}

export const escrever = (r: Respostas) =>
  resumir(r)
    .map(({ rotulo, linhas }) => `${rotulo}:\n${linhas.join("\n")}`)
    .join("\n\n");

/** O Windows descarta links mailto acima de 2048 caracteres, sem avisar */
const LIMITE_MAILTO = 2000;

export function enderecar(r: Respostas) {
  const assunto = encodeURIComponent(`Diagnóstico: ${r.empresa.trim() || r.nome.trim()}`);
  const corpo = encodeURIComponent(escrever(r));
  const mailto = `mailto:${EMAIL}?subject=${assunto}&body=${corpo}`;
  const cabe = mailto.length <= LIMITE_MAILTO;
  return {
    /** Quando o texto não cabe no link, o e-mail abre pedindo para colar o resumo copiado */
    cabe,
    mailto: cabe
      ? mailto
      : `mailto:${EMAIL}?subject=${assunto}&body=${encodeURIComponent("Cole aqui o resumo copiado do site:\n\n")}`,
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${assunto}&body=${corpo}`,
  };
}
