# Arus: business analysis pack

Concept project by Raka Ammarputra · sample data. This is the analysis behind the [PRD](../PRD.md): who is involved, how the work flows today and in Arus, the lifecycles, the data model, and the business rules. Every rule here is also an automated test in [`src/rules.test.ts`](../src/rules.test.ts) (`npm test`).

The problem framing is a generalised pattern from my own work, not research with real users. Section 8 lists what I would validate first.

## 1. Stakeholders

| Stakeholder | Needs from Arus | Pain today (assumed) |
| --- | --- | --- |
| Head of division | A revenue position and projection they can trust | Each report defines "revenue" differently, so figures disagree |
| Account / project manager | Move a project forward; know what to invoice next | Termin and milestones are tracked in spreadsheets |
| Finance | Send invoices, record payments, pay partners on time | Partner payments are made before the client has paid |
| Partner / vendor (external) | To be paid when the client pays | No visibility of when payment is coming |

**RACI for the money events**

| Activity | Account manager | Project manager | Finance | Head of division |
| --- | --- | --- | --- | --- |
| Win a deal, create the project | R/A | C | I | I |
| Mark a milestone done | C | R/A | I | — |
| Send an invoice | I | C | R/A | — |
| Record a client payment | I | I | R/A | I |
| Approve partner payment | — | C | R | A |
| Close a project | C | R | C | A |

## 2. Process: as-is and to-be

**As-is (assumed).** Every hand-off is manual, and each team keeps its own copy of the numbers.

```mermaid
flowchart LR
  A[Sales closes deal<br/>in a spreadsheet] --> B[PM emails finance<br/>when a milestone is done]
  B --> C[Finance types the invoice<br/>in the accounting tool]
  C --> D[Client pays]
  D --> E[Finance updates its own sheet]
  E --> F[Partner chases finance<br/>for payment]
  C -.-> G[Monthly report built by hand<br/>from three sources]
  E -.-> G
```

**To-be in Arus.** One record per project. Status and every KPI are derived from money events, so reports cannot drift.

```mermaid
flowchart TB
  subgraph Sales
    S1([Deal in pipeline]) --> S2{Won?}
    S2 -- No --> S3([Deal lost])
  end
  subgraph Arus[Arus, automatic]
    S2 -- Yes --> A1[Create project and<br/>30/40/30 termin schedule]
    A1 --> A2[First termin ready to invoice]
    P2 --> A3[Termin ready to invoice]
    F2 --> A4[Project status derived]
    F3 --> A5[Funded partner bills move<br/>On hold → Ready to pay]
    F3 --> A4
  end
  subgraph PM[Project manager]
    P1[Deliver milestone] --> P2[Mark milestone done]
  end
  subgraph Finance
    A2 --> F1[Send invoice]
    A3 --> F1
    F1 --> F2[Invoice open, ageing tracked]
    F2 --> F3[Record client payment]
    A5 --> F4[Approve partner payment]
  end
  A4 --> H([Head of division reads<br/>Overview and Revenue])
```

## 3. Lifecycles

**Deal and project status.** Sales stages are moved on the pipeline board. From Contract onward, status is never set by hand (BR-02).

```mermaid
stateDiagram-v2
  direction LR
  [*] --> Opportunity
  Opportunity --> Proposal
  Proposal --> Negotiation
  Negotiation --> Won
  Opportunity --> Lost
  Proposal --> Lost
  Negotiation --> Lost
  Won --> Contract: project created (BR-07)
  Contract --> Delivery: start date reached
  Delivery --> Invoiced: any termin invoiced
  Invoiced --> Paid: every termin paid
  Paid --> Closed: closed by PM (BR-08)
  Closed --> [*]
  Lost --> [*]
```

**Termin (client billing milestone)**

```mermaid
stateDiagram-v2
  direction LR
  [*] --> scheduled
  scheduled --> ready: milestone done
  ready --> invoiced: invoice sent
  scheduled --> invoiced: invoiced early
  invoiced --> paid: payment recorded (BR-04)
  paid --> [*]
```

**Partner bill**

```mermaid
stateDiagram-v2
  direction LR
  [*] --> OnHold
  OnHold --> ReadyToPay: funding termin paid (BR-05)
  ReadyToPay --> Paid: approved by finance (BR-06)
  Paid --> [*]
```

## 4. Data model

Only raw facts are stored. Status, KPIs and ageing are computed in one file ([`state/selectors.ts`](../src/state/selectors.ts)), never saved.

```mermaid
erDiagram
  PERSON ||--o{ DEAL : owns
  PERSON ||--o{ PROJECT : "manages (pm)"
  DEAL |o--o| PROJECT : "becomes when won"
  PROJECT ||--|{ TERMIN : "billed in"
  PROJECT ||--o{ PARTNER_BILL : "costs"
  TERMIN ||--o{ PARTNER_BILL : "funds"
  PROJECT ||--o{ ACTIVITY : "logs"
  DEAL {
    string id
    string client
    number value
    number probability
    string stage
    date stageSince
    string division
  }
  PROJECT {
    string id
    string code
    string client
    string contractNo
    date start
    date end
    bool closed
    string division
  }
  TERMIN {
    string id
    int n
    string milestone
    number amount
    date due
    string status
    string invoiceNo
    date issued
    date paidOn
    int reminders
  }
  PARTNER_BILL {
    string id
    string partner
    string ref
    number amount
    string fundedBy
    date due
    date paidOn
  }
  ACTIVITY {
    string id
    string who
    string text
    date at
  }
  PERSON {
    string id
    string name
    string role
  }
```

