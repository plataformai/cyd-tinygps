# PetitGPS Design System

Pacote de inspiração visual com tokens DTCG, guia de uso e preview de
componentes. A cor amarela de destaque da referência foi trocada por
azul-turquesa **apenas neste pacote**.

## Arquivos principais

- `DESIGN.md` — decisões de cor, tipografia, espaçamento e composição.
- `tokens.json` — tokens em formato DTCG, com temas claro e escuro.
- `docs/references/` — proveniência do material e inventário dos padrões.
- `public/logo.png` — símbolo real do PetitGPS com fundo turquesa.
- `src/` — preview e exemplos visuais para consulta.

## Como usar em outro projeto

1. Use `tokens.json` como base para mapear as cores semânticas no projeto
   destinatário; não dependa dos caminhos internos deste monorepo.
2. Leia `DESIGN.md` para adaptar contraste, hierarquia e padrões à plataforma
   nova.
3. Copie o símbolo apenas se ele fizer sentido para a identidade do novo produto.
4. Confirme contraste e legibilidade no dispositivo final; os exemplos não
   substituem testes de hardware.

Este pacote é independente. Ele **não altera** o aplicativo Android nem o
firmware ESP32 que serviram de referência.
