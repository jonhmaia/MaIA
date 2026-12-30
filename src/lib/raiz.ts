/**
 * Geometria da raiz que desce pela página: fios de gravura (fita de largura irregular
 * com entalhes que acompanham a fibra). Tudo é determinístico: a mesma página gera a mesma raiz.
 */

export type Ponto = { x: number; y: number };
type Entalhe = { i: number; n: number; u: number; du: number; w: number };
export type Fio = {
  pts: Ponto[];
  /** Normal em cada ponto */
  nor: Ponto[];
  /** Comprimento acumulado */
  s: number[];
  larguras: number[];
  entalhes: Entalhe[];
  total: number;
  /** Quanto a raiz principal precisa ter crescido para este fio brotar */
  brota: number;
  ritmo: number;
  /** Distância, a partir da ponta, em que o fio ainda está engrossando */
  engrossa: number;
};
export type Faixa = { topo: number; base: number };
export type Medidas = {
  largura: number;
  /** Espaço livre à esquerda do conteúdo */
  margem: number;
  /** Pé do pequizeiro na abertura */
  pe: Ponto;
  /** Escala da gravura da abertura */
  escala: number;
  /** Onde a raiz já precisa estar alinhada com a margem */
  alinhaEm: number;
  /** Limite de baixo para as raízes que se espalham na pedra */
  chao: number;
  /** Respiros entre seções, por onde passam as raízes laterais */
  respiros: Faixa[];
  /** Começo do chão da árvore branca, onde a raiz principal termina */
  solo: Ponto;
  /** Raiz fina que sai da ponta da árvore branca e desce pelos corredores livres de texto */
  fina: { de: Ponto; guias: (Faixa & { x: number; folga: number })[] };
  /** Relâmpago: de onde a raiz fina para até o horizonte da gravura do rodapé */
  raio: { de: Ponto; alvo: Ponto; corredor: [number, number]; livreEm: number };
};
/** Uma raiz que cresce com a leitura, entre as alturas `ini` e `fim` da página */
export type Haste = { tronco: Fio; custo: number[]; ini: number; fim: number };

const PASSO = 8;
const mistura = (a: number, b: number, k: number) => a + (b - a) * k;
const limita = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const suave = (k: number) => {
  const t = limita(k, 0, 1);
  return t * t * (3 - 2 * t);
};

const semear = (semente: number) => {
  let a = (semente * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const acaso = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Ruído suave entre -1 e 1 */
const onda = (t: number, k: number) => {
  const i = Math.floor(t);
  return mistura(acaso(i + k * 57.3), acaso(i + 1 + k * 57.3), suave(t - i)) * 2 - 1;
};

function fiar(
  pts: Ponto[],
  largura: (s: number, total: number) => number,
  brota: number,
  semente: number,
  fim: number,
  engrossa: number,
): Fio {
  const r = semear(semente);
  const s = [0];
  for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const total = s[s.length - 1];
  const nor = pts.map((_, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const m = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: -(b.y - a.y) / m, y: (b.x - a.x) / m };
  });
  const larguras = s.map((q) => largura(q, total) * (1 + 0.13 * onda(q / 26, semente) + 0.08 * onda(q / 9, semente + 3)));

  const entalhes: Entalhe[] = [];
  for (let i = 0; i < pts.length - 3; i++) {
    const w = larguras[i];
    if (w < 4) continue;
    // Mais tinta tirada do lado de baixo, como se a luz viesse da lua
    for (let q = w * 0.085; q > 0; q--) {
      if (r() > q) continue;
      entalhes.push({
        i,
        n: Math.min(2 + Math.floor(r() * r() * 9), pts.length - 1 - i),
        u: r() ** 0.62 * 0.98 - 0.44,
        du: (r() - 0.5) * 0.16,
        w: (0.8 + w * 0.045) * (0.6 + r() * 0.7),
      });
    }
  }
  // Perto do fim da página o fio acelera para terminar junto com ela
  const ritmo = Math.max(1.15, (total + engrossa) / Math.max(80, fim - brota - 30));
  return { pts, nor, s, larguras, entalhes, total, brota, ritmo, engrossa };
}

/** Ruído em ziguezague entre -1 e 1 */
const quina = (t: number, k: number) => {
  const i = Math.floor(t);
  return mistura(acaso(i + k * 57.3), acaso(i + 1 + k * 57.3), t - i) * 2 - 1;
};

function erguer(tronco: Fio, ini: number, fim: number): Haste {
  let c = 0;
  // Andar de lado também gasta leitura, para a ponta não disparar nas curvas
  const custo = tronco.pts.map((p, i) => {
    if (i) c += Math.max(0, p.y - tronco.pts[i - 1].y) + Math.abs(p.x - tronco.pts[i - 1].x) * 0.4;
    return c;
  });
  return { tronco, custo, ini, fim };
}

/** Quanto a haste cresceu com a leitura na altura `y` da página */
export function crescida({ tronco, custo, ini, fim }: Haste, y: number) {
  const n = custo.length - 1;
  const meta = limita((y - ini) / Math.max(1, fim - ini), 0, 1) * custo[n];
  if (meta >= custo[n]) return tronco.total;
  let a = 0;
  let b = n;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (custo[m] <= meta) a = m;
    else b = m;
  }
  return mistura(tronco.s[a], tronco.s[b], (meta - custo[a]) / Math.max(0.01, custo[b] - custo[a]));
}

