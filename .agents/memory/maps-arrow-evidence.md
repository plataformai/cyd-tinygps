---
name: Evidência das setas do Maps
description: Limites da identificação visual e remoção dos instrumentos temporários de coleta.
---

Usar os desenhos coletados no telefone para reconhecer manobras; não deduzir uma direção de um ícone desconhecido. A seta inicial com haste tracejada indica a orientação do Maps, não comprova alinhamento físico do veículo.

O usuário aprovou uma sessão opcional de captura local por até 14 dias, com revisão e rotulagem manual após estacionar. A coleta pode incluir imagens, horários e texto da notificação; não deve ser enviada automaticamente. Limitar a retenção e permitir interromper, exportar e apagar.

**Why:** As capturas reais mostraram textos contendo somente via e distância, enquanto a manobra vinha na imagem. O usuário pediu ligar essa leitura às flechas da fonte e remover o diagnóstico temporário após a coleta.

**How to apply:** Novos tipos de seta precisam de evidência própria e rótulo confirmado. A sessão de coleta consentida é temporária, separada do reconhecimento normal; não restabelecer diagnósticos antigos nem compartilhar dados sem ação explícita do usuário.

## Semântica confirmada pelo usuário

O usuário identificou o desenho de bifurcação com ramo direito destacado como pegar a via da direita; o desenho de duas vias convergindo como seguir em frente na convergência; e o pino como destino/ponto de chegada.

**Why:** Essas interpretações foram fornecidas pelo usuário ao revisar as primeiras amostras reais. Um ícone de destino antecipado não comprova que o veículo já chegou.

**How to apply:** Preservar a distinção entre bifurcação, convergência, orientação de faixa e curva leve. A indicação “Depois” é outra manobra, não substitui a atual; fotos da tela do Maps não comprovam que esses dados estejam disponíveis na notificação.

## Cobertura do catálogo

Mapear todos os tipos documentados que tenham correspondência na fonte fornecida, usar as coletas para alimentar situações não documentadas e listar todas as situações sem ícone previsto para o usuário construí-los posteriormente. Preparar APK e ESP32 para os tipos cobertos.

A cobertura inclui implantar a exibição efetiva do ícone da fonte na ESP32, não somente catalogá-lo. O usuário aceita confirmar associações entre situações e ícones quando necessário; a ausência de amostra de notificação não deve impedir a renderização e seu teste controlado.

Manter as referências da documentação online para consultas posteriores e eventuais atualizações.

**Why:** O usuário definiu esse escopo para ampliar o catálogo sem esperar uma coleta de cada tipo.

**How to apply:** Separar cobertura semântica da fonte de reconhecimento das imagens das notificações: a documentação não fornece automaticamente o código da manobra ao listener atual. Não criar os ícones faltantes sem solicitação.
