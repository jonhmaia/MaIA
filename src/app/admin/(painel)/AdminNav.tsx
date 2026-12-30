"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminNav() {
  const emCobrancas = usePathname().startsWith("/admin/cobrancas");
  return (
    <nav className="adminNav" aria-label="Painel">
      <Link href="/admin" aria-current={emCobrancas ? undefined : "page"}>
        Projetos
      </Link>
      <Link href="/admin/cobrancas" aria-current={emCobrancas ? "page" : undefined}>
        Cobranças
      </Link>
    </nav>
  );
}