/** Linha quebrada de relâmpago: parte o segmento ao meio e desloca, até sobrar trecho curto */
function quebrar(a: Ponto, b: Ponto, r: () => number, desvio: number, minimo: number): Ponto[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.hypot(dx, dy) < minimo) return [a, b];
  const k = 0.38 + r() * 0.24;
  const d = (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.65) * desvio;
  const meio = { x: a.x + dx * k - dy * d, y: a.y + dy * k + dx * d };
  return [...quebrar(a, meio, r, desvio, minimo).slice(0, -1), ...quebrar(meio, b, r, desvio, minimo)];
}

/** Caminho orgânico: anda em passos, torce um pouco e procura a direção-alvo */
function andar(
  de: Ponto,
  angulo: number,
  comprimento: number,
  torce: number,
  r: () => number,
  alvo: (p: Ponto, andado: number) => { a: number; forca: number },
): Ponto[] {
  const pts = [de];
  let { x, y } = de;
  let a = angulo;
  let da = 0;
  for (let q = 0; q < comprimento; q += PASSO * 0.8) {
    const t = alvo({ x, y }, q);
    da = da * 0.7 + (r() + r() + r() - 1.5) * torce;
    a += da + (t.a - a) * t.forca;
    x += Math.cos(a) * PASSO * 0.8;
    y += Math.sin(a) * PASSO * 0.8;
    pts.push({ x, y });
  }
  return pts;
}

/** Comprime o desvio a partir do primeiro ponto para o caminho caber entre os limites, sem achatar */
function caber(pts: Ponto[], eixo: "x" | "y", min: number, max: number): Ponto[] {
  const zero = pts[0][eixo];
  const valores = pts.map((p) => p[eixo]);
  const alto = Math.max(...valores);
  const baixo = Math.min(...valores);
  const sobe = alto > Math.max(max, zero) ? Math.max(0, max - zero) / (alto - zero) : 1;
  const desce = baixo < Math.min(min, zero) ? Math.max(0, zero - min) / (zero - baixo) : 1;
  return pts.map((p) => ({ ...p, [eixo]: zero + (p[eixo] - zero) * (p[eixo] > zero ? sobe : desce) }));
}

