import ProjetoForm from "../ProjetoForm";

export default function NovoProjetoPage() {
  return (
    <div className="adminContainer">
      <div className="adminPageHead">
        <div>
          <h1>Novo projeto</h1>
          <p>Cadastre um case para a seção “Projetos” da página inicial.</p>
        </div>
      </div>

      <ProjetoForm />
    </div>
  );
}
