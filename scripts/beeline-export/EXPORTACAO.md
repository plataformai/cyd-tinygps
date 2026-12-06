# Manter o pacote Android para EAS

## Fonte e comando de geração

A fonte do aplicativo permanece em `artifacts/beeline-navigator`. O ZIP deve ser
produzido pelo exportador versionado, não por cópia ou edição manual de uma
exportação antiga:

```sh
python3 scripts/export-beeline.py
```

O resultado é `generated-artifacts/beeline-apk.zip`, diretório ignorado por Git e
deploy. Ao extrair o arquivo, `package.json`, `app.json`, `eas.json`, `plugins/` e
os diretórios do app ficam diretamente na raiz do projeto. Não deve haver pasta
`beeline-apk/` envolvendo o projeto nem uma cópia da raiz do monorepo.

O pacote é código-fonte para build, não um APK pronto. O exportador não executa
`eas build`, não cria credenciais, não publica na Play Store e não altera o app ou
os serviços do monorepo.

## Conteúdo obrigatório e exclusões

Incluir o manifesto Expo/npm, configuração EAS, README de uso, código do app,
assets, configuração Metro/TypeScript, plugin `plugins/with-beeline-android.js`
e o módulo nativo Android local com seu código-fonte. O ID Android do app
exportado deve continuar `app.beeline.navigator`; não trocar o nome visível
PetitGPS nem as integrações nativas necessárias para BLE, notificações
do Maps e GPS.

O ZIP não inclui:

- A raiz do monorepo, o firmware, backend, `server/`, scripts e configurações
  exclusivos do Replit.
- `node_modules/`, `.expo/`, a pasta Android gerada na raiz (`android/`) ou
  `ios/`. Preservar `modules/beeline-android/android/`, que é o código-fonte do
  módulo nativo e é necessário ao autolinking.
- `pnpm-lock.yaml`, `package-lock.json` ou `.npmrc`. Não incluir URLs privadas,
  referências `workspace:`/`catalog:` nem os nomes `REPLIT_*` na configuração
  exportada.

O arquivo `scripts/beeline-export/package-lock.json` é exclusivamente uma
referência interna para conferir dependências, versões e integridades durante a
geração. Ele não é copiado para o ZIP. O primeiro `npm install` do usuário cria
`package-lock.json` somente na cópia extraída; esse arquivo local deve ser
mantido no Git do próprio usuário.

## Manifesto independente e alterações de dependências

O exportador deriva `package.json` de `artifacts/beeline-navigator/package.json`,
remove os vínculos de workspace e scripts do Replit, coloca as bibliotecas de
runtime em `dependencies` e deixa apenas ferramentas de desenvolvimento em
`devDependencies`. React Query usa `^5.90.21`. O nome do pacote npm é
`beeline-apk`; isso não altera o ID Android escolhido. Não remover dependências
indiretas que o Expo ou o prebuild precisam, mesmo se não houver import direto.

Quando as dependências do app mudarem, audite os imports, plugins e peers, depois
regenere a referência interna e o ZIP:

```sh
python3 scripts/export-beeline.py --refresh-lock
```

Esse comando atualiza o lockfile de validação numa pasta temporária fora do
monorepo, normaliza os endereços para `https://registry.npmjs.org` e rejeita
qualquer URL privada ou dependência vinculada localmente. Revise o diff do lock
interno. `--normalize-lock` corrige apenas os URLs conhecidos do lock interno,
sem trocar versões nem integridades. Não use o lock do pnpm do monorepo.

O plugin Android precisa importar `expo/config-plugins`. A ponte nativa usa a API
pública de `expo`; `expo-modules-core` permanece infraestrutura transitiva, não
uma dependência direta. Preserve `modules/beeline-android/android/` e o
`expo-module.config.json` para autolinking.

Preserve a versão atual do Expo SDK; a exportação não é uma migração de SDK. As
correções de compatibilidade já confirmadas para React Native e
`@types/react-dom` ficam no exportador e na referência interna. Rode novamente
`npx expo install --check` quando atualizar dependências ou SDK. `expo-system-ui`
mantém o fundo do sistema alinhado ao tema noturno fixo do aplicativo.

