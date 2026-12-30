"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { gerarBoleto, gerarPix, trocarForma, type Resposta } from "@/lib/actions/pagar";
import {
  BOLETO_MAX,
  BOLETO_MIN,
  conferirPagador,
  diaDe,
  horaDe,
  NOME_FORMA,
  UFS,
  type Cobranca,
  type FaltasPagador,
  type Forma,
  type Pagador,
} from "@/lib/cobranca/tipos";
import Cartao from "./Cartao";
import Erro from "./Erro";

gsap.registerPlugin(useGSAP);

const AJUDA: Record<Forma, string> = {
  pix: "Confirma na hora.",
  boleto: "Confirma no próximo dia útil depois de pago.",
  card: "À vista, confirma na hora.",
};

/** `chave` é a publicável da Stripe: vem do servidor para trocar sem novo build */
type Props = { c: Cobranca; chave: string };

const semMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Enquanto o dinheiro não cai, pergunta de tempos em tempos e redesenha quando a situação muda */
function useEspera(c: Cobranca, segundos: number) {
  const router = useRouter();
  const { codigo, estado } = c;
  useEffect(() => {
    if (!segundos) return;
    let vivo = true;
    let relogio = 0;
    const perguntar = async () => {
      if (!document.hidden) {
        try {
          const resposta = await fetch(`/pagar/${codigo}/estado`, { cache: "no-store" });
          const { estado: novo } = (await resposta.json()) as { estado: string | null };
          if (vivo && novo && novo !== estado) return router.refresh();
        } catch {
          // Sem rede por um instante: a próxima volta tenta de novo
        }
      }
      if (vivo) relogio = window.setTimeout(perguntar, segundos * 1000);
    };
    relogio = window.setTimeout(perguntar, segundos * 1000);
    return () => {
      vivo = false;
      window.clearTimeout(relogio);
    };
  }, [codigo, estado, segundos, router]);
}

function Copiar({ texto, rotulo }: { texto: string; rotulo: string }) {
  const [fim, setFim] = useState<"" | "sim" | "nao">("");
  useEffect(() => {
    if (!fim) return;
    const volta = window.setTimeout(() => setFim(""), 4000);
    return () => window.clearTimeout(volta);
  }, [fim]);

  return (
    <>
      <button
        type="button"
        className="botao botaoCheio"
        onClick={() =>
          navigator.clipboard.writeText(texto).then(
            () => setFim("sim"),
            () => setFim("nao"),
          )
        }
      >
        {fim === "sim" ? "Copiado" : rotulo}
      </button>
      <span className="srOnly" role="status">
        {fim === "sim" ? "Código copiado." : ""}
      </span>
      {fim === "nao" ? <Erro>O navegador não deixou copiar. Selecione o código e copie.</Erro> : null}
    </>
  );
}

function Tela({ titulo, apoio, children }: { titulo: string; apoio?: ReactNode; children?: ReactNode }) {
  return (
    <>
      <h2 tabIndex={-1} data-item>
        {titulo}
      </h2>
      {apoio ? (
        <p className="pagarApoio" data-item>
          {apoio}
        </p>
      ) : null}
      {children}
    </>
  );
}

const VAZIO: Pagador = { nome: "", documento: "", cep: "", endereco: "", cidade: "", uf: "" };

