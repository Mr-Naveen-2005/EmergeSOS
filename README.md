# Emergency SOS App — MVP Prototype

A working first prototype built from your architecture diagram, hand-drawn wireframe, and Techie Pi pitch deck.

## What's here

```
sos-app/
├── frontend/
│   └── index.html          ← self-contained prototype (open directly in a browser)
└── backend/
    ├── server.js            ← Express API
    ├── auth.js               ← signup/login (bcrypt password hashing + JWT)
    ├── integrations/
    │   ├── twilio.js         ← SMS (offline-friendly) + WhatsApp alerts to family
    │   ├── googleMaps.js     ← maps link + reverse geocoding
    │   ├── googleTTS.js      ← voice announcement script/audio
    │   └── supabase.js       ← Postgres DB (users, contacts, incidents, live location)
    ├── package.json
    └── .env.example
```

## How it maps to your flow

| Wireframe step | Where it lives |
|---|---|
| 0. Log in / sign up | Login & Signup screens → `POST /api/auth/login` / `POST /api/auth/signup`, returns a JWT stored in the browser |
| 0.5. Manage emergency contacts | Contacts screen (tap 👪 on Home) → `GET/POST/DELETE /api/contacts` |
| 1. Tap SOS | `frontend/index.html` — big pulsing SOS button (requires login) |
| 2. Enter PIN | PIN keypad screen → `POST /api/sos/verify-pin` |
| 3. Choose Crime / Health | Category screen |
| 3.5. Describe the situation | Detail screen — free-text box, sent verbatim to contacts |
| 4/5. Auto-detect within 10s + contact Police/Hospital, send location, message, audio call | Countdown ring screen → `POST /api/sos/trigger`, which fans out to **SMS + WhatsApp** (Twilio) for every saved contact, TTS announcement (Google), and dispatch, all in parallel |
| 6. Live location & medical details if Health | Dispatch screen with 3-minute live-tracking badge → `POST /api/sos/:id/location` |

This also follows the architecture diagram exactly: **Frontend → Device APIs → (Phone Dialer / Google TTS / Twilio SMS+WhatsApp) → Google Maps API → Supabase (Postgres).**

### Login, signup & emergency contacts

- Signup collects **name, email, password**, and an optional **4-digit SOS PIN**. Passwords are hashed with bcrypt server-side; the API returns a JWT that the frontend stores in `localStorage` and sends as `Authorization: Bearer <token>` on every request.
- The **Contacts** screen (tap the 👪 icon on Home, or the "Emergency contacts" strip) lets the logged-in user add/remove emergency contacts (name + phone with country code). These are stored per-user in Supabase (or in-memory if no Supabase keys are set).
- All SOS routes (`verify-pin`, `trigger`, live location) now require a valid login, so an alert always knows exactly whose contacts to notify.

### Why SMS *and* WhatsApp

`POST /api/sos/trigger` now sends the alert to **every saved contact over both channels at once**:

- **SMS** — delivered over the plain cellular network. This is the "offline-friendly" channel: the contact receives it even if their phone has no mobile data, no WiFi, and no WhatsApp installed.
- **WhatsApp** — a richer secondary channel for contacts who do have data connectivity.

The message sent to contacts includes the emergency category/type, the free-text situation description you type on the Detail screen, the address, a Google Maps link, and (if set) blood group / medical notes.

## Running it

**Frontend** — no build step needed:
```bash
open frontend/index.html
# or serve it: npx serve frontend
```

**Backend:**
```bash
cd backend
npm install
cp .env.example .env   # optional — works without any keys, in simulation mode
npm start
```

The backend runs fully in **simulation mode** with zero API keys — every SMS/WhatsApp send, TTS call, and Supabase write is console-logged instead of firing for real, so you can demo the complete flow immediately (signup → login → add a contact → press SOS → watch the console show the exact message that would have gone out). Fill in `.env` with real Twilio / Google Maps / Google TTS / Supabase / `JWT_SECRET` credentials whenever you're ready to go live — no code changes needed, each integration file auto-detects whether credentials are present.

To send real SMS/WhatsApp you need a Twilio account with `TWILIO_SMS_FROM` (an SMS-capable number) and/or `TWILIO_WHATSAPP_FROM` (a WhatsApp-approved sender) set in `.env`.

## What's stubbed vs. real in this MVP

- **Real:** Express API, request routing, JWT auth (signup/login/session), bcrypt password hashing, per-user emergency contacts CRUD, incident data model, geolocation capture (browser `navigator.geolocation`), Maps deep link generation, PIN entry UI, full screen flow matching your wireframe.
- **Stubbed (swap in real keys via `.env`):** actual SMS/WhatsApp delivery, actual voice synthesis audio, actual Supabase persistence, actual police/ambulance dispatch API (there isn't a public one — in production this is typically a call via the phone dialer intent on native mobile, which only works in React Native/native, not a browser).

## Suggested next steps toward the React Native version

1. Port `frontend/index.html`'s screens into React Native components — the state machine (PIN → category → countdown → dispatch) transfers directly.
2. Replace `navigator.geolocation` with `expo-location` (or `@react-native-community/geolocation`).
3. Replace the simulated "Police dispatch" with `Linking.openURL('tel:100')` (native dialer, per your architecture diagram).
4. Add `expo-local-authentication` if you want fingerprint unlock alongside the PIN, per the architecture diagram's "Fingerprint" device API.
5. Move the PIN check server-side only (never trust a client-side match) and hash it with bcrypt.
