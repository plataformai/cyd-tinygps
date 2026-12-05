# PetitGPS — firmware ESP32

Este sketch cria um periférico BLE chamado `PetitGPS-ESP32`, recebe cada instrução como JSON pela característica GATT de escrita e desenha a seta no display integrado da placa ESP32-2432S028.

## Catálogo ampliado de ícones

Atualize **APK e firmware** para usar os novos tipos. O firmware agora recebe
20 comandos semânticos: 19 possuem símbolo da fonte; `merge` (convergência em
frente) mostra texto porque não há desenho adequado confirmado na fonte.
As bifurcações preservam camadas de ramo recomendado e ramos alternativos.
Não há leitura de TTF em tempo de execução nem framebuffer novo.

No app, abra **Ícones da ESP32**, ative o **teste de bancada** somente
estacionado e envie cada tipo. A linha `TESTE DE BANCADA` distingue os dados
simulados. Encerre o teste para restaurar a orientação atual ou a tela de
espera; enquanto estiver testando, o app pausa o envio automático de manobras.
Convergências laterais e destinos laterais exigem confirmação visual para
cada teste e não têm reconhecimento automático ativado.

O catálogo completo, lacunas, evidências e links oficiais estão em
`docs/navigation/MANOBRAS.md` e `docs/navigation/ICONES-FALTANTES.md` neste ZIP
(no repositório, a mesma pasta fica na raiz). A documentação oficial foi
consultada em 15/11/2026:
https://developers.google.com/maps/documentation/navigation/android-sdk/tbt-feed

As 11 amostras confirmadas incluem partida, frente contínua, curvas leves,
retorno, bifurcação direita e dois desenhos de destino, além de esquerda e
direita. Destino adiante não aciona chegada. Coleta rotulada não treina
automaticamente o reconhecedor.

O firmware recebe rumo GPS, distância restante e orientações do APK PetitGPS.
Um APK antigo sem esses recursos não envia os campos correspondentes. Se você
já instalou o APK com suporte à orientação textual, as mudanças visuais e de
memória da bússola abaixo exigem **somente atualizar o firmware**. Os ZIPs são
pacotes-fonte, não binários compilados.

## Ajustes visuais e memória temporária do rumo

- A tela de espera não mostra mais um título grande acima da mensagem. As duas mensagens
  ficam centralizadas como um bloco na região esquerda superior: primeiro
  `Aguardando instrucoes`, depois uma linha vazia e `Conecte pelo app Android`.
- Na régua, somente a faixa da velocidade instantânea válida usa `COLOR_AMBER`:
  0 até 50 inclusive; acima de 50 até 100 inclusive; acima de 100 km/h. As demais
  usam `COLOR_SPEED_HIGH`. Sem velocidade válida, todas ficam na cor fraca.
  A indicação visual é limitada a 140; o número pode continuar acima de 140.
- Na tela alternativa, o velocímetro circular usa os mesmos limites e destaca
  somente a faixa ativa, como a régua horizontal da tela original. Esse arco
  ativo tem quatro traços concêntricos para ficar mais visível. Aumentamos a
  altura do velocímetro e da área de orientação. O percentual fica junto à
  borda do preenchimento: em preto, logo antes do limite direito do amarelo acima
  de 15%; em amarelo, logo depois do preenchimento e sobre o cinza escuro até 15%.
  A área não preenchida da barra é cinza escuro nos modos dia e noite.
  O percentual usa uma fonte menor para manter a barra mais limpa.
  O número no centro do velocímetro usa cinza; os marcadores da escala usam um
  cinza mais escuro, preservando amarelo para 50 e 100 km/h.
  Removemos `INICIO` e `DESTINO` da borda inferior e baixamos a barra de evolução.
  O rótulo `VIAGEM` e a linha divisória central foram removidos.
- O rótulo `VELOCIDADE` foi removido. Número e unidade foram elevados no bloco
  esquerdo; a barra foi ampliada, mantendo o mesmo intervalo visual entre o bloco,
  a régua e o ícone sol/lua. Na tela diurna, a faixa ativa continua amarela.
- O cabeçalho da orientação textual agora usa fonte menor e mostra
  `Orientação do GMaps`; os acentos são desenhados à parte porque a fonte embutida
  da placa é limitada a ASCII.
- As marcas e os textos de 50/100 continuam amarelos. O marcador branco passou
  de 1 para 2 pixels de largura e recebeu um triângulo apontando para baixo,
  encostado no topo. O conjunto fica na faixa preta, sem cobrir os números.
