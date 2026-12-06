import App from "@/components/App";

// Página única. O App é um Client Component, pré-renderizado no build
// (o HTML já chega com o formulário) e hidratado no navegador.
export default function Page() {
  return <App />;
}
