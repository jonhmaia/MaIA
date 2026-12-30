/**
 * O campo da seção de números: um corte na terra com 70 plantas de pequi, uma por projeto, e a raiz
 * de cada uma. Da esquerda para a direita elas vão de broto recém-nascido a pequizeiro. O desenho
 * sai de uma semente fixa: é sempre o mesmo campo.
 */

/** Uma planta por projeto entregue. Em tela muito estreita, ver `quantas` */
export const PROJETOS = 70;

export type Terreno = {
  largura: number;
  altura: number;
  /** Altura da linha da terra dentro do desenho */
  chao: number;
  /** Até onde vai o texto de cima: ali só há broto baixo */
  livre: number;
  /** Texto de baixo: as raízes passam em volta */
  texto: { de: number; ate: number; topo: number };
};

type Ponto = { x: number; y: number };
/** `d` é a distância do chão pelo caminho da planta: o crescimento segue por ela */
type Galho = { pontos: Ponto[]; de: number; ate: number; d: number; passo: number };
type Folha = Ponto & { angulo: number; tamanho: number; d: number };
export type Planta = { x: number; galhos: Galho[]; folhas: Folha[]; alcance: number; atraso: number; arvore: boolean };
/** Trecho de raiz. `s` é a distância percorrida desde o chão: todas crescem na mesma velocidade */
export type Trecho = { x: number; y: number; ax: number; ay: number; grossura: number; s: number };
export type Campo = { plantas: Planta[]; trechos: Trecho[]; fundo: number };

/**
 * Mudas maiores: posição entre o texto e a borda, altura relativa ao céu livre, ramificações e a
 * semente da forma. As formas foram escolhidas a olho: copa larga e aberta, nunca copa em nuvem.
 */
const MUDAS = [
  [0.07, 0.17, 0, 1],
  [0.16, 0.25, 1, 10],
  [0.25, 0.2, 0, 2],
  [0.33, 0.38, 1, 4],
  [0.44, 0.5, 2, 5],
  [0.53, 0.27, 1, 21],
  [0.61, 0.36, 1, 6],
  [0.77, 0.98, 4, 19],
  [0.945, 0.4, 2, 16],
];
const MUDAS_CELULAR = [
  [0.12, 0.3, 1, 21],
  [0.6, 0.86, 3, 5],
];
const PASSO = 6;
/** Folga do desenho acima e abaixo da linha da terra, por causa do relevo */
export const FOLGA = 12;

