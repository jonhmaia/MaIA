"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { brotar, cavar, FOLGA, semear, type Campo as Desenho } from "@/lib/campo";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Prepara a tela para desenhar com o zero na linha da terra, na tinta do tema */
function preparar(tela: HTMLCanvasElement, largura: number, altura: number, chao: number) {
  const ctx = tela.getContext("2d");
  if (!ctx) return null;
  const escala = Math.min(window.devicePixelRatio, 2);
  tela.width = largura * escala;
  tela.height = altura * escala;
  tela.style.height = `${altura}px`;
  ctx.setTransform(escala, 0, 0, escala, 0, chao * escala);
  ctx.strokeStyle = ctx.fillStyle = getComputedStyle(tela).color;
  ctx.lineCap = "round";
  return ctx;
}

/**
 * Corte na terra atrás dos números: plantas em cima, raízes embaixo. O chão é o topo do segundo item
 * e o desenho desvia dos textos, medidos na própria página. Cresce uma vez, quando a leitura chega.
 */
export default function Campo({ children }: { children: ReactNode }) {
  const caixa = useRef<HTMLDivElement>(null);
  const ceu = useRef<HTMLCanvasElement>(null);
  const terra = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const el = caixa.current;
      const [cima, baixo] = el?.querySelectorAll<HTMLElement>(".numeros > div") ?? [];
      const valor = baixo?.querySelector<HTMLElement>("dd");
      if (!el || !ceu.current || !terra.current || !cima || !valor) return;
      const telas = { ceu: ceu.current, terra: terra.current };

      const estado = { brota: 0, cava: 0 };
      let campo: Desenho | null = null;
      let pinceis: { ceu: CanvasRenderingContext2D; terra: CanvasRenderingContext2D } | null = null;
      let feitos = 0;
      let medida = "";

      const pintar = () => {
        if (!campo || !pinceis) return;
        // Raiz só cresce: basta continuar de onde parou. As plantas mudam de forma e são refeitas
        feitos = cavar(pinceis.terra, campo, feitos, estado.cava * campo.fundo);
        pinceis.ceu.clearRect(0, -baixo.offsetTop, el.offsetWidth, baixo.offsetTop + FOLGA);
        brotar(pinceis.ceu, campo, estado.brota);
      };

      const refazer = () => {
        const { offsetWidth: largura, offsetHeight: altura } = el;
        const chao = baixo.offsetTop;
        const cima = preparar(telas.ceu, largura, chao + FOLGA, chao);
        const fundo = preparar(telas.terra, largura, altura - chao + FOLGA, FOLGA);
        pinceis = cima && fundo && { ceu: cima, terra: fundo };
        feitos = 0;
        pintar();
      };

      const medir = () => {
        const { offsetWidth: largura, offsetHeight: altura } = el;
        const agora = [largura, altura, cima.offsetWidth, baixo.offsetLeft, baixo.offsetTop, baixo.offsetWidth].join();
        if (agora === medida || !largura) return;
        medida = agora;
        campo = semear({
          largura,
          altura,
          chao: baixo.offsetTop,
          livre: cima.offsetLeft + cima.offsetWidth,
          texto: { de: baixo.offsetLeft, ate: baixo.offsetLeft + baixo.offsetWidth, topo: valor.offsetTop },
        });
        refazer();
      };

      const mm = gsap.matchMedia();
      mm.add({ calmo: "(prefers-reduced-motion: reduce)", vivo: "(prefers-reduced-motion: no-preference)" }, ({ conditions }) => {
        if (conditions?.calmo) {
          estado.brota = estado.cava = 1;
          pintar();
          return;
        }
        gsap
          .timeline({ scrollTrigger: { trigger: baixo, start: "top 84%", once: true }, onUpdate: pintar })
          .fromTo(estado, { cava: 0 }, { cava: 1, duration: 3, ease: "power2.out" })
          .fromTo(estado, { brota: 0 }, { brota: 1, duration: 2.8, ease: "none" }, 0.2)
          .from(baixo.children, { autoAlpha: 0, y: 24, duration: 0.9, stagger: -0.12, ease: "power3.out" }, 0.45);
      });

      medir();
      const tamanho = new ResizeObserver(medir);
      for (const alvo of [el, cima, baixo]) tamanho.observe(alvo);
      const tema = new MutationObserver(refazer);
      tema.observe(document.documentElement, { attributeFilter: ["data-theme"] });

      return () => {
        tamanho.disconnect();
        tema.disconnect();
        mm.revert();
      };
    },
    { scope: caixa },
  );

  return (
    <div className="campo" ref={caixa}>
      <canvas className="campoTerra" ref={terra} aria-hidden="true" />
      <canvas className="campoCeu" ref={ceu} aria-hidden="true" />
      {children}
    </div>
  );
}
