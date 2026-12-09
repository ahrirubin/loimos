# Loimos Bastuträdgård

Responsive React/Vite website based on the Figma design. Home, sauna (shared/private), experience packages (Reset/Romantisk), camping, whole-venue request, and /admin prototype.

## Run

`npm install && npm run dev`

`npm run build`

## Limitations

**This is a frontend demonstration, not a production booking system.** The date and time options are illustrative, not verified availability. Forms validate required fields but do not submit or store data. `/admin` is reachable only by typing its URL in the navigation (no public link), but it is **NOT authenticated or secure**. Connect a backend, secure auth, emails, server-side availability checks and data privacy before accepting real customer bookings. Event data is example data; calendar sync is not implemented. Reproduce the final Figma illustrations with authorized exports when available.