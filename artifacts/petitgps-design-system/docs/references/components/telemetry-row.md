# Faixa de telemetria

## Evidência de origem

- `artifacts/beeline-navigator/app/index.tsx:479-495` — velocidade, rumo e
  restante ao destino.
- `artifacts/beeline-navigator/app/index.tsx:629-634` — proporções e tamanhos.

## Padrão visual

Agrupar até três leituras em uma faixa. Rótulos curtos e discretos ficam acima
dos valores; unidade acompanha o valor, e a distância ao destino recebe espaço
adicional quando necessário.

## Limite

Não inferir valores ausentes nem destacar todas as leituras com turquesa.
