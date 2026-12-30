import type { ReactNode } from "react";

export default function Erro({ id, children }: { id?: string; children?: ReactNode }) {
  return (
    <p className="conversaErro" id={id} role="alert">
      {children}
    </p>
  );
}
