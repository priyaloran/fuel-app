# Fuel

A personal workout and nutrition app for iPhone, built with Expo (React Native).

- **Today**: calorie ring and protein, carb and fat bars, today's meals to tick off, a "Craving?" button.
- **Week**: seven days of easy meals that hit about 1,900 kcal and 140+ g protein, with your training.
- **Grocery**: the week's shopping list by aisle, tick items off in the store.
- **Craving check-in**: hunger, stress, sleep and what you want, then three good options.
- **Coach**: patterns from your check-ins, one-tap meal swaps, eating-out rules.
- **You**: edit targets, connect Apple Health (CalAI data), daily reminders.

CalAI meals arrive through Apple Health. Reminders are scheduled on the phone, so they need no server.
Data stays on the phone.

## Run it on your iPhone

You need: a Mac, your iPhone, an [Apple Developer account](https://developer.apple.com/programs/) ($99/year) and a free [Expo account](https://expo.dev/signup).

1. Install Node.js LTS from [nodejs.org](https://nodejs.org).
2. In Terminal:
   ```bash
   git clone https://github.com/priyaloran/fuel-app.git
   cd fuel-app
   npm install
   npx eas-cli@latest login
   npx eas-cli@latest device:create      # registers your iPhone (scan the QR code on the phone)
   npx eas-cli@latest build --profile development --platform ios
   ```
   The build runs in Expo's cloud (about 15 to 20 minutes). It signs in to your Apple Developer account the first time.
3. Open the link it prints on your iPhone and install **Fuel**.
4. On the Mac run `npx expo start`, then open Fuel on the phone. It loads the latest code from your Mac.

Expo Go will **not** work: Apple Health needs this development build.

## Connect CalAI

1. In CalAI: Settings → Apple Health → turn on nutrition sharing.
2. In Fuel: You → **Connect Apple Health** → allow Calories, Protein, Carbohydrates and Fat.

Today's rings then use what CalAI logged. Without it, they count the meals you tick.

## Later: TestFlight

```bash
npx eas-cli@latest build --profile production --platform ios
npx eas-cli@latest submit --platform ios
```

## Code map

- `src/data/plan.ts`: meals, ingredients, the week, grocery list. Macros are computed from ingredients.
- `src/lib/store.tsx`: app state saved on the phone.
- `src/lib/health.ts`: Apple Health reads.
- `src/lib/notifications.ts`: daily reminders.
- `src/app/`: screens (Expo Router).
