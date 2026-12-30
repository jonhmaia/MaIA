"use client";

import { useEffect, useState } from "react";
import Seta from "./Seta";
import ThemeToggle from "./ThemeToggle";
import Wordmark from "./Wordmark";

export type ItemMenu = { href: string; rotulo: string };

export default function SiteHeader({ itens }: { itens: ItemMenu[] }) {
  const [rolou, setRolou] = useState(false);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    const medir = () => setRolou(window.scrollY > 24);
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    return () => window.removeEventListener("scroll", medir);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const fechar = (event: KeyboardEvent) => event.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [aberto]);

  return (
    <header className={`topo${rolou ? " topoRolado" : ""}${aberto ? " topoAberto" : ""}`}>
      <div className="topoLinha">
        <a href="#inicio" className="topoMarca" aria-label="maia, início" onClick={() => setAberto(false)}>
          <Wordmark />
        </a>

        <nav className="topoNav" aria-label="Navegação principal">
          {itens.map((item) => (
            <a key={item.href} href={item.href}>
              {item.rotulo}
            </a>
          ))}
        </nav>

        <div className="topoAcoes">
          <ThemeToggle />
          <a className="botao botaoCheio topoCta" href="#contato">
            Agendar diagnóstico <Seta />
          </a>
          <button
            type="button"
            className="topoMenuBotao"
            aria-expanded={aberto}
            aria-controls="menu-movel"
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
            onClick={() => setAberto((valor) => !valor)}
          >
            <i />
            <i />
          </button>
        </div>
      </div>

      <nav id="menu-movel" className="menuMovel" aria-label="Navegação móvel" hidden={!aberto}>
        {itens.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setAberto(false)}>
            {item.rotulo}
          </a>
        ))}
        <a className="botao botaoCheio" href="#contato" onClick={() => setAberto(false)}>
          Agendar diagnóstico <Seta />
        </a>
      </nav>
    </header>
  );
}
