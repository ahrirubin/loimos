# LOIMOS Bastuträdgård – Slutversion

React/Vite implementation based on the Figma page **Slutversion** (desktop/mobile). Uses the existing artwork in `public/art`, Fraunces + Inter, and the original mint, sky-blue, cream, pink and forest-green palette.

## Run
```bash
npm install
npm run dev
npm run build
npx playwright install chromium
npm run test:a11y
```

## Routes
- `/` – public homepage and section navigation
- `/boka/bastu` – shared or private sauna enquiry
- `/boka/upplevelsepaket` – Reset / Romantisk getaway
- `/boka/naturcamping` – campsite enquiry
- `/boka/hela-loimos` – whole-venue enquiry
- `/admin` – administrator-only URL, **not linked from the public website**.

## Booking delivery and limitations
The 4-stage booking flows validate **required** dates, guest count, contact name and email address; event requests also require event type and description. Dates and times are requests, **not confirmed availability**.

The serverless `POST /api/booking` validates input again and sends the enquiry through Resend when these three Vercel **server-side** environment variables are configured: `RESEND_API_KEY`, `LOIMOS_BOOKING_EMAIL`, and `LOIMOS_FROM_EMAIL` (verified Resend sender). Until configured, the endpoint responds with 503; **no request is sent or confirmed**. The UI offers an accessible copyable summary on failure.

The admin page reproduces the design structure with clearly labelled illustrative categories. It contains **no real bookings or personal information**. It is intentionally accessible only by direct navigation to `/admin`, but **URL obscurity is not authorization**. Before connecting actual customer data, add authentication and a database with server-side access control, and keep that data entirely off the public build. No customer data is currently persisted.

## Accessibility
Native HTML form validation plus server-side validation, meaningful labels, keyboard accessible controls, semantic landmarks, focus indicators, alt text and reduced motion. Automated Playwright + axe-core checks run in GitHub Actions. Manual screen reader and zoom testing are still recommended.
