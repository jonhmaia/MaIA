import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Wordmark from "@/app/Wordmark";
import { logoutAction } from "@/lib/actions/auth";
import { createSupabaseServer } from "@/lib/supabase/server";
import AdminNav from "./AdminNav";

export const metadata: Metadata = {
  title: "Admin | MaIA",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  return (
    <div className="adminShell">
      <header className="adminTopbar">
        <div className="adminTopbarInner">
          <div className="adminBrand">
            <a href="/admin" aria-label="Painel MaIA">
              <Wordmark />
            </a>
            <AdminNav />
          </div>

          <div className="adminTopbarActions">
            <a className="adminGhostLink" href="/" target="_blank" rel="noreferrer">
              Ver site
            </a>
            <span className="adminUser">{user.email}</span>
            <form action={logoutAction}>
              <button className="adminGhostButton" type="submit">
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="adminMain">{children}</main>
    </div>
  );
}
