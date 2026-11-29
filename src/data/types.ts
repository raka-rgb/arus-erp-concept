// Arus data model. Amounts are in millions of rupiah (juta). Dates are ISO strings (YYYY-MM-DD).
// Only raw facts are stored. Every status and every KPI is derived from them (see state/selectors.ts),
// so two screens can never show two different numbers for the same thing.

export type DealStage = 'Opportunity' | 'Proposal' | 'Negotiation' | 'Won';
export type ProjectStatus = 'Contract' | 'Delivery' | 'Invoiced' | 'Paid' | 'Closed';
export type TerminStatus = 'scheduled' | 'ready' | 'invoiced' | 'paid';
export type Division = 'Digital Services' | 'Managed IT' | 'Data & Analytics';

export interface Person { id: string; name: string; role: string; initials: string; tone: string }

export interface Deal {
  id: string; client: string; name: string; value: number; probability: number;
  owner: string; stage: DealStage; stageSince: string; division: Division;
}

export interface Project {
  id: string; code: string; name: string; client: string; clientPic: string; contractNo: string;
  pm: string; owner: string; division: Division; start: string; end: string; closed?: boolean;
}

/** One client billing milestone. Becomes an invoice once it is sent. */
export interface Termin {
  id: string; projectId: string; n: number; label: string; milestone: string; amount: number; due: string;
  status: TerminStatus; invoiceNo?: string; issued?: string; paidOn?: string; reminders: number;
}

/** A bill from a partner or vendor, funded by one client termin (back-to-back payment). */
export interface PartnerBill {
  id: string; projectId: string; partner: string; ref: string; scope: string; amount: number;
  fundedBy: string; due: string; paidOn?: string;
}

export interface Activity { id: string; projectId?: string; who: string; text: string; at: string }

export interface Db { deals: Deal[]; projects: Project[]; termins: Termin[]; bills: PartnerBill[]; activity: Activity[]; seq: number }
