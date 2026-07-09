# Assessment: CartWise (Mini E-Commerce)

A MERN-style shop: an Express API serving a product catalog, cart,
wishlist, coupons and checkout, and a React + TypeScript client with a
paginated/searchable product grid, a global cart context, and several
components that update the UI optimistically before the network confirms
anything. The previous engineer left bugs behind. Your job is to understand
the existing code, fix what's broken, and verify the app actually behaves
correctly end to end -- not to rewrite it.

## Setup

This is an npm workspace: one install at the root sets up both the `server`
and `client` packages.

```bash
npm install
npm run dev     # boots the API (port 4000) and the React app (port 5173) together
npm test        # runs both test suites once (server, then client)
npm run test:server   # just the API/logic tests (Jest + Supertest)
npm run test:client   # just the React tests (Vitest + Testing Library)
```

Open `http://localhost:5173` -- the frontend dev server proxies `/api/*`
requests straight to the Express server, so you only ever need that one URL.

You may use an AI assistant the way you normally would on the job: to
navigate the codebase faster, to explain why a test is failing, or to
sanity-check an approach. It should not be doing the understanding for you.

## Time box

Give yourself **75-90 minutes**, uninterrupted.

## Task

Run `npm test`. You'll see a mix of passing and failing tests across both
packages. Each buggy file has a doc comment above the relevant
function/component describing its contract -- read that before changing
anything. Treat the tests as the spec: make them pass without changing what
they assert.

**Server (`server/src`)** -- Express + Jest + Supertest
- `app.js` -- middleware registration order, and a missing centralized error handler
- `routes/products.js` -- an async data call that's never awaited
- `routes/cart.js` -- adding an already-in-cart product
- `routes/coupons.js` -- a response shape mismatch
- `logic/validation.js` -- two validation rules that don't actually validate
- `routes/checkout.js` -- an async failure path with nowhere to land

**Client (`client/src`)** -- React + TypeScript + Vitest + Testing Library
- `hooks/useDebouncedValue.ts` -- a debounce with a missing effect cleanup
- `hooks/useProducts.ts` -- a fetch effect with no race-condition guard and a swallowed error path
- `components/Pagination.tsx` -- Prev/Next disabled logic and active-page highlighting
- `components/ProductList.tsx` -- page state that doesn't reset when filters change
- `components/ProductCard.tsx` -- an optimistic "Add to Cart" with no in-flight guard or rollback
- `components/WishlistButton.tsx` -- an optimistic toggle with no rollback on failure
- `components/CartSidebar.tsx` -- an optimistic removal with no rollback on failure
- `components/CouponBox.tsx` -- a memoized handler with a stale dependency
- `components/CheckoutButton.tsx` -- a submit button with no in-flight guard

Some of these are the classic four this assessment is built around --
**stale closures, async race conditions, optimistic UI without rollback, and
pagination/filter synchronization** -- and some are smaller API-layer bugs
(HTTP semantics, response shapes, validation, error handling) that come up
naturally in any real client/server boundary. Not every bug pattern you
might see in a real OA is represented here on purpose -- this set is scoped
to be finishable in one sitting, not exhaustive.

## Suggested approach

1. Read the full `npm test` output before changing anything. Group failures
   by file and note which are server-side vs. client-side -- several client
   bugs will look like "nothing happens" or "it happens twice" in the
   browser rather than a thrown error, so the tests are your fastest signal.
2. Start with the server. `app.js`'s middleware order affects three other
   routes' tests at once -- fixing it first turns several confusing
   failures into clear, individually-fixable ones.
3. On the client, fix `useProducts.ts` and `Pagination.tsx` before
   `ProductList.tsx` -- the page-reset bug is easiest to verify once you
   trust the pieces underneath it.
4. Fix one file at a time and re-run just that file's tests
   (`npx jest cart.routes.test.js` from `server/`, or
   `npx vitest run src/__tests__/CouponBox.test.tsx` from `client/`)
   rather than editing broadly and running everything once.
5. Verify in the browser once tests are green: search and filter products
   across a few pages, add the same item to the cart twice, double-click
   "Add to Cart" once, remove an item, toggle a wishlist heart, apply a
   coupon after adding another item, and check out. Open devtools' Network
   tab and throttle to "Slow 3G" while typing in the search box to see the
   race-condition bug (if unfixed) in action.

## What this is evaluating

Whether you can safely change a codebase you didn't write, across a real
client/server boundary. Specifically: do you read the contract before
editing? Do you recognize *why* each bug happens -- a `useCallback`
dependency array, an unguarded async handler, an effect that never resets a
sibling piece of state -- rather than patching the symptom? Do you verify
the actual running app, not just a green test runner?
