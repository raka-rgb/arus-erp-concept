---
name: Arus
description: ERP backoffice for project-based companies. Concept project by Raka Ammarputra · sample data.
colors:
  teal: "#0f766e"
  teal-deep: "#0b5550"
  teal-soft: "#e3f2ef"
  ink: "#101820"
  ink-2: "#56616c"
  ink-3: "#66717b"
  surface: "#ffffff"
  canvas: "#f2f4f4"
  page: "#e9eded"
  subtle: "#ebefef"
  line: "#e1e6ea"
  line-2: "#c9d1d7"
  red: "#b42318"
  red-soft: "#fdebe9"
  amber: "#a15c07"
  amber-soft: "#fdf1df"
  green: "#167a3e"
  green-soft: "#e4f5ea"
  blue: "#1d5fd1"
  blue-soft: "#e7eefc"
  grey: "#5f6b76"
  grey-soft: "#edf0f2"
typography:
  figure:
    fontFamily: "IBM Plex Sans Condensed, IBM Plex Sans, sans-serif"
    fontSize: "32px"
    fontWeight: 600
    lineHeight: "38px"
    letterSpacing: "-0.6px"
    fontFeature: "tnum"
  headline:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: "34px"
    letterSpacing: "-0.5px"
  title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: "20px"
  body:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
    fontFeature: "tnum"
  label:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "16px"
  mono:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 400
rounded:
  xs: "6px"
  sm: "8px"
  md: "10px"
  card: "14px"
  shell: "16px"
  pill: "99px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 14px"
  button-primary-hover:
    backgroundColor: "{colors.teal-deep}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "36px"
  button-ghost:
    textColor: "{colors.ink-2}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "20px"
  kpi-card:
    backgroundColor: "{colors.surface}"
    typography: "{typography.figure}"
    rounded: "{rounded.card}"
    padding: "18px 22px"
  nav-item-active:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    height: "38px"
  chip-filter:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.sm}"
    height: "32px"
  chip-filter-on:
    backgroundColor: "{colors.teal-soft}"
    textColor: "{colors.teal}"
  status-pill:
    backgroundColor: "{colors.grey-soft}"
    textColor: "{colors.grey}"
    rounded: "{rounded.pill}"
    padding: "3px 10px 3px 8px"
  status-pill-warn:
    backgroundColor: "{colors.amber-soft}"
    textColor: "{colors.amber}"
  search:
    backgroundColor: "{colors.subtle}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "40px"
    width: "320px"
---

# Design System: Arus

## Overview

**Creative North Star: "The Quiet Ledger"**

Arus is a working tool for a finance and ops team that lives in it all day. The screen behaves like a well-kept ledger: calm slate neutrals, one teal voice for action and navigation, and figures set large in a condensed face so a row of numbers reads at a glance. The app floats on a soft grey page as a white sidebar and white cards with generous 14–16px corners, following the Vantus ERP reference Bos chose.

Colour is rationed. Almost everything is ink on white; loud colour is reserved for money at risk (overdue invoices, unfunded termins). Status pills are soft tints, labels are sentence case, and the only illustration is the Sari and Bima office pair in Raka's cartoon style, used in the sidebar foot, Settings and empty states.