## 5. Business rules

| ID | Rule | Enforced in | Test |
| --- | --- | --- | --- |
| BR-01 | Each number has one definition. Paid on Overview (Year), on Revenue by month and by division are the same figure. | `selectors.ts` (`kpis`, `monthly`, `byDivision`) | ✅ |
| BR-02 | Project status is derived in a fixed order: Closed → Paid (all termin paid) → Invoiced (any invoiced) → Delivery (started) → Contract. | `projectStatus` | ✅ |
| BR-03 | No screen can set a status by hand. Recording the last payment moves the project to Paid. | reducer has no "set status" action | ✅ |
| BR-04 | A payment can be recorded only on a sent invoice. | reducer `RECORD_PAYMENT` | ✅ |
| BR-05 | A partner bill is Ready to pay only when the client termin that funds it is paid (back-to-back). | `billState` | ✅ |
| BR-06 | Bills on hold cannot be paid out, even if selected. | reducer `APPROVE_BILLS` | ✅ |
| BR-07 | Winning a deal creates the project with a 30 / 40 / 30 termin schedule that adds up exactly to the deal value; the first termin is ready to invoice. | reducer `WIN_DEAL` | ✅ |
| BR-08 | A project can be closed only when every termin is paid. | reducer `CLOSE_PROJECT` | ✅ |
| BR-09 | Ageing buckets (current, 1–30, 31–60, over 60 days) never overlap and add up to Outstanding. | `ageing` | ✅ |

Writing these as tests found three gaps that the UI had been hiding: BR-06 and BR-08 were only guarded by which buttons were visible, and BR-07 could miss the deal value by Rp 1 jt through rounding (a Rp 1.001 jt deal produced Rp 1.000 jt of termin). All three are now enforced in the reducer.

## 6. User stories

| ID | Story | PRD |
| --- | --- | --- |
| US-01 | As a head of division, I want every KPI to explain how it is calculated, so that I can defend the number in a meeting. | F01 |
| US-02 | As an account manager, I want winning a deal to create the project and its billing schedule, so that nothing is retyped. | F03 |
| US-03 | As a project manager, I want to mark a milestone done, so that finance knows what to invoice. | F05 |
| US-04 | As finance, I want to see unpaid invoices by age, so that I chase the oldest first. | F06 |
| US-05 | As finance, I want partner bills released only when the client has paid, so that we never pay out money we have not received. | F07 |
| US-06 | As a head of division, I want paid, invoiced and projected revenue on one chart, so that I can see next quarter's cash. | F08 |

**Acceptance criteria for the riskiest stories**

```gherkin
Feature: Back-to-back partner payments (US-05)
  Scenario: Client pays the termin that funds a partner bill
    Given a partner bill funded by termin 2 of a project
    And termin 2 is invoiced but not paid
    Then the bill is listed under "On hold"
    When finance records the payment for termin 2
    Then the bill moves to "Ready to pay"
    And an undo option is shown

  Scenario: A held bill is selected for payment
    Given a bill is "On hold"
    When an approval for that bill is submitted
    Then the bill is not marked as paid

Feature: Status follows the money (US-03)
  Scenario: Last termin is paid
    Given a project whose other termin are paid
    When finance records the payment for the last termin
    Then the project status is "Paid"
    And "Close project" becomes available
```

## 7. Traceability

| Goal | Requirement | Screen | Rules | Story |
| --- | --- | --- | --- | --- |
| G1 One definition per number | F01, F08 | Overview, Revenue, KPI ⓘ panels | BR-01, BR-09 | US-01, US-06 |
| G2 Status follows money | F02, F05 | Project detail stepper, Projects | BR-02, BR-03, BR-04, BR-08 | US-03 |
| G3 Project page is the centre | F05, F07 | Project detail | BR-05 | US-03 |
| — Back-to-back payments | F07 | Partner payables | BR-05, BR-06 | US-05 |
| — Pipeline to project | F03 | Pipeline, Won dialog | BR-07 | US-02 |
| — Honest states | F09 | Every table, Settings | — | — |

## 8. Assumptions to validate

| Assumption | Risk if wrong | How I would test it |
| --- | --- | --- |
| Finance accepts a status it cannot set by hand | They return to spreadsheets | Moderated test with 3 finance users on the "record payment" flow; ask when they would want an override |
| Contracted value counts on the project start date | Management reads a different number than expected | Card sort of three definitions with 5 managers |
| PMs start from the project page, not Billing | Termin actions are in the wrong place | First-click test on "invoice the next termin" |
| A 30 / 40 / 30 schedule is a sensible default | Every project needs manual edits | Review 10 real (anonymised) contracts for the common split |