export function plantar(m: Medidas) {
  const { margem, pe, solo: fim, largura } = m;
  const grossa = limita(margem * 0.24, 8, 34);
  const centro = margem / 2;
  const jogo = limita(margem * 0.2, 4, 44);
  const curva = Math.min(70, margem * 0.8);
  const vira = fim.y - curva;

  // Raiz principal: do pé da árvore até a margem, margem abaixo, e o chão da árvore branca
  const principal: Ponto[] = [];
  for (let y = pe.y; y < vira; y += PASSO) {
    const k = suave((y - pe.y) / Math.max(120, m.alinhaEm - pe.y));
    principal.push({
      x: mistura(pe.x, centro, k) + jogo * (0.75 * onda(y / 210, 1) + 0.25 * onda(y / 66, 2)) * suave((y - pe.y) / 90),
      y,
    });
  }
  const saida = principal[principal.length - 1];
  const reta = fim.x - saida.x;
  const treme = Math.min(4, curva * 0.06);
  const passos = Math.round((reta + curva * 0.6) / PASSO);
  for (let i = 1; i <= passos; i++) {
    const k = i / passos;
    // Quarto de volta e depois quase reta até o ponto
    const desce = 1 - (1 - Math.min(1, (k * reta) / (curva * 1.3))) ** 2.4;
    principal.push({
      x: saida.x + reta * k ** 1.25,
      y: mistura(saida.y, fim.y, desce) + treme * onda(i / 7, 5) * suave((1 - k) * 5) * suave(k * 5),
    });
  }

  let s = 0;
  const sDe = principal.map((p, i) => (i ? (s += Math.hypot(p.x - principal[i - 1].x, p.y - principal[i - 1].y)) : 0));
  const total = s;
  const iVira = principal.indexOf(saida);
  const indiceEm = (y: number) => limita(Math.round((y - pe.y) / PASSO), 0, iVira);

  // Começa como um veio da casca e engrossa ao tocar a pedra
  const nasce = (q: number) => mistura(0.12, 1, suave(q / (74 * m.escala)));
  const fios: Fio[] = [];
  const tronco = fiar(
    principal,
    (q) => {
      const corpo = mistura(grossa, grossa * 0.62, q / total) * nasce(q);
      return mistura(2, corpo, suave((total - q) / Math.min(520, total * 0.2)));
    },
    0,
    7,
    total,
    560,
  );

  const ramificar = (
    pai: Fio,
    r: () => number,
    semente: number,
    quantos: number,
    w: number,
    alvo: Parameters<typeof andar>[5],
    abre: number,
    conter: (pts: Ponto[]) => Ponto[] = (pts) => pts,
    soPara = 0,
  ) => {
    for (let c = 0; c < quantos; c++) {
      const i = Math.floor((pai.pts.length - 2) * (0.2 + (0.68 * (c + r() * 0.8)) / quantos));
      const p = pai.pts[i];
      const q = pai.pts[i + 1];
      const lado = soPara || (c % 2 ? 1 : -1);
      const a = Math.atan2(q.y - p.y, q.x - p.x) + lado * abre * (0.7 + r() * 0.6);
      const pts = andar(p, a, pai.total * (0.22 + r() * 0.24), 0.1, r, alvo);
      const brota = pai.brota + pai.s[i] / pai.ritmo;
      fios.push(fiar(conter(pts), (z, t) => mistura(w, 0.7, (z / t) ** 0.8), brota, semente + c * 13, total, Math.min(160, pai.total * 0.4)));
    }
  };

  // Raízes que agarram a pedra, logo abaixo do tronco
  for (const [k, dx, a0, comp] of [
    [1, 24, 1.05, 330],
    [2, -32, 1.95, 230],
    [3, 42, 0.8, 250],
  ] as const) {
    const r = semear(900 + k);
    const de = { x: pe.x + dx * m.escala, y: pe.y + (k === 3 ? 12 : 4) * m.escala };
    // A pedra é quase plana até a quina, a uns 270px do tronco, e depois despenca
    const quina = pe.x + (k === 1 ? 190 : 262) * m.escala;
    const alvo = (q: Ponto) => (dx < 0 ? { a: 1.9, forca: 0.05 } : q.x < quina ? { a: 0.3, forca: 0.14 } : { a: 1.35, forca: 0.09 });
    const conter = (q: Ponto[]) => caber(q, "y", 0, m.chao);
    const pts = conter(andar(de, a0, comp * m.escala, 0.12, r, alvo));
    const f = fiar(pts, (z, t) => mistura(grossa * 0.6, 0.8, (z / t) ** 0.8) * nasce(z), k * 14, 900 + k, total, 150);
    ramificar(f, r, 940 + k * 40, 3, grossa * 0.2, () => ({ a: dx < 0 ? 1.9 : 1.2, forca: 0.09 }), 0.6, conter, dx < 0 ? 0 : 1);
    fios.push(f);
  }

  // Radículas: ficam sempre dentro da margem, sem encostar no texto
  const parede = margem - Math.max(6, margem * 0.1);
  const celula = limita(margem * 0.62, 38, 96);
  for (let c = Math.ceil((pe.y + 90) / celula); c * celula < vira - 40; c++) {
    const r = semear(c + 17);
    if (r() < 0.22) continue;
    const i = indiceEm((c + r() * 0.8) * celula);
    const p = principal[i];
    const dir = r() < 0.5 ? 1 : -1;
    const vao = dir > 0 ? parede - p.x : p.x + 12;
    const comp = limita(vao * 1.9, 26, 250) * (0.45 + r() * 0.95);
    const alvo = () => ({ a: Math.PI / 2 - dir * 0.25, forca: 0.06 });
    const conter = (q: Ponto[]) => caber(q, "x", -40, parede);
    const pts = conter(andar(p, Math.PI / 2 - dir * (0.55 + r() * 0.6), comp, 0.13, r, alvo));
    const w = grossa * (0.2 + r() * 0.18);
    const f = fiar(pts, (z, t) => mistura(w, 0.7, (z / t) ** 0.8), sDe[i], c + 17, total, Math.min(240, comp));
    if (comp > 56) ramificar(f, r, c * 31 + 5000, comp > 120 ? 3 : 1, Math.max(1.1, w * 0.45), alvo, 0.6, conter);
    fios.push(f);
  }

  // Raízes laterais: cruzam a página nos respiros entre as seções
  m.respiros.forEach((faixa, n) => {
    const alto = faixa.base - faixa.topo;
    if (alto < 54) return;
    const r = semear(n + 301);
    const i = indiceEm(faixa.topo + alto * 0.16);
    const p = principal[i];
    const meio = faixa.topo + alto * 0.48;
    const comp = largura * (largura > 860 ? 0.24 + r() * 0.2 : 0.46 + r() * 0.24);
    const alvo = (q: Ponto) => ({ a: limita(((meio - q.y) / alto) * 2.6, -0.7, 0.7), forca: 0.1 });
    const dentro = (q: Ponto[]) => caber(q, "y", faixa.topo + 12, faixa.base - 22);
    const pts = dentro(andar(p, limita(alto / 170, 0.35, 0.85), comp, 0.1, r, alvo));
    const w = grossa * 0.5;
    const f = fiar(pts, (z, t) => mistura(w, 0.8, (z / t) ** 0.75), sDe[i], n + 301, total, 260);
    ramificar(f, r, n * 71 + 9000, largura > 860 ? 7 : 4, Math.max(1.3, w * 0.36), alvo, 0.5, dentro);
    fios.push(f);
  });

  const principalEmPe = erguer(tronco, pe.y, fim.y + 50);
  const fina = afinar(m);
  return {
    hastes: [principalEmPe, fina.haste] as const,
    /** Fios de cada etapa, na ordem de desenho: raiz principal, raiz fina, relâmpago */
    etapas: [[...fios, tronco], [...fina.fios, fina.haste.tronco], cair(m)] as const,
  };
}