- O círculo da bússola usa `COLOR_SPEED_MIDDLE` (a antiga cor da faixa 50–100),
  mais clara que `COLOR_SPEED_HIGH`.
- O último rumo GPS válido fica somente na RAM. Parar, receber rumo inválido,
  perder atualizações de GPS ou desconectar o Bluetooth não apaga essa direção.
  Sem leitura atualizada, a legenda `ULTIMO RUMO` aparece; uma leitura válida
  posterior atualiza o desenho e retira a legenda. Antes da primeira leitura,
  aparece `--`; desligar/reiniciar a placa perde a memória. Não se usa NVS/flash,
  não se estima rumo parado e não se muda para magnetômetro.

`scripts/render-beeline-preview.py` compila um capturador do sketch real
(`firmware/tests/render-preview.cpp`) e renderiza suas primitivas em seis
cenários, incluindo a tela alternativa. A imagem resultante usa posições e
cores RGB565 do firmware, mas fontes de desktop representativas: não é
fotografia do painel. Requer Pillow, g++ e `ARDUINOJSON_DIR` apontando para
ArduinoJson 7.x. As saídas ficam em `generated-artifacts/`, incluindo
`beeline-alternate-preview.png` e `beeline-validacao-visual.png`.

## Preparar

1. Instale o Arduino IDE e o suporte às placas ESP32.
2. Instale as bibliotecas **NimBLE-Arduino 2.x**, **ArduinoJson 7.x**,
   **TFT_eSPI** e **XPT2046_Touchscreen** (Paul Stoffregen).
3. Para a placa do usuário (ESP32-2432S028 com revisão de dois conectores USB, já confirmada), configure o `User_Setup.h` do TFT_eSPI:

   ```cpp
   #define ST7789_DRIVER
   #define TFT_WIDTH  240
   #define TFT_HEIGHT 320
   #define TFT_RGB_ORDER TFT_BGR
   #define TFT_INVERSION_OFF
   #define TFT_MISO 12
   #define TFT_MOSI 13
   #define TFT_SCLK 14
   #define TFT_CS   15
   #define TFT_DC    2
   #define TFT_RST  -1
   #define TFT_BL   21
   #define TFT_BACKLIGHT_ON HIGH
   ```

   O touch usa o barramento SPI separado do display nesta revisão. **Não altere**
   os pinos TFT acima nem habilite `TOUCH_CS` no TFT_eSPI; o firmware lê o
   XPT2046 no barramento próprio usando CS 33, IRQ 36, SCLK 25, MISO 39 e MOSI
   32.

4. Extraia `beeline-firmware.zip` inteiro e abra `beeline-esp32/beeline-esp32.ino`. **Mantenha `navigation-font.h` e `touch-calibration.h` na mesma pasta do `.ino`**: eles contêm os ícones e o cálculo de calibração do touch. O ZIP também inclui `LICENSE-font.txt` e este README. A pasta e o `.ino` têm o mesmo nome, como o Arduino IDE exige. Selecione **ESP32 Dev Module** e envie o sketch. `display.setRotation()` é aplicado no primeiro ciclo do loop. A tela de abertura amarela aparece por 1,2 segundo sem bloquear a inicialização do BLE; largura e altura continuam disponíveis no Monitor Serial.
5. Na primeira inicialização, toque no centro dos três alvos de calibração. A calibração é salva na NVS da própria placa e só será repetida se for apagada ou se a rotação do display mudar. Depois, toque no ícone sol/lua no canto inferior direito para alternar entre noite e dia. O modo noturno continua sendo o padrão após reiniciar. Na rotação paisagem 320 × 240, toque na faixa da borda direita acima do painel inferior para alternar entre a tela original e a tela alternativa; a área do ícone sol/lua continua exclusiva para o tema.
6. Abra o monitor serial em `115200` baud. O resultado esperado inclui `PetitGPS-ESP32 ready` e, na primeira passagem do loop com a rotação padrão `1`, `[INFO] Rotacao aplicada: 1 (Largura=320 Altura=240)`.
7. Para testar a orientação sem recompilar, configure o monitor serial para **Nova linha** (ou **Ambos NL e CR**) e envie `r0`, `r1`, `r2` ou `r3`. O firmware mostra a rotação e a resolução selecionadas por 1,2 segundo, e depois restaura a tela de navegação ou espera. Em geral, `r0` e `r2` são retrato (240 x 320), enquanto `r1` e `r3` são paisagem (320 x 240); a posição visual pode variar conforme a montagem da placa. Escolha a orientação correta e altere `DEFAULT_DISPLAY_ROTATION` para esse valor antes de gravar a versão definitiva. O teste é temporário: reiniciar a placa restaura esse valor padrão.
8. Se nenhuma rotação resultar em `320 x 240`, confira se `User_Setup_Select.h` seleciona o `User_Setup.h` que você editou, o driver e os pinos da revisão exata da placa. A configuração acima corresponde à placa do usuário que já foi confirmada; outras revisões podem usar um controlador diferente. CS/DC trocados ou driver incorreto normalmente causam falha, imagem corrompida ou ausência de imagem; não são um mecanismo confiável de fallback para retrato. O firmware usa uma única instância global do display.

