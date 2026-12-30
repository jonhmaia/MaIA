import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

/** Só a Stripe entra na página de pagamento: os campos do cartão, a confirmação e o 3D Secure do banco */
const POLITICA_PAGAR = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://js.stripe.com https://*.js.stripe.com${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.stripe.com",
  "font-src 'self'",
  // O Stripe.js busca aqui a folha da Figtree para usar dentro dos campos do cartão
  `connect-src 'self' https://api.stripe.com https://*.stripe.com https://fonts.googleapis.com${dev ? " ws:" : ""}`,
  "frame-src https://js.stripe.com https://*.js.stripe.com https://hooks.stripe.com",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** Ninguém emoldura o painel nem o pagamento para roubar cliques, e o código do link não vai para outros sites */
const FECHADO = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
  async headers() {
    return [
      { source: "/pagar/:caminho*", headers: [...FECHADO, { key: "Content-Security-Policy", value: POLITICA_PAGAR }] },
      { source: "/admin/:caminho*", headers: [...FECHADO, { key: "Content-Security-Policy", value: "frame-ancestors 'none'" }] },
    ];
  },
};

export default nextConfig;
