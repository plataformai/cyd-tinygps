# Situações sem ícone adequado

Consulta: 2026-11-15. Fonte: https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver

Não substituir essas situações por flechas que alterem o significado.
Cada linha abaixo é um tipo oficial, inclusive variantes de sentido e direção.

| Tipo oficial | Necessidade |
|---|---|
| FERRY_BOAT | Falta símbolo específico de balsa/barco ou trem. |
| FERRY_TRAIN | Falta símbolo específico de balsa/barco ou trem. |
| MERGE_UNSPECIFIED | Falta convergência em frente (duas vias tornam-se uma); o firmware mostra texto, não uma bifurcação. |
| OFF_RAMP_SHARP_LEFT | Falta curva acentuada à esquerda/direita, distinta da curva de 90 graus. |
| OFF_RAMP_SHARP_RIGHT | Falta curva acentuada à esquerda/direita, distinta da curva de 90 graus. |
| OFF_RAMP_U_TURN_CLOCKWISE | Falta retorno horário: não inverter silenciosamente o retorno existente. |
| ON_RAMP_SHARP_LEFT | Falta curva acentuada à esquerda/direita, distinta da curva de 90 graus. |
| ON_RAMP_SHARP_RIGHT | Falta curva acentuada à esquerda/direita, distinta da curva de 90 graus. |
| ON_RAMP_U_TURN_CLOCKWISE | Falta retorno horário: não inverter silenciosamente o retorno existente. |
| ROUNDABOUT_CLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_COUNTERCLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_EXIT_CLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_EXIT_COUNTERCLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_LEFT_CLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_LEFT_COUNTERCLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_RIGHT_CLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_RIGHT_COUNTERCLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_SHARP_LEFT_CLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_SHARP_LEFT_COUNTERCLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_SHARP_RIGHT_CLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_SHARP_RIGHT_COUNTERCLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_SLIGHT_LEFT_CLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_SLIGHT_LEFT_COUNTERCLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_SLIGHT_RIGHT_CLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_SLIGHT_RIGHT_COUNTERCLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_STRAIGHT_CLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_STRAIGHT_COUNTERCLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_U_TURN_CLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| ROUNDABOUT_U_TURN_COUNTERCLOCKWISE | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| TURN_SHARP_LEFT | Falta curva acentuada à esquerda/direita, distinta da curva de 90 graus. |
| TURN_SHARP_RIGHT | Falta curva acentuada à esquerda/direita, distinta da curva de 90 graus. |
| TURN_U_TURN_CLOCKWISE | Falta retorno horário: não inverter silenciosamente o retorno existente. |
| UNKNOWN | Não é uma orientação direcional; manter desconhecida. |

Total: 33 tipos oficiais sem símbolo adequado (UNKNOWN não representa uma manobra).

## Associações que precisam de confirmação visual

- `merge_left`, `merge_right`: os desenhos da fonte precisam ser confirmados para convergência lateral.
- `destination_left`, `destination_right`: confirmar se as flechas com marca de destino comunicam o lado do destino sem sugerir uma curva indevida.

## Informações complementares fora da enumeração de manobras

- Faixas: combinar quantidade, direções e destaque por faixa; não há família completa validada nesta fonte.
- Manobra seguinte (Depois): pode usar os mesmos ícones, mas precisa de dados e área separada.
- Rotatórias: prever sentidos horário/anti-horário, entrada, saída, direção e número da saída.
