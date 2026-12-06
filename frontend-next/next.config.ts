import type { NextConfig } from "next";

// Exportação estática: `next build` gera a pasta `out/` (HTML, CSS, JS e o
// service worker), publicada como site estático no Netlify.
// `cacheComponents` e `partialPrefetching` não são suportados com
// `output: 'export'`, por isso ficam desligados (ver docs: static-exports).
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