function sorteio(semente: number) {
  let a = semente;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const entre = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const misturar = (a: number, b: number, t: number) => a + (b - a) * t;
const suavizar = (de: number, ate: number, n: number) => {
  const t = entre((n - de) / (ate - de), 0, 1);
  return t * t * (3 - 2 * t);
};
const relevo = (x: number) => Math.sin(x / 97 + 0.6) * 3.4 + Math.sin(x / 41) * 1.8 + Math.sin(x / 13) * 0.6;

const larga = (largura: number) => largura >= 700;

export function quantas(largura: number): number {
  return larga(largura) ? PROJETOS : Math.min(PROJETOS, Math.round(largura / 3.8));
}

type Acaso = () => number;

/** Broto: haste curva com a folha em trio do pequizeiro e, às vezes, o par de folhas da semente */
function broto(acaso: Acaso, x: number, y: number, alto: number): Omit<Planta, "atraso"> {
  const pende = (acaso() - 0.5) * alto * 0.5;
  const n = 5;
  const passo = alto / n;
  const pontos = Array.from({ length: n + 1 }, (_, i) => ({ x: x + pende * (i / n) ** 2, y: y - passo * i }));
  const ponta = pontos[n];
  const tamanho = entre(alto * misturar(0.34, 0.5, acaso()), 4.5, 13);
  const eixo = (pende / alto) * 1.2 + (acaso() - 0.5) * 0.4;
  const abre = misturar(0.95, 1.4, acaso());
  const folhas = [-abre, abre, 0].map((a) => ({ ...ponta, angulo: eixo + a, tamanho: tamanho * (a ? 0.86 : 1), d: alto }));
  if (acaso() < 0.34 && alto > 17) {
    const meio = pontos[acaso() < 0.5 ? 2 : 3];
    for (const lado of [-1, 1]) folhas.unshift({ ...meio, angulo: lado * misturar(1.1, 1.5, acaso()), tamanho: tamanho * 0.62, d: alto * 0.6 });
  }
  return { x, galhos: [{ pontos, de: 1.5, ate: 0.8, d: 0, passo }], folhas, alcance: alto, arvore: false };
}

/** Muda e árvore: tronco torto do cerrado, galho que se abre e buquê de folhas em cada ponta */
function arvore(acaso: Acaso, x: number, y: number, alto: number, nivel: number, vaga: [number, number]): Omit<Planta, "atraso"> {
  const galhos: Galho[] = [];
  const folhas: Folha[] = [];
  let alcance = 0;
  const folha = entre(alto * 0.085, 10, 19);

  const buque = (p: Ponto, rumo: number, d: number, cheio: boolean) => {
    const quantas = cheio ? 7 + Math.floor(acaso() * 3) : 5;
    const volta = cheio ? 2.5 : 1.75;
    const ordem = Array.from({ length: quantas }, (_, i) => misturar(-volta, volta, i / (quantas - 1)));
    // As de trás primeiro: a do meio, que aponta para a luz, fica por cima
    ordem.sort((a, b) => Math.abs(b) - Math.abs(a));
    for (const a of ordem) {
      folhas.push({ ...p, angulo: rumo + a + (acaso() - 0.5) * 0.34, tamanho: folha * misturar(0.78, 1.16, acaso()) * (Math.abs(a) > 1.9 ? 0.8 : 1), d });
    }
    alcance = Math.max(alcance, d);
  };

  const crescer = (de: Ponto, rumo0: number, comprido: number, grosso: number, d: number, resta: number) => {
    const n = Math.max(4, Math.round(comprido / 7));
    const passo = comprido / n;
    const pontos = [de];
    let { x: px, y: py } = de;
    let rumo = rumo0;
    const torce = (acaso() - 0.5) * 0.9;
    for (let i = 1; i <= n; i++) {
      // Entorta e depois procura a luz de novo
      rumo += Math.sin((i / n) * Math.PI * 2) * torce * (3 / n) + (acaso() - 0.5) * 0.16 - rumo * 0.03;
      px += Math.sin(rumo) * passo;
      py -= Math.cos(rumo) * passo;
      pontos.push({ x: px, y: py });
    }
    const fim = { x: px, y: py };
    const chega = d + comprido;
    const fino = resta ? grosso * 0.7 : Math.max(0.9, grosso * 0.5);
    galhos.push({ pontos, de: grosso, ate: fino, d, passo });
    if (!resta) {
      buque(fim, rumo, chega, nivel > 1);
      return;
    }
    const lado = acaso() < 0.5 ? -1 : 1;
    const abre = nivel > 2 ? 0.74 : 0.6;
    const segue = nivel > 2 && resta === nivel ? 1.5 : 1;
    crescer(fim, entre(rumo + lado * abre * misturar(0.8, 1.2, acaso()), -1.5, 1.5), comprido * segue * misturar(0.62, 0.8, acaso()), fino, chega, resta - 1);
    crescer(fim, entre(rumo - lado * abre * misturar(0.5, 1, acaso()), -1.5, 1.5), comprido * segue * misturar(0.7, 0.86, acaso()), fino * 0.9, chega, resta - 1);
    // Um raminho no meio do galho quebra a simetria
    if (resta < nivel || nivel < 3) {
      const i = Math.floor(n * misturar(0.45, 0.7, acaso()));
      crescer(pontos[i], entre(rumo0 - lado * misturar(0.8, 1.15, acaso()), -1.6, 1.6), comprido * 0.46, fino * 0.5, d + passo * i, 0);
      // Copa cheia: mais um raminho perto da ponta
      if (nivel > 2) crescer(pontos[n - 1], entre(rumo + lado * misturar(0.1, 0.5, acaso()), -1.6, 1.6), comprido * 0.6, fino * 0.45, d + passo * (n - 1), 0);
    }
  };

  // Pequizeiro se abre baixo: tronco curto e copa larga
  crescer({ x, y }, (acaso() - 0.5) * 0.24, nivel > 2 ? 58 : 100, entre(alto * 0.066, 2, 19), 0, nivel);

  // Ajusta a planta à altura pedida, copa incluída
  const topo = Math.min(...folhas.map((f) => f.y)) - folha * 0.9;
  const escala = (alto - folha * 0.9) / Math.max(1, y - topo - folha * 0.9);
  // e ao espaço que sobra entre o texto e a borda: aperta a copa e, se ainda faltar, muda o pé de lugar
  const lados = folhas.map((f) => x + (f.x - x) * escala);
  const [de, ate] = [Math.min(...lados) - folha * 1.2, Math.max(...lados) + folha * 1.2];
  const aperto = Math.min(1, (vaga[1] - vaga[0]) / (ate - de));
  const pe = entre(x, vaga[0] + (x - de) * aperto, vaga[1] - (ate - x) * aperto);
  const encolher = (p: Ponto) => {
    p.x = pe + (p.x - x) * escala * aperto;
    p.y = y + (p.y - y) * escala;
  };
  for (const g of galhos) {
    // O primeiro ponto do galho é o mesmo objeto do galho anterior: copia antes de mexer
    g.pontos = g.pontos.map((p) => ({ ...p }));
    g.pontos.forEach(encolher);
    g.d *= escala;
    g.passo *= escala;
  }
  for (const f of folhas) {
    encolher(f);
    f.d *= escala;
  }
  return { x: pe, galhos, folhas, alcance: alcance * escala, arvore: true };
}

export function semear({ largura, altura, chao, livre, texto }: Terreno): Campo {
  const acaso = sorteio(20261229);
  const total = quantas(largura);
  const beira = 9;
  const vao = (largura - beira * 2) / total;
  const ceu = chao - 8;
  const fundo = altura - chao - 4;
  const lage = texto.topo - chao - 24;
  const plantas: Planta[] = [];
  const trechos: Trecho[] = [];

  const mudas = new Map(
    (larga(largura) ? MUDAS : MUDAS_CELULAR).map(([onde, alto, nivel, semente]) => [
      Math.round((misturar(livre, largura, onde) - beira) / vao),
      { alto: alto * ceu, nivel, semente },
    ]),
  );

  /** O texto fica dentro de uma pedra invisível: raiz nenhuma entra */
  const naPedra = (x: number, y: number) => y > lage && x > texto.de - 30 && x < texto.ate + 30;

  const enraizar = (x0: number, y0: number, s0: number, rumo0: number, alcance: number, grosso: number, ramos: number) => {
    const caminho = [{ x: x0, y: y0 }];
    let rumo = rumo0;
    const n = Math.ceil(alcance / PASSO);
    for (let i = 0; i < n; i++) {
      const { x, y } = caminho[i];
      // Vagueia, mas a gravidade chama de volta; perto da borda e da pedra, desvia
      rumo = rumo * 0.92 + (acaso() - 0.5) * 0.42;
      if (x < 26) rumo += 0.12;
      if (x > largura - 26) rumo -= 0.12;
      if (y > lage - 70 && x > texto.de - 60 && x < texto.ate + 60) rumo += x < (texto.de + texto.ate) / 2 ? -0.1 : 0.1;
      const nx = x + Math.sin(rumo) * PASSO;
      const ny = y + Math.cos(rumo) * PASSO;
      if (ny > fundo || nx < 2 || nx > largura - 2 || naPedra(nx, ny)) break;
      caminho.push({ x: nx, y: ny });
    }
    const m = caminho.length - 1;
    for (let i = 0; i < m; i++) {
      const resta = 1 - i / m;
      const g = Math.max(0.35, grosso * resta ** 0.8);
      const a = caminho[i];
      const b = caminho[i + 1];
      trechos.push({ x: a.x, y: a.y, ax: b.x, ay: b.y, grossura: g, s: s0 + i * PASSO });
      if (ramos && i > 3 && resta > 0.1 && acaso() < 0.14) {
        const lado = acaso() < 0.5 ? -1 : 1;
        enraizar(b.x, b.y, s0 + i * PASSO, lado * misturar(0.8, 1.35, acaso()), misturar(18, 84, acaso()) * (0.4 + resta * 0.6) * (ramos > 1 ? 1.7 : 1), g * 0.6, ramos - 1);
      }
    }
  };

  // Grão da terra: traços curtos de buril, mais ralos conforme afunda
  for (let i = 0; i < largura / 2.4; i++) {
    const y = acaso() ** 2.2 * 20;
    const x = acaso() * largura;
    const meio = (3 + acaso() * 13) * (1 - y / 27);
    const de = Math.max(0, x - meio);
    const ate = Math.min(largura, x + meio);
    trechos.push({ x: de, y: y + relevo(de), ax: ate, ay: y + relevo(ate), grossura: misturar(1.3, 0.5, y / 20), s: (x / largura) * 60 });
  }

  for (let i = 0; i < total; i++) {
    const lugar = beira + (i + 0.5 + (acaso() - 0.5) * 0.8) * vao;
    const borda = suavizar(0, 60, Math.min(lugar, largura - lugar));
    const idade = suavizar(livre, largura, lugar);
    const muda = mudas.get(i);
    const planta = muda
      ? arvore(sorteio(muda.semente), lugar, relevo(lugar), muda.alto, muda.nivel, [livre + 8, largura - 3])
      : broto(acaso, lugar, relevo(lugar), misturar(16, 30, idade) * misturar(0.6, 1.4, acaso()) * misturar(0.55, 1, borda));
    const { x } = planta;
    const y = relevo(x);
    plantas.push({ ...planta, atraso: (x / largura) * 0.42 + acaso() * 0.1 });

    // Muita raiz curta e pouca raiz funda, como no cerrado: o broto baixo já desceu metros
    const funda = i % 8 === 3 || !!muda;
    const sob = x > texto.de - 30 && x < texto.ate + 30;
    const alcance = (funda ? misturar(0.74, 1.15, acaso()) : 0.06 + 0.6 * acaso() ** 2.4) * (sob ? lage : fundo) * misturar(0.4, 1, borda);
    const tronco = muda ? muda.nivel : 0;
    const grosso = funda ? misturar(1.7, 2.6, acaso()) + tronco * 0.9 : misturar(0.6, 1.2, acaso());
    enraizar(x, y, 0, (acaso() - 0.5) * 0.7, alcance, grosso, funda ? 1 : 0);
    // Raízes de lado sustentam as árvores
    for (let n = 0; n < tronco; n++) {
      enraizar(x, y + 2, 0, (n % 2 ? 1 : -1) * misturar(0.7, 1.25, acaso()), alcance * misturar(0.5, 0.95, acaso()), grosso * misturar(0.5, 0.8, acaso()), 2);
    }
  }

  trechos.sort((a, b) => a.s - b.s);
  return { plantas, trechos, fundo: (trechos.at(-1)?.s ?? 0) + 1 };
}

/** Desenha as raízes do trecho `de` até a distância `ate`; devolve onde parou, para continuar dali */
export function cavar(ctx: CanvasRenderingContext2D, { trechos }: Campo, de: number, ate: number): number {
  let i = de;
  for (; i < trechos.length && trechos[i].s < ate; i++) {
    const t = trechos[i];
    ctx.lineWidth = t.grossura;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.ax, t.ay);
    ctx.stroke();
  }
  return i;
}

