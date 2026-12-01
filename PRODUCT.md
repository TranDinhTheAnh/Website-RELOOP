# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Vietnamese consumers who want to buy, sell, or exchange pre-loved fashion.
- Sellers who need to manage listings, buyer orders, payouts, complaints, and reputation.
- Administrators who oversee the marketplace and service operations.

## Product Purpose

RE:LOOP is a circular fashion marketplace that uses AI-assisted discovery and wardrobe tools to keep clothing in use longer. It combines product resale, buyer and seller workflows, order tracking, impact measurement, community feedback, and simulated commerce/payment experiences.

## Positioning

The product combines second-hand fashion transactions with practical circular-living features: AI outfit or product recommendations, wardrobe organization, impact summaries, seller reputation, and green activity records.

## Operating Context

The experience is a Vietnamese-language web application. Core flows include browsing and purchasing listings, selling items, managing seller orders and payouts, reviewing completed transactions, tracking shipping, submitting complaints, and using AI-assisted chat or styling.

## Capabilities and Constraints

- Existing implementation is a static web entry (`index.html`) backed by browser JavaScript and a build script.
- Marketplace and AI features appear to use backend APIs, but no public deployment configuration is documented in the repository.
- Payments and bank/payout flows include explicit simulated-payment behavior and should not be presented as real financial transactions.
- The interface supports light and dark themes.
- Product copy and service labels are primarily in Vietnamese.

## Brand Commitments

- The brand name is RE:LOOP.
- Circularity and sustainability are core product themes.
- The existing identity uses warm neutral surfaces, emerald green, soft sage/clay/lavender accents, and editorial serif display typography.
- Payment and payout demonstrations must remain clearly marked as simulations.

## Evidence on Hand

- Main application entry: `index.html`
- Buyer and seller UI logic: `seller.js`
- Seller visual styles: `seller.css`
- Tailwind theme: `tailwind.config.js`
- Build entry: `scripts/build.mjs`
- Package metadata: `package.json`

No evidence was found for confirmed customer testimonials, institutional partnerships, or real-world transaction/payment claims. Future product copy must not invent those.

## Product Principles

- Make circular fashion practical: support discovery, resale, reuse, and impact in a single journey.
- Keep real and simulated commerce unmistakably distinct.
- Preserve Vietnamese-first terminology and clear status language.
- Make seller operations as understandable as the buyer marketplace.
- Use impact and sustainability as evidence and guidance, not decorative claims.
