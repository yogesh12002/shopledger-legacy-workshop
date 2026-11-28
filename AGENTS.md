# ShopLedger

## Stack and layout

Node.js 22 or newer, CommonJS, Express 4, body-parser, vanilla HTML/CSS/JavaScript, and a JSON file for persistence.

- `server.js` serves `public/`, mounts `routes/` and handles printable invoices.
- `routes/` handles catalog, orders, customers and reports.
- `lib/` handles orders, dates, inventory, pricing, coupons, tax, ledger, invoices, reports and storage.
- `config.js` defines shop settings, price rules and stock settings.
- `data/db.json` stores products, orders, customers, settlements and audit history.

## Commands

- `npm install` installs existing dependencies.
- `npm start` runs ShopLedger locally on port 3000 unless PORT is set.
- `node --test` runs Node's built-in test runner.

## Development rules

- Write characterization tests before changing behaviour.
- Change only the module or modules the ticket concerns.
- Tests must use in-memory data and never touch `data/db.json`.
- Add no dependencies.
- Keep `package-lock.json` out of commits.