function FormBoleto({ c }: { c: Cobranca }) {
  const [p, setP] = useState<Pagador>({ ...VAZIO, nome: c.cliente });
  const [faltas, setFaltas] = useState<FaltasPagador>({});
  const [erro, setErro] = useState<string>();
  const [indo, ir] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  function mostrar(novas: FaltasPagador) {
    setFaltas(novas);
    const [primeira] = Object.keys(novas);
    if (primeira) form.current?.querySelector<HTMLElement>(`[name="${primeira}"]`)?.focus();
  }

  function enviar(event: FormEvent) {
    event.preventDefault();
    if (indo) return;
    setErro(undefined);
    const novas = conferirPagador(p);
    mostrar(novas);
    if (Object.keys(novas).length > 0) return;
    ir(async () => {
      const r: Resposta = await gerarBoleto(c.codigo, p).catch(() => ({ erro: "A conexão falhou. Tente de novo." }));
      setErro(r.erro);
      if (r.faltas) mostrar(r.faltas);
    });
  }

  const campo = (nome: Exclude<keyof Pagador, "uf">, rotulo: string, completar: string, extra?: { inputMode?: "numeric"; largo?: boolean }) => (
    <div className={`campo${extra?.largo ? " campoLargo" : ""}`}>
      <label htmlFor={`pagar-${nome}`}>{rotulo}</label>
      <input
        id={`pagar-${nome}`}
        name={nome}
        value={p[nome]}
        autoComplete={completar}
        inputMode={extra?.inputMode}
        maxLength={160}
        required
        aria-invalid={faltas[nome] ? true : undefined}
        aria-describedby={`erro-${nome}`}
        onChange={(event) => {
          setP({ ...p, [nome]: event.target.value });
          setFaltas({ ...faltas, [nome]: undefined });
        }}
      />
      <Erro id={`erro-${nome}`}>{faltas[nome]}</Erro>
    </div>
  );

  return (
    <form ref={form} noValidate onSubmit={enviar}>
      <div className="campos">
        {campo("nome", "Nome completo ou razão social", "name", { largo: true })}
        {campo("documento", "CPF ou CNPJ", "off")}
        {campo("cep", "CEP", "postal-code", { inputMode: "numeric" })}
        {campo("endereco", "Rua e número", "street-address", { largo: true })}
        {campo("cidade", "Cidade", "address-level2")}
        <div className="campo">
          <label htmlFor="pagar-uf">Estado</label>
          <select
            id="pagar-uf"
            name="uf"
            value={p.uf}
            autoComplete="address-level1"
            required
            aria-invalid={faltas.uf ? true : undefined}
            aria-describedby="erro-uf"
            onChange={(event) => {
              setP({ ...p, uf: event.target.value });
              setFaltas({ ...faltas, uf: undefined });
            }}
          >
            <option value="">Escolha</option>
            {UFS.map((uf) => (
              <option key={uf}>{uf}</option>
            ))}
          </select>
          <Erro id="erro-uf">{faltas.uf}</Erro>
        </div>
      </div>
      <p className="pagarNota">Depois de gerado, o boleto fica valendo até vencer, e as outras formas fecham até lá.</p>
      <Erro>{erro}</Erro>
      <button type="submit" className="botao botaoCheio" aria-disabled={indo || undefined}>
        {indo ? "Gerando…" : "Gerar boleto"}
      </button>
    </form>
  );
}

function Escolha({ c, chave }: Props) {
  const formas = c.formas.filter((f) => f !== "boleto" || (c.valor >= BOLETO_MIN && c.valor <= BOLETO_MAX));
  const [forma, setForma] = useState<Forma | undefined>(formas[0]);
  const [erro, setErro] = useState<string>();
  const [indo, ir] = useTransition();

  if (!forma) {
    return <Tela titulo="Falta liberar o pagamento." apoio="Nenhuma forma de pagamento está ativa nesta cobrança. Escreva para a gente que resolvemos." />;
  }

  return (
    <Tela titulo="Como você quer pagar?">
      {formas.length > 1 ? (
        <div className="pagarFormas" role="radiogroup" aria-label="Forma de pagamento" data-item>
          {formas.map((f) => (
            <label key={f} className="pagarForma">
              <input
                type="radio"
                name="forma"
                value={f}
                checked={f === forma}
                onChange={() => {
                  setForma(f);
                  setErro(undefined);
                }}
              />
              <span>{NOME_FORMA[f]}</span>
              <small>{AJUDA[f]}</small>
            </label>
          ))}
        </div>
      ) : (
        <p className="pagarApoio" data-item>
          {NOME_FORMA[forma]}. {AJUDA[forma]}
        </p>
      )}

      <div className="pagarCorpo" data-item>
        {forma === "pix" ? (
          <>
            <p className="pagarNota">O código vale por uma hora. Se passar, é só gerar outro.</p>
            <Erro>{erro}</Erro>
            <button
              type="button"
              className="botao botaoCheio"
              aria-disabled={indo || undefined}
              onClick={() => {
                if (indo) return;
                setErro(undefined);
                ir(async () => {
                  const r: Resposta = await gerarPix(c.codigo).catch(() => ({ erro: "A conexão falhou. Tente de novo." }));
                  setErro(r.erro);
                });
              }}
            >
              {indo ? "Gerando…" : "Gerar Pix"}
            </button>
          </>
        ) : null}
        {forma === "boleto" ? <FormBoleto c={c} /> : null}
        {forma === "card" ? <Cartao codigo={c.codigo} valor={c.valor} chave={chave} /> : null}
      </div>
    </Tela>
  );
}

