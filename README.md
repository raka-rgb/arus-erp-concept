# Arus: an ERP where every number has one definition

> **Concept project** by Raka Ammarputra, product designer.
> Self-initiated and not built for a client. All companies, people and figures are sample data.

Arus ("current" or "flow" in Indonesian) is a working front-end prototype of an ERP for project-based companies: IT services firms, consultancies and agencies. It tracks each project from first deal to the last payment, covering the pipeline, contracts, client billing milestones (*termin*), partner bills and revenue.

![Overview](docs/screens/01-overview.png)

## The problem

In a project-based company, the same project leaves a trail across sales, contracts, client billing, partner payments and revenue reports. These usually live on different pages, built at different times, each with its own idea of what "revenue" or "paid" means.

I saw this first-hand while reviewing an internal business dashboard at work. Figures on different pages did not agree:
- A "paid" card also counted receivables.
- One payment figure was larger than the total it belonged to.
- A margin used a different denominator from the one on its label.

Management could not tell which number to trust. Arus is my answer to that question, designed from scratch. It uses no data, names or screens from that work.

## Design principles

1. **One definition per number.** Every headline figure (Contracted, Invoiced, Paid, Outstanding) has a written definition one click away, and the same definition is used on every screen. The Revenue page puts all four definitions at the top.
2. **Status follows the money.** A project's status (Contract → Delivery → Invoiced → Paid → Closed) is never set by hand. It is derived from its client termin, so it can't disagree with Billing.
3. **The project page is the single source.** Client termin, partner bills, margin and activity for a project all live on one page.
4. **Partners are paid back-to-back.** Every partner bill is linked to the client termin that funds it. It stays "On hold" until the client pays, then moves to "Ready to pay" automatically.
5. **Every consequence is shown before you confirm.** For example, "This releases Rp 240 jt in partner payments." Each change can be undone from the message that follows it.

## Key decisions and trade-offs

| Decision | What I chose not to do, and why | Trade-off I accepted |
| --- | --- | --- |
| Status is derived from termin, never edited | A status dropdown is the usual ERP pattern, but it is exactly how Billing and the project page drift apart | No manual override yet. Whether finance needs one (with a reason) is the first thing I would test |
| A definition one click from every KPI | A separate glossary page is cleaner, but the moment of doubt is at the number, not in a menu | 20 small ⓘ buttons to keep in sync, so all definitions live in one file |
| Partner bills wait for the client payment automatically | A plain approval queue lets finance pay any bill, which is how money goes out before it comes in | A strategic partner who must be paid early has no path yet |
| Colour only for money at risk | One colour per stage looks lively, but then red stops meaning "act now" | Pipeline stages are told apart by label and position, not colour |
| Amounts shortened to B / M on summaries | Full rupiah figures are exact but do not fit a KPI row at 1440px | Summaries round; the project page shows two decimals |
| Drag and a keyboard "Move to…" menu on the pipeline | Drag-only kanban is faster to build but excludes keyboard users | Two ways to do one thing, so both had to be tested |

## Analysis and business rules

The [analysis pack](docs/analysis.md) has the stakeholders and RACI, the as-is and to-be process, the deal, termin and partner-bill lifecycles, the data model, nine business rules, user stories with acceptance criteria, and a traceability matrix from goals to screens. Every business rule is an automated test (`npm test`). Writing them as tests found three gaps that the UI was hiding, now fixed in the reducer.

## What you can do in the prototype

| Area | Try this |
|---|---|
| Overview | Switch Month / Quarter / Year. Open the ⓘ on any KPI to read how it is calculated. |
| Pipeline | Drag a deal between stages, or use its "Move to…" menu with the keyboard. Drop on **Won** to create the project and its billing schedule. Filter by owner, or show deals stuck for more than 30 days. Add a deal (with validation). |
| Projects | Search, filter, sort, and export to CSV. Open a project to mark milestones done, send invoices and record payments, and watch the status stepper move. |
| Billing & invoices | Read the ageing buckets. Open an overdue invoice to see its timeline, send a reminder, or record the payment. |
| Partner payables | Bills move from On hold to Ready to pay when the client pays. Select bills and approve them in bulk. |
| Revenue | Paid vs invoiced-unpaid vs projection by month, and paid by division vs plan. |
| Settings | Reset the demo data. |

Changes are saved in your browser's `localStorage`. Nothing is sent anywhere.

## Screens

| | |
|---|---|
| ![Pipeline](docs/screens/02-pipeline.png) | ![Projects](docs/screens/03-projects.png) |
| ![Project detail](docs/screens/04-project-detail.png) | ![Billing drawer](docs/screens/05-billing-drawer.png) |
| ![Revenue](docs/screens/06-revenue.png) | ![Partner payables](docs/screens/07-partner-payables.png) |

![KPI definition](docs/screens/08-kpi-definition.png)

### On a phone

The sidebar folds into a drawer behind a menu button. KPIs sit two by two, wide tables and charts scroll inside their card, and the pipeline moves one stage at a time.

| | | |
|---|---|---|
| ![Overview on a phone](docs/screens/09-mobile-overview.png) | ![Menu drawer](docs/screens/10-mobile-menu.png) | ![Pipeline on a phone](docs/screens/11-mobile-pipeline.png) |

## Visual language

- **Tone:** calm and dense, for people who read numbers all day.
- **Colour:** neutral slate with one teal accent (`#0F766E`). Status colour appears only where money is at risk: amber for due soon and red for overdue. Lifecycle states stay neutral or teal.
- **Type:** IBM Plex Sans with tabular figures; IBM Plex Mono for codes and invoice numbers.
- **Layout:** desktop-first at 1440 px, with a floating light sidebar and top bar. It stays responsive down to phones: below 1100 px the sidebar becomes a drawer, and controls reach a 40 px touch target.
- **Design file:** the same tokens and components were first built in Figma (variables, text styles, icons, status badges, buttons, KPI card and app shell).

## Tech

React 19 · TypeScript · Vite. No UI library: the components are hand-built so the visual system stays mine.

```
src/
  data/       types.ts (raw facts only) · seed.ts (sample data, "today" = 29 Nov 2026)
  state/      selectors.ts (every status and KPI is derived here) · store.tsx (actions, undo, localStorage)
  components/ Shell, Charts, ui (Badge, Kpi, Modal, Drawer, Toasts…)
  pages/      Overview, Pipeline, Projects, ProjectDetail, Billing, Finance (Revenue, Payables, People, Settings)
```

All derived numbers live in `state/selectors.ts`. Screens never calculate on their own, which is the code-level version of "one definition per number".

The business rules are covered by `src/rules.test.ts` (Vitest). Run them with `npm test`.

## Run it

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # type-check and production build
```

## What I would test next

There is no real usage data, so here is what I would validate with finance and project managers:
- Do finance users trust a status they cannot set by hand, or do they need an override with a reason?
- Is "Contracted value counted on the project start date" the definition management expects, or do they think in signing dates?
- Do PMs open the project page first, or Billing? That decides where the termin actions should live.

## License

Code: MIT. Design and sample content: © 2026 Rakandamaesa Ammarputra.