/** Tira tinta em vez de pôr: é o buril abrindo o papel */
function abrir(ctx: CanvasRenderingContext2D, grossura: number) {
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineWidth = grossura;
  ctx.stroke();
  ctx.globalCompositeOperation = "source-over";
}

function folhear(ctx: CanvasRenderingContext2D, { x, y, angulo }: Folha, l: number, aberta: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angulo * aberta);
  const w = l * 0.29;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-w * 1.3, -l * 0.3, -w * 1.15, -l * 0.72, 0, -l);
  ctx.bezierCurveTo(w * 1.15, -l * 0.72, w * 1.3, -l * 0.3, 0, 0);
  // O contorno aberto separa uma folha da outra
  abrir(ctx, l > 9 ? 1.8 : 1.3);
  ctx.fill();
  if (l > 7) {
    ctx.beginPath();
    ctx.moveTo(0, -l * 0.08);
    ctx.lineTo(0, -l * 0.88);
    if (l > 11) {
      // Meia folha hachurada: o lado da sombra
      for (const n of [0.2, 0.32, 0.44, 0.56, 0.68]) {
        ctx.moveTo(0, -l * n);
        ctx.lineTo(w * 1.1, -l * (n + 0.13));
      }
    }
    abrir(ctx, 0.75);
  }
  ctx.restore();
}

