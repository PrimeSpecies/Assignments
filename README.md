# Mini-Ledger-App

A mobile-first financial ledger application built with Ionic Angular and Capacitor. Track income and expenses, view your portfolio balance, and export date-range reports as CSV files.

---

## Features

- **Ledger** — View all transactions with a running net balance
- **Add Transaction** — Log income or expenses with category and date
- **Export** — Filter transactions by date range and download a CSV report
- **Persistent Storage** — Data saved to localStorage on web, SQLite on native Android/iOS

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Ionic 8 + Angular 20 |
| Language | TypeScript |
| Native Runtime | Capacitor 8 |
| Web Storage | localStorage |
| Native Storage | @capacitor-community/sqlite |
| Styling | Tailwind CSS utility classes |

---

## Project Structure

```
src/
├── app/
│   ├── pages/
│   │   ├── ledger/          # Main ledger view
│   │   ├── add-new/         # Add transaction form
│   │   └── export/          # CSV report generator
│   ├── services/
│   │   └── db.ts            # Storage service (localStorage/SQLite)
│   ├── tabs/                # Bottom tab bar
│   ├── app.routes.ts        # Application routing
│   └── app.component.ts     # Root component
├── assets/                  # Static assets
├── theme/                   # Ionic theme variables
└── index.html
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [Ionic CLI](https://ionicframework.com/docs/cli) v7.1.0 or higher

```bash
npm install -g @ionic/cli
```

### Installation

```bash
# 1. Clone or extract the project
cd Ionic-main

# 2. Install dependencies
npm install

# 3. Start the development server
ionic serve
```

Open your browser at `http://localhost:8100`

---

## How to Use

### Adding a Transaction
1. On the Ledger page, tap the **+** button at the bottom
2. Enter the amount, select Income or Expense, pick a category and date
3. Tap **Save Transaction** — the entry will appear on the Ledger immediately

### Exporting a Report
1. Tap the **Export** tab at the bottom
2. Set a **Start Date** and **End Date** using the date pickers
3. The preview updates automatically showing matching entries and totals
4. Tap **Download CSV Report** to save the file

### CSV Format
The exported file includes:
- All transactions in the selected date range (ID, Date, Type, Category, Amount)
- A summary section at the bottom with Total Income, Total Expenses and Net Balance
- Filename format: `ledger_YYYY-MM-DD_to_YYYY-MM-DD.csv`

---

## Building for Android

```bash
# Build the web assets
ionic build

# Sync to Android
npx cap sync android

# Open in Android Studio
npx cap open android
```

> **Note:** Android builds require Android Studio and the Android SDK installed.
> On first build, Gradle will download its dependencies — ensure you have a stable internet connection.

---

## Storage Architecture

The app automatically uses the right storage engine based on platform:

| Platform | Storage | Notes |
|---|---|---|
| Web (browser) | localStorage | Zero dependencies, works instantly |
| Android / iOS | Capacitor SQLite | Native performance, survives app restarts |

This is handled transparently in `src/app/services/db.ts` using `Capacitor.isNativePlatform()`.

---

## Known Limitations

- Web storage uses localStorage which has a ~5MB limit. For large datasets, consider migrating to IndexedDB
- The Export tab defaults to the current month on first load
- Android builds require Node.js 22+ for the Capacitor CLI (upgrade if you see engine warnings)

---

## Troubleshooting

**`ionic serve` fails with "Bad project type"**
Your Ionic CLI is outdated. Update it:
```bash
npm install -g @ionic/cli@latest
```

**Gradle timeout on Android build**
Ensure you have a stable internet connection on first build. Gradle downloads ~100MB of dependencies.

**Transactions not persisting after page refresh**
Check that your browser is not in private/incognito mode — localStorage is disabled in private browsing.
