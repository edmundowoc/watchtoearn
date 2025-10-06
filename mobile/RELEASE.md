
# Publikacja aplikacji (skrócony poradnik)

## Android — szybki APK do pobrania
1. Zaloguj się do Expo:
   ```bash
   cd mobile
   npm i -g eas-cli
   eas login
   ```
2. Zbuduj **APK** do bezpośredniego pobrania (poza Google Play):
   ```bash
   eas build -p android --profile android-apk
   ```
   Po zakończeniu dostaniesz link do pobrania `*.apk` (możesz go wrzucić na swoją stronę).

## Android — plik AAB do Google Play
1. Ustaw w `mobile/app.json`:
   - `expo.android.package`: `com.twojafirma.watchtoearn` (unikatowy).
   - Wklej prawdziwe identyfikatory AdMob w sekcji pluginu.
2. Zbuduj AAB:
   ```bash
   eas build -p android --profile android
   ```
3. (Opcjonalnie) automatyczne wysłanie do Google Play:
   - W Google Cloud utwórz **Service Account** z uprawnieniami do Play Developer API.
   - Pobierz JSON i zapisz jako `mobile/android-service-account.json`.
   ```bash
   eas submit -p android --latest
   ```

## iOS — App Store (w skrócie)
1. W `mobile/app.json` ustaw `expo.ios.bundleIdentifier` (unikalny).
2. `eas build -p ios` (na macOS lub przez EAS Cloud).
3. `eas submit -p ios --latest` (zaloguj się Apple ID, zaakceptuj warunki w App Store Connect).

## AdMob — gdzie wkleić ID
- `mobile/src/config/ads.ts` — ID jednostek rewarded.
- `mobile/app.json` → plugin `react-native-google-mobile-ads`:
  - `android_app_id` i `ios_app_id` = **AdMob App ID** (nie jednostki reklamowe).
- Po zmianach wykonaj prebuild, jeśli dodajesz natywny SDK:
  ```bash
  npx expo prebuild
  ```

## Backend i panel
- Backend wdrożysz na dowolny hosting node (Railway/Render/VPS). Ustaw zmienne `.env`.
- Panel zbuduj `cd admin && npm run build` i wrzuć `dist/` na Netlify/Vercel.
