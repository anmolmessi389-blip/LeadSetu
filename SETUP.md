# LeadSetu – launch starter

This is a React + Vite progressive web app starter. It is not yet a published app or a complete production service.

## 1. Run locally
- Install Node.js 20 or later.
- Unzip this project.
- In the project folder run `npm install`, then `npm run dev`.
- Open the local URL printed by Vite.

## 2. Configure the database
- Create a Supabase project.
- Open SQL Editor and run `supabase/schema.sql`.
- Copy the project URL and anon/public key from Supabase project settings.
- Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Restart the dev server.
- Enable email OTP authentication in Supabase Auth.

## 3. Security work required before public launch
- Implement a server-verified admin role and admin-only approval/listing/lead access.
- Add OTP/phone verification and anti-spam/rate limits.
- Add privacy policy, terms, provider verification, complaint and refund processes.
- Validate and sanitize all submitted data server-side.
- Review RLS policies with a security professional before handling real personal data.
- The starter admin UI is not yet secure enough for production.

## 4. Payments
Payment processing is intentionally not wired. Create a Razorpay or Cashfree merchant account, complete business KYC, and implement order creation and payment verification on a trusted backend/Edge Function. Never put secret payment keys in frontend code. Do not charge subscriptions until the terms, cancellations, refunds, invoices and taxes are configured.

## 5. Deploy
Deploy the built `dist/` folder to a static host such as Vercel, Netlify or Cloudflare Pages. Set the two Supabase environment variables in the host dashboard and configure the production redirect URL in Supabase Auth. Connect `leadsetu.online` after you have purchased and own it.

## 6. Android
This starter is a responsive web app. It can be installed as a PWA after HTTPS hosting and a web manifest/service worker are added. A Play Store Android release requires packaging, app signing, store listing, privacy disclosures and Google Play Console registration.

## Revenue note
The ₹40,000/day figure is a business target, not a guarantee. Provider subscriptions and lead fees are proposed prices; actual revenue depends on paying customers, retention, costs, taxes and refunds.

## Website + Android install
This project now includes a PWA manifest, app icons and a service worker. After HTTPS deployment, Android users can open the website in Chrome and choose **Install app** / **Add to Home screen**. This provides an installable web app experience.
A PWA is not the same as a signed native Android APK or a Play Store release. For Play Store distribution, package the web app using a maintained Capacitor workflow, test on Android devices, create signed release artifacts, complete Play Console registration, and submit the required privacy/data-safety declarations.


## Preferred domain
The current project domain candidate is `leadsetu.online`. It is not purchased or connected yet. Check the renewal price and final checkout total before registering.