## Contrato BLE

O UUID do serviço é incluído no anúncio principal; o nome `PetitGPS-ESP32` é
configurado explicitamente na resposta de scan. São pacotes separados para
acomodar o UUID de 128 bits e o nome dentro dos limites do advertising BLE.
O Android busca sem filtro rígido do sistema e aceita somente resultados que
tenham o UUID anunciado ou o nome PetitGPS; depois confirma o serviço e a
característica GATT. Um UUID visto apenas depois de conectar no nRF Connect
confirma o serviço GATT, não que esse UUID estivesse no anúncio.

- Serviço: `7b1e0001-6d2a-4f7a-9c21-8e8a4b12a001`
- Escrita: `7b1e0002-6d2a-4f7a-9c21-8e8a4b12a001`
- Tipo: UTF-8 JSON, máximo de 180 bytes por comando.
- Profundidade máxima do parser: cinco níveis, contando o objeto raiz. Pacotes vazios, acima do limite, com erro de JSON, dados após o objeto, raiz diferente de objeto ou campos consumidos de tipo incorreto são descartados **sem substituir estado ou comandos válidos pendentes**. Campos extras, como `timestamp`, continuam permitidos; o timeout usa o relógio local de recepção, não o relógio do telefone.

Exemplo:

```json
{"type":"navigation","maneuver":"slight_right","distanceMeters":350,"road":"Rua Haddock Lobo","timestamp":1761600000000}
```

Manobras reconhecidas pelo protocolo: os 20 identificadores da matriz de
`docs/navigation/MANOBRAS.md`, além do modo `text`. Os seis comandos originais
continuam compatíveis. O receptor valida o JSON e o tipo antes de entregar os
dados à tela: `type` e `maneuver` devem ser strings não vazias. `road` é uma
string opcional (padrão vazio) e `distanceMeters` é um inteiro opcional (padrão
zero), limitado a 0–65535. Comandos desconhecidos mostram `?`, **sem seta
direcional inventada**. Strings não podem conter NUL embutido.

Atualização de velocidade enviada pelo app Android:

```json
{"type":"speed","speedKmh":72.4,"valid":true,"timestamp":1761600000000}
```

Quando o GPS não fornece uma leitura válida, o app envia `{"type":"speed","speedKmh":null,"valid":false,"timestamp":...}`. A placa mostra `-- km/h` após uma leitura inválida ou oito segundos sem atualização.

`valid` deve ser booleano. Com `valid:true`, `speedKmh` deve ser um número; tipos incorretos, ausência ou `null` são pacotes malformados e não alteram o estado. Com `valid:false`, `speedKmh` pode ser numérico, `null` ou ausente, e a velocidade fica indisponível. Um número negativo, não finito após conversão para `float`, ou que não caiba no inteiro exibido também torna a leitura indisponível. O valor interno é zerado quando indisponível: não se exibe uma leitura antiga como atual. O timeout ocorre a partir de **8000 ms** desde a recepção, inclusive se o pacote ficou pendente; cálculos usam subtração sem sinal para suportar a volta de `millis()`.

### Rumo GPS e distância restante

Os UUIDs e os comandos anteriores não mudaram. Os novos comandos também são JSON UTF-8 de até 180 bytes:

```json
{"type":"heading","degrees":45,"valid":true,"timestamp":1761600000000}
{"type":"route","remainingMeters":3900,"valid":true,"ttlMs":30000}
```