## Configuração EAS

O modelo `scripts/beeline-export/eas.json` deve manter:

- `cli.version` como `>= 5.9.0` e `cli.appVersionSource` como `local`.
- Build `preview` com `distribution: internal`, Node `22.13.0` e
  pnpm `10.26.1` (compatível com o lockfile v9 do monorepo) e
  `android.buildType: apk`.
- `production: {}` vazio.

Não adicionar `EAS_PNPM_FILTER_WORKSPACE`. O perfil e o identificador
`app.beeline.navigator` são específicos da cópia Android exportada; não altere o
identificador nem remova permissões necessárias ao BLE, à localização em
segundo plano ou ao serviço de notificações. O exportador acrescenta o owner
`piposynco-team` e o `projectId` público
`ee288c28-faa0-4bae-91d9-5afa87c575b2`, pertencentes ao projeto EAS
`@piposynco-team/beeline-navigator`. Preserve esses valores ao gerar o ZIP; nunca
inclua credenciais.

## Validar o ZIP gerado

Execute os testes estruturais depois de cada exportação:

```sh
python3 scripts/test-beeline-export.py
```

Eles verificam que o conteúdo está na raiz, que os arquivos proibidos não foram
incluídos, que a identidade, as dependências e as configurações Expo/EAS estão
corretas e que os imports e arquivos do módulo nativo permanecem no pacote.

Para testar a primeira instalação de forma reproduzível, extraia para uma pasta
temporária **fora do monorepo**, com cache npm vazio e registry público. O preload
bloqueia acesso acidental a hosts privados; não é adicionado ao ZIP nem muda a
configuração de pacotes do workspace:

```sh
tmp="$(mktemp -d)"
unzip generated-artifacts/beeline-apk.zip -d "$tmp"
cd "$tmp"
NODE_OPTIONS="--require=/caminho/absoluto/scripts/beeline-export/deny-private-registry.cjs" \
  npm install --registry=https://registry.npmjs.org --userconfig=/dev/null \
  --cache="$tmp/npm-cache" --no-audit --no-fund
npx expo install --check
npm run typecheck
npx --yes expo-doctor@1.21.5
CI=1 npx expo prebuild --platform android --no-install
CI=1 npx expo export --platform android --output-dir bundle-check
```

`npm install` gera um lockfile nessa extração temporária, não no ZIP. Depois
desse primeiro install, `npm ci` pode ser usado ali. Na raiz do monorepo, os
checks adicionais do Android gerado podem ser feitos com
`BEELINE_VERIFY_DIR=/caminho/absoluto/do/projeto/extraido python3 scripts/test-beeline-export.py`.
Eles verificam o manifest gerado, o ID Android, o autolinking e o bundle Hermes.
Não equivalem a compilar/assinar um APK nem a testá-lo num telefone físico.

## Projeto EAS vinculado

O projeto EAS existente é `@piposynco-team/beeline-navigator`, com ID público
`ee288c28-faa0-4bae-91d9-5afa87c575b2`. O perfil `preview` está configurado para
APK Android de distribuição interna. Para iniciar uma nova build, abra o projeto
no Expo dashboard e selecione Android e `preview`.

A vinculação no `app.json` não envia o conteúdo do ZIP ao repositório conectado ao
EAS. Antes de gerar o APK, confirme que a origem da build contém a versão mais
recente do pacote exportado. A build pode consumir cota ou gerar custos da conta.
O primeiro APK com o identificador `app.beeline.navigator` é uma instalação
separada de `com.anonymous.beelinenavigator` e não herda os dados ou permissões
da instalação antiga.

Para compilar localmente, Android Studio, Android SDK e JDK são necessários.
Depois da instalação inicial, rode `npx expo prebuild --platform android` e abra
a pasta `android/` gerada no Android Studio — não crie outro projeto. O README
incluído descreve os comandos Gradle para gerar um APK local de teste e distingue
essa build de uma assinatura de produção.
