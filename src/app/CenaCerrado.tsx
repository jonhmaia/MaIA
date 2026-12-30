"use client";

import { useEffect, useRef } from "react";

type Ponto = { x: number; y: number; r: number; vx: number; vy: number; fase: number; ritmo: number };

const VAGALUMES = 16;
const FOLHAS = 5;

/** Gravura do cerrado em tela cheia: vaga-lumes no capim à noite, folhas secas de pequizeiro de dia. */
export default function CenaCerrado() {
  const tela = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = tela.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let largura = 0;
    let altura = 0;
    let quadro = 0;
    let antes = 0;
    let cor = "";
    let noite = true;
    let pontos: Ponto[] = [];
    // No desktop nada passa para o lado do texto, à direita
    let limite = 0;

    const vagalume = (): Ponto => ({
      x: limite * Math.random(),
      y: altura * (0.7 + Math.random() * 0.22),
      r: 1.1 + Math.random() * 0.9,
      vx: 5 + Math.random() * 9,
      vy: 3 + Math.random() * 5,
      fase: Math.random() * Math.PI * 2,
      ritmo: 0.7 + Math.random() * 0.8,
    });
    const folha = (espalhar: boolean): Ponto => ({
      // Solta da ponta dos galhos, abaixo da copa
      x: largura * (0.1 + Math.random() * 0.26),
      y: altura * (espalhar ? 0.42 + Math.random() * 0.45 : 0.38 + Math.random() * 0.06),
      r: 5 + Math.random() * 3,
      vx: 5 + Math.random() * 8,
      vy: 16 + Math.random() * 12,
      fase: Math.random() * Math.PI * 2,
      ritmo: 0.8 + Math.random() * 0.7,
    });

    const medir = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      largura = canvas.clientWidth;
      altura = canvas.clientHeight;
      limite = largura > 860 ? largura * 0.47 : largura;
      canvas.width = largura * dpr;
      canvas.height = altura * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const povoar = () => {
      cor = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim();
      noite = document.documentElement.dataset.theme !== "light";
      pontos = noite
        ? Array.from({ length: VAGALUMES }, vagalume)
        : Array.from({ length: FOLHAS }, () => folha(true));
    };

    medir();
    povoar();

    const acender = (p: Ponto, dt: number) => {
      p.x += Math.cos(p.fase * 0.6) * p.vx * dt;
      p.y += Math.sin(p.fase * 0.9) * p.vy * dt;
      ctx.globalAlpha = Math.max(0, Math.sin(p.fase)) ** 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    };
    const cair = (p: Ponto, dt: number) => {
      const chao = altura * 0.9;
      p.x += (p.vx + Math.sin(p.fase) * 16) * dt;
      p.y += p.vy * dt;
      if (p.y > chao || p.x > limite) Object.assign(p, folha(false));
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(0.85, (chao - p.y) / 60, (p.y - altura * 0.37) / 30));
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.sin(p.fase) * 0.9 + 0.5);
      // Folíolo pontudo, com a largura variando enquanto gira
      const l = p.r * (0.2 + 0.3 * Math.abs(Math.cos(p.fase * 0.7)));
      ctx.beginPath();
      ctx.moveTo(-p.r, 0);
      ctx.quadraticCurveTo(0, -l * 1.6, p.r, 0);
      ctx.quadraticCurveTo(0, l * 1.6, -p.r, 0);
      ctx.fill();
      ctx.restore();
    };

    const desenhar = (agora: number) => {
      const dt = Math.min((agora - antes) / 1000, 0.05);
      antes = agora;
      ctx.clearRect(0, 0, largura, altura);
      ctx.fillStyle = cor;
      for (const p of pontos) {
        p.fase += dt * p.ritmo;
        if (noite) acender(p, dt);
        else cair(p, dt);
      }
      quadro = requestAnimationFrame(desenhar);
    };

    const visivel = new IntersectionObserver(([entrada]) => {
      cancelAnimationFrame(quadro);
      if (entrada.isIntersecting) {
        antes = performance.now();
        quadro = requestAnimationFrame(desenhar);
      }
    });
    visivel.observe(canvas);
    const tamanho = new ResizeObserver(() => {
      medir();
      povoar();
    });
    tamanho.observe(canvas);
    const tema = new MutationObserver(povoar);
    tema.observe(document.documentElement, { attributeFilter: ["data-theme"] });

    return () => {
      cancelAnimationFrame(quadro);
      visivel.disconnect();
      tamanho.disconnect();
      tema.disconnect();
    };
  }, []);

  return (
    <div className="cena" aria-hidden="true">
      <div className="cenaGravura" />
      <canvas ref={tela} className="cenaVida" />
    </div>
  );
}
