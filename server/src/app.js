const express = require("express");
const cors = require("cors");
const productsRouter = require("./routes/products");
const cartRouter = require("./routes/cart");
const wishlistRouter = require("./routes/wishlist");
const couponsRouter = require("./routes/coupons");
const checkoutRouter = require("./routes/checkout");

const app = express();

app.use(cors());

app.use("/api/products", productsRouter);
app.use("/api/cart", cartRouter);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/coupons", couponsRouter);
app.use("/api/checkout", checkoutRouter);

// BUG: express.json() is mounted AFTER the routers above. Route ordering
// matters in Express -- middleware only runs for requests that reach it, in
// the order it was registered. Because the body parser is registered last,
// req.body is always undefined inside every POST handler above (cart add,
// coupon apply, checkout), even though the client sends a JSON body.
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// BUG: there is no centralized error-handling middleware here. Express only
// treats a `(err, req, res, next)`-arity function mounted with `app.use` as
// an error handler. Without one, any error thrown synchronously in a route,
// or any rejected promise from an `async` route handler (see
// routes/checkout.js), falls through to Express's built-in default handler,
// which sends a raw HTML page with status 500 instead of a JSON
// `{ error: "..." }` response that the client (and these tests) expect.

module.exports = app;
