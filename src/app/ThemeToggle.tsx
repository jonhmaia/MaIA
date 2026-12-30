"use client";

import { useRef } from "react";
import { flushSync } from "react-dom";
import { TEMA_CHAVE, type Tema } from "./tema";

const COR_BARRA: Record<Tema, string> = { dark: "#0d131d", light: "#f7ecd6" };

function temaAtual(): Tema {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function carregarCena(tema: Tema) {
  const nome = tema === "light" ? "dia" : "noite";
  const mobile = window.matchMedia("(max-width: 860px)").matches ? "-m" : "";
  const img = new Image();
  img.src = `/brand/cerrado-${nome}${mobile}.avif`;
  // Se demorar ou falhar, a troca acontece do mesmo jeito
  return Promise.race([img.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 500))]);
}

/** Noite = lua, dia = sol. O novo tema nasce a partir do botão. */
export default function ThemeToggle() {
  const botao = useRef<HTMLButtonElement>(null);

  function aplicar(tema: Tema) {
    document.documentElement.dataset.theme = tema;
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute("content", COR_BARRA[tema]));
    try {
      localStorage.setItem(TEMA_CHAVE, tema);
    } catch {
      // Navegação privada: o tema vale só para esta visita
    }
  }

  async function alternar() {
    const proximo: Tema = temaAtual() === "light" ? "dark" : "light";
    const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (semMovimento || !document.startViewTransition || !botao.current) {
      aplicar(proximo);
      return;
    }

    await carregarCena(proximo);
    const { left, top, width, height } = botao.current.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    const transicao = document.startViewTransition(() => flushSync(() => aplicar(proximo)));
    try {
      await transicao.ready;
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] },
        { duration: 760, easing: "cubic-bezier(.65,0,.2,1)", pseudoElement: "::view-transition-new(root)" },
      );
    } catch {
      // Transição interrompida (clique duplo): o tema já foi aplicado
    }
  }

  return (
    <button
      ref={botao}
      type="button"
      className="temaBotao"
      aria-label="Alternar entre modo claro e escuro"
      title="Alternar entre dia e noite"
      onClick={alternar}
      onPointerEnter={() => void carregarCena(temaAtual() === "light" ? "dark" : "light")}
    >
      <span className="temaAstro" aria-hidden="true" />
    </button>
  );
}
