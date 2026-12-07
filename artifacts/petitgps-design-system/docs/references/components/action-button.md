# Ação primária

## Evidência de origem

- `artifacts/beeline-navigator/app/index.tsx:526-546` — botão principal de
  conexão.
- `artifacts/beeline-navigator/app/index.tsx:588-601` — ação de GPS.
- `artifacts/beeline-navigator/app/index.tsx:656-657,687` — altura, raio e texto.

## Padrão visual

Controle de largura total, altura confortável, ícone opcional, texto curto e
fundo semântico primário. Na variante escura, o turquesa vivo recebe texto quase
preto; na clara, o turquesa profundo recebe texto branco.

## Estados

Mostrar foco visível, pressionado e desabilitado. O estado desabilitado reduz
ênfase sem remover o rótulo.

## Limite

O exemplo web não executa a conexão BLE nem a leitura GPS do app.
