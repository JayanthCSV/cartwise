# Cartwise

Cartwise tracks Costco purchases, returns and potential price adjustments in a single household ledger. It pairs a React dashboard with a local Node.js server and SQLite storage.

## Run locally

Use Node.js 24 or later. From the repository root, run these commands in Bash.

```bash
npm ci
npm test
npm run build
read -rs -p "Choose a private password of at least 12 characters: " CARTWISE_PASSWORD
export CARTWISE_PASSWORD
npm start
```

Open http://127.0.0.1:3000 and sign in as `owner` with the password you entered. Set `PORT` to change the port. The server listens on the local computer only. Keep the database and backups private. The password protects HTTP access. The SQLite file is unencrypted.

## Using the tracker

1. Open **Scan receipt** and select one or more images. Text recognition runs in the browser. You can also paste receipt text or enter items manually.
2. Check the date, warehouse, receipt number, item numbers and quantities. The gross line amount covers the full quantity. Enter discounts once and check that the difference is zero.
3. Review the spending categories and save. Use **Receipt history** to correct purchases. For a refund, use either a separate refund receipt or a credit on the purchase line to avoid counting it twice.
4. In **Price adjustments**, review lower prices, package sizes, limits and supporting evidence. The suggested deadline accounts for the promotion end and known warehouse closures. Confirm eligibility with Costco before recording a credit.
5. Use **Budget planner** to change targets and **Savings center** to compare actual savings with projections.

Data lives in `data/cartwise.sqlite`. The app starts with an empty ledger. Settings supports JSON backup and restore and CSV export. Restoring a backup replaces the local ledger.

## Integration points

The authenticated server accepts JSON requests at `POST /api/tasks` with a name and args object. The same operations are available through the JSON-RPC handler at `/mcp`. See `lib/actions.js` for the schemas.

| Operation        | Purpose                                                       |
| ---------------- | ------------------------------------------------------------- |
| read_tracker     | Read watched products, existing alerts and the outgoing queue |
| save_receipt     | Store a reviewed receipt                                      |
| record_check     | Import sourced offers and record unavailable sources          |
| make_report      | Save a report for the previous completed week or month        |
| confirm_delivery | Mark successfully delivered messages as sent                  |

This standalone edition requires an external scheduler, price source and email sender for unattended monitoring. It does not inherit hosted accounts, schedules or purchase history. Dates use Arizona time. Review [Costco's policy](https://customerservice.costco.com/app/answers/detail/a_id/628) for current eligibility.

## Development

Run `npm run build` after changing the frontend. Restart the server after changing backend code. Tests cover discount reconciliation, duplicates, deadlines, overlapping offers, refunds and fuel. The build copies the English recognition data and browser worker from the locked npm dependencies.
