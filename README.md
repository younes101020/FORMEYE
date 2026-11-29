# Formeye

Formeye is a mobile-first Progressive Web App for local, real-time exercise-form feedback. The app supports squats, push-ups, limited bench-press and overhead-press arm-extension feedback, conservative side-view deadlift hinge feedback, and side-view lunge depth feedback.

## Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Camera access is requested only after Start analysis is pressed.

## Validation

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Playwright browser tests require Chromium and the host operating system's browser libraries.

## Privacy

Camera frames are processed locally in the browser. Formeye does not record or transmit camera footage.