- `heading`: `valid` é booleano; quando verdadeiro, `degrees` é um número finito entre 0 e 360 (360 equivale a 0). Tipos incorretos não substituem uma mensagem válida pendente. Valores fora do intervalo, `valid:false`, **8 segundos** sem atualização ou desconexão BLE invalidam a leitura atual, mas **não apagam o último rumo válido armazenado em RAM**. A tela passa a indicar `ULTIMO RUMO`. Um pacote válido só atualiza essa memória se ainda estiver dentro do prazo quando processado.
- `route`: `remainingMeters` é um inteiro de 0 a 40.000.000, sem o limite de 65.535 aplicado à distância da próxima curva. `ttlMs` é obrigatório com `valid:true`, inteiro de 1 a 30.000. `{"type":"route","remainingMeters":null,"valid":false}` limpa o resumo. Tipos incorretos são descartados; distância negativa ou acima do limite torna o dado indisponível.
- O Android envia rumo de deslocamento do GPS, **não a orientação física do celular**. Só aceita fix com até 5 segundos de idade, precisão horizontal entre 0 e 35 m e velocidade de pelo menos **1,5 m/s (5,4 km/h)**. Isso evita apresentar deriva de GPS parado como direção confiável. Não usa magnetômetro.
- O listener nativo lê somente campos públicos das notificações do Maps. Procura distância de resumo ao lado de duração/chegada ou um rótulo explícito de distância restante; uma distância de manobra isolada nunca é usada como total. Por exemplo, `0 m · em direção a uma via · 10min · 3,9 km · Chegada: 17:49` resulta em 3900 m restantes, mesmo sem manobra reconhecida.
- Com BLE conectado, o módulo nativo reenvia o resumo a cada 5 segundos, sem depender de temporizadores React. Um resumo só é aceito por até **120 segundos desde a publicação da notificação**. O TTL enviado à placa é o menor entre 30 segundos e o tempo de validade restante da fonte; o heartbeat não renova indefinidamente uma notificação velha.
- Remoção/encerramento da notificação, nova notificação sem resumo identificável, acesso revogado, expiração ou desconexão invalidam a distância. Não se calcula distância em linha reta nem se acessam dados privados da rota. Formatos não identificáveis mostram `--`, em vez de inventar um total.
- Todas as escritas Android passam pelo mesmo mutex BLE, com confirmação e timeout de 4 segundos. Em timeout, a conexão é fechada para impedir que um ACK atrasado seja atribuído a outra mensagem; reconecte à placa. Rumo/velocidade que envelhecerem durante a espera são invalidados antes do envio.

## Recepção, rajadas e atualização da tela

- O callback BLE apenas limita, interpreta e valida o pacote e publica uma cópia de tamanho fixo. Não desenha, não imprime no serial e não segura um mutex durante desenho ou interpretação JSON.
- Há **quatro posições independentes** de armazenamento pendente: navegação, velocidade, rumo e distância restante. Em cada tipo, a última mensagem válida recebida substitui a anterior ainda pendente. Mensagens intermediárias podem ser combinadas; não há fila crescente nem garantia de exibir cada amostra. Uma rajada de velocidade nunca elimina os outros tipos. Uma leitura `valid:false` tem a mesma prioridade de chegada de qualquer outra leitura do mesmo tipo.
- Uma seção crítica entre os núcleos protege somente cópias das estruturas fixas e flags. Strings dinâmicas, logs, estado visível e TFT pertencem ao loop principal. Cada passagem consome no máximo uma mensagem de cada tipo e 16 bytes seriais.
- O painel normal é atualizado no máximo uma vez por 100 ms (10 Hz), somente quando necessário. Navegação compara ângulo visível, distância disponível, distância e texto truncado da via; velocidade compara disponibilidade, número arredondado e posição do marcador. Uma leitura repetida renova o prazo de validade sem forçar desenho.
- Na tela original, velocidade redesenha somente o painel inferior; rumo e distância restante redesenham somente a coluna direita. Na alternativa, velocidade redesenha o velocímetro e a rota redesenha somente a barra de progresso. Alterar a próxima instrução ainda redesenha a tela inteira; essas atualizações parciais reduzem trabalho, mas não prometem eliminar toda cintilação.
- O modo noturno padrão usa a área principal cinza-escura e a faixa inferior preta, sem linha divisória azul; o aviso de conexão não tem contorno. O modo diurno troca os fundos escuros por branco, os textos brancos por preto e o amarelo claro por amarelo escuro. Cinzas e amarelos intermediários permanecem iguais. O ícone sol/lua no canto inferior direito alterna os modos; a escolha fica em RAM e reiniciar restaura noite. Não há framebuffer adicional alocado.
- `r0`–`r3` continuam disponíveis. A última rotação completa recebida em uma passagem é aplicada pelo loop e mostra o diagnóstico por 1,2 segundo, fora do limite normal de atualização. Comandos longos são descartados até a próxima quebra de linha. Durante o diagnóstico, navegação e velocidade continuam sendo processadas sem substituir a tela temporária; ao terminar, a última navegação e a disponibilidade atual da velocidade são restauradas.
- Coordenadas e limites do painel ficam em `Layout`. O modo de diagnóstico em retrato preserva o preenchimento sólido e não altera o setup do display.

