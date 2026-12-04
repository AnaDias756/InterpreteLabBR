# Dados brutos reais da Frente A (tablet Galaxy Tab S9 FE, Android 16)

## Fluidez (rolagem)
- `frente_a_rolagem.csv`: gfxinfo por repetição (app e PWA). PWA = 0 frames (gfxinfo não captura o pipeline do Chrome).
- `frente_a_rolagem_coleta2.csv`: segunda coleta independente (reprodutibilidade; app ~0,2% janky; PWA 0 frames).

## Memória (RAM) e inicialização — dados do TCC
- `frente_a_memoria_inicializacao.csv`: 10 repetições coletadas em 15/10/2026 com
  `tests/coletar_frente_a.bat`. Reproduzem os valores do TCC: inicialização do app
  241,3 ± 33,3 ms; RAM do app 84,9 ± 0,2 MB; RAM do PWA 235,0 ± 18,7 MB (−63,9%).
  Conversão: MB = KB / 1024 (PSS, `dumpsys meminfo`).
- Como o script coletou:
  - **App:** em cada repetição o script fecha o app (`am force-stop`), reabre
    (`am start -W`, que dá o tempo de inicialização) e lê `TOTAL PSS` 4 s depois.
  - **PWA:** a página é aberta uma vez no Chrome; o script faz 10 leituras seguidas
    de `TOTAL PSS` do processo `com.android.chrome`, a cada 2 s, na mesma sessão.
  - As fases rodaram em sequência (primeiro o app, depois o PWA), no mesmo aparelho.
  - Só o processo principal do Chrome foi medido (o renderizador e o processo de GPU,
    que são processos separados, ficaram de fora).
- Proveniência: o arquivo de saída original (`coleta_frente_a.txt`) foi sobrescrito
  em 03/12/2026, quando o script foi executado novamente para demonstração. Os
  valores deste CSV vêm do registro da coleta original feito na sessão de análise.

## Verificação complementar (pós-entrega)
- `verificacao_memoria_processos_2026-12-03.csv`: leitura única de 03/12/2026, com
  `dumpsys meminfo` listando todos os processos, PWA e app na tela de resultados.
  Chrome completo (principal + GPU + renderizador + zygote) ≈ 419 MB × app ≈ 108 MB
  (≈ 3,9×). Não faz parte dos resultados do TCC.
