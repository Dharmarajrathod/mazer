# PulseOps — SaaS Analytics & Operations Dashboard (Mazer Adaptation)

**Task 3 — Front-End Skill Assessment**

PulseOps is a customized, data-driven SaaS Analytics & Operations admin dashboard adapted from the open-source [Mazer](https://github.com/zuramai/mazer) Bootstrap 5 + Vite + Nunjucks template. Rather than rewriting from scratch, this project preserves Mazer's build pipeline, SCSS variable architecture, dark/light theme system, and component ecosystem while tailoring the UI/UX and binding all dashboard widgets dynamically via modular ES6+ JavaScript.

---

## Key Visual & UI/UX Customizations

- **Custom Brand & Color System (`src/assets/scss/_variables.scss`)**:
  - Updated Mazer's default blue (`#435ebe`) to a modern SaaS Indigo/Sky/Emerald palette (`$blue: #4f46e5`, `$cyan: #0ea5e9`, `$green: #10b981`, `$yellow: #f59e0b`, `$red: #ef4444`, `$body-bg: #f4f6fb`).
  - Added an inline, theme-aware **PulseOps** SVG brand mark in the sidebar header (`src/layouts/sidebar.html` & `src/assets/static/images/logo/pulseops-logo.svg`).
- **Streamlined Sidebar Navigation (`src/sidebar-items.json`)**:
  - Replaced the 475-line demo showcase menu with a focused SaaS Operations navigation (`Executive Dashboard`, `Revenue & Orders`, `Regional Insights`, `Data Tables`, `Account`, and `Mazer Docs`).
- **Refined Top Utility Bar & Footer (`src/layouts/master.html`, `src/partials/footer.html`)**:
  - Added a responsive `.ops-topbar` header bar with mobile drawer toggle, active workspace indicator, and real-time data sync badge.
- **Scoped Dashboard Styling (`src/assets/scss/pages/ops-dashboard.scss`)**:
  - Hover-elevated KPI cards with trend pills (`+14.2%`, `-8.1%`).
  - Animated shimmer skeleton loaders during fetch/refresh states.
  - Full Light & Dark mode compatibility (`html[data-bs-theme="dark"]`), including live ApexCharts theme synchronization via `MutationObserver`.
  - Responsive Bootstrap 5 grid verified across desktop (`1440×900`) and mobile (`390×844`) viewports with zero horizontal overflow.

---

## Data-Driven Architecture (ES6+ Modules)

All dashboard metrics, charts, regional sparklines, subscription ledger rows, team lead info, and operational activity events are dynamically fetched from **`src/assets/static/data/dashboard-data.json`** (copied to `assets/static/data/dashboard-data.json` by Vite in both dev and production builds).

### Module Breakdown (`src/assets/js/dashboard/`)

| Module | Responsibility |
| :--- | :--- |
| `dataService.js` | Asynchronous `fetch()` + `async/await` + `try/catch` loader with HTTP status checks, schema validation, and a `simulateError` mode for testing error recovery. |
| `charts.js` | Manages **ApexCharts** instances (Revenue & Operating Margin bar chart, Acquisition Channels donut chart, and 4 Regional sparklines) inside a scoped `Map` (no global pollution), handling safe teardown/re-render and Light/Dark theme syncing. |
| `renderers.js` | Pure DOM renderers with XSS-safe `escapeHtml()` escaping for KPI cards, regional rows, **Simple-DataTables** (with Mazer's Bootstrap 5 pagination & search styling adapter), team lead card, operations activity feed, loading skeletons, empty states, and retryable error banner. |
| `main.js` | Entry-point `<script type="module">` orchestrating initial load, timeframe switching (`7d`, `30d`, `90d`), invoice status filtering (`All`, `Paid`, `Pending`, `Past Due`), manual refresh, error fallback testing, and dark-mode chart updates. |

### Interactive Capabilities

- **Timeframe Switcher (`7d` / `30d` / `90d`)**: Dynamically updates KPIs, Revenue chart, Acquisition Channels donut, Regional sparklines, Customer Subscriptions table, and Operations Feed.
- **Searchable & Filterable Ledger**: Powered by Simple-DataTables with live search, sorting, pagination, and status filter pills (including empty-state handling when a filter yields zero rows).
- **Resilient Error Handling**: Click **Test Fallback** in the header to trigger a simulated HTTP 503 outage, inspect the error alert banner and empty-state fallbacks, and click **Retry Sync** to recover cleanly.

---

## Local Setup & Run Instructions

### Prerequisites
- Node.js 18+ (verified on Node.js v24.7.0 / npm 11.5.1)

### 1. Install Dependencies
> **Note:** Mazer v2.3.1 includes `vite-plugin-static-copy@0.13.1` (peer dependency on Vite 3/4) and `summernote` (which invokes `husky install` in its lifecycle script). Install with:

```bash
npm install --legacy-peer-deps --ignore-scripts
```

### 2. Start the Development Server
```bash
npm run dev
```
Open the local URL printed by Vite (default `http://localhost:5173/`).

### 3. Production Build & Preview
```bash
npx vite build
npm run preview
```