**Key Characteristics:**
- Floating shell: 16px page gutter, white sidebar and top bar as rounded panels.
- Teal (#0f766e) is the single accent; red and amber appear only for money at risk.
- Condensed tabular figures for every amount, shortened to B/M (Rp 3.0 B).
- Tick-mark progress bars instead of smooth fills.
- Dense but breathable: 14px body, 16–24px gaps between blocks.

## Colors

Slate neutrals with one deep teal, and a small set of status tints that only speak when money is at risk.

### Primary
- **Ledger Teal** (teal): primary buttons, active nav item, active tab underline, focus ring base, chart bars, progress fill.
- **Deep Teal** (teal-deep): hover on primary, text on teal-soft tints.
- **Mist Teal** (teal-soft): selected filter chips, definition callouts, text selection.

### Neutral
- **Ink** (ink): headings and figures. **Slate Ink** (ink-2): secondary text, labels, placeholders. **Faint Slate** (ink-3): icons and tertiary text, tuned to 4.5:1 on white.
- **Paper** (surface): cards, sidebar, top bar. **Page Grey** (page): the body behind the floating shell. **Canvas** (canvas) and **Subtle** (subtle): table headers, search field, segmented controls.
- **Hairline** (line) and **Strong Hairline** (line-2): card borders, dividers, secondary button borders.

### Status
- **Overdue Red** (red / red-soft) and **Waiting Amber** (amber / amber-soft): money at risk only.
- **Paid Green** (green / green-soft): paid states and positive deltas.
- **Invoice Blue** (blue / blue-soft) and **Neutral Grey** (grey / grey-soft): ordinary lifecycle states.

### Named Rules
**The Money-at-Risk Rule.** Red and amber are reserved for overdue, unfunded or blocking money. Pipeline stages and normal lifecycle states use grey, blue or teal tints, never alarm colours.

**The One Voice Rule.** Teal is the only accent. No second brand colour, no violet, no gradients (the tick bars are cut with an SVG mask, not a gradient).

## Typography

**Body Font:** IBM Plex Sans (with system-ui)
**Figure Font:** IBM Plex Sans Condensed (with IBM Plex Sans)
**Mono Font:** IBM Plex Mono, for invoice and contract numbers

**Character:** One engineered family in three widths. Plex Sans keeps labels plain and legible; the condensed cut lets large amounts sit side by side without wrapping.

### Hierarchy
- **Figure** (600, 32px/38px, -0.6px, condensed): KPI values and headline amounts. Figures roll up with CountUp on arrival.
- **Headline** (600, 28px/34px, -0.5px): one H1 per page; the top bar carries the section name.
- **Title** (600, 15px/20px): card titles.
- **Body** (400, 14px/20px): tables, lists, forms. Tabular numerals on by default.
- **Label** (500, 12px/16px): KPI labels, column headers, filter text, hints. Never below 12px on phones; 11px only for tiny meta.

### Named Rules
**The Sentence-Case Rule.** Labels and headings are sentence case. No eyebrow labels above headings, no all-caps tracking.

## Layout

Desktop: a two-column grid (264px sidebar, fluid main) inside a 16px page gutter, with 16px between sidebar and main. The top bar is a 68px rounded panel that stays sticky. Content blocks stack with a 24px gap; cards in a row use 16px. KPIs are four equal cards in one row.

At 1100px and below the sidebar becomes a drawer behind a menu button (focus moves to its close button, Esc closes, closed drawer leaves the tab order), and KPIs fall to 2×2. At 640px the search grows to fill the top bar and drops its ↵ hint, wide tables and charts scroll inside their card (charts keep a 620px minimum), the kanban snaps one column at a time, and every control reaches a 40px target.

## Elevation & Depth

Flat by default, with depth carried by tone: white panels with a 1px hairline sit on the grey page. Shadows appear only on things that float above the page.

### Shadow Vocabulary
- **Popover** (`0 16px 40px -12px rgba(16,24,32,.45)`): dark definition popovers, toasts and the bulk-action bar.
- **Dialog** (`0 24px 64px -16px rgba(16,24,32,.4)`): modals. The side drawer casts `-24px 0 48px -24px rgba(16,24,32,.35)` toward the page.
- **Lifted card** (`0 6px 16px -10px rgba(16,24,32,.35)`): a kanban deal card on hover.
- **Segment knob** (`0 1px 2px rgba(16,26,32,.08)`): the selected option in a segmented control.

### Named Rules
**The Flat-At-Rest Rule.** Cards, KPIs and the shell never carry a drop shadow. If it does not float, it does not cast.

## Shapes

Soft rectangles throughout. Radius grows with the size of the surface: 6px inside segmented controls, 8px for chips, 10px for buttons, search, nav items and kanban cards, 14px for cards and KPI cards, 16px for the sidebar and top bar. Status pills are full pills (99px). Progress bars are square-ended ticks (4px on, 3px off, 12px tall). Borders are always 1px hairlines.

## Components

### Buttons
- **Shape:** gently rounded (10px), 36px tall, 30px for the small size.
- **Primary:** teal fill, white text, 0 14px padding; hover deepens to teal-deep, press nudges down 1px.
- **Secondary:** white fill with a strong hairline border; hover darkens the border.
- **Ghost:** slate text, no fill; hover adds the subtle tint. A red danger variant exists for destructive confirmations only.

### Chips
- **Style:** 32px, 8px radius, white with a strong hairline, slate 13px text. Filters can hold an inline input or select.
- **State:** selected chips switch to teal border, teal text and teal-soft fill.

### Cards / Containers
- **Corner Style:** 14px.
- **Background:** white with a 1px hairline.
- **Shadow Strategy:** none (Flat-At-Rest).
- **Internal Padding:** 20px, 16px gap between header and body; flush cards drop padding for edge-to-edge tables.

### KPI cards
Four separate cards in one row. Label in 12px slate with an optional definition button (opens a dark popover), value in the condensed 32px figure, and a delta pill underneath: green-soft for up, red-soft for down, plain text when neutral.

### Inputs / Fields
- **Style:** the header search is a 40px subtle-grey field with a 10px radius, search icon and ↵ hint. Form inputs are white with a hairline.
- **Focus:** 2px teal outline on form fields; elsewhere a 3px teal ring at 55% mix.

### Navigation
White sidebar with grouped, collapsible sections (12px group labels in faint slate). Items are 38px, 10px radius, slate text; hover adds the subtle tint; the active item is a solid teal fill with white text and a white count badge. On tablet and phone the sidebar becomes a drawer.

### Tables
Subtle-grey header row without a bottom border, 12–14px cell padding, 20px first-column inset in flush cards. Amounts right-aligned in tabular figures; rows link to the project.

### Tick progress bar (signature)
A 12px strip of 4px ticks with 3px gaps. The track is hairline grey and the fill is teal (opportunity stage uses a muted grey). The bar grows from the left on arrival.

## Do's and Don'ts

### Do:
- **Do** keep teal as the only accent and use it for action, navigation and progress.
- **Do** set every amount in the condensed tabular figure, shortened to B/M.
- **Do** keep cards flat on the grey page with a 1px hairline and a 14px radius.
- **Do** label every screen "Concept project by Raka Ammarputra · sample data".
- **Do** keep text at 12px or larger and controls at 40px or larger on phones.

### Don't:
- **Don't** use red or amber for anything but money at risk.
- **Don't** add gradients, violet, glows or a second accent colour.
- **Don't** put eyebrow labels above headings or one-sided accent bars on cards.
- **Don't** add scroll fade-ins; motion is limited to screen entrance, figures rolling up and bars growing, and it switches off under reduced motion.
- **Don't** use real client names, PNM mascots (Digiman, Makdigi) or brand imitations.
