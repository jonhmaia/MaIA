"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  cenarios,
  conferir,
  EMAIL,
  enderecar,
  escrever,
  NAO_SEI,
  objetivos,
  prazos,
  resumir,
  VAZIO,
  type Erros,
  type Opcao,
  type Respostas,
} from "@/content/conversa";
import { enviarConversa, type Resultado } from "@/lib/actions/contato";
import Seta from "./Seta";
import Wordmark from "./Wordmark";

gsap.registerPlugin(useGSAP);

const PASSOS = 5;
const REVISAO = PASSOS - 1;

/** Raiz principal da árvore branca (raiz.webp, 760x1560), do colo até a ponta mais funda */
const RAIZ = [
  [375, 390], [335, 470], [308, 540], [302, 600], [318, 660], [335, 720], [355, 790], [378, 850], [396, 900],
  [440, 950], [488, 1000], [518, 1050], [525, 1100], [508, 1180], [498, 1250], [508, 1320], [520, 1385],
  [535, 1420], [565, 1470], [595, 1510], [587, 1546],
] as const;
/** Profundidade da raiz em cada passo */
const FUNDO = [540, 790, 1050, 1290, 1546];
/** Pequis que já existem no desenho da copa: amadurecem quando a conversa termina */
const FRUTOS = [
  [522, 116],
  [649, 259],
  [126, 203],
] as const;

const FALHA: Partial<Record<Resultado | "", string>> = {
  erro: "Não conseguimos enviar agora. As suas respostas continuam aqui: tente de novo ou use o seu e-mail.",
  limite: "Você já enviou alguns pedidos há pouco. Se faltou algo, mande pelo seu e-mail.",
};

const naArte = (x: number, y: number) => ({ left: `${(x / 760) * 100}%`, top: `${(y / 1560) * 100}%` });
const semMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Erro({ id, children }: { id: string; children?: string }) {
  return (
    <p className="conversaErro" id={id} role="alert">
      {children}
    </p>
  );
}

type EscolhaProps = {
  nome: keyof Respostas;
  opcoes: Opcao[];
  marcadas: string[];
  unica?: boolean;
  pilulas?: boolean;
  erro?: string;
  aoMarcar: (valor: string) => void;
  /** Só com mouse ou toque: pelo teclado, as setas passam por todas as opções */
  aoApontar?: () => void;
};

function Escolha({ nome, opcoes, marcadas, unica, pilulas, erro, aoMarcar, aoApontar }: EscolhaProps) {
  return (
    <div
      className={pilulas ? "pilulas" : "opcoes"}
      role={unica ? "radiogroup" : "group"}
      aria-labelledby="conversa-titulo"
      aria-describedby={erro ? `erro-${nome}` : undefined}
    >
      {opcoes.map((opcao) => (
        <label
          key={opcao.nome}
          className={pilulas ? "pilula" : "opcao"}
          onClick={(event) => event.detail > 0 && aoApontar?.()}
          data-item={pilulas ? undefined : ""}
        >
          <input
            type={unica ? "radio" : "checkbox"}
            name={nome}
            value={opcao.nome}
            checked={marcadas.includes(opcao.nome)}
            onChange={() => aoMarcar(opcao.nome)}
          />
          <span>{opcao.nome}</span>
          {opcao.ajuda ? <small>{opcao.ajuda}</small> : null}
        </label>
      ))}
    </div>
  );
}

type CampoProps = {
  nome: "nome" | "empresa" | "email" | "whatsapp";
  rotulo: string;
  tipo?: string;
  completar: string;
  obrigatorio?: boolean;
  valor: string;
  erro?: string;
  aoMudar: (valor: string) => void;
};

