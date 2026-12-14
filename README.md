# tech-app

Expo (SDK 57) app for **teachers** of the institute platform (role `TEACHER`). The general app supports multiple institutes and uses an Arabic RTL interface.

## Read first
1. `docs/rules/core.md`: the binding rules (layers, page controller pattern, 150-line files, tokens, ESLint).
2. `docs/rules/components.md`: the compound component system and the catalog we will build (new, NOT copied from `parents-app`).
3. Workspace `../docs/product/teacher-app-plan.md`: features, backend gaps, phases, open decisions, and what we reuse from `parents-app`.
4. Workspace `../CLAUDE.md` and `../docs/INDEX.md`.

## Identity
The general identity appears before sign-in. After sign-in, the app uses the authenticated institute’s branding.

## Run
`npm install`, then `npx expo start`. Without a backend: put `EXPO_PUBLIC_USE_MOCK=1` in `.env.local` (demo login `0933000000`, any password). Real backend: `EXPO_PUBLIC_API_URL` (see `.env.example`). Checks: `npx tsc --noEmit`, `npx expo lint` (0/0), `npm test`.

## General institutes Android releases

Publish from `main` for `me.ayhamashram.institute.teacher`. The EAS Update channel
and APK build profile are both `institutes`. Use the release script from a
clean checkout:

```powershell
./scripts/release-android.ps1 -Action Update -Message "Describe the update"
./scripts/release-android.ps1 -Action Build
```

The APK build uses the configured EAS Firebase file and signing credentials.
Publish the signed APK under `institute-teacher` in the platform dashboard.
The Jeel Al-Salam APKs and OTA updates use `alsalam`.

Keep the existing `eas.json` contents and CRLF line endings on `main` to preserve
the runtime fingerprint of installed general APKs. The release script and app
config select the general build profile independently of the legacy EAS entries.

## Git
Remote: `https://github.com/AyhamAm10/SaaS-Institute-Platform-Tech-App.git`. The owner publishes; never commit or push from here.
