# Cobertura de manobras PetitGPS

Consulta da documentação: 2026-11-15. Snapshot: `google-maneuvers-reference.json`.

## Referências para consulta e atualização

- https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver
- https://developers.google.com/maps/documentation/navigation/android-sdk/tbt-feed
- https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/StepInfo

O catálogo online descreve tipos do Navigation SDK; o listener não recebe esses códigos.
As imagens das notificações continuam dependendo de amostras confirmadas.
Equivalência semântica não é identidade de desenho nem comprovação de reconhecimento.

## Todos os tipos documentados

| Tipo oficial | Comando | Símbolo da fonte | Situação | Observação |
|---|---|---|---|---|
| [DEPART](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#DEPART) | depart | nav_depart | implementado | Equivalência por categoria; ver confirmação e evidência. |
| [DESTINATION](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#DESTINATION) | destination | nav_direction_arrive | implementado | Equivalência por categoria; ver confirmação e evidência. |
| [DESTINATION_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#DESTINATION_LEFT) | destination_left | nav_direction_arrive_leftpng | confirmar associação | Equivalência por categoria; ver confirmação e evidência. |
| [DESTINATION_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#DESTINATION_RIGHT) | destination_right | nav_direction_arrive_right | confirmar associação | Equivalência por categoria; ver confirmação e evidência. |
| [FERRY_BOAT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#FERRY_BOAT) | — | — | sem ícone | Falta símbolo específico de balsa/barco ou trem. |
| [FERRY_TRAIN](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#FERRY_TRAIN) | — | — | sem ícone | Falta símbolo específico de balsa/barco ou trem. |
| [FORK_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#FORK_LEFT) | fork_left | nav_fork_slight_left | implementado | Bifurcação; não confundir com faixa recomendada. |
| [FORK_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#FORK_RIGHT) | fork_right | nav_fork_slight_right | implementado | Bifurcação; não confundir com faixa recomendada. |
| [MERGE_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#MERGE_LEFT) | merge_left | nav_merge_left | confirmar associação | Equivalência por categoria; ver confirmação e evidência. |
| [MERGE_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#MERGE_RIGHT) | merge_right | nav_merge_right | confirmar associação | Equivalência por categoria; ver confirmação e evidência. |
| [MERGE_UNSPECIFIED](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#MERGE_UNSPECIFIED) | merge | — | sem ícone | Equivalência por categoria; ver confirmação e evidência. |
| [NAME_CHANGE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#NAME_CHANGE) | straight | nav_direction_continue_straight | implementado | Equivalência por categoria; ver confirmação e evidência. |
| [OFF_RAMP_KEEP_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#OFF_RAMP_KEEP_LEFT) | fork_left | nav_fork_slight_left | implementado | Bifurcação; não confundir com faixa recomendada. |
| [OFF_RAMP_KEEP_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#OFF_RAMP_KEEP_RIGHT) | fork_right | nav_fork_slight_right | implementado | Bifurcação; não confundir com faixa recomendada. |
| [OFF_RAMP_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#OFF_RAMP_LEFT) | left | nav_direction_continue_left | implementado | Mesma direção; o símbolo não distingue acesso de cruzamento. |
| [OFF_RAMP_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#OFF_RAMP_RIGHT) | right | nav_direction_continue_right | implementado | Mesma direção; o símbolo não distingue acesso de cruzamento. |
| [OFF_RAMP_SHARP_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#OFF_RAMP_SHARP_LEFT) | — | — | sem ícone | Falta curva acentuada à esquerda/direita, distinta da curva de 90 graus. |
| [OFF_RAMP_SHARP_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#OFF_RAMP_SHARP_RIGHT) | — | — | sem ícone | Falta curva acentuada à esquerda/direita, distinta da curva de 90 graus. |
| [OFF_RAMP_SLIGHT_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#OFF_RAMP_SLIGHT_LEFT) | slight_left | nav_direction_continue_slight_left | implementado | Curva leve, incluindo entrada/saída de acesso. |
| [OFF_RAMP_SLIGHT_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#OFF_RAMP_SLIGHT_RIGHT) | slight_right | nav_direction_continue_slight_right | implementado | Curva leve, incluindo entrada/saída de acesso. |
| [OFF_RAMP_UNSPECIFIED](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#OFF_RAMP_UNSPECIFIED) | straight | nav_direction_continue_straight | implementado | Equivalência por categoria; ver confirmação e evidência. |
| [OFF_RAMP_U_TURN_CLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#OFF_RAMP_U_TURN_CLOCKWISE) | — | — | sem ícone | Falta retorno horário: não inverter silenciosamente o retorno existente. |
| [OFF_RAMP_U_TURN_COUNTERCLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#OFF_RAMP_U_TURN_COUNTERCLOCKWISE) | uturn | nav_continue_uturn | implementado | Retorno anti-horário; símbolo existente. |
| [ON_RAMP_KEEP_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ON_RAMP_KEEP_LEFT) | fork_left | nav_fork_slight_left | implementado | Bifurcação; não confundir com faixa recomendada. |
| [ON_RAMP_KEEP_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ON_RAMP_KEEP_RIGHT) | fork_right | nav_fork_slight_right | implementado | Bifurcação; não confundir com faixa recomendada. |
| [ON_RAMP_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ON_RAMP_LEFT) | left | nav_direction_continue_left | implementado | Mesma direção; o símbolo não distingue acesso de cruzamento. |
| [ON_RAMP_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ON_RAMP_RIGHT) | right | nav_direction_continue_right | implementado | Mesma direção; o símbolo não distingue acesso de cruzamento. |
| [ON_RAMP_SHARP_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ON_RAMP_SHARP_LEFT) | — | — | sem ícone | Falta curva acentuada à esquerda/direita, distinta da curva de 90 graus. |
| [ON_RAMP_SHARP_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ON_RAMP_SHARP_RIGHT) | — | — | sem ícone | Falta curva acentuada à esquerda/direita, distinta da curva de 90 graus. |
| [ON_RAMP_SLIGHT_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ON_RAMP_SLIGHT_LEFT) | slight_left | nav_direction_continue_slight_left | implementado | Curva leve, incluindo entrada/saída de acesso. |
| [ON_RAMP_SLIGHT_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ON_RAMP_SLIGHT_RIGHT) | slight_right | nav_direction_continue_slight_right | implementado | Curva leve, incluindo entrada/saída de acesso. |
| [ON_RAMP_UNSPECIFIED](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ON_RAMP_UNSPECIFIED) | straight | nav_direction_continue_straight | implementado | Equivalência por categoria; ver confirmação e evidência. |
| [ON_RAMP_U_TURN_CLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ON_RAMP_U_TURN_CLOCKWISE) | — | — | sem ícone | Falta retorno horário: não inverter silenciosamente o retorno existente. |
| [ON_RAMP_U_TURN_COUNTERCLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ON_RAMP_U_TURN_COUNTERCLOCKWISE) | uturn | nav_continue_uturn | implementado | Retorno anti-horário; símbolo existente. |
| [ROUNDABOUT_CLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_CLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_COUNTERCLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_COUNTERCLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_EXIT_CLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_EXIT_CLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_EXIT_COUNTERCLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_EXIT_COUNTERCLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_LEFT_CLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_LEFT_CLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_LEFT_COUNTERCLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_LEFT_COUNTERCLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_RIGHT_CLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_RIGHT_CLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_RIGHT_COUNTERCLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_RIGHT_COUNTERCLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_SHARP_LEFT_CLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_SHARP_LEFT_CLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_SHARP_LEFT_COUNTERCLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_SHARP_LEFT_COUNTERCLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_SHARP_RIGHT_CLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_SHARP_RIGHT_CLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_SHARP_RIGHT_COUNTERCLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_SHARP_RIGHT_COUNTERCLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_SLIGHT_LEFT_CLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_SLIGHT_LEFT_CLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_SLIGHT_LEFT_COUNTERCLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_SLIGHT_LEFT_COUNTERCLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_SLIGHT_RIGHT_CLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_SLIGHT_RIGHT_CLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_SLIGHT_RIGHT_COUNTERCLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_SLIGHT_RIGHT_COUNTERCLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_STRAIGHT_CLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_STRAIGHT_CLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_STRAIGHT_COUNTERCLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_STRAIGHT_COUNTERCLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_U_TURN_CLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_U_TURN_CLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [ROUNDABOUT_U_TURN_COUNTERCLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#ROUNDABOUT_U_TURN_COUNTERCLOCKWISE) | — | — | sem ícone | Falta rotatória com sentido de circulação, direção/saída e número quando disponível. |
| [STRAIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#STRAIGHT) | straight | nav_direction_continue_straight | implementado | Equivalência por categoria; ver confirmação e evidência. |
| [TURN_KEEP_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#TURN_KEEP_LEFT) | fork_left | nav_fork_slight_left | implementado | Bifurcação; não confundir com faixa recomendada. |
| [TURN_KEEP_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#TURN_KEEP_RIGHT) | fork_right | nav_fork_slight_right | implementado | Bifurcação; não confundir com faixa recomendada. |
| [TURN_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#TURN_LEFT) | left | nav_direction_continue_left | implementado | Mesma direção; o símbolo não distingue acesso de cruzamento. |
| [TURN_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#TURN_RIGHT) | right | nav_direction_continue_right | implementado | Mesma direção; o símbolo não distingue acesso de cruzamento. |
| [TURN_SHARP_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#TURN_SHARP_LEFT) | — | — | sem ícone | Falta curva acentuada à esquerda/direita, distinta da curva de 90 graus. |
| [TURN_SHARP_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#TURN_SHARP_RIGHT) | — | — | sem ícone | Falta curva acentuada à esquerda/direita, distinta da curva de 90 graus. |
| [TURN_SLIGHT_LEFT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#TURN_SLIGHT_LEFT) | slight_left | nav_direction_continue_slight_left | implementado | Curva leve, incluindo entrada/saída de acesso. |
| [TURN_SLIGHT_RIGHT](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#TURN_SLIGHT_RIGHT) | slight_right | nav_direction_continue_slight_right | implementado | Curva leve, incluindo entrada/saída de acesso. |
| [TURN_U_TURN_CLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#TURN_U_TURN_CLOCKWISE) | — | — | sem ícone | Falta retorno horário: não inverter silenciosamente o retorno existente. |
| [TURN_U_TURN_COUNTERCLOCKWISE](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#TURN_U_TURN_COUNTERCLOCKWISE) | uturn | nav_continue_uturn | implementado | Retorno anti-horário; símbolo existente. |
| [UNKNOWN](https://developers.google.com/maps/documentation/navigation/android-sdk/reference/com/google/android/libraries/mapsplatform/turnbyturn/model/Maneuver#UNKNOWN) | — | — | sem ícone | Não é uma orientação direcional; manter desconhecida. |

## Catálogo embarcado e evidência

| Comando | Significado | Ícone | Reconhecimento por imagem |
|---|---|---|---|
| straight | Siga em frente | nav_direction_continue_straight | amostra confirmada |
| slight_left | Siga levemente à esquerda | nav_direction_continue_slight_left | amostra confirmada |
| left | Vire à esquerda | nav_direction_continue_left | amostra confirmada |
| slight_right | Siga levemente à direita | nav_direction_continue_slight_right | amostra confirmada |
| right | Vire à direita | nav_direction_continue_right | amostra confirmada |
| uturn | Faça o retorno | nav_continue_uturn | amostra confirmada |
| depart | Orientação inicial do Maps | nav_depart | amostra confirmada |
| depart_left | Partida à esquerda | nav_depart_left | pendente de amostra |
| depart_right | Partida à direita | nav_depart_right | pendente de amostra |
| destination | Destino adiante | nav_direction_arrive | amostra confirmada |
| destination_left | Destino à esquerda | nav_direction_arrive_leftpng | pendente de amostra; confirmar associação visual |
| destination_right | Destino à direita | nav_direction_arrive_right | pendente de amostra; confirmar associação visual |
| fork_left | Na bifurcação, siga à esquerda | nav_fork_slight_left | pendente de amostra |
| fork_right | Na bifurcação, siga à direita | nav_fork_slight_right | amostra confirmada |
| fork_straight | Na bifurcação, siga em frente | nav_fork_straight | pendente de amostra |
| fork_turn_left | Na bifurcação, vire à esquerda | nav_fork_left | pendente de amostra |
| fork_turn_right | Na bifurcação, vire à direita | nav_fork_right | pendente de amostra |
| merge_left | Convergência à esquerda | nav_merge_left | pendente de amostra; confirmar associação visual |
| merge_right | Convergência à direita | nav_merge_right | pendente de amostra; confirmar associação visual |
| merge | Siga em frente na convergência | Sem ícone: texto de convergência | amostra confirmada |

## Limites e decisões

- As camadas cinzas representam ramos alternativos, não faixas recomendadas.
- Partida é orientação inicial do Maps, não alinhamento físico do telefone/veículo.
- Destino adiante não significa chegada efetiva, nem encerra a viagem.
- OFF_RAMP_LEFT/RIGHT usam a direção esquerda/direita; a tabela oficial também permite símbolos de convergência, mas essa alternativa requer validação visual.
- Símbolos laterais de destino e convergências laterais ficam disponíveis para teste controlado, com confirmação explícita no painel. Não têm reconhecimento automático ativado.
- Faixas recomendadas, a instrução Depois e número da saída de rotatória exigem dados próprios; não constam deste conjunto de imagens.

## Como atualizar

1. Consultar os links acima e comparar a lista de constantes com o snapshot JSON, preservando nomes e descrições.
2. Atualizar o catálogo do app e classificar tipos novos no gerador; ele falha se encontrar um tipo não classificado.
3. Adicionar apenas máscaras reais confirmadas ao arquivo de amostras sanitizado, sem textos pessoais.
4. Executar `python3 scripts/sync-maneuver-catalog.py` e `python3 scripts/generate-beeline-font.py`.
5. Executar os testes do catálogo, reconhecimento, exportação e firmware; gerar novamente os pacotes.
