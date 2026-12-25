# Fuel

A personal workout and nutrition app for iPhone, built with Expo (React Native).

- **Sign-up questionnaire** (opens first): name, goals, body stats, activity, diet type and allergies, foods you love and hate, how you like to move, schedule, and AI coach or just the plan. It sets your calorie and macro targets, filters meals to your diet, builds a training week, and times your reminders. Retake it from You.
- **Home**: the quote of the day. Tap it to jump into today.
- **Today**: calories, protein, carbs and fat; today's workout and time; meals with little 3D food pictures (tap them); **My own meal**; **Change plans** (eating out, traveling, party, no time, missing groceries, late at work, date night, not hungry, extra hungry); water and supplements. The "Craving?" pill opens the craving check-in, which includes an AI Coach pick that adjusts the rest of the day.
- **Week**: this week and next week. Tap a day to add a progress picture and notes and rate that day's meals.
- **My meals**: loved and not-for-you bubbles, recommended recipes based on what you loved, every recipe.
- **Grocery**: built from the week's meals, by aisle, as picture tiles. This week or next week.
- **You**: your profile, AI coach on/off, retake the questionnaire, daily check-in, My meals, targets (meals resize to match), workout time, reminders, Apple Health (CalAI data), craving patterns.
- **Wins (Achievements tab)**: a streak of consistent days (tap ? to see what counts: meals or macros, workout, supplements, water, no off-plan cravings). You choose how often a cheat day is earned (every 7 to 60 consistent days, or off); you plan it yourself and it never breaks the streak. Milestones each have their own cupcake, plus a 4-week calendar.

The coach messages are rule-based for now. The AI coach comes later with a small server so the API key never sits in the app.

CalAI meals arrive through Apple Health. Reminders are scheduled on the phone, so they need no server.
Data stays on the phone.

## Your own install

The full step-by-step (Supabase, the AI coach server, putting it on your iPhone) is in [SETUP.md](SETUP.md).

- `supabase/migrations`: the backup table (one row per person, locked to that person).
- `supabase/functions/coach`: the AI coach (chat and recipe writing) with Claude. The Anthropic key lives in Supabase secrets.
- Without a `.env`, the app runs fully offline and the AI parts say how to turn them on.

## Try it free with Expo Go (no Apple Developer account)

Everything works except Apple Health (CalAI sync), which needs the paid account and a development build.

1. On your iPhone, install **Expo Go** from the App Store.
2. On your Mac, install Node.js LTS from [nodejs.org](https://nodejs.org).
3. Download this repo (GitHub → Code → Download ZIP, then unzip), open Terminal in that folder and run:
   ```bash
   npm install
   npx expo start --go
   ```
4. Scan the QR code with the iPhone camera. Fuel opens in Expo Go. Keep the Mac and phone on the same Wi-Fi
   (or run `npx expo start --go --tunnel` if it won't connect).

## Run it on your iPhone (full app with Apple Health)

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
- `src/lib/profile.ts`: questionnaire answers, target math, diet filters, training week.
- `src/app/onboarding.tsx`: the questionnaire screens.
- `src/lib/ai.ts`, `src/lib/supabase.ts`, `src/lib/sync.ts`: AI coach calls, sign-in and cloud backup.
- `src/app/coach.tsx`, `src/app/account.tsx`, `src/app/recipe-new.tsx`: coach chat, account, add a recipe.
- `src/lib/store.tsx`: app state saved on the phone.
- `src/lib/health.ts`: Apple Health reads.
- `src/lib/notifications.ts`: daily reminders.
- `src/lib/coach.ts`: quotes, why-today note, My own meal advice, check-in replies.
- `src/theme.ts`, `src/components/`: colours, fonts, shared pieces and icons.
- `src/app/`: screens (Expo Router).

## Credits

3D food pictures: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT). Fonts: Archivo Black, Instrument Serif and Inter Tight (SIL Open Font License).
