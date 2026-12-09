# Loimos Bastuträdgård – Figma Slutversion

Responsive React/Vite prototype reproducing the **Slutversion** page of [Loimos Figma](https://www.figma.com/design/l5IhR4WcLJSQWhwaRKIkWC/Loimos-Bastutr%C3%A4dg%C3%A5rd-%E2%80%93-Webbdesign?node-id=150-93).

Uses original illustration SVGs exported directly from Figma, the original wave footer, Fraunces/Inter type, and Figma palette.

## Pages

- `/` – Slutversion homepage, quick links, experience packages and matching wave footer.
- `/boka/bastu` – sauna options, dates, illustrative times (including one full slot), guest limits and form.
- `/boka/upplevelsepaket` – Reset and Romantisk getaway.
- `/boka/naturcamping` – arrival/departure and guest count.
- `/boka/hela-loimos` – event type, an extra required field when `Annat` is selected, and event request form.
- `/admin` – administration prototype based on the Figma Admin V2 screen. It is not linked publicly.

## Prototype safety

This is **only a prototype**. Booking requests complete the entire four-step flow and show a **clearly labelled simulated confirmation**. They **do not** send any message, make a network request, reserve availability or store customer data. All displayed times and administrative bookings are examples. Admin status changes are simulated in React state and not saved. `/admin` is intentionally reached only by direct URL, **not secured by login**; do not connect real customer data without server-side authentication and authorization.

Some visual links without a destination in the design are intentionally non-interactive instead of linking to unrelated pages.

## Development and tests

```bash
npm install
npm run dev
npm run build
npx playwright install chromium
npm test
```

Playwright + axe tests cover all public routes, mobile navigation, guest limits, optional fields, keyboard navigation, demo confirmation, full slots, admin detail toggling and responsive overflow.

## Deployment

Published to the existing Vercel project `loimos` under `loimos-ahri.vercel.app`. GitHub and Vercel accounts are not connected in the project's present configuration, so the current deployment is uploaded to Vercel manually through its API; a GitHub push alone does not deploy.