function Pix({ c, pix }: { c: Cobranca; pix: NonNullable<Cobranca["pix"]> }) {
  const router = useRouter();
  const [erro, setErro] = useState<string>();
  const [indo, ir] = useTransition();
  useEspera(c, 4);

  useEffect(() => {
    if (pix.expirou) return;
    const falta = pix.expira * 1000 - Date.now() + 1000;
    const relogio = window.setTimeout(() => router.refresh(), Math.max(falta, 1000));
    return () => window.clearTimeout(relogio);
  }, [pix.expira, pix.expirou, router]);

  const trocar = (acao: (codigo: string) => Promise<Resposta>) => () => {
    if (indo) return;
    setErro(undefined);
    ir(async () => {
      const r: Resposta = await acao(c.codigo).catch(() => ({ erro: "A conexão falhou. Tente de novo." }));
      setErro(r.erro);
    });
  };

  if (pix.expirou) {
    return (
      <Tela titulo="Este Pix venceu." apoio="O código valia por uma hora. Gere outro para continuar.">
        <Erro>{erro}</Erro>
        <div className="pagarAcoes" data-item>
          <button type="button" className="botao botaoCheio" aria-disabled={indo || undefined} onClick={trocar(gerarPix)}>
            {indo ? "Gerando…" : "Gerar outro Pix"}
          </button>
          {c.formas.length > 1 ? (
            <button type="button" className="botao botaoLinha" onClick={trocar(trocarForma)}>
              Pagar de outra forma
            </button>
          ) : null}
        </div>
      </Tela>
    );
  }

  return (
    <Tela titulo="Aponte a câmera ou copie o código." apoio={`Vale até ${horaDe(pix.expira)}. Quando o pagamento cair, esta página avisa.`}>
      <div className="pagarPix" data-item>
        <svg className="pagarQr" viewBox={`-3 -3 ${pix.qr.lado + 6} ${pix.qr.lado + 6}`} role="img" aria-label="QR Code do Pix">
          <path d={pix.qr.traco} shapeRendering="crispEdges" />
        </svg>
        <div className="pagarPixLado">
          <p className="pagarCodigo" tabIndex={0} aria-label="Pix copia e cola">
            {pix.copia}
          </p>
          <Copiar texto={pix.copia} rotulo="Copiar código Pix" />
        </div>
      </div>
      <Erro>{erro}</Erro>
      {c.formas.length > 1 ? (
        <button type="button" className="ligacao" data-item disabled={indo} onClick={trocar(trocarForma)}>
          {indo ? "Trocando…" : "Pagar de outra forma"}
        </button>
      ) : null}
    </Tela>
  );
}

/** Os blocos do boleto impresso, para conferir com o olho e quebrar a linha no lugar certo */
const separar = (numero: string) =>
  numero.replace(/^(\d{5})(\d{5})(\d{5})(\d{6})(\d{5})(\d{6})(\d)(\d{14})$/, "$1.$2 $3.$4 $5.$6 $7 $8");

