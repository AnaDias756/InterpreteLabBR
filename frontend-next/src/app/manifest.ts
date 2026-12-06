import type { MetadataRoute } from "next";

// Com `output: 'export'`, o manifesto precisa ser gerado como arquivo estático no build.
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "InterpreteLabBR – Interpretador de Hemograma",
    short_name: "InterpreteLabBR",
    description:
      "Interpreta laudos de hemograma segundo a referência da população adulta brasileira (PNS).",
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f8f9fa",
    theme_color: "#667eea",
    categories: ["health", "medical"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
