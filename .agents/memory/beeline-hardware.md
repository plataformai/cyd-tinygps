---
name: Diagnóstico físico PetitGPS
description: Limites de conclusões sobre o display e alterações que exigem confirmação na placa.
---

Separar melhorias de robustez e desempenho do firmware da solução, ainda não confirmada, de orientação e ruído no display físico.

**Why:** O usuário definiu explicitamente que otimizações não devem ser apresentadas como solução de orientação, ruído ou pinagem.

**How to apply:** Identificar a revisão exata do hardware antes de trocar biblioteca ou driver. Não adotar buffer completo ou double buffering sem medir memória disponível com BLE ativo. Relatar separadamente verificações locais e verificações que dependem da placa e do telefone.

## Variante física apresentada

A placa fotografada é marcada ESP32-2432S028 e possui USB-C e micro-USB. O usuário confirmou que o problema de exibição foi resolvido após aplicar o perfil recomendado para a variante de dois USB: ST7789, ordem BGR e inversão de cores desativada, mantendo os pinos ESP32 existentes.

**Why:** O firmware com a configuração ILI9341 apresentava imagem cortada/espelhada nessa unidade; a confirmação do usuário valida que a configuração de driver do painel era o problema prático, não uma razão para trocar a pinagem.

**How to apply:** Para novas alterações nesta placa específica, preservar o setup que resolveu o display e não voltar ao ILI9341 nem sugerir troca de fios sem evidência nova. Isso não prova que todas as placas ESP32-2432S028 tenham o mesmo controlador.

## Identificação BLE na bancada

Os primeiros testes mostraram o UUID BeeLine sem nome visível, sem distinguir anúncio de serviços após conexão. Em novos prints, o nRF Connect mostrou explicitamente o nome BeeLine-ESP32 e o UUID do serviço no anúncio expandido, além de conexão GATT bem-sucedida com esse serviço.

**Why:** Um serviço GATT correto pode existir mesmo quando o nome ou UUID esperado não aparece no advertising; os novos prints eliminam essa ambiguidade para o teste observado, mas não provam a conexão pelo app BeeLine.

**How to apply:** Separar UUID anunciado de UUID descoberto após conexão. Priorizar versão efetivamente instalada, permissões e scanner do app no diagnóstico atual; não apresentar a conexão pelo nRF como prova de funcionamento do app BeeLine.

O usuário confirmou que a conexão pelo app voltou a funcionar após ajustar as permissões do BeeLine no celular.

**Why:** A busca BLE do app depende das permissões Android; a placa aparecia corretamente no nRF Connect, mas o BeeLine não a encontrava antes do ajuste.

**How to apply:** Se a placa aparece e conecta pelo nRF Connect, mas o BeeLine não a encontra, verificar primeiro as permissões do app no Android antes de gerar outro APK ou firmware.

## Ícones TTF na placa

O usuário confirmou que o comando de teste exibe corretamente a flecha da fonte,
a distância e a via na placa após a implantação do TTF.

**Why:** Confirmação física do usuário, não inferência dos testes simulados.

**How to apply:** Distinguir falha de reconhecimento da notificação real de falha
de renderização; o teste confirma esse caminho de desenho/envio, não a
interpretação de todas as mensagens do Maps.

## Áreas de toque das telas de navegação

O usuário definiu que a área superior inteira deve alternar as duas telas:
direcionamento/bússola na original e velocímetro/direcionamento na alternativa.
As barras inferiores são inertes, mas o ícone noite/dia alterna o tema nas duas telas.

**Why:** O usuário espera tocar no conteúdo principal, não em uma faixa estreita na borda.

**How to apply:** Manter os toques da área superior para trocar telas, reservar o ícone de tema como controle independente no rodapé e manter as barras sem ação.

