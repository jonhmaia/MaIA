import { EMAIL, objetivos } from "@/content/conversa";
import { depoimentosVisiveis } from "@/content/depoimentos";
import { envioDireto } from "@/lib/email/enviar";
import { getProjetosMaia } from "@/lib/projetos";
import CenaCerrado from "./CenaCerrado";
import Conversa from "./Conversa";
import Depoimentos from "./Depoimentos";
import FaqAccordion from "./FaqAccordion";
import Metodo from "./Metodo";
import PageScroll from "./PageScroll";
import ProjectsCarousel from "./ProjectsCarousel";
import RaizProfunda from "./RaizProfunda";
import Provas from "./Provas";
import Servicos from "./Servicos";
import Seta from "./Seta";
import SiteHeader, { type ItemMenu } from "./SiteHeader";
import Wordmark from "./Wordmark";

export default async function Home() {
  const projetos = await getProjetosMaia();
  const depoimentos = depoimentosVisiveis();

  const itens: ItemMenu[] = [
    { href: "#servicos", rotulo: "Serviços" },
    { href: "#projetos", rotulo: "Projetos" },
    ...(depoimentos.length > 0 ? [{ href: "#depoimentos", rotulo: "Depoimentos" }] : []),
    { href: "#como-trabalhamos", rotulo: "Como trabalhamos" },
    { href: "#faq", rotulo: "Dúvidas" },
  ];

  return (
    <>
      <SiteHeader itens={itens} />

      <div className="pagina">
        <PageScroll>
          <section className="hero" id="inicio" aria-labelledby="hero-titulo">
            <CenaCerrado />

            <div className="shell heroGrade">
              <div className="heroTexto">
                <h1 id="hero-titulo" data-hero-item>
                  Soluções que criam raiz na sua empresa.
                </h1>
                <p data-hero-item>
                  Software sob medida no lugar de controles dispersos: sistemas que conversam, processos em
                  ordem. Você na vanguarda da tecnologia, com os pés no chão.
                </p>
                <div className="heroAcoes" data-hero-item>
                  <a className="botao botaoCheio" href="#contato">
                    Agendar diagnóstico <Seta />
                  </a>
                  <a className="botao botaoLinha" href="#projetos">
                    Ver projetos
                  </a>
                </div>
              </div>
            </div>
          </section>

          <Provas />
          <Servicos />

          <section className="secao" id="projetos" aria-labelledby="projetos-titulo">
            <div className="shell">
              <div className="secaoTopo" data-reveal>
                <h2 id="projetos-titulo">Projetos que saíram do papel e entraram em operação.</h2>
              </div>

              {projetos.length > 0 ? (
                <>
                  <ProjectsCarousel projetos={projetos} />
                  <p className="projetosNota">Telas reais, com nomes e números fictícios.</p>
                </>
              ) : (
                <div className="projetosVazio" data-reveal>
                  <p>Estamos preparando os cases para publicação. Se quiser ver exemplos do seu setor, peça na conversa.</p>
                  <a className="botao botaoLinha" href="#contato">
                    Pedir exemplos <Seta />
                  </a>
                </div>
              )}
            </div>
          </section>

          {depoimentos.length > 0 ? <Depoimentos itens={depoimentos} /> : null}

          <Metodo />

          <section className="secao" id="faq" aria-labelledby="faq-titulo">
            <div className="shell faqGrade">
              <h2 id="faq-titulo" data-reveal>
                Dúvidas antes de começar
              </h2>
              <div data-reveal>
                <FaqAccordion />
              </div>
            </div>
          </section>

          <section className="secao contato" id="contato" aria-labelledby="contato-titulo">
            <div className="shell contatoGrade">
              <div className="contatoLado" data-reveal>
                <h2 id="contato-titulo">Conte o que a sua empresa precisa resolver.</h2>
                <ul>
                  <li>Respondemos em até 12 horas úteis</li>
                  <li>Assinamos NDA se você precisar</li>
                  <li>Você fala direto com quem constrói</li>
                </ul>
                <a className="contatoEmail" href={`mailto:${EMAIL}`}>
                  {EMAIL}
                </a>
              </div>

              <div className="comecos" data-reveal>
                <p id="comecos-titulo">Escolha um ponto de partida. São cinco passos curtos.</p>
                <ul aria-labelledby="comecos-titulo">
                  {objetivos.map((objetivo) => (
                    <li key={objetivo.nome}>
                      <button type="button" data-objetivo={objetivo.nome} aria-haspopup="dialog">
                        <span>{objetivo.nome}</span>
                        <small>{objetivo.ajuda}</small>
                        <Seta />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </PageScroll>

        <footer className="rodape">
          <div className="shell rodapeGrade">
            <Wordmark className="rodapeMarca" />

            <nav aria-label="Rodapé">
              {itens.map((item) => (
                <a key={item.href} href={item.href}>
                  {item.rotulo}
                </a>
              ))}
              <a href="#contato">Contato</a>
            </nav>

            <div className="rodapeBase">
              <span>© {new Date().getFullYear()} MaIA Inteligência Artificial</span>
              <span className="soDia">Orgulhosamente criado sob o sol escaldante de Goiás</span>
              <span className="soNoite">Orgulhosamente criado sob o luar do cerrado goiano</span>
            </div>
          </div>
          <div className="rodapeCena" aria-hidden="true" />
        </footer>

        <RaizProfunda />
      </div>

      <Conversa direto={envioDireto()} />
    </>
  );
}