function Boleto({ c, boleto }: { c: Cobranca; boleto: NonNullable<Cobranca["boleto"]> }) {
  // O banco só confirma no próximo dia útil: perguntar toda hora não adianta
  useEspera(c, 60);
  if (boleto.expirou) {
    return (
      <Tela
        titulo="Este boleto venceu."
        apoio="Se você já pagou, a confirmação chega no próximo dia útil. Se não pagou, as outras formas reabrem aqui assim que o banco encerrar o boleto."
      />
    );
  }
  return (
    <Tela titulo="Seu boleto está pronto." apoio={`Pague até ${diaDe(boleto.expira)}. A confirmação chega no próximo dia útil.`}>
      <div data-item>
        <p className="pagarCodigo pagarLinha" tabIndex={0} aria-label="Linha digitável">
          {separar(boleto.numero)}
        </p>
        <div className="pagarAcoes">
          <Copiar texto={boleto.numero} rotulo="Copiar linha digitável" />
          {boleto.pdf ? (
            <a className="botao botaoLinha" href={boleto.pdf} target="_blank" rel="noopener noreferrer">
              Abrir PDF
            </a>
          ) : null}
        </div>
      </div>
    </Tela>
  );
}

/** O sol nasce atrás da linha do chão: a página inteira só comemora isto */
function Paga({ c }: { c: Cobranca }) {
  const quando = c.pagamento ? ` em ${diaDe(c.pagamento.em)}, às ${horaDe(c.pagamento.em)}` : "";
  const forma = NOME_FORMA[c.pagamento?.forma as Forma];
  return (
    <>
      <svg className="pagarNascer" viewBox="0 0 240 64" aria-hidden="true">
        <clipPath id="pagar-ceu">
          <rect width="240" height="55" />
        </clipPath>
        <g clipPath="url(#pagar-ceu)">
          <circle cx="46" cy="37" r="17" data-sol />
        </g>
        <path d="M0 56H240" data-chao pathLength={1} />
      </svg>
      <Tela titulo="Pagamento recebido." apoio={`${forma ? `${forma}, confirmado` : "Confirmado"}${quando}. Obrigado pela confiança.`} />
    </>
  );
}

function Processando({ c }: { c: Cobranca }) {
  useEspera(c, 4);
  return <Tela titulo="Confirmando o pagamento." apoio="Já recebemos o pedido e falta a resposta do banco. Esta página muda sozinha." />;
}

export default function Pagamento({ c, chave }: Props) {
  const caixa = useRef<HTMLDivElement>(null);
  const anterior = useRef(c.estado);

  // Cada situação nova entra de baixo, e o foco vai junto para o título
  useGSAP(
    () => {
      const mudou = anterior.current !== c.estado;
      anterior.current = c.estado;
      if (mudou) caixa.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
      if (semMovimento()) return;
      gsap.fromTo(
        "[data-item]",
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, ease: "power3.out", clearProps: "transform,opacity" },
      );
      if (c.estado !== "paga") return;
      gsap.fromTo("[data-chao]", { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" });
      gsap.fromTo("[data-sol]", { y: 40 }, { y: 0, duration: 1.4, delay: 0.35, ease: "power3.out" });
    },
    { scope: caixa, dependencies: [c.estado, c.pix?.expirou] },
  );

  return (
    <div className="pagarTela" ref={caixa} key={c.estado}>
      {c.estado === "aberta" ? <Escolha c={c} chave={chave} /> : null}
      {c.estado === "pix" && c.pix ? <Pix c={c} pix={c.pix} /> : null}
      {c.estado === "boleto" && c.boleto ? <Boleto c={c} boleto={c.boleto} /> : null}
      {c.estado === "processando" ? <Processando c={c} /> : null}
      {c.estado === "paga" ? <Paga c={c} /> : null}
      {c.estado === "cancelada" ? (
        <Tela titulo="Esta cobrança foi cancelada." apoio="Não é preciso pagar nada por aqui. Se você esperava outra coisa, escreva para a gente." />
      ) : null}
    </div>
  );
}
