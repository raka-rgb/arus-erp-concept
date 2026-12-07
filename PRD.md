# PRD — Arus: ERP for project-based companies

v1.0 · 7 Dec 2026 · Concept project by Raka Ammarputra · sample data

This PRD states **what** Arus does and **why**. Product truth in short form is in [PRODUCT.md](PRODUCT.md), the visual system in [DESIGN.md](DESIGN.md), and the case study in [README.md](README.md). Live: https://arus-erp-concept.vercel.app

## 1. Summary
An ERP for service companies (IT, consultancies, agencies) that follows each project from opportunity to fully paid, so every number has one definition and one source. Built as a front-end prototype to show product thinking in a data-heavy B2B tool.

## 2. Problem
Sales, contracts, client termins (milestone billing), partner payments and revenue often live on separate pages with different definitions. "Revenue" then means something different on each page, and management stops trusting the dashboard. This is a pattern from my own work, generalised, and an assumption to validate; no client data, names or screens are used.

## 3. Goals

| ID | Goal | Measure (in the prototype) |
| --- | --- | --- |
| G1 | One definition per number | Every KPI opens a "how this is calculated" panel; overview, project page and revenue show the same totals |
| G2 | Status follows money | From Contract onward, a project's stage changes only through money events (invoice sent, payment recorded), never by hand. Earlier sales stages move on the pipeline board |
| G3 | The project page is the centre | Client, partners, termins, documents and activity are on one page |
| G4 | Portfolio proof | Target (untested): a recruiter can try the main flow in under 3 minutes without instructions |

**Non-goals:** accounting ledger, tax, payroll, multi-currency, real authentication or a backend.

## 4. Users
- **Head of division:** a revenue position and projection they can trust.
- **Project / account manager:** moves projects forward, prepares termins and documents.
- **Finance:** sends invoices, records client payments, pays partners.

Desk work on a 1440px-class screen.

## 5. Scope and requirements

Status: ✅ built and live.

| ID | Requirement | Accepted when | Priority | Status |
| --- | --- | --- | --- | --- |
| F01 | Overview KPIs | Contracted, invoiced and paid by Month / Quarter / Year, each with a definition panel | Must | ✅ |
| F02 | Ordered stages | Sales stages on the pipeline: Opportunity → Proposal → Negotiation → Won. Winning a deal creates the project, whose stages are Contract → Delivery → Invoiced → Paid → Closed. No overlapping state | Must | ✅ |
| F03 | Pipeline kanban | Drag or keyboard "Move to…"; dropping on Won creates the project and its billing schedule; filter by owner and stuck > 30 days; add deal with validation | Must | ✅ |
| F04 | Projects list | Search, filter, sort, CSV export | Must | ✅ |
| F05 | Project detail | Mark milestones done, send invoices, record payments; the status stepper moves with them | Must | ✅ |
| F06 | Billing & invoices | Ageing buckets; overdue invoice timeline; send reminder; record payment | Must | ✅ |
| F07 | Partner payables | Bills move from On hold to Ready to pay when the client pays; bulk approve | Should | ✅ |
| F08 | Revenue | Paid vs invoiced-unpaid vs projection by month; paid by division vs plan | Must (it answers the trust problem) | ✅ |
| F09 | Honest states | Empty, loading and error states for tables; confirmation modals; undo toast | Must | ✅ |
| F10 | Demo control | Reset demo data from Settings; state in `localStorage`, nothing sent anywhere | Must | ✅ |

## 6. Quality
- Desktop first (min 1180px); at ≤ 1100px the sidebar becomes a drawer with focus handling; works at 390px with in-card scrolling.
- Contrast AA; touch targets ≥ 40px; text ≥ 12px; reduced motion respected.
- Only money at risk (overdue, unfunded) gets loud colour.
- Labelled "Concept project by Raka Ammarputra · sample data" everywhere. No PNM/MTM data, no brand imitation, no PNM mascots.

## 7. If launched: hypotheses and risks
- **Metrics (no baselines yet):** share of month-end reports produced without manual reconciliation; days sales outstanding on termins; overdue invoices older than 30 days.
- **Riskiest assumption:** finance accepts status driven only by money events.
- **Risk:** teams keep spreadsheets alongside Arus, so the numbers split again. Mitigation idea: CSV import and one "source of truth" link per KPI.
- Priorities follow the problem: anything that keeps one definition per number is Must; convenience views are Should.

## 7b. Open questions (what I would test next)
- Do finance users trust a status they cannot set by hand, or do they need an override with a reason?
- Is "contracted value counted on the project start date" the definition management expects, or do they think in signing dates?
- Do PMs open the project page first, or Billing? That decides where termin actions live.

## 8. If built for real (ideas, not commitments)
Roles and permissions, document upload, accounting export, real notifications for overdue invoices, audit log for every money event.

## 9. Links
[README](README.md) · [PRODUCT](PRODUCT.md) · [DESIGN](DESIGN.md)
