import type { Metadata, Viewport } from "next";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "InterpreteLabBR – Interpretador de Hemograma",
  description:
    "Interpreta laudos de hemograma segundo os valores de referência da população adulta brasileira (PNS) e prepara o paciente do SUS para a consulta.",
  applicationName: "InterpreteLabBR",
  appleWebApp: {
    capable: true,
    title: "InterpreteLabBR",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#667eea",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        <noscript>Ative o JavaScript para usar o InterpreteLabBR.</noscript>
        <div id="root">{children}</div>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
