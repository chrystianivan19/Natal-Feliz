import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // O indicador de dev fica no topo para não cobrir o menu inferior no celular.
  devIndicators: { position: "top-right" },
  async headers() {
    return [{ source: "/painel/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
  images: {
    // A cota grátis de otimização da Vercel acabou (erro 402) e as fotos sumiam.
    // Elas já são salvas comprimidas em WebP, então vão direto do Supabase.
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: "davmxcpeembyirdpnkch.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
