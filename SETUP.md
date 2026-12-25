# Setting up your own Fuel

Three parts. Do them in this order. Everything runs from the Terminal app on your Mac, inside the `fuel-app` folder.

## 0. One-time Mac setup

```bash
# Homebrew (skip if you have it): https://brew.sh
brew install node git supabase/tap/supabase
git clone https://github.com/priyaloran/fuel-app.git
cd fuel-app
npm install
```

Install **Xcode** from the Mac App Store and open it once so it finishes installing its parts.

## 1. Supabase: login, backup and the AI coach server

1. In [supabase.com](https://supabase.com), open your **fuel** project.
2. **Project Settings → API**: copy the Project URL and the anon public key into a new file called `.env` in the `fuel-app` folder (see `.env.example`).
3. **Authentication → Sign In / Providers → Email**: turn **off** "Confirm email" (it's only you, and it saves a step).
4. In Terminal:

```bash
supabase login                              # opens the browser
supabase link --project-ref YOUR-PROJECT-REF   # the ref is the part before .supabase.co in your URL
supabase db push                            # creates the table that holds your backup
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...   # paste your key here, in Terminal only
supabase functions deploy coach             # puts the AI coach online
```

Your Anthropic key now lives only in Supabase. It is never in the app or on GitHub.

The coach uses Claude Opus 5.6, which needs your Anthropic account on standard (30-day) data retention, which is the default.

## 2. Put the app on your iPhone

1. Plug your iPhone into the Mac. On the iPhone, turn on **Settings → Privacy & Security → Developer Mode** (it restarts).
2. In Xcode → Settings → Accounts, add your Apple ID (the one with the Developer account).
3. In Terminal:

```bash
npx expo run:ios --device --configuration Release
```

Pick your iPhone when it asks. The first build takes 5 to 15 minutes. If Xcode asks for a "Team", pick your name.

4. On the iPhone, if it says "Untrusted Developer": **Settings → General → VPN & Device Management → your name → Trust**.

The app is now installed for real. With the paid Developer account it keeps working for a year. With a free Apple ID it stops after 7 days until you run the same command again.

## 3. First open

1. Fill in the questionnaire.
2. **You → Account and backup → Create account** with your email and a password.
3. **You → Apple Health**: allow it so CalAI's numbers flow in.
4. **You → Daily reminders**: turn them on and allow notifications.
5. Try **Ask your coach** on Today, or **AI recipes** in My meals.

## Updating later

When new features land on GitHub:

```bash
cd fuel-app && git pull && npm install
npx expo run:ios --device --configuration Release
```

If the coach server changed too: `supabase functions deploy coach`.
