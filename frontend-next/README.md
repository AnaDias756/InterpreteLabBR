# InterpreteLabBR – front-end web (Next.js)

Versão web (PWA) do InterpreteLabBR, migrada do Create React App para **Next.js 16** com
**exportação estática** (`output: 'export'`). A versão em CRA está preservada na tag
[`v1.0.0`](https://github.com/AnaDias756/InterpreteLabBR/tree/v1.0.0/frontend-web).

- Página única, pré-renderizada no build: o HTML já chega com o formulário e o
  React hidrata a página no navegador.
- PWA completo: manifesto (`src/app/manifest.ts`), ícones próprios e service worker
  (`public/sw.js`) que guarda só a interface. As chamadas à API nunca são armazenadas.
- Removidos os utilitários de adaptação ao navegador do CRA (`polyfills.ts`,
  `mobileOptimizations.ts`, `mobileDetection.ts`, 1.239 linhas).

## Desenvolvimento

```bash
npm install
NEXT_PUBLIC_API_URL=http://localhost:8000 npm run dev   # http://localhost:3000
```

O service worker só é registrado no build de produção.

## Build e publicação

```bash
npm run build     # gera a pasta out/
npx serve out     # para conferir localmente
```

No Netlify, defina o **Base directory** do site como `frontend-next`. O
`netlify.toml` desta pasta já define o comando de build, a pasta `out`, a URL da API
(`NEXT_PUBLIC_API_URL`) e os cabeçalhos de cache e segurança.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `src/app/layout.tsx` | HTML raiz (`lang="pt-BR"`), metadados, registro do service worker |
| `src/app/page.tsx` | Página única, que renderiza o `App` |
| `src/app/manifest.ts` | Manifesto do PWA |
| `src/components/` | `App` (Client Component) e os componentes da interface |
| `src/services/api.ts` | Cliente da API (FastAPI) com novas tentativas e backoff |
| `public/sw.js` | Service worker |
