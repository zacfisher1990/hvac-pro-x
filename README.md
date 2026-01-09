# HVAC Pro X 🌡️

Professional toolkit app for HVAC technicians. Part of the Pro X Trades family.

## Features

### Business Tools
- **Jobs** - Track and manage service calls
- **Estimates** - Create professional estimates
- **Invoices** - Generate and send invoices
- **Timecard** - Track work hours
- **Team Invitations** - Collaborate with other technicians

### HVAC Tools
- Calculators (BTU, tonnage, CFM, duct sizing, refrigerant charge, etc.)
- Reference Tables (PT charts, duct sizing, wire sizing, etc.)
- Schematics & Diagrams (refrigeration cycle, wiring diagrams, etc.)
- Code Reference (EPA 608, ASHRAE, IMC)

## Setup

1. Install dependencies
   ```bash
   npm install
   ```

2. Configure Firebase
   - Create a new Firebase project
   - Update `firebase/firebase.js` with your credentials
   - Update `google-services.json` for Android
   - Update `.env` with your API keys

3. Configure RevenueCat (for subscriptions)
   - Create a new RevenueCat project
   - Update `.env` with your RevenueCat keys

4. Start the app
   ```bash
   npx expo start
   ```

## Tech Stack

- React Native / Expo
- Firebase (Auth, Firestore, Storage)
- RevenueCat (Subscriptions)

## Pro X Trades Family

- **Electrician Pro X** - For electricians
- **HVAC Pro X** - For HVAC technicians
- More coming soon...

---

Built with ❄️ by Pro X Trades
