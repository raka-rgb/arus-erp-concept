# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Head of division:** needs a revenue position and projection they can trust, without reconciling pages.
- **Project / account manager:** moves projects forward, prepares termins and documents.
- **Finance:** sends invoices, records client payments, and pays partners.

All work at a desk on a 1440px-class screen during office hours, reviewing and acting on money that is owed, due or late.

## Product Purpose
Arus is an ERP for project-based service companies (IT, consultancies, agencies). It follows each project from opportunity to fully paid in one place, so every number has one definition and one source. Success: the overview, the project page and finance never disagree about what was contracted, invoiced or paid.

## Positioning
Status follows the money. A project's stage moves when a termin is invoiced or paid, never by hand, and every KPI explains how it is calculated.

## Operating Context
Opportunity → Proposal → Contract → Delivery → Invoiced → Paid → Closed. Client termins (milestone billing), partner payables funded by client termins, overdue invoices and reminders, monthly paid vs projected revenue.

## Capabilities and Constraints
- Front-end prototype only (React 19 + Vite + TypeScript), sample data in `src/data`, state in `localStorage` with undo.
- Desktop only (min width 1180px); English UI; Indonesian rupiah amounts.
- Screens: overview, pipeline kanban, projects, project detail, billing & invoices, revenue, partner payables, people, settings.

## Brand Commitments
- Name "Arus" (Indonesian for "current / flow"). Teal on slate is the established identity; IBM Plex is the typeface family.
- Label everywhere: "Concept project by Raka Ammarputra · sample data". No real clients, PNM/MTM data, or brand imitation.
- Illustrations: original cartoon characters in the style of Raka's own portfolio character (`Portofolio/Frontend/public/images/character/`), themed to a finance/ops team. Never PNM mascots (Digiman, Makdigi).

## Evidence on Hand
Sample data only. No real users, metrics, testimonials or releases may be claimed.

## Product Principles
1. One definition per number.
2. Status is explicit, ordered and driven by money events.
3. The project page is the centre: client, partners, termins, documents and activity in one place.
4. Money at risk (overdue, unfunded) is the only thing that gets loud colour.
