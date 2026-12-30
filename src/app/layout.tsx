import type { Metadata, Viewport } from "next";
import { Figtree, Newsreader } from "next/font/google";
import { headers } from "next/headers";
import { TEMA_SCRIPT } from "./tema";
import "./globals.css";

const display = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const texto = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const TITULO = "MaIA Inteligência Artificial | Soluções que criam raiz na sua empresa";
const DESCRICAO =
  "Inteligência artificial agêntica, estruturação digital e sistemas sob medida. Mais de 70 projetos entregues e R$ 1,5 bilhão em impacto positivo.";
const OG = { url: "/og.png", width: 1200, height: 630, alt: "maia: noite de lua cheia no cerrado goiano" };

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");

  return {
    metadataBase: new URL(`${protocol}://${host}`),
    title: TITULO,
    description: DESCRICAO,
    openGraph: { title: TITULO, description: DESCRICAO, type: "website", locale: "pt_BR", images: [OG] },
    twitter: { card: "summary_large_image", title: TITULO, description: DESCRICAO, images: [OG.url] },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7ecd6" },
    { media: "(prefers-color-scheme: dark)", color: "#0d131d" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // O script abaixo define data-theme antes da primeira pintura
    <html lang="pt-BR" className={`${display.variable} ${texto.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: TEMA_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