function engalhar(ctx: CanvasRenderingContext2D, g: Galho, frente: number, corpo: number) {
  const visivel = entre((frente - g.d) / g.passo, 0, g.pontos.length - 1);
  if (visivel <= 0) return;
  const pontos = g.pontos.slice(0, Math.floor(visivel) + 1);
  const resto = visivel % 1;
  if (resto > 0) {
    const a = g.pontos[Math.floor(visivel)];
    const b = g.pontos[Math.floor(visivel) + 1];
    pontos.push({ x: misturar(a.x, b.x, resto), y: misturar(a.y, b.y, resto) });
  }
  if (pontos.length < 2) return;
  const n = g.pontos.length - 1;
  const meia = (i: number) => (misturar(g.de, g.ate, i / n) * corpo * (g.d === 0 && i === 0 && g.de > 5 ? 1.35 : 1)) / 2;
  const borda = (lado: number) =>
    pontos.map((p, i) => {
      const a = pontos[Math.max(0, i - 1)];
      const b = pontos[Math.min(pontos.length - 1, i + 1)];
      const t = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return { x: p.x - ((b.y - a.y) / t) * meia(i) * lado, y: p.y + ((b.x - a.x) / t) * meia(i) * lado };
    });
  ctx.beginPath();
  for (const p of borda(1)) ctx.lineTo(p.x, p.y);
  for (const p of borda(-1).reverse()) ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.fill();

  if (g.de * corpo < 6) return;
  // Casca rachada: riscos ao longo do tronco, mais juntos no lado da sombra
  ctx.beginPath();
  for (const lado of g.de > 11 ? [-0.74, -0.5, -0.24, 0.08, 0.46] : [-0.5, 0.1]) {
    borda(lado).forEach((p, i) => {
      if ((i + Math.round(lado * 10)) % 3 === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
  }
  abrir(ctx, 0.8);
}

/** Desenha as plantas com `idade` de 0 (semente) a 1 (crescidas) */
export function brotar(ctx: CanvasRenderingContext2D, { plantas }: Campo, idade: number) {
  // Árvore atrás, broto na frente
  for (const arvores of [true, false]) {
    for (const p of plantas) {
      if (p.arvore !== arvores) continue;
      const q = entre(idade * 1.52 - p.atraso, 0, 1);
      if (q <= 0) continue;
      const frente = p.alcance * 1.3 * (1 - (1 - q) ** 2);
      const corpo = suavizar(-0.2, 1, q);
      for (const g of p.galhos) engalhar(ctx, g, frente, corpo);
      for (const f of p.folhas) {
        const aberta = suavizar(0, p.alcance * 0.29, frente - f.d);
        if (aberta > 0.04) folhear(ctx, f, f.tamanho * aberta, misturar(0.4, 1, aberta));
      }
    }
  }
}
