# Barra de progresso

## Evidência de origem

- `artifacts/beeline-navigator/firmware/beeline-esp32.ino:544-550` — cor da faixa
  ativa do velocímetro.
- `artifacts/beeline-navigator/firmware/beeline-esp32.ino:830-852` — faixa e
  percentual da viagem.
- `artifacts/beeline-navigator/app/index.tsx:501-503` — texto de preparação
  compacto usado como referência de indicador.

## Padrão visual

Base neutra com preenchimento turquesa. O percentual acompanha a ponta do
preenchimento e mantém contraste em qualquer posição; em uso real, respeitar a
semântica de cada dado e não confundir progresso de viagem com velocidade.

## Limite

O preview não reproduz os limites de velocidade nem a lógica de cálculo da
viagem do firmware.
