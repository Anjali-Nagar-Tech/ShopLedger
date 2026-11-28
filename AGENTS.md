# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js/Express POS and Khata ledger application. `server.js` configures the app and mounts the routers in `routes/` (`products.js`, `orders.js`, `customers.js`, `reports.js`). Business logic lives in `lib/`, grouped by concern: pricing, tax, coupons, inventory, orders, ledger, invoices, storage, dates, and reports. `public/` contains the browser UI (`index.html`, `css/`, `js/`). `config.js` holds shop and business settings; `data/db.json` is the local data store. `docs/` contains project documentation and diagrams. No test directory is currently present.

## Build, Test, and Development Commands

- `npm start` runs `node server.js` and starts the local Express server on port 3000 by default; `PORT` can override it.
- There is no build step or configured test suite. `npm test` currently exits with “no test specified”; do not treat it as a passing test run.

## Coding Style & Naming Conventions

Match the existing CommonJS JavaScript style: two-space indentation, single-quoted strings, semicolons, and `var` declarations. Use lowercase filenames such as `gst-reconciliation.js` for new modules and routes. Keep route handlers focused on HTTP input/output and place reusable business logic in `lib/`. Use the existing `exports.name = function (...) {}` pattern for library functions. No formatter or linter is configured.

## Testing Guidelines

There is no test framework, test script, or coverage requirement configured. For changes, manually verify the affected workflow in the app and inspect resulting data carefully. When adding tests, introduce a test framework and document its command rather than relying on the placeholder `npm test` script.

## Commit & Pull Request Guidelines

Recent commits use short, lowercase, descriptive subjects (for example, `support hsn gst slabs and coupon maxDiscount caps`). Follow that style and describe the behavior changed. Pull requests should summarize the change, note affected routes or data behavior, list verification performed, and include screenshots for visible UI changes. Link related issues when available; no repository-specific PR template was found.

## Security & Data Handling

Do not commit real customer, order, or credential data. `data/db.json` is read and rewritten directly by the app, so preserve its structure and take care when exercising write paths. Keep secrets and deployment-specific settings out of source control; review `config.js` before exposing admin or invoice routes beyond a trusted environment.
