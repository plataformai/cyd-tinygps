# Composição do painel de conexão

## Evidência de origem

- `artifacts/beeline-navigator/app/index.tsx:505-550` — dispositivo, estado,
  texto auxiliar, divisor e ação principal.
- `artifacts/beeline-navigator/app/index.tsx:646-658` — superfície, raio e
  hierarquia interna.

## Padrão visual

Card com nome do dispositivo em primeiro plano, estado resumido em chip, texto
auxiliar em cinza e uma ação primária. A hierarquia mantém o erro separado do
estado de conexão.

## Limite

O preview não conecta a dispositivos nem reproduz permissões Android.