## Tela alternativa de navegação

A tela original continua sendo a tela inicial e mantém a bússola, a distância ao destino e a régua horizontal. Um toque em qualquer ponto da área superior (direcionamento e bússola na tela 1; velocímetro e direcionamento na tela 2) alterna as telas. A área ativa ocupa toda a largura, de y=0 a y=192. No rodapé, as barras de velocidade/progresso não são clicáveis; tocar no ícone noite/dia alterna a paleta sem trocar de tela. Um toque mantido executa a ação apenas uma vez; solte antes de tocar novamente. Os controles ficam desativados durante a calibração do touch e o diagnóstico temporário de rotação.

A tela alternativa mostra um velocímetro circular de 0–140 km/h no lado esquerdo, a próxima orientação no lado direito e o progresso da viagem na parte inferior. A escala reutiliza as marcas de 20 km/h e os destaques de 50/100 km/h. A orientação reutiliza diretamente as máscaras TTF já embutidas, inclusive camadas secundárias; instruções textuais são quebradas em linhas, convergências sem glifo confirmado usam texto e comandos sem ícone continuam sem direção inventada. A bússola e a distância total não aparecem nessa tela.

O progresso começa em 0% na primeira distância restante positiva e válida. As leituras seguintes calculam o avanço em relação a essa distância; a tela limita o resultado entre 0% e 100%, e uma distância válida de 0 m chega a 100%. Sem uma distância inicial positiva, ou enquanto a rota está indisponível/expirada, mostra `VIAGEM --%` e deixa a barra vazia. A perda temporária da rota não apaga imediatamente a referência: ao retornar, ela é mantida por até 120 segundos. Uma leitura que volta depois desse intervalo inicia outra viagem. A chegada em 0 m seguida de nova distância positiva também inicia outra viagem.

O protocolo atual não contém identificador de rota. Para detectar recálculos sem alterar BLE, uma subida da distância restante de pelo menos o maior valor entre 500 m e 20% da leitura anterior reinicia a referência em 0%. Subidas menores são tratadas como variação da mesma rota e o progresso continua limitado, sem ficar negativo. Isso é uma heurística: uma rota nova muito curta, iniciada sem intervalo após outra, pode não ser distinguida com certeza. O app Android e o formato dos pacotes não foram alterados.

As partes visíveis são redesenhadas separadamente quando velocidade ou progresso mudam; não foi criado sprite ou framebuffer. O host-test exercita alternância na área superior, barras sem ação, botão de tema nas duas telas, calibração/diagnóstico, escala, manobra, dados ausentes e progresso; o teste em placa real ainda deve confirmar o toque, legibilidade e ausência de artefatos no TFT.

## Display e variantes da placa

O sketch desenha a seta, distância e nome da via em orientação horizontal. No canto inferior, mostra o valor e `km/h` sem o rótulo `VELOCIDADE`, alinhados verticalmente. A régua colorida vai de 0 a 140 km/h, com graduações de 20 em 20. A faixa que contém a velocidade válida usa amarelo `COLOR_AMBER` também no modo diurno; as outras faixas usam bege claro no modo diurno e tons mais escuros à noite. As marcas verticais e os rótulos de 50 e 100 km/h usam o amarelo-âmbar do título. O ícone de sol/lua, à direita da régua, fica cinza nos dois temas. A régua reserva espaço à direita para o controle dia/noite; a escala, as faixas, os rótulos e o marcador mantêm suas posições proporcionais à largura disponível. O ícone fica à direita da régua, na mesma altura, com margem externa equivalente à margem do bloco de velocidade à esquerda. O indicador visual fica limitado à escala; o número mostra a velocidade recebida. A tela de abertura usa o amarelo-âmbar e mostra `PetitGPS` e `by Charles Beck Varani` centralizados em preto; os diagnósticos `r0`–`r3` permanecem disponíveis. O pinout acima é para a revisão comum da ESP32-2432S028 (CYD); clones e revisões podem usar outro GPIO de backlight ou reset. Se o display ficar apagado, confira a revisão da placa e ajuste o `User_Setup.h` e `TFT_BACKLIGHT_PIN` antes de tentar outra configuração.