/** Raiz fina: orgânica ao sair da árvore branca, cada vez mais angulosa perto do rodapé */
function afinar({ fina: { de, guias }, raio, largura }: Medidas) {
  const fio = largura > 860 ? 3 : 2.4;
  const nos = [
    { y: de.y, x: de.x },
    ...guias.flatMap((g) => [
      { y: g.topo - 6, x: g.x },
      { y: g.base + 6, x: g.x },
    ]),
    { y: raio.de.y, x: raio.de.x },
  ];
  const eixo = (y: number) => {
    const i = Math.max(1, nos.findIndex((n) => n.y >= y));
    const a = nos[i - 1];
    const b = nos[i];
    return mistura(a.x, b.x, suave((y - a.y) / Math.max(1, b.y - a.y)));
  };
  const folgaEm = (y: number) => guias.find((g) => y > g.topo - 30 && y < g.base + 30)?.folga ?? 0;
  const estreita = Math.min(...guias.map((g) => g.folga));
  const jogo = Math.min(20, estreita * 0.5);
  const eletrica = (y: number) => suave(((y - de.y) / (raio.de.y - de.y)) * 1.5 - 0.42);

  const pts: Ponto[] = [];
  for (let y = de.y; y < raio.de.y; y += 6) {
    const k = eletrica(y);
    const raiz = 0.7 * onda(y / 92, 11) + 0.3 * onda(y / 31, 12);
    const farpa = 0.8 * quina(y / 47, 13) + 0.45 * quina(y / 17, 14);
    pts.push({ x: eixo(y) + jogo * mistura(raiz, farpa, k) * suave((y - de.y) / 70) * suave((raio.de.y - y) / 40), y });
  }
  pts.push(raio.de);
  const tronco = fiar(pts, (q) => mistura(1.6, fio, suave(q / 150)), 0, 71, Infinity, 180);

  const fios: Fio[] = [];
  for (let c = 1; c * 88 < raio.de.y - de.y - 70; c++) {
    const r = semear(c + 1300);
    if (r() < 0.3) continue;
    const i = Math.min(pts.length - 2, Math.round(((c + r() * 0.7) * 88) / 6));
    const p = pts[i];
    const k = eletrica(p.y);
    const folga = folgaEm(p.y) || (largura > 860 ? 96 : 60);
    const dir = r() < 0.5 ? 1 : -1;
    const comp = Math.min(84, folga * 1.1) * (0.4 + r() * 0.6);
    const a = Math.PI / 2 - dir * (0.5 + r() * 0.5);
    const solta =
      k > 0.5
        ? quebrar(p, { x: p.x + Math.cos(a) * comp, y: p.y + Math.sin(a) * comp }, r, 0.22, 13)
        : andar(p, a, comp, 0.13, r, () => ({ a: Math.PI / 2 - dir * 0.3, forca: 0.06 }));
    const ramo = caber(solta, "x", p.x - folga, Math.min(p.x + folga, largura - 3));
    fios.push(fiar(ramo, (z, t) => mistura(fio * 0.55, 0.6, z / t), tronco.s[i], c + 1300, Infinity, 60));
  }
  return { haste: erguer(tronco, de.y, raio.de.y), fios };
}

