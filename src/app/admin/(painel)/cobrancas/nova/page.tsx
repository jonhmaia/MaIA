import { hoje } from "@/lib/cobranca/tipos";
import { envioDireto } from "@/lib/email/enviar";
import Falta, { oQueFalta } from "../Falta";
import NovaCobranca from "./NovaCobranca";

export default async function NovaCobrancaPage() {
  const falta = await oQueFalta();
  if (falta) return <Falta {...falta} />;

  return (
    <div className="adminContainer">
      <div className="adminPageHead">
        <div>
          <h1>Nova cobrança</h1>
          <p>O cliente recebe um link para uma página da MaIA, só com esta cobrança.</p>
        </div>
      </div>
      <NovaCobranca hoje={hoje()} comEmail={envioDireto()} />
    </div>
  );
}