A área superior divide-se em 240 pixels à esquerda para manobra e 80 pixels à direita para bússola, rumo e destino. A bússola usa círculo na cor da última faixa da régua e seta cinza-escura fixa para cima. As letras N/E/S/W orbitam o círculo: rumo 0° coloca N acima; rumo 90° coloca E acima e N à esquerda. Não há interpolação que dê uma volta completa na passagem 359°/0°.

O texto do rumo usa oito direções em inglês (N, NE, E, SE, S, SW, W, NW), para coincidir com as letras da bússola. Sem rumo confiável, as letras orbitais desaparecem e a leitura fica `--`; a seta fixa não representa um rumo conhecido nesse estado. A distância ao destino usa metros abaixo de 1 km e quilômetros acima disso, com vírgula decimal. A distância da próxima manobra continua na área esquerda. O nome da via é ajustado para caber nessa área. Nenhuma imagem PNG ou framebuffer adicional é necessário.

### Firmware e download para build local

Para compilar localmente, baixe `beeline-firmware.zip`, extraia os arquivos e abra `beeline-esp32/beeline-esp32.ino` no Arduino IDE. Agora **não basta copiar somente o `.ino`**: mantenha `navigation-font.h` e `touch-calibration.h` junto dele. O ZIP já contém os dois, a licença e este README. Instale **NimBLE-Arduino 2.x, ArduinoJson 7.x, TFT_eSPI e XPT2046_Touchscreen**. Configure o `User_Setup.h` do display como antes; não mude os pinos TFT nem adicione o touch ao setup de TFT_eSPI.

### Orientação textual sem manobra

O APK também reconhece orientações contextuais como `em direção a R. Exemplo`.
Quando não há uma manobra explícita, envia `maneuver: "text"` e a frase em `road`.
Se houver uma distância diretamente associada a essa frase — por exemplo,
`250 m · em direção a R. Exemplo` — também envia `distanceMeters`; a ESP32 mostra
o valor abaixo do texto. Se não houver esse dado, não inventa `0 m`. Frases longas
recebem reticências.

Exemplo: `{"type":"navigation","maneuver":"text","road":"em direcao a R. Exemplo","timestamp":42}`.

As distâncias e horários do resumo (`13 min`, `4,3 km`, `chegada 11:20`) não são
reutilizados como distância da orientação. A distância restante continua chegando
pelo pacote `type: "route"` e permanece no painel lateral. As seis manobras
direcionais continuam usando o protocolo e os glifos anteriores.

**Esta correção exige os novos APK e firmware juntos.** Compilar apenas o novo
firmware não muda o reconhecimento de notificações do APK instalado. O ZIP do
APK contém o projeto-fonte para build, não um APK já compilado.

O tratamento não interpreta ícones presentes só na notificação do Maps nem
passa a reconhecer qualquer mensagem arbitrária. A leitura/envio de manobras
continua usando o mecanismo atual do aplicativo; esta mudança não cria um
serviço nativo de navegação em segundo plano. Mensagens textuais são enviadas
sem acentos ao TFT para compatibilidade com as fontes embutidas; no celular,
o texto mantém seus acentos. O comando completo continua limitado a 180 bytes.

### Origem dos ícones TTF

O usuário escolheu manter o TTF `gps-signs`. Seu `selection.json` identifica **35 ícones completos / 46 códigos Unicode privados**; alguns sinais são composições de duas ou três camadas, não manobras adicionais.

Os seis símbolos originais abaixo continuam nos mesmos índices e códigos.
O catálogo ampliado adiciona os demais símbolos descritos na matriz:

| Comando atual | Código | Nome original IcoMoon |
|---|---|---|
| `straight` | U+E91E | nav_direction_continue_straight |
| `slight_left` | U+E920 | nav_direction_continue_slight_left |
| `left` | U+E922 | nav_direction_continue_left |
| `slight_right` | U+E91F | nav_direction_continue_slight_right |
| `right` | U+E921 | nav_direction_continue_right |
| `uturn` | U+E92D | nav_continue_uturn |

A placa desenha máscaras de 96×96 bits diretamente da flash. O catálogo ampliado
usa duas camadas por comando: principal na cor de destaque e secundária na cor
fraca para os ramos alternativos. As tabelas somam **46080 bytes (45 KiB) de
flash**, incluindo entradas vazias, sem framebuffer ou bitmap novo em RAM.
Não há decodificação de PNG, leitura de TTF, SPIFFS/LittleFS, SD ou upload
adicional de arquivos. Os glifos são rasterizados da fonte fornecida.

`nav_invalid` não significa fallback seguro: seu desenho é uma seta reta. Por isso o firmware não usa esse glifo para comandos desconhecidos. O retorno é um símbolo genérico; não acrescenta informação de sentido horário/anti-horário ao protocolo.

A troca visual dos seis ícones, isoladamente, não exigia novo APK nem ampliava
o reconhecimento das notificações. Já o modo textual descrito acima exige
atualizar o APK e o firmware. Os demais ícones e as 66 manobras do planejamento
de mensageria não são ativados automaticamente.

No repositório, `font-source/` preserva TTF e selection originais. `scripts/generate-beeline-font.py` verifica a cobertura dos códigos e os limites geométricos dos contornos contra o TTF, gera `navigation-font.h` e `docs/firmware-font-codes.csv`. `--check` confere os derivados; `--preview` gera pranchas. As dependências Python em `scripts/beeline-font-requirements.txt` são apenas para regeneração, não para compilar no Arduino IDE.

Os desenhos fornecidos têm atribuição a Ssempijja Charles / Navigation Icons, licença MIT preservada em `LICENSE-font.txt` e no header gerado.

## App Android e validação ponta a ponta

O app Android lê somente título/texto de notificações do pacote Google Maps depois que o usuário habilita o acesso especial nas configurações do Android. A velocidade vem do GPS/localização do telefone, não da notificação do Maps. Para continuar atualizando com o Maps em primeiro plano, o usuário precisa autorizar localização em segundo plano; o Android mostra uma notificação persistente enquanto o serviço de localização está ativo. BLE usa o serviço e a característica definidos acima. O Maps pode publicar formatos diferentes ou não publicar todos os dados; nesse caso, a instrução é mostrada como incompatível e não é enviada. Nenhuma API privada ou estado interno de rota é consultado.

O preview web e o Expo Go não incluem código Android customizado. Para testar em um telefone, gere uma build Android nativa com Node.js, pnpm, JDK e Android SDK configurados:

1. Envie o firmware à placa usando os passos de preparação acima. Mantenha a placa ligada e abra o monitor serial em `115200`; confirme `PetitGPS-ESP32 ready`.
2. No diretório `artifacts/beeline-navigator`, rode `pnpm exec expo prebuild --platform android`.
3. Compile a build de diagnóstico com `cd android && ./gradlew assembleDebug`.
4. Instale `android/app/build/outputs/apk/debug/app-debug.apk` no telefone (por exemplo, `adb install -r app/build/outputs/apk/debug/app-debug.apk`).
5. Abra PetitGPS, toque em **Acesso ao Google Maps** e permita o acesso nas configurações de **Acesso a notificações**. Volte ao app e confirme o status autorizado.
6. Desconecte o nRF Connect se estiver usando-o. Toque em **Conectar PetitGPS-ESP32** e aceite as permissões Bluetooth solicitadas. O app aceita o nome ou o UUID anunciado e confirma o serviço GATT; confira o estado **CONECTADO**.
7. Toque em **Enviar instrução de teste**. O TFT deve mostrar a seta ligeiramente à direita, `350 m` e a via de teste; o monitor serial deve registrar `TURN=slight_right`. Também são enviados **45° NE e destino a 3,9 km**, identificados no app como TESTE e válidos por até oito segundos. Dados reais podem substituir o teste. Não confunda esses valores de bancada com medições de GPS ou rota.
8. Toque em **Ativar GPS: velocidade e rumo**, permita localização durante o uso e depois localização em segundo plano. A notificação persistente do Android deve informar que o GPS está sendo enviado.
9. Em local aberto, mova-se com o telefone para obter uma leitura GPS e confira o valor no app, o preenchimento do marcador na régua do TFT e uma linha `SPEED=... km/h` no monitor serial. Parado, a velocidade pode aparecer como zero conforme a leitura do GPS.
10. Desative o GPS, revogue a permissão ou interrompa as atualizações e confirme que a placa troca para `-- km/h` ao receber leitura inválida ou após oito segundos sem atualização. O aplicativo permite parar a captura pelo mesmo botão.
11. Desconecte a placa, confirme que o app indica a desconexão, ligue-a e conecte de novo. Inicie uma rota no Google Maps e confirme que uma notificação compatível ainda atualiza a instrução do app e do TFT.
12. Sem operar o celular ao dirigir, confirme o rumo em um deslocamento seguro acima de 5,4 km/h. Parado ou com GPS impreciso, espere `--`. Compare a distância ao destino com o resumo do Maps; encerre a rota e confira que esse valor desaparece. Repita com o Maps em primeiro plano e observe a invalidação após perda de BLE/GPS ou de notificações.

## Limite de validação

O preview web não acessa BLE, notificações Android nem localização em segundo plano. A build e o fluxo com hardware precisam ser executados em um telefone e numa ESP32-2432S028 físicos; o código do firmware não altera hardware, display ou caixa.

### Verificações disponíveis e limite desta alteração

O ZIP de firmware distribuído contém o sketch, `navigation-font.h`, a licença dos desenhos e este README, com a configuração de placa documentada.

A suíte do sketch foi executada com `ArduinoJson` **7.4.2** e interfaces simuladas de Arduino, FreeRTOS, NimBLE e TFT. Passaram os testes de recepção, navegação, velocidade, área superior cinza-escura, faixa inferior preta, cores da régua, destaques amarelos em 50/100 km/h e rotação. Não foi compilado nem gravado um binário para ESP32, nem medidos heap e latência na placa.

Para repetir, use uma cópia externa de ArduinoJson 7.x (não é necessário adicioná-la ao repositório):

```sh
ARDUINOJSON_DIR=/caminho/para/ArduinoJson \
  bash artifacts/beeline-navigator/firmware/tests/run-host-tests.sh
```

O diretório indicado deve conter `src/ArduinoJson.h`. O teste não baixa dependências automaticamente; usa `g++` disponível ou a variável `CXX`.

Casos cobertos pela suíte completa:

- Pacotes vazios, 181 bytes, JSON malformado, tipos incorretos, campos obrigatórios ausentes, NULs embutidos, dados após o objeto e profundidade seis são rejeitados sem alterar o último estado válido. Os limites de exatamente 180 bytes e profundidade cinco são aceitos.
- Uma navegação seguida de 10.000 velocidades continua disponível; cada posição pendente mantém somente a última mensagem válida de seu tipo. Um pacote rejeitado não limpa navegação pendente.
- Velocidade repetida renova a recepção sem desenho; leitura explicitamente inválida, negativa ou excessiva mostra indisponível. Timeout em 8000 ms, amostra pendente já vencida e volta do contador de tempo foram verificados.
- Limite de atualização, número e marcador visíveis iguais sem redesenho, escala de 0–140 proporcional à largura reservada, bloco sem título e sem sobreposição, faixa ativa amarela nos modos noite e dia, marcações 50/100 amarelas, manobras, distância limitada, faixa inferior, preenchimento sólido, ícone dia/noite alinhado à régua, cabeçalho textual reduzido, splash amarelo centralizado, `r0`–`r3` e limite de leitura serial foram exercitados. Os checks cobrem também os limites exatos de 50/100, passagens de 0,01 km/h mesmo sem mudar o número arredondado, marcador de 2px/triângulo, centralização da espera e memória do último rumo após invalidação, prazo e desconexão.
- As interfaces simuladas falham se o callback de escrita tentar desenhar ou imprimir; também falham se houver operações de TFT/serial dentro da seção crítica. O callback de desconexão foi invocado e reiniciou o advertising simulado.
- A suíte adicional cobre a coluna de 80 pixels, posições cardeais em 0/45/90/180/270/359 graus, seta fixa, passagem pelo norte, formatação da distância, mensagens intercaladas, dados inválidos, expiração, desconexão e volta de `millis()`.

Na árvore do projeto, os testes TypeScript de rumo e navegação rodam com `node --experimental-strip-types --test artifacts/beeline-navigator/tests/*.test.mjs`. O parser real de resumo Kotlin é verificado sem Android por `bash artifacts/beeline-navigator/tests/run-route-checks.sh` (requer Kotlin/JDK). Esses testes não compilam o módulo Android completo nem substituem o teste no telefone.

### Ainda exige placa e telefone físicos

Não havia `arduino-cli` nem toolchain ESP32 configurada neste ambiente; **não foi compilado nem gravado um binário para a placa**. Antes de usar, compilar com as versões instaladas de ESP32, NimBLE-Arduino 2.x, ArduinoJson 7.x e TFT_eSPI, seguindo a preparação acima.

Na bancada, executar os passos Android já descritos, testar envio real de pacotes inválidos/rajadas, perda e recuperação de BLE e GPS, diagnóstico durante tráfego, timeout e restauração após rotação. Medir memória livre, latência e comportamento sob carga prolongada com BLE ativo. A reinicialização do advertising no teste local não confirma reconexão de rádio com telefone.

**O setup ST7789/BGR desta placa foi confirmado pelo usuário como solução do problema anterior de display.** Não alterar esse setup nem a pinagem sem evidência nova. Os UUIDs/JSON do Android não foram alterados.