/** Relâmpago: tronco quebrado até o horizonte e forquilhas que só se abrem depois do texto */
function cair({ raio: { de, alvo, corredor, livreEm }, largura }: Medidas) {
  const r = semear(2041);
  const cheio = largura > 860 ? 3.4 : 2.8;
  const alcance = limita(largura / 1440, 0.5, 1.4);
  const [esq, dir] = corredor;
  const aperto = (dir - esq) * 0.18;
  const caminho = caber(quebrar({ x: de.x, y: de.y - 4 }, alvo, r, 0.15, 20), "x", esq + aperto, dir - aperto);
  const tronco = fiar(caminho, (z, t) => mistura(cheio, 1.6, z / t), 0, 2041, Infinity, 24);
  const fios: Fio[] = [];

  const abrir = (pai: Fio, i: number, lado: number, angulo: number, comp: number, w: number, nivel: number) => {
    const p = pai.pts[i];
    const a = Math.PI / 2 - lado * angulo;
    const fim = { x: p.x + Math.cos(a) * comp, y: Math.min(alvo.y - 3, p.y + Math.sin(a) * comp) };
    const noTexto = p.y < livreEm;
    const pts = caber(quebrar(p, fim, r, 0.19, 14), "x", noTexto ? esq : 4, noTexto ? dir : largura - 4);
    const f = fiar(pts, (z, t) => mistura(w, 0.6, z / t), pai.brota + pai.s[i], 2100 + fios.length, Infinity, 20);
    fios.push(f);
    if (nivel > 1 || f.pts.length < 5) return;
    for (const k of [0.34, 0.66]) {
      const j = Math.round((f.pts.length - 2) * (k + (r() - 0.5) * 0.2));
      // As filhas caem para fora, sem voltar para o tronco
      abrir(f, j, lado, limita(angulo * (k < 0.5 ? 0.45 : 1.25), 0.2, 1.45), comp * (0.28 + r() * 0.22), w * 0.62, nivel + 1);
    }
  };

  const noTexto = tronco.pts.filter((p) => p.y < livreEm - 20).length;
  for (let c = 0; c < 3 && noTexto > 8; c++) {
    const i = Math.round(noTexto * (0.2 + c * 0.27 + r() * 0.08));
    abrir(tronco, i, c % 2 ? -1 : 1, 0.4 + r() * 0.35, 46 + r() * 40, cheio * 0.42, 1);
  }
  const livres = tronco.pts.length - 2 - noTexto;
  const quantas = largura > 860 ? 6 : 4;
  for (let c = 0; c < quantas; c++) {
    const i = noTexto + Math.round(livres * (0.04 + (0.74 * (c + r() * 0.5)) / quantas));
    const p = tronco.pts[i];
    const encostado = largura - p.x < 90 * alcance;
    abrir(tronco, i, encostado || c % 2 ? -1 : 1, 0.75 + r() * 0.5, (130 + r() * 130) * alcance, cheio * 0.52, 0);
  }
  return [...fios, tronco];
}

