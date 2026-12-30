import Seta from "./Seta";

const servicos = [
  {
    titulo: "Inteligência artificial agêntica",
    objetivo: "Inteligência artificial agêntica",
    texto: "Agentes que entendem o contexto do negócio, consultam seus sistemas e executam tarefas com autonomia e critério.",
    usos: "Atendimento, vendas, suporte interno, análise de documentos",
  },
  {
    titulo: "Diagnóstico e estruturação digital de setores estratégicos",
    objetivo: "Diagnóstico e estruturação digital",
    texto: "Mapeamos gargalos, fluxos e ferramentas para organizar cada setor antes de automatizar ou construir tecnologia.",
    usos: "Mapeamento de processos, integrações, governança, prioridades",
  },
  {
    titulo: "Sistemas e ecossistemas sob medida",
    objetivo: "Sistemas e ecossistemas sob medida",
    texto: "Software desenhado para o jeito que a empresa opera, conectando áreas e ferramentas da primeira versão à escala.",
    usos: "Plataformas, painéis de gestão, portais, integrações",
  },
  {
    titulo: "Sites profissionais",
    objetivo: "Sites profissionais",
    texto: "Páginas rápidas e claras, feitas para apresentar o que você entrega com autoridade e gerar contato qualificado.",
    usos: "Institucional, landing page, lançamento de produto",
  },
  {
    titulo: "Refatoração",
    objetivo: "Refatoração",
    texto: "Revisamos código e arquitetura legados para estabilizar o que já roda e destravar as próximas entregas.",
    usos: "Diagnóstico técnico, migração, desempenho, segurança",
  },
  {
    titulo: "Implementação e treinamento",
    objetivo: "Implementação e treinamento",
    texto: "Colocamos cada solução em operação junto com o time e capacitamos quem usa no dia a dia para o resultado criar raiz.",
    usos: "Implantação guiada, documentação, capacitação, acompanhamento",
  },
];

export default function Servicos() {
  return (
    <section className="secao" id="servicos" aria-labelledby="servicos-titulo">
      <div className="shell">
        <div className="servicosTopo" data-reveal>
          <h2 id="servicos-titulo">O que plantamos na sua empresa.</h2>
          <p>
            Do diagnóstico de cada setor ao time operando com autonomia: tecnologia pensada para
            resolver hoje e continuar de pé quando o negócio crescer.
          </p>
        </div>

        <ul className="servicos">
          {servicos.map((servico) => (
            <li key={servico.titulo} data-reveal>
              <div className="servicoTitulo">
                <span className="servicoPonto" aria-hidden="true" />
                <h3>{servico.titulo}</h3>
              </div>
              <div className="servicoCorpo">
                <p>{servico.texto}</p>
                <p className="servicoUsos">{servico.usos}</p>
              </div>
              <button
                type="button"
                className="servicoAcao"
                data-objetivo={servico.objetivo}
                aria-haspopup="dialog"
                aria-label={`Conversar sobre ${servico.titulo}`}
              >
                <Seta />
              </button>
            </li>
          ))}
        </ul>

        <div className="servicosRodape" data-reveal>
          <p>Não tem certeza de por onde começar?</p>
          <a className="botao botaoLinha" href="#contato">
            Agendar diagnóstico <Seta />
          </a>
        </div>
      </div>
    </section>
  );
}
