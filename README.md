# FormaLearn

Learning app for university students and instructors. Group 16, 26CSCI38H Mobile Application Development (Phase 2).
Built with Expo SDK 58, React Native, Expo Router, TypeScript (strict) and NativeWind. Architecture: MVVM.

## Run it

```bash
npm install
npx expo install --fix      # aligns every Expo package with SDK 58 (expo-camera, expo-haptics, expo-crypto, jest-expo ...)
cp .env.example .env        # then paste your YouTube Data API key after the = sign
npx expo start -c           # press w for web, or scan the QR code with Expo Go
```

`.env` is not committed (see `.gitignore`). The YouTube key must be limited to "YouTube Data API v3" in Google Cloud.
Without a key the app still runs; YouTube screens show a clear message.

Sample accounts: `student@formalearn.edu` / `student123` and `instructor@formalearn.edu` / `instructor123`.
Their plain passwords are replaced by salted hashes at the first sign-in.

## Phase 2 features

| Requirement | Where |
|---|---|
| Google API (YouTube Data API v3) | `src/services/youtube.ts`, `videoCache.ts`; Lesson page card; instructor search in Manage > Lectures |
| Device features | Camera QR enrollment + haptics (`src/features/enroll`), open the video in YouTube with `Linking` (also at a bookmark time) |
| Persistent storage | AsyncStorage through `src/services/storage.ts` and `api.ts`; video cache; salted password hashes |
| Validation and error handling | one `validation.ts` per feature; `youtubeErrorMessage()`; camera and storage failures handled |
| Architecture | MVVM: screens in `features/*/screens`, ViewModel hooks in `features/*/hooks`, rules and services below |
| Unit tests | `npm test` runs `__tests__/progress-test.ts`, `validation-test.ts`, `parsers-test.ts` (28 tests) |

## Project structure

```
src/app            routes (each file re-exports a screen)
src/features/*     screens, hooks (ViewModels), components, validation per feature
src/store          React Context providers (auth, courses, enrollments, forum)
src/services       storage, api, youtube, videoCache, passwords
src/models         types and pure rules (progress)
src/utils          format, validation, enrollLink
__tests__          Jest unit tests
```

Report: `docs/Report phase 2.pdf` (diagram sources in `docs/diagrams`).
