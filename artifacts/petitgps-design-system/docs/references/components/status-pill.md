# Chip de estado

## Evidência de origem

- `artifacts/beeline-navigator/app/index.tsx:394-410` — estado de build e conexão.
- `artifacts/beeline-navigator/app/index.tsx:514-518` — chip conectado/offline.
- `artifacts/beeline-navigator/app/index.tsx:643-645,652-653` — dimensões e texto.

## Padrão visual

Chip compacto em cápsula, acompanhado de ponto ou ícone e uma palavra curta.
Turquesa identifica estado ativo; cinza identifica estado secundário. Erro
permanece vermelho.

## Limite

A cor não comunica o estado sozinha; manter o texto acessível junto ao indicador.
