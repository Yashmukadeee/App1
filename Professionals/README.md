# ODP Professionals

React Native mobile app for ODP Professionals (`ProfessionalsApp` branch).

## Folder Structure

```text
Professionals/
├── App.tsx
├── src/
│   ├── assets/                 # Brand assets (odp-logo.png)
│   ├── components/             # BrandMark, FormInput, PrimaryButton, ScreenContainer
│   ├── navigation/             # RootNavigator & typed AuthStackParamList
│   ├── screens/
│   │   └── auth/               # LoginScreen, ForgotPasswordScreen
│   ├── services/               # authService (plug backend API endpoints here)
│   ├── theme/                  # Soft Sage & Ivory design tokens
│   ├── types/                  # Asset module declarations
│   └── utils/                  # Form validation helpers
└── web/                        # Local Vite + react-native-web preview entry
```

## Scripts

```powershell
# Install dependencies
npm install

# Run Metro bundler (for Android / iOS)
npm start

# Launch on Android emulator / connected USB device
npm run android

# Launch local browser preview (no Android SDK required)
npm run web

# Code quality checks
npx tsc --noEmit
npm run lint
npm test
```
