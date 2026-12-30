"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { crescida, gravar, plantar, ponta, suave, type Faixa, type Fio, type Medidas } from "@/lib/raiz";

const SVG = "http://www.w3.org/2000/svg";
/** Altura da janela em que a ponta da raiz acompanha a leitura */
const LEITURA = 0.8;
/** Pontos por trecho: só os trechos perto da ponta são redesenhados */
const TRECHO = 22;
/** Etapas da planta: raiz principal, raiz fina da árvore branca e relâmpago */
const RAIO = 2;

type Peca = { fio: Fio; de: number; ate: number; corpos: SVGPathElement[]; entalhes: SVGPathElement[] };

/** Posição na página, sem contar os deslocamentos das animações de entrada */
function posicao(el: HTMLElement, pagina: HTMLElement): { x: number; y: number } {
  let x = 0;
  let y = 0;
  for (let e: HTMLElement | null = el; e && e !== pagina; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { x, y };
}

function conteudo(secao: HTMLElement, pagina: HTMLElement): Faixa {
  const faixa = { topo: Infinity, base: -Infinity };
  secao.querySelectorAll<HTMLElement>(":scope > .shell > *").forEach((el) => {
    if (!el.offsetHeight) return;
    const css = getComputedStyle(el);
    const { y } = posicao(el, pagina);
    faixa.topo = Math.min(faixa.topo, y + parseFloat(css.paddingTop));
    faixa.base = Math.max(faixa.base, y + el.offsetHeight - parseFloat(css.paddingBottom));
  });
  return faixa;
}

/** Maior espaço vertical livre de texto e campos entre as colunas da seção */
function corredor(secao: HTMLElement, zero: number): [number, number] {
  const cheios: [number, number][] = [];
  const guardar = (q: DOMRect) => q.width > 2 && cheios.push([q.left - zero, q.right - zero]);
  const textos = document.createTreeWalker(secao, NodeFilter.SHOW_TEXT);
  const trecho = document.createRange();
  while (textos.nextNode()) {
    if (!textos.currentNode.textContent?.trim()) continue;
    trecho.selectNodeContents(textos.currentNode);
    [...trecho.getClientRects()].forEach(guardar);
  }
  secao.querySelectorAll("input, textarea, button, .wordmark").forEach((el) => guardar(el.getBoundingClientRect()));
  cheios.sort((a, b) => a[0] - b[0]);

  let melhor: [number, number] = [0, 0];
  let ate = cheios[0]?.[1] ?? 0;
  for (const [de, fim] of cheios) {
    if (de - ate > melhor[1] - melhor[0]) melhor = [ate, de];
    ate = Math.max(ate, fim);
  }
  return melhor;
}

function medir(pagina: HTMLElement) {
  const achar = (s: string) => pagina.querySelector<HTMLElement>(s);
  const secoes = [...pagina.querySelectorAll<HTMLElement>("main > section")];
  const cena = achar(".cena");
  const gravura = achar(".cenaGravura");
  const metodo = achar(".metodo");
  const arvore = achar(".metodoRaiz");
  const rodape = achar(".rodape");
  const assinatura = achar(".rodapeBase");
  const vereda = achar(".rodapeCena");
  const coluna = secoes[1]?.querySelector<HTMLElement>(".shell");
  if (!cena || !gravura || !metodo || !arvore || !rodape || !assinatura || !vereda || !coluna) return null;

  const largura = pagina.offsetWidth;
  const altura = pagina.offsetHeight;
  const zero = pagina.getBoundingClientRect().left;
  const celular = window.matchMedia("(max-width: 860px)").matches;
  const fundoDe = (el: HTMLElement) => posicao(el, pagina).y + el.offsetHeight;

  // Pé do pequizeiro: posição na gravura (1920x1080, ou 1000x1080 no celular) convertida para a tela
  const escala = Math.max(cena.offsetWidth / (celular ? 1000 : 1920), cena.offsetHeight / 1080);
  const [px, py] = getComputedStyle(gravura).backgroundPosition.split(" ").map(parseFloat);
  const topoCena = posicao(cena, pagina).y;
  const pe = {
    x: 116 * escala + px,
    y: topoCena + 700 * escala + ((cena.offsetHeight - 1080 * escala) * py) / 100,
  };

  const blocos = secoes.map((s) => conteudo(s, pagina));
  const fimCena = topoCena + cena.offsetHeight;
  // No celular o título fica logo abaixo da pedra; no desktop, ao lado
  const titulo = blocos[0].topo > pe.y ? blocos[0].topo : Infinity;
  const iMetodo = secoes.indexOf(metodo);
  const respiros = blocos.slice(0, iMetodo).map((b, i) => ({
    topo: i === 0 ? Math.max(b.base, fimCena - 30) : b.base,
    base: blocos[i + 1].topo,
  }));

  // Árvore branca (raiz.webp, 760x1560): começo do chão e ponta da raiz mais funda
  const arte = posicao(arvore, pagina);
  const naArte = (x: number, y: number) => ({
    x: arte.x + (x / 760) * arvore.offsetWidth,
    y: arte.y + (y / 1560) * arvore.offsetHeight,
  });

  // A raiz fina passa entre as colunas; sem corredor, desce pela margem direita
  const abaixo = [
    ...secoes.slice(iMetodo + 1).map((s, i) => ({ el: s, ...blocos[iMetodo + 1 + i] })),
    { el: rodape, topo: posicao(rodape, pagina).y, base: fundoDe(assinatura) },
  ];
  const vaos = abaixo.map((s) => corredor(s.el, zero));
  const entreColunas = vaos.every(([a, b]) => b - a >= 56);
  const margemDireita = largura - (posicao(coluna, pagina).x + coluna.offsetWidth);
  const guias = abaixo.map(({ topo, base }, i) => {
    const [a, b] = vaos[i];
    return entreColunas
      ? { topo, base, x: (a + b) / 2, folga: Math.min(58, (b - a) / 2 - 12) }
      : { topo, base, x: largura - margemDireita / 2, folga: margemDireita / 2 - 2 };
  });
  const noRodape = guias[guias.length - 1];
  const vaoRodape = vaos[vaos.length - 1];

  // Horizonte entre as duas chapadas na gravura espelhada do rodapé (1920x1080, presa embaixo)
  const escalaVereda = (celular ? Math.max(largura, 747) : largura) / 1920;
  const topoVereda = posicao(vereda, pagina).y;
  const alvo = {
    // Sem corredor o raio vem da margem direita: em janela média, cai no morro mais perto dela
    x: (1920 - (!entreColunas && largura > 560 ? 640 : 1035)) * escalaVereda,
    y: topoVereda + vereda.offsetHeight - (1080 - 812) * escalaVereda,
  };

  // Debaixo da terra é sempre noite: cada zona usa a tinta da seção que atravessa
  const a = posicao(metodo, pagina).y;
  const b = fundoDe(metodo);
  const medidas: Medidas = {
    largura,
    margem: posicao(coluna, pagina).x,
    pe,
    escala,
    alinhaEm: Math.min(fimCena + 90, titulo - 4),
    chao: titulo - 14,
    respiros,
    solo: naArte(34, 392),
    fina: { de: naArte(587, 1546), guias: entreColunas ? guias.slice(0, -1) : guias },
    raio: {
      de: { x: noRodape.x, y: entreColunas ? noRodape.topo + 8 : noRodape.base + 10 },
      alvo,
      corredor: entreColunas ? [vaoRodape[0] + 12, vaoRodape[1] - 12] : [alvo.x - 60, largura - 4],
      livreEm: noRodape.base,
    },
  };
  // O relâmpago só cai quando a gravura do rodapé já está à vista
  const fimDaLeitura = altura - window.innerHeight * (1 - LEITURA);
  const gatilho = Math.min(topoVereda + vereda.offsetHeight * 0.3, fimDaLeitura - 60);
  return {
    medidas,
    gatilho,
    vereda,
    zonas: [
      { topo: 0, base: a, classe: "raizZona" },
      { topo: a, base: b, classe: "raizZona raizNoite" },
      { topo: b, base: altura, classe: "raizZona" },
    ],
  };
}

/**
 * Raízes profundas. A raiz nasce no pé do pequizeiro e desce pela margem até o chão da árvore
 * branca; da ponta dela sai um fio que segue até o rodapé e cai na gravura como relâmpago.
 */
export default function RaizProfunda() {
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const alvo = caixa.current;
    const pagina = alvo?.parentElement;
    if (!alvo || !pagina) return;

    const celular = window.matchMedia("(max-width: 860px)");
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /** Quanto cada etapa cresceu, em px */
    const estado = [{ px: 0 }, { px: 0 }, { px: 0 }];
    let lugar: ReturnType<typeof medir> = null;
    let planta: ReturnType<typeof plantar> | null = null;
    let pecas: Peca[][] = [[], [], []];
    let coifas: SVGCircleElement[][] = [[], []];
    let fundo = 0;
    let caiu = parado;
    let quadro = 0;
    let apagar = 0;

    const pintar = (etapa: number) => {
      if (!planta || !lugar || (celular.matches && etapa === 0)) return;
      const cresceu = estado[etapa].px;
      const haste = planta.hastes[etapa]?.tronco;

      pecas[etapa] = pecas[etapa].filter((p) => {
        const { fio } = p;
        const g = parado ? Infinity : fio === haste ? cresceu : (cresceu - fio.brota) * fio.ritmo;
        if (g <= fio.s[p.de]) return true;
        // Perto do fim a ponta encorpa, em vez de parar pela metade
        const engrossa = fio === haste ? fio.engrossa * (1 - 0.8 * suave((g - fio.total + 400) / 400)) : fio.engrossa;
        const d = gravar(fio, p.de, p.ate, g, engrossa);
        p.corpos.forEach((el) => el.setAttribute("d", d.corpo));
        p.entalhes.forEach((el) => el.setAttribute("d", d.entalhes));
        return g < fio.s[p.ate] + fio.engrossa;
      });

      if (!haste) return;
      const { x, y } = ponta(haste, cresceu);
      const raio = Math.min(4, 2.4 + lugar.medidas.margem / 80);
      // O ponto vermelhão da raiz fina some quando ela vira relâmpago
      const r = cresceu < 1 || (etapa === 1 && caiu) ? 0 : etapa === 1 ? raio * 0.75 : raio;
      coifas[etapa].forEach((c) => {
        c.setAttribute("cx", x.toFixed(1));
        c.setAttribute("cy", y.toFixed(1));
        c.setAttribute("r", r.toFixed(2));
      });
    };
    const crescer = (etapa: number, px: number, duration: number, ease: string) =>
      gsap.to(estado[etapa], { px, duration, ease, overwrite: true, onUpdate: pintar, onUpdateParams: [etapa] });

    const completo = (etapa: number) => {
      if (!planta) return 0;
      const haste = planta.hastes[etapa]?.tronco;
      // O tronco cresce 1 para 1; os ramos, no ritmo deles a partir de onde brotam
      return Math.max(
        ...planta.etapas[etapa].map((f) => (f === haste ? f.total + f.engrossa : f.brota + (f.total + f.engrossa) / f.ritmo)),
      );
    };

    const metas = () => {
      if (!planta) return [0, 0];
      const [principal, fina] = planta.hastes;
      const principalMeta = celular.matches ? 0 : parado ? principal.tronco.total : crescida(principal, fundo);
      if (parado) return [principalMeta, fina.tronco.total];
      return [principalMeta, caiu ? completo(1) : crescida(fina, fundo)];
    };

    const relampejar = () => {
      if (caiu || !lugar || fundo < lugar.gatilho) return;
      caiu = true;
      const { vereda } = lugar;
      const fina = completo(1);
      // Se a leitura chegou de um salto, o fio alcança o rodapé antes de o raio cair
      crescer(1, fina, Math.min(0.5, 0.05 + (fina - estado[1].px) / 4000), "power1.in").then(() => {
        if (!alvo.isConnected) return;
        crescer(RAIO, completo(RAIO), 0.2, "none");
        alvo.classList.add("raizCaiu");
        vereda.classList.add("rodapeClarao");
        apagar = window.setTimeout(() => {
          alvo.classList.remove("raizCaiu");
          vereda.classList.remove("rodapeClarao");
        }, 1100);
      });
    };

    const ler = () => {
      const y = window.scrollY + window.innerHeight * LEITURA;
      if (y <= fundo) return; // raiz não encolhe
      fundo = y;
      metas().forEach((px, etapa) => {
        if (px > estado[etapa].px && !(etapa === 1 && caiu)) crescer(etapa, px, 0.7, "power2.out");
      });
      relampejar();
    };

    const montar = () => {
      lugar = medir(pagina);
      if (!lugar) return;
      planta = plantar(lugar.medidas);
      const { hastes, etapas } = planta;
      const { largura } = lugar.medidas;

      const soFina = celular.matches;
      pecas = etapas.map((fios, etapa) =>
        soFina && etapa === 0
          ? []
          : fios.flatMap((fio) => {
              const passo = fio === hastes[etapa]?.tronco ? TRECHO : fio.pts.length;
              const lista: Peca[] = [];
              for (let de = 0; de < fio.pts.length - 1; de += passo) {
                lista.push({ fio, de, ate: Math.min(fio.pts.length - 1, de + passo + 1), corpos: [], entalhes: [] });
              }
              return lista;
            }),
      );

      // No celular só existe a raiz da árvore branca até o rodapé: sem zona acima de .metodo
      const zonas = soFina ? lugar.zonas.slice(1) : lugar.zonas;
      coifas = [[], []];
      alvo.replaceChildren(
        ...zonas.map((z) => {
          const svg = document.createElementNS(SVG, "svg");
          svg.setAttribute("class", z.classe);
          svg.setAttribute("viewBox", `0 ${z.topo} ${largura} ${z.base - z.topo}`);
          svg.setAttribute("style", `top:${z.topo}px;width:${largura}px;height:${z.base - z.topo}px`);

          const riscar = (lista: SVGPathElement[], classe: string) => {
            const el = document.createElementNS(SVG, "path");
            el.setAttribute("class", classe);
            lista.push(el);
            svg.append(el);
          };
          const naZona = ({ fio, de, ate }: Peca) => {
            const ys = fio.pts.slice(de, ate + 1).map((p) => p.y);
            return Math.max(...ys) + 24 >= z.topo && Math.min(...ys) - 24 <= z.base;
          };
          // A folga do relâmpago fica por baixo de tudo, para não cortar a emenda com a raiz fina
          pecas[RAIO].filter(naZona).forEach((p) => riscar(p.corpos, "raizFolga"));
          etapas.forEach((_, etapa) => {
            const corpo = etapa === RAIO ? "raizCorpo raizRaio" : "raizCorpo";
            const tronco = hastes[etapa]?.tronco;
            const destas = pecas[etapa].filter(naZona);
            // Relâmpago e troncos vão em camadas inteiras, para não aparecer emenda entre os trechos
            const camadas = destas.filter((p) => p.fio === tronco || etapa === RAIO);
            for (const p of destas) {
              if (camadas.includes(p)) continue;
              riscar(p.corpos, "raizFolga");
              riscar(p.corpos, corpo);
              riscar(p.entalhes, "raizEntalhe");
            }
            if (etapa !== RAIO) camadas.forEach((p) => riscar(p.corpos, "raizFolga"));
            camadas.forEach((p) => riscar(p.corpos, corpo));
            camadas.forEach((p) => riscar(p.entalhes, "raizEntalhe"));
          });
          coifas.forEach((lista) => {
            const coifa = document.createElementNS(SVG, "circle");
            lista.push(coifa);
            svg.append(coifa);
          });
          return svg;
        }),
      );
    };

    const assentar = () => {
      [...metas(), caiu ? completo(RAIO) : 0].forEach((px, etapa) => {
        estado[etapa].px = px;
        pintar(etapa);
      });
    };

    const remontar = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        gsap.killTweensOf(estado);
        montar();
        assentar();
      });
    };

    montar();
    if (parado) {
      assentar();
    } else {
      // Ao recarregar no meio da página, só o último trecho cresce de novo
      fundo = window.scrollY + window.innerHeight * LEITURA - 500;
      assentar();
      ler();
      window.addEventListener("scroll", ler, { passive: true });
    }

    let antes = `${pagina.offsetWidth}x${pagina.offsetHeight}`;
    const tamanho = new ResizeObserver(() => {
      const agora = `${pagina.offsetWidth}x${pagina.offsetHeight}`;
      if (agora === antes) return;
      antes = agora;
      remontar();
    });
    tamanho.observe(pagina);
    celular.addEventListener("change", remontar);

    return () => {
      cancelAnimationFrame(quadro);
      window.clearTimeout(apagar);
      window.removeEventListener("scroll", ler);
      celular.removeEventListener("change", remontar);
      tamanho.disconnect();
      gsap.killTweensOf(estado);
      alvo.classList.remove("raizCaiu");
      lugar?.vereda.classList.remove("rodapeClarao");
      alvo.replaceChildren();
    };
  }, []);

  return <div ref={caixa} className="raizProfunda" aria-hidden="true" />;
}