const n1 = (v: number) => Math.round(v * 10) / 10;

/** Posição da ponta com o fio crescido até `g` */
export function ponta(f: Fio, g: number): Ponto {
  let a = 0;
  let b = f.s.length - 1;
  while (b - a > 1) {
    const c = (a + b) >> 1;
    if (f.s[c] <= g) a = c;
    else b = c;
  }
  const k = limita((g - f.s[a]) / Math.max(0.01, f.s[b] - f.s[a]), 0, 1);
  return { x: mistura(f.pts[a].x, f.pts[b].x, k), y: mistura(f.pts[a].y, f.pts[b].y, k) };
}

/** Desenha o trecho [de, ate] do fio crescido até `g`: corpo em tinta e entalhes em papel */
export function gravar(f: Fio, de: number, ate: number, g: number, engrossa = f.engrossa) {
  const w = (i: number) => f.larguras[i] * Math.min(1, Math.max(0, g - f.s[i]) / engrossa) ** 0.62;
  let ida = "";
  let volta = "";
  let i = de;
  for (; i <= ate && f.s[i] < g; i++) {
    const p = f.pts[i];
    const n = f.nor[i];
    const h = w(i) / 2;
    ida += `${ida ? "L" : "M"}${n1(p.x + n.x * h)} ${n1(p.y + n.y * h)}`;
    volta = `L${n1(p.x - n.x * h)} ${n1(p.y - n.y * h)}${volta}`;
  }
  if (!ida) return { corpo: "", entalhes: "" };
  if (i <= ate) {
    const p = ponta(f, g);
    ida += `L${n1(p.x)} ${n1(p.y)}`;
  }

  let entalhes = "";
  for (const e of f.entalhes) {
    if (e.i < de || e.i >= ate || f.s[e.i + e.n] > g) continue;
    let a = "";
    let b = "";
    for (let k = 0; k <= e.n; k++) {
      const j = e.i + k;
      const lw = w(j);
      const h = (Math.min(e.w, lw * 0.3) * Math.sin((Math.PI * (k + 0.35)) / (e.n + 0.7))) / 2;
      const d = (e.u + (e.du * k) / e.n) * lw;
      const p = f.pts[j];
      const n = f.nor[j];
      a += `${a ? "L" : "M"}${n1(p.x + n.x * (d + h))} ${n1(p.y + n.y * (d + h))}`;
      b = `L${n1(p.x + n.x * (d - h))} ${n1(p.y + n.y * (d - h))}${b}`;
    }
    entalhes += `${a}${b}Z`;
  }
  return { corpo: `${ida}${volta}Z`, entalhes };
}
