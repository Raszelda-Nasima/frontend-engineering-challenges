# Signalline waitlist signup

A simple, self-contained signup form demonstrating non-blocking form submission with client + server-side validation, duplicate checking, and safeguards against double submission.

## Files

- `index.html` — markup
- `styles.css` — styling
- `script.js` — form logic and a simulated backend

## Running it

Open `index.html` in a browser. No build step or server required — keep all three files in the same folder since they reference each other by relative path.

## How it works

- **Simulated API** — `script.js` includes a `fakeApiSignup()` function standing in for a real backend. It adds artificial network delay, checks submitted emails against an in-memory `Set`, and occasionally returns a random server error. Replace its body with a real `fetch('/api/signup', {...})` call to connect it to an actual API.
- **Validation** — runs both client-side (instant field errors) and inside the simulated API (never trust the client alone).
- **Duplicate check** — `taken@example.com` and `demo@signalline.io` are pre-seeded as "already registered" so you can see the duplicate-email error path.
- **Preventing double submission** — a short debounce ignores rapid repeat clicks, and a separate in-flight lock disables the button entirely while a request is pending.
- **Optimistic UI** — once client-side validation passes, the user sees an immediate "looks good" message while the server check runs in the background, without claiming success before the server confirms it.
- **Non-blocking UI** — the "API" call is asynchronous (`Promise`/`setTimeout`), so the page stays responsive the whole time; only a success or error banner is shown once the server responds.

## Try it

- Submit `taken@example.com` to see the duplicate-email error.
- Click submit repeatedly to see the button hold while a request is in flight.
- Leave a field blank or enter an invalid email to see client-side validation.