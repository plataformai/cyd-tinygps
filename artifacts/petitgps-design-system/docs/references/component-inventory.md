# Inventário de padrões visuais

## Origem

Fonte: artefato local `artifacts/beeline-navigator`, lido em 2026-12-07.
O app não declara um pacote compartilhado de componentes; este inventário
normaliza padrões recorrentes de interface para facilitar inspiração e reuso.
Não inclui a lógica nativa de Maps, Bluetooth, permissões ou firmware.

| Família | Referência | Evidência de uso | Bloco | Estado |
| --- | --- | --- | --- | --- |
| Ação primária | `components/action-button.md` | Ações de conexão e GPS; estilos reutilizados em painéis | 1 | implemented |
| Chip de estado | `components/status-pill.md` | Disponibilidade e conexão do dispositivo | 1 | implemented |
| Card de instrução | `components/instruction-card.md` | Símbolo, distância, texto e via | 1 | implemented |
| Faixa de telemetria | `components/telemetry-row.md` | Velocidade, rumo e restante ao destino | 1 | implemented |
| Barra de progresso | `components/progress-bar.md` | Faixa de velocidade e progresso de viagem | 1 | implemented |

## Primitivas de apoio

Os exemplos usam primitivas acessíveis do scaffold web (`Button`, `Badge`,
`Card` e `Progress`) como apresentação, não como código copiado do app. O código
de origem usa React Native e estilos locais; esta camada web ilustra somente o
contrato visual.

O painel de conexão é uma composição demonstrativa descrita em
`patterns/connection-panel.md`, não uma família de componentes independente.

## Runtime observado

- Aplicativo Expo/React Native, com cores definidas em `constants/colors.ts`.
- Tema Android atual é fixo no modo escuro; a tela diurna da ESP32 fornece a
  referência para o tema claro derivado.
- Inter é carregada no app em `_layout.tsx`; o firmware usa TTF separado somente
  para glifos direcionais.
- O ícone original está em `assets/images/icon.png`; a variante recolorida é
  mantida em `logos/logo-turquoise.png`.

## Fora do inventário

`ArrowCapturePanel` e `ManeuverCatalogPanel` contêm fluxos específicos da coleta,
do catálogo de setas e dos módulos Android. São citados como evidência de
superfícies e estados, mas não são apresentados como componentes portáveis.
