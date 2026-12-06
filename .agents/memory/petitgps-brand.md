---
name: Identidade PetitGPS
description: Marca visível do app e do firmware, com identificadores técnicos estáveis.
---

O nome visível do produto é **PetitGPS**. Em futuras alterações de marca, preservar o identificador Android `app.beeline.navigator`, o UUID BLE e os nomes internos de módulo, pacote e diretório, salvo pedido explícito para migrá-los.

**Why:** O usuário pediu a mudança de marca e já definiu `app.beeline.navigator`; manter identificadores técnicos evita quebrar atualizações instaladas e a comunicação BLE.

**How to apply:** Usar PetitGPS em rótulos, telas, nome BLE anunciado e documentação voltada ao usuário. Tratar IDs, UUIDs e caminhos internos como interfaces de compatibilidade.

## Apparence Android

L'utilisateur veut appliquer à l'APK le thème nuit du firmware : fond gris foncé,
boîtes noires et texte jaune, ou noir sur les surfaces jaunes. L'icône du
lanceur doit être identique au symbole en haut à gauche de l'application.

**Why:** L'utilisateur veut une apparence cohérente avec la ESP32 et limiter la consommation de l'écran du téléphone.

**How to apply:** Conserver cette identité pour les prochains écrans. Ne pas promettre une économie mesurée : le gain dépend notamment de la technologie de l'écran.
