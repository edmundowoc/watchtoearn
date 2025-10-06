# Instrukcja uruchomienia (lokalnie i deploy)

## 1) Wymagania
- Node.js >= 18
- Yarn lub npm
- Docker (dla lokalnego Postgresa) — opcjonalnie
- Konto e-mail do wysyłki (np. Gmail SMTP lub SendGrid)
- (Opcjonalnie) konto PayPal Developer (Payouts API)

## 2) Uruchomienie backendu lokalnie
```bash
cd backend
cp .env.example .env
# Edytuj .env i wstaw swoje dane (SMTP, PayPal, klucz admina, URL frontu)
# Uruchom Postgresa (Docker):
cd ../infra
docker compose up -d
cd ../backend

# Zainstaluj zależności i zainicjuj bazę
npm i
npx prisma generate
npx prisma migrate dev --name init

# Start API
npm run dev
```
API wystartuje na `http://localhost:4000`.

## 3) Uruchomienie panelu admina
```bash
cd admin
cp .env.example .env
# W .env ustaw VITE_API_BASE_URL i ADMIN_API_KEY taki sam jak w backendzie
npm i
npm run dev
```
Panel będzie na `http://localhost:5173` (domyślnie).

## 4) Uruchomienie aplikacji mobilnej (Expo)
```bash
cd mobile
cp .env.example .env
# Ustaw EXPO_PUBLIC_API_BASE_URL na adres backendu
npm i
npm run start
```
Następnie zeskanuj QR w Expo Go lub odpal emulator.

## 5) Gdzie wkleić dane:
- **AdMob/Unity Ads**: `mobile/src/config/ads.ts` (ID jednostek reklamowych), oraz `app.json`/`AndroidManifest`/`Info.plist` wg dokumentacji.
- **PayPal**: `backend/.env` — `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_MODE`
- **E-maile (SMTP)**: `backend/.env` — `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `ADMIN_EMAIL`
- **Klucz admina**: `backend/.env` — `ADMIN_API_KEY`; ten sam ustaw w `admin/.env`

## 6) Deploy (skrótowo)
- **Backend**: dowolny host Node (Render, Railway, fly.io, VPS, Docker). Ustaw zmienne środowiskowe z `.env`. Uruchom Postgresa jako usługę zarządzaną.
- **Panel admina**: `npm run build` w katalogu `admin`, wynik `dist/` wdrożyć na Netlify/Vercel/Firebase Hosting. Ustaw `VITE_API_BASE_URL`.
- **Aplikacja mobilna**: Expo EAS Build. Skonfiguruj AdMob i PayPal (webhooki opcjonalnie). Publikacja:
  - **Google Play**: wygeneruj keystore, wypełnij listing, załaduj `.aab` z EAS.
  - **App Store**: skonfiguruj konta, provisioning profiles, `eas build -p ios` i wgraj do App Store Connect.
Dokumentację: Expo, Google Play Console, App Store Connect.

## 7) Logika punktów i progi
- 1 reklama = 1 punkt
- 2000 punktów = 10 USD (PayPal)
- 200 punktów = kod Roblox (3 typy, każdy do odbioru 1x per user)
- +50 punktów za zaproszenie
- +20% punktów zdobytych przez zaproszonego przez 6 miesięcy (liczone od `referral_started_at`)

## 8) Testowe ID i przykłady
- AdMob: `ca-app-pub-1234567890/1111111111`
- PayPal: `PAYPAL-CLIENT-ID-HERE`, `PAYPAL-CLIENT-SECRET-HERE` (test/sandbox)

## 9) Import przykładowych danych
```bash
cd backend
npx prisma db seed
```

## 10) Endpointy (skrót)
- `POST /auth`
- `POST /watch-ad`
- `POST /request-payout`
- `GET /admin/payouts` (wymaga `x-api-key`)
- `POST /admin/approve-payout`
- `POST /admin/reject-payout`
- `POST /redeem-code`
- `GET /me/points`

