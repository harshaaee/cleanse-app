# Cleanse – a small ritual of peace

A mobile-first web app (PWA). The user logs in, picks a tradition (Hindu, Christian, Muslim, Sikh, Buddhist, Atheist/Secular, Other), pays a small amount (₹10 in India, $1 abroad), watches a themed animation, and sees a meter drop. A share card is generated for WhatsApp / Instagram.

> The app is a spiritual and fun ritual. It does **not** claim real religious absolution.

## Run locally
No build step. Open `index.html`, or serve the folder:

    python3 -m http.server 8000

## Publish free on GitHub Pages
1. Create a new GitHub repo (e.g. `cleanse-app`) and upload these files.
2. Repo → **Settings → Pages** → Source: `main` branch, `/ (root)`.
3. Your app is live at `https://<your-username>.github.io/cleanse-app/`.
4. On a phone, open that link → browser menu → **Add to Home Screen**.

## What is real and what is demo
| Part | Status |
|---|---|
| Faith themes, animations, meter, streak, share card | Working |
| Login | **Demo** (OTP is `1234`, data kept on the device only) |
| Payment | **Demo** (no money moves) |

## Going live (next steps)
1. **Payments:** create a Razorpay account (UPI + cards). Add Razorpay Checkout in `startPayment()` in `app.js`, and verify the payment on a small server before crediting the cleanse. Never trust the browser alone.
2. **Real login:** phone OTP via Firebase Auth or MSG91.
3. **Database:** store users, meter and streaks server-side (Supabase or Firebase) so they survive across devices.
4. **Faith reviews:** have one person from each tradition check the visuals and wording.
5. **Legal:** terms, privacy policy, refund policy. Check GST and registration with a CA.
6. **Overseas price:** card fees on $1 are high, so consider bundles (e.g. $3 for 3).

## Files
- `index.html` – screens
- `style.css` – look and feel
- `app.js` – logic, themes, animation scenes, payment hook
- `manifest.json`, `sw.js`, `icon.svg` – installable app and offline support
