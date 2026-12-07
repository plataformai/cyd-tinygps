# PetitGPS — Sistema visual turquesa

## Propósito

Uma variante visual portátil, feita para servir de inspiração em outro projeto.
Ela parte da interface do PetitGPS e da tela ESP32, mas troca o amarelo de
destaque por azul-turquesa. **Não foi aplicada ao APK nem ao firmware deste
projeto.**

## Direção visual

- **Navegação clara:** instrução, distância e via formam o primeiro bloco de
  atenção; velocidade, rumo e destino ficam agrupados como dados de leitura
  rápida.
- **Escuro como referência principal:** fundo grafite, painéis quase pretos e
  textos claros. A alternativa clara é derivada do modo diurno do firmware.
- **Turquesa para foco e ação:** usar em ações principais, estados ativos,
  indicação de rota e progresso. Evitar pintar textos explicativos inteiros com
  a cor de destaque.
- **Cinza para apoio:** descrições, metadados e unidades usam cinza médio; dados
  principais usam texto de maior contraste.
- **Hierarquia compacta:** rótulos pequenos e espaçados em caixa alta; valores
  relevantes maiores e sem decoração desnecessária.
- **Superfícies arredondadas:** cards e painéis têm cantos amplos; controles e
  ícones usam raios menores.

## Cores

Os valores exatos e todos os papéis semânticos estão em `tokens.json`. As cores
de marca são:

| Papel | Claro | Escuro | Uso |
| --- | --- | --- | --- |
| Turquesa profundo | `#007C86` | — | Ações e foco no modo claro |
| Turquesa vivo | — | `#28C1CC` | Ações, seleção e rota no modo escuro |
| Turquesa suave | `#D8F3F5` | `#26393B` | Seleção secundária e superfícies |
| Fundo | `#F4F8F8` | `#212021` | Tela |
| Painel | `#FFFFFF` | `#000000` | Cards |
| Texto de apoio | `#526466` | `#9B9B9B` | Descrições e metadados |

O modo claro é uma **derivação** coerente com a tela diurna da ESP32. O modo
escuro preserva a estrutura da interface Android de referência. Texto em ação
primária é branco no modo claro e quase preto no modo escuro; em ambos, a
combinação deve manter contraste legível. Erros continuam vermelhos e não devem
ser confundidos com a cor da marca.

## Tipografia

- **Inter** é a família principal; os pesos observados no app são 400, 500, 600 e
  700.
- Use 600–700 para títulos, valores e ações; 400–500 para explicações e
  metadados.
- Rótulos de seção podem usar caixa alta, tamanho reduzido e espaçamento entre
  letras.
- `Georgia` e `Menlo` são fallbacks semânticos para conteúdos editoriais e
  técnicos; não substituem Inter na interface principal.
- O TTF de símbolos de navegação do firmware é uma fonte de glifos, não uma
  família de texto para reutilização geral.

## Espaçamento e forma

- Unidade-base: 4 px; passos frequentes: 8, 12, 16 e 24 px.
- Padding compacto: 12–14 px; cards de conteúdo: 16–20 px.
- Raio-base: 18 px; botões e chips podem usar 12–14 px.
- Use divisores sutis para separar dados relacionados sem competir com o
  conteúdo.

## Padrões de componentes

- **Instrução de navegação:** símbolo e descrição à esquerda; distância em
  destaque à direita; nome da via em uma linha inferior.
- **Telemetria:** velocidade, rumo e distância restante alinhados em uma faixa,
  com rótulos discretos e valores claros.
- **Painel de conexão:** estado do dispositivo, texto auxiliar e uma ação
  primária bem identificada.
- **Status:** chips compactos; a cor acompanha um rótulo textual ou ícone e não é
  o único meio de comunicar o estado.
- **Progresso:** faixa neutra com preenchimento turquesa; percentual legível
  tanto dentro quanto fora do preenchimento.

Estes padrões são referências visuais extraídas do código atual; a camada de
preview não reproduz Bluetooth, Maps, armazenamento ou lógica de navegação.

## Conteúdo

- Escrever em português do Brasil quando o produto estiver localizado para esse
  público.
- Preferir frases curtas, ações explícitas e unidades próximas aos valores.
- Em estados sem dados, explicar o que falta sem apresentar um valor estimado.

## Origem e limite de uso

As referências estão listadas em `docs/references/README.md` e
`docs/references/component-inventory.md`. O símbolo incluído é uma cópia
recolorida do ícone existente, preservando o desenho original. Este pacote é um
material independente de inspiração; não modifica o app nem o firmware de
origem.