function Campo({ nome, rotulo, tipo = "text", completar, obrigatorio, valor, erro, aoMudar }: CampoProps) {
  return (
    <div className="campo" data-item>
      <label htmlFor={`conversa-${nome}`}>
        {rotulo}
        {obrigatorio ? null : <small> (opcional)</small>}
      </label>
      <input
        id={`conversa-${nome}`}
        name={nome}
        type={tipo}
        value={valor}
        autoComplete={completar}
        maxLength={120}
        required={obrigatorio}
        aria-invalid={erro ? true : undefined}
        aria-describedby={`erro-${nome}`}
        onChange={(event) => aoMudar(event.target.value)}
      />
      <Erro id={`erro-${nome}`}>{erro}</Erro>
    </div>
  );
}

/**
 * Conversa de abertura, em passos. Abre em qualquer link para #contato e nos botões com
 * data-objetivo. A cada resposta a raiz da árvore branca desce mais um pouco: ela é o progresso.
 * Com `direto`, o pedido sai pelo servidor; sem ele, o visitante envia pelo próprio e-mail.
 */
export default function Conversa({ direto }: { direto: boolean }) {
  const caixa = useRef<HTMLDialogElement>(null);
  const terra = useRef<HTMLDivElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const cavado = useRef({ y: FUNDO[0] - 150 });
  const sentido = useRef(1);
  const ocupado = useRef(false);
  const seguir = useRef(0);
  const armadilha = useRef<HTMLInputElement>(null);

  const [aberta, setAberta] = useState(false);
  const [passo, setPasso] = useState(0);
  const [r, setR] = useState<Respostas>(VAZIO);
  const [erros, setErros] = useState<Erros>({});
  /** No plano B: o e-mail do visitante já foi aberto com o resumo */
  const [abriu, setAbriu] = useState(false);
  const [resultado, setResultado] = useState<Resultado | "">("");
  const [enviando, enviar] = useTransition();
  const [copiou, setCopiou] = useState<"" | "sim" | "nao">("");

  useEffect(() => {
    const abrir = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const alvo = (event.target as Element).closest<HTMLElement>('a[href="#contato"], [data-objetivo]');
      if (!alvo) return;
      event.preventDefault();

      const objetivo = alvo.dataset.objetivo;
      if (objetivo) {
        // Quem já escolheu na página começa pelo segundo passo
        setR((antes) => ({
          ...antes,
          objetivos:
            objetivo === NAO_SEI ? [NAO_SEI] : [...new Set([...antes.objetivos, objetivo])].filter((o) => o !== NAO_SEI),
        }));
        setErros({});
        setPasso(1);
      }
      setAberta(true);
    };
    document.addEventListener("click", abrir);
    return () => {
      document.removeEventListener("click", abrir);
      window.clearTimeout(seguir.current);
    };
  }, []);

  const pintar = () => {
    const el = terra.current;
    if (!el) return;
    const { y } = cavado.current;
    const i = Math.max(1, RAIZ.findIndex((p) => p[1] >= y));
    const [xa, ya] = RAIZ[i - 1];
    const [xb, yb] = RAIZ[i];
    el.style.setProperty("--ponta-x", String((xa + ((xb - xa) * (y - ya)) / (yb - ya)) / 760));
    el.style.setProperty("--ponta-y", String(y / 1560));
  };

  // Abertura: a terra desce, a pergunta sobe
  useGSAP(
    () => {
      const el = caixa.current;
      if (!aberta || !el || el.open) return;
      el.showModal();
      if (semMovimento()) return;
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" });
      gsap.fromTo(terra.current, { yPercent: -100 }, { yPercent: 0, duration: 0.8, ease: "power3.out", clearProps: "transform" });
    },
    { scope: caixa, dependencies: [aberta] },
  );

  // Troca de passo: a raiz aprofunda e a pergunta nova entra
  useGSAP(
    () => {
      ocupado.current = false;
      if (!aberta) return;
      titulo.current?.focus({ preventScroll: true });

      const fundo = FUNDO[passo];
      if (semMovimento()) {
        cavado.current.y = fundo;
        pintar();
        return;
      }
      pintar();
      gsap.to(cavado.current, { y: fundo, duration: 1.3, ease: "power2.inOut", overwrite: true, onUpdate: pintar });
      gsap.fromTo(
        "[data-item]",
        { opacity: 0, y: 26 * sentido.current },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.045, ease: "power3.out", clearProps: "transform" },
      );
    },
    { scope: caixa, dependencies: [passo, aberta] },
  );

  function ir(destino: number) {
    window.clearTimeout(seguir.current);
    if (ocupado.current || destino === passo) return;
    ocupado.current = true;
    sentido.current = destino > passo ? 1 : -1;
    setErros({});
    setCopiou("");
    if (semMovimento()) {
      setPasso(destino);
      return;
    }
    gsap.to(caixa.current?.querySelectorAll("[data-item]") ?? [], {
      opacity: 0,
      y: -14 * sentido.current,
      duration: 0.2,
      ease: "power2.in",
      overwrite: true,
      onComplete: () => setPasso(destino),
    });
  }

  function fechar() {
    window.clearTimeout(seguir.current);
    const el = caixa.current;
    if (!el?.open) return;
    if (semMovimento()) {
      el.close();
      return;
    }
    gsap.to(el, { opacity: 0, duration: 0.22, ease: "none", overwrite: true, onComplete: () => el.close() });
  }

  const chegou = resultado === "enviado" || resultado === "semConfirmacao";

  function mudar(parte: Partial<Respostas>) {
    setR((antes) => ({ ...antes, ...parte }));
    setErros({});
    setAbriu(false);
    setResultado("");
  }

  const alternar = (lista: string[], valor: string) =>
    lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];

  function avancar(event: FormEvent) {
    event.preventDefault();
    if (passo === REVISAO) {
      if (direto && !enviando && !chegou) mandar();
      return;
    }
    const faltas = conferir(passo, r);
    const [primeira] = Object.keys(faltas);
    if (!primeira) {
      ir(passo + 1);
      return;
    }
    setErros(faltas);
    caixa.current?.querySelector<HTMLElement>(`[name="${primeira}"]`)?.focus();
  }

  function mandar() {
    enviar(async () => {
      // Sem rede, ou com a página aberta desde antes de uma publicação, a chamada falha inteira
      const fim = await enviarConversa(r, armadilha.current?.value ?? "").catch(() => "erro" as const);
      setResultado(fim);
      if (fim === "enviado" || fim === "semConfirmacao") titulo.current?.focus({ preventScroll: true });
    });
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(escrever(r));
      setCopiou("sim");
    } catch {
      setCopiou("nao");
    }
  }

  const { cabe, mailto, gmail } = enderecar(r);
  const primeiroNome = r.nome.trim().split(/\s+/)[0];
  const planoB = !direto || resultado === "erro" || resultado === "limite";

  const final = (() => {
    if (resultado === "enviado") {
      return {
        titulo: `Pronto, ${primeiroNome}. Já criou raiz.`,
        apoio: `Mandamos uma confirmação para ${r.email.trim()}. Respondemos em até 12 horas úteis.`,
      };
    }
    if (resultado === "semConfirmacao") {
      return {
        titulo: `Pronto, ${primeiroNome}. Já criou raiz.`,
        apoio: "Recebemos o seu pedido, mas o e-mail de confirmação não saiu. Respondemos em até 12 horas úteis.",
      };
    }
    if (abriu) {
      return {
        titulo: "Falta só apertar enviar.",
        apoio: "O resumo já está na mensagem. Assim que ela chegar, respondemos em até 12 horas úteis.",
      };
    }
    return {
      titulo: `${primeiroNome}, está tudo aqui.`,
      apoio: direto
        ? `Confira e envie. A confirmação chega em ${r.email.trim()}.`
        : "Confira e envie. Respondemos em até 12 horas úteis para marcar o diagnóstico.",
    };
  })();

  const telas: { titulo: string; apoio: string; corpo: ReactNode }[] = [
    {
      titulo: "O que você quer resolver?",
      apoio: "Marque quantas opções quiser.",
      corpo: (
        <>
          <Escolha
            nome="objetivos"
            opcoes={objetivos}
            marcadas={r.objetivos}
            erro={erros.objetivos}
            aoMarcar={(valor) =>
              mudar({
                objetivos:
                  valor === NAO_SEI
                    ? alternar(r.objetivos, valor).filter((v) => v === NAO_SEI)
                    : alternar(r.objetivos, valor).filter((v) => v !== NAO_SEI),
              })
            }
          />
          <Erro id="erro-objetivos">{erros.objetivos}</Erro>
        </>
      ),
    },
    {
      titulo: "Como isso funciona hoje?",
      apoio: "Pode responder do jeito que contaria numa conversa.",
      corpo: (
        <>
          <div data-item>
            <Escolha
              nome="hoje"
              pilulas
              opcoes={cenarios}
              marcadas={r.hoje}
              erro={erros.hoje}
              aoMarcar={(valor) => mudar({ hoje: alternar(r.hoje, valor) })}
            />
          </div>
          <div className="campo" data-item>
            <label htmlFor="conversa-relato">O que mais atrapalha o dia a dia?</label>
            <textarea
              id="conversa-relato"
              name="relato"
              rows={4}
              maxLength={1500}
              value={r.relato}
              placeholder="Ex.: o pedido chega pelo WhatsApp e alguém digita tudo de novo no sistema."
              onChange={(event) => mudar({ relato: event.target.value })}
            />
          </div>
          <Erro id="erro-hoje">{erros.hoje}</Erro>
        </>
      ),
    },
    {
      titulo: "Para quando você precisa?",
      apoio: "Escolha uma opção para seguir.",
      corpo: (
        <>
          <Escolha
            nome="prazo"
            unica
            opcoes={prazos}
            marcadas={[r.prazo]}
            erro={erros.prazo}
            aoMarcar={(valor) => mudar({ prazo: valor })}
            aoApontar={() => {
              window.clearTimeout(seguir.current);
              seguir.current = window.setTimeout(() => ir(3), 420);
            }}
          />
          <Erro id="erro-prazo">{erros.prazo}</Erro>
        </>
      ),
    },
    {
      titulo: "Com quem vamos conversar?",
      apoio: "Você fala direto com quem constrói.",
      corpo: (
        <div className="campos">
          <Campo nome="nome" rotulo="Nome" completar="name" obrigatorio valor={r.nome} erro={erros.nome} aoMudar={(nome) => mudar({ nome })} />
          <Campo nome="empresa" rotulo="Empresa" completar="organization" valor={r.empresa} aoMudar={(empresa) => mudar({ empresa })} />
          <Campo nome="email" rotulo="E-mail" tipo="email" completar="email" obrigatorio valor={r.email} erro={erros.email} aoMudar={(email) => mudar({ email })} />
          <Campo nome="whatsapp" rotulo="WhatsApp" tipo="tel" completar="tel" valor={r.whatsapp} aoMudar={(whatsapp) => mudar({ whatsapp })} />
        </div>
      ),
    },
    {
      ...final,
      corpo: (
        <>
          <dl className="resumo">
            {resumir(r).map((item) => (
              <div key={item.rotulo} data-item>
                <dt>{item.rotulo}</dt>
                <dd>
                  {item.linhas.map((linha) => (
                    <p key={linha}>{linha}</p>
                  ))}
                </dd>
                {chegou ? null : (
                  <button type="button" className="ligacao" disabled={enviando} onClick={() => ir(item.passo)}>
                    Alterar<span className="srOnly">: {item.rotulo}</span>
                  </button>
                )}
              </div>
            ))}
          </dl>
          <Erro id="erro-envio">
            {abriu ? undefined : FALHA[resultado]}
          </Erro>
          {planoB ? (
            <p className="conversaOutros" data-item>
              {direto ? (
                <>
                  <a className="ligacao" href={mailto} onClick={abrirEmail}>
                    Abra o e-mail pronto
                  </a>
                  ,{" "}
                </>
              ) : (
                <>{abriu ? "Não abriu?" : "Se preferir:"} </>
              )}
              <a className="ligacao" href={gmail} target="_blank" rel="noopener noreferrer" onClick={() => setAbriu(true)}>
                {abriu && !direto ? "Abra" : "abra"} no Gmail
              </a>{" "}
              ou{" "}
              <button type="button" className="ligacao" onClick={copiar}>
                copie o texto
              </button>
              .
            </p>
          ) : null}
          <p className="conversaAviso" role="status">
            {copiou === "sim" && (cabe || !abriu) ? `Texto copiado. Mande para ${EMAIL}.` : null}
            {copiou === "sim" && !cabe && abriu ? "O resumo é longo e já foi copiado: cole na mensagem antes de enviar." : null}
            {copiou === "nao" ? "O navegador não deixou copiar. Use o Gmail ou selecione o resumo acima." : null}
          </p>
        </>
      ),
    },
  ];
  const tela = telas[passo];

  function abrirEmail() {
    if (!cabe) copiar();
    setAbriu(true);
  }

  return (
    <dialog
      ref={caixa}
      className="conversa"
      aria-labelledby="conversa-titulo"
      onCancel={(event) => {
        event.preventDefault();
        fechar();
      }}
      onClose={() => {
        setAberta(false);
        if (!chegou) return;
        // Pedido entregue: a próxima conversa começa do zero
        setR(VAZIO);
        setPasso(0);
        setResultado("");
        cavado.current.y = FUNDO[0] - 150;
      }}
    >
      {aberta ? (
        <>
          <div className="conversaTopo">
            <p>
              {chegou ? "Pedido enviado" : `Passo ${passo + 1} de ${PASSOS}`}
            </p>
            <button type="button" className="conversaFechar" aria-label="Fechar" onClick={fechar}>
              <i />
              <i />
            </button>
          </div>

          <div className={`conversaTerra${chegou || abriu ? " conversaColheita" : ""}`} ref={terra} aria-hidden="true">
            <Wordmark />
            <div className="conversaArte">
              <div className="conversaArvore conversaPorVir" />
              <div className="conversaArvore" />
              {FRUTOS.map(([x, y]) => (
                <i key={x} className="conversaFruto" style={naArte(x, y)} />
              ))}
              <i className="conversaPonta" />
            </div>
          </div>

          <form className="conversaForma" noValidate onSubmit={avancar}>
            <div className="conversaCorpo" key={passo}>
              <div className="conversaTela">
                <h2 id="conversa-titulo" ref={titulo} tabIndex={-1} data-item>
                  {tela.titulo}
                </h2>
                <p className="conversaApoio" aria-live="polite" data-item>
                  {tela.apoio}
                </p>
                {tela.corpo}
              </div>
            </div>

            {/* Campo invisível: pessoa não preenche, robô sim */}
            <input ref={armadilha} className="srOnly" name="assunto-extra" tabIndex={-1} autoComplete="off" aria-hidden="true" />

            <div className="conversaPe">
              {passo > 0 && !chegou ? (
                <button type="button" className="botao botaoLinha" disabled={enviando} onClick={() => ir(passo - 1)}>
                  Voltar
                </button>
              ) : null}
              {chegou ? (
                <button type="button" className="botao botaoCheio" onClick={fechar}>
                  Voltar ao site
                </button>
              ) : passo === REVISAO && !direto ? (
                <a className="botao botaoCheio" href={mailto} onClick={abrirEmail}>
                  Abrir e-mail pronto <Seta />
                </a>
              ) : (
                <button type="submit" className="botao botaoCheio" aria-disabled={enviando || undefined}>
                  {passo < REVISAO ? "Continuar" : enviando ? "Enviando…" : "Enviar"}
                </button>
              )}
            </div>
          </form>
        </>
      ) : null}
    </dialog>
  );
}
