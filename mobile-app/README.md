# Kragnæs Landsby – iPhone- og Android-app

En selvstændig React Native/Expo-app med fanerne Hjem, Nyheder, Kalender og Foreningen. Ikke en indpakket WebView. Appen læser indhold fra den eksisterende hjemmeside (`https://www.kragnaeslandsby.dk/content/`). Tekster og arrangementer redigeres fortsat i Pages CMS.

## Udvikling

Forudsætter Node.js 22.13+ og kompatibelt Expo-udviklingsmiljø.

```bash
cd mobile-app
npm install
npx expo start
```

Brug Expo/EAS til at bygge signerede versioner til App Store og Google Play.

## Status og næste trin

Dette er en første kodeversion. Den er endnu ikke bygget, testet på iOS/Android eller sendt til appbutikkerne. Før udgivelse: gennemgå og godkend indhold, læg rigtige appikoner og splash-skærme ind, test på telefoner, udfyld butikssider og privatlivsoplysninger, opret Apple Developer- og Google Play-udviklerkonti samt gennemfør EAS Build og butiksgodkendelser.
