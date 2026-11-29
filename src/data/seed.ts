// Sample data. Every company, person and figure here is invented for this concept project.
import type { Db, Person, Project, Termin, TerminStatus } from './types';

export const TODAY = '2026-11-29';

export const people: Person[] = [
  { id: 'DS', name: 'Dewi Santoso', role: 'Head of Business', initials: 'DS', tone: 'teal' },
  { id: 'BP', name: 'Bayu Pratama', role: 'Project manager', initials: 'BP', tone: 'blue' },
  { id: 'RA', name: 'Rani Ayu', role: 'Project manager', initials: 'RA', tone: 'green' },
  { id: 'AN', name: 'Andi Nugroho', role: 'Data lead', initials: 'AN', tone: 'violet' },
  { id: 'FL', name: 'Fajar Lubis', role: 'Finance', initials: 'FL', tone: 'amber' },
];

const projects: Project[] = [
  ['kencana', 'PRJ-2026-031', 'Kencana Logistics TMS', 'Kencana Logistics', 'Rina Halim, IT Lead', 'KL/IT/2026/044', 'BP', 'DS', 'Digital Services', '2026-06-01', '2027-03-31'],
  ['harbor', 'PRJ-2026-024', 'Harbor Retail POS rollout', 'Harbor Retail', 'Yosef Tan, Ops Director', 'HR/PO/2026/112', 'RA', 'DS', 'Digital Services', '2026-05-01', '2026-12-11'],
  ['sentosa', 'PRJ-2026-044', 'Sentosa Clinic patient portal', 'Sentosa Clinic', 'dr. Maya Putri', 'SC/KTR/2026/09', 'BP', 'DS', 'Digital Services', '2026-12-02', '2027-05-30'],
  ['arunika', 'PRJ-2026-019', 'Arunika HR self-service', 'Arunika Group', 'Lukas Wijaya, HR Head', 'AG/HR/2026/021', 'RA', 'DS', 'Digital Services', '2026-04-01', '2027-01-31'],
  ['tirta', 'PRJ-2026-027', 'Tirta Water field app', 'Tirta Water', 'Sari Hasibuan, CIO', 'TW/SPK/2026/77', 'DS', 'DS', 'Managed IT', '2026-07-01', '2027-03-31'],
  ['prima', 'PRJ-2026-008', 'Prima Foods data warehouse', 'Prima Foods', 'Hendra Kusuma, CFO', 'PF/DW/2026/03', 'AN', 'DS', 'Data & Analytics', '2026-02-01', '2026-11-30'],
  ['nusantara', 'PRJ-2026-012', 'Nusantara Port gate system', 'Nusantara Port', 'Ir. Bambang S.', 'NP/GATE/2026/15', 'BP', 'DS', 'Managed IT', '2026-03-01', '2027-06-30'],
  ['kopikita', 'PRJ-2026-002', 'Kopi Kita loyalty app', 'Kopi Kita', 'Anita Lie, Marketing', 'KK/APP/2026/01', 'RA', 'DS', 'Digital Services', '2026-01-10', '2026-06-30'],
  ['mega', 'PRJ-2026-047', 'Mega Insurance claims tracker', 'Mega Insurance', 'Robert Gunawan, COO', 'MI/CLM/2026/88', 'AN', 'DS', 'Digital Services', '2027-01-05', '2027-09-30'],
  ['bina', 'PRJ-2026-005', 'Bina Bank branch analytics', 'Bina Bank', 'Ratna Dewi, Strategy', 'BB/BI/2026/02', 'AN', 'DS', 'Data & Analytics', '2026-01-15', '2026-12-31'],
  ['lestari', 'PRJ-2026-009', 'Lestari Mining fleet tracker', 'Lestari Mining', 'Agus Salim, Ops', 'LM/FT/2026/06', 'BP', 'DS', 'Managed IT', '2026-02-15', '2027-01-31'],
  ['cahaya', 'PRJ-2026-030', 'Cahaya School LMS', 'Cahaya School', 'Ibu Lestari, Principal', 'CS/LMS/2026/04', 'RA', 'DS', 'Digital Services', '2026-08-01', '2027-02-28'],
].map(([id, code, name, client, clientPic, contractNo, pm, owner, division, start, end]) => ({ id, code, name, client, clientPic, contractNo, pm, owner, division, start, end } as Project));
projects.find((p) => p.id === 'kopikita')!.closed = true;

let inv = 100;
// [label, milestone, amount, due, status, paidOn?, issued?]
type T = [string, string, number, string, TerminStatus, string?, string?];
const plan: Record<string, T[]> = {
  kencana: [['Down payment', 'Contract signed', 420, '2026-06-12', 'paid', '2026-06-12', '2026-05-29'], ['Design sign-off', 'UI and flows approved', 630, '2026-08-20', 'paid', '2026-08-20', '2026-08-01'], ['UAT passed', 'UAT report signed', 630, '2026-11-10', 'invoiced', undefined, '2026-10-20'], ['Go-live + 3 months', 'Warranty ends', 420, '2027-03-15', 'scheduled']],
  harbor: [['Down payment', 'Contract signed', 350, '2026-05-15', 'paid', '2026-05-15', '2026-05-02'], ['Pilot stores live', '5 stores live', 580, '2026-10-02', 'paid', '2026-10-02', '2026-09-12'], ['All stores live', '42 stores live', 470, '2026-12-09', 'invoiced', undefined, '2026-11-18']],
  sentosa: [['Down payment', 'Contract signed', 260, '2026-12-05', 'ready'], ['Design sign-off', 'Portal design approved', 300, '2027-02-15', 'scheduled'], ['Go-live', 'Portal live', 300, '2027-05-15', 'scheduled']],
  arunika: [['Down payment', 'Contract signed', 345, '2026-04-20', 'paid', '2026-04-20', '2026-04-03'], ['Phase 1 live', 'Leave and payslip live', 380, '2026-12-01', 'invoiced', undefined, '2026-11-10'], ['Phase 2 live', 'Claims module live', 425, '2026-12-15', 'ready']],
  tirta: [['Down payment', 'Contract signed', 300, '2026-07-18', 'paid', '2026-07-18', '2026-07-02'], ['Design sign-off', 'Field app design approved', 300, '2026-11-24', 'invoiced', undefined, '2026-11-03'], ['Pilot', '3 regions on the app', 300, '2026-12-11', 'scheduled'], ['Full rollout', 'All regions', 300, '2027-02-20', 'scheduled']],
  prima: [['Down payment', 'Contract signed', 250, '2026-02-20', 'paid', '2026-02-20', '2026-02-03'], ['Pipelines live', 'Daily loads running', 250, '2026-06-10', 'paid', '2026-06-10', '2026-05-22'], ['Handover', 'Dashboards accepted', 240, '2026-11-18', 'paid', '2026-11-17', '2026-10-28']],
  nusantara: [['Down payment', 'Contract signed', 520, '2026-03-25', 'paid', '2026-03-25', '2026-03-04'], ['Gate 1 live', 'Gate 1 live', 520, '2026-12-16', 'invoiced', undefined, '2026-11-25'], ['Gate 2 live', 'Gate 2 live', 520, '2026-12-20', 'scheduled'], ['Gate 3 live', 'Gate 3 live', 520, '2027-03-20', 'scheduled'], ['Warranty', 'Warranty ends', 520, '2027-06-30', 'scheduled']],
  kopikita: [['Down payment', 'Contract signed', 160, '2026-01-25', 'paid', '2026-01-25', '2026-01-12'], ['App live', 'App in stores', 180, '2026-03-30', 'paid', '2026-03-30', '2026-03-10'], ['Warranty', 'Warranty ends', 180, '2026-05-28', 'paid', '2026-05-28', '2026-05-08']],
  mega: [['Down payment', 'Contract signed', 750, '2026-12-20', 'scheduled'], ['MVP', 'MVP accepted', 1125, '2027-05-15', 'scheduled'], ['Go-live', 'Live for all branches', 1125, '2027-09-15', 'scheduled']],
  bina: [['Down payment', 'Contract signed', 400, '2026-02-05', 'paid', '2026-02-05', '2026-01-20'], ['Data model', 'Model approved', 400, '2026-05-20', 'paid', '2026-05-20', '2026-05-01'], ['Dashboards v1', 'Dashboards live', 400, '2026-09-15', 'paid', '2026-09-15', '2026-08-26'], ['Handover', 'Training done', 400, '2026-12-11', 'invoiced', undefined, '2026-11-20']],
  lestari: [['Down payment', 'Contract signed', 600, '2026-03-05', 'paid', '2026-03-05', '2026-02-18'], ['Trackers installed', '120 trucks', 600, '2026-07-08', 'paid', '2026-07-08', '2026-06-20'], ['Control room live', 'Control room live', 600, '2026-10-21', 'paid', '2026-10-21', '2026-10-01'], ['Handover', 'Warranty starts', 600, '2026-12-28', 'scheduled']],
  cahaya: [['Down payment', 'Contract signed', 280, '2026-08-14', 'paid', '2026-08-14', '2026-08-03'], ['Pilot classes', '3 classes live', 420, '2026-11-06', 'paid', '2026-11-06', '2026-10-16'], ['School-wide', 'All classes live', 300, '2027-01-20', 'scheduled']],
};
const termins: Termin[] = [];
for (const [projectId, ts] of Object.entries(plan)) ts.forEach(([label, milestone, amount, due, status, paidOn, issued], i) => {
  const sent = status === 'invoiced' || status === 'paid';
  termins.push({ id: `${projectId}-t${i + 1}`, projectId, n: i + 1, label, milestone, amount, due, status, paidOn, issued, invoiceNo: sent ? `INV-2026-${++inv}` : undefined, reminders: projectId === 'kencana' && i === 2 ? 1 : 0 });
});

export const seed = (): Db => ({
  seq: 200,
  projects,
  termins,
  deals: [
    { id: 'd1', client: 'Bank Arta', name: 'Branch queue kiosk', value: 1800, probability: 20, owner: 'DS', stage: 'Opportunity', stageSince: '2026-10-19', division: 'Digital Services' },
    { id: 'd2', client: 'Prima Foods', name: 'B2B ordering portal', value: 2400, probability: 20, owner: 'BP', stage: 'Opportunity', stageSince: '2026-11-17', division: 'Digital Services' },
    { id: 'd3', client: 'Sinar Hospital', name: 'Bed management', value: 3000, probability: 10, owner: 'AN', stage: 'Opportunity', stageSince: '2026-11-24', division: 'Data & Analytics' },
    { id: 'd4', client: 'Tirta Water', name: 'Meter reading app', value: 1200, probability: 40, owner: 'DS', stage: 'Proposal', stageSince: '2026-10-27', division: 'Managed IT' },
    { id: 'd5', client: 'Kopi Kita', name: 'Loyalty app v2', value: 900, probability: 50, owner: 'RA', stage: 'Proposal', stageSince: '2026-11-20', division: 'Digital Services' },
    { id: 'd6', client: 'Garuda Parcel', name: 'Parcel tracking', value: 1500, probability: 50, owner: 'BP', stage: 'Proposal', stageSince: '2026-11-02', division: 'Managed IT' },
    { id: 'd7', client: 'Lestari Mining', name: 'Fleet tracker phase 2', value: 1900, probability: 70, owner: 'BP', stage: 'Negotiation', stageSince: '2026-11-15', division: 'Managed IT' },
    { id: 'd8', client: 'Bina Bank', name: 'Credit risk dashboard', value: 1350, probability: 75, owner: 'AN', stage: 'Negotiation', stageSince: '2026-10-12', division: 'Data & Analytics' },
  ],
  bills: [
    { id: 'b1', projectId: 'kencana', partner: 'Nusa Cloud', ref: 'NC-0931', scope: 'Hosting Q4', amount: 105, fundedBy: 'kencana-t2', due: '2026-12-04' },
    { id: 'b2', projectId: 'harbor', partner: 'Lintas Dev Studio', ref: 'LDS-2211', scope: 'Sprint 7–8', amount: 145, fundedBy: 'harbor-t2', due: '2026-12-10' },
    { id: 'b3', projectId: 'prima', partner: 'Kreasi Data', ref: 'KD-044', scope: 'ETL setup', amount: 90, fundedBy: 'prima-t3', due: '2026-12-15' },
    { id: 'b4', projectId: 'arunika', partner: 'Sigma Security', ref: 'SS-102', scope: 'Penetration test', amount: 64, fundedBy: 'arunika-t1', due: '2026-12-18' },
    { id: 'b5', projectId: 'kencana', partner: 'Lintas Dev Studio', ref: 'LDS-2230', scope: 'Driver app', amount: 240, fundedBy: 'kencana-t3', due: '2026-12-20' },
    { id: 'b6', projectId: 'nusantara', partner: 'Nusa Cloud', ref: 'NC-0950', scope: 'Gate servers', amount: 180, fundedBy: 'nusantara-t2', due: '2026-12-28' },
    { id: 'b7', projectId: 'bina', partner: 'Kreasi Data', ref: 'KD-051', scope: 'Dashboard build', amount: 160, fundedBy: 'bina-t4', due: '2026-12-30' },
    { id: 'b8', projectId: 'tirta', partner: 'Visi Design Lab', ref: 'VDL-07', scope: 'Field research', amount: 120, fundedBy: 'tirta-t2', due: '2026-12-05' },
    { id: 'b9', projectId: 'kencana', partner: 'Nusa Cloud', ref: 'NC-0902', scope: 'Hosting Q2–Q3', amount: 105, fundedBy: 'kencana-t1', due: '2026-06-20', paidOn: '2026-06-20' },
    { id: 'b10', projectId: 'kencana', partner: 'Lintas Dev Studio', ref: 'LDS-2190', scope: 'Sprint 1–6', amount: 240, fundedBy: 'kencana-t2', due: '2026-08-28', paidOn: '2026-08-28' },
    { id: 'b11', projectId: 'prima', partner: 'Kreasi Data', ref: 'KD-031', scope: 'Pipelines', amount: 90, fundedBy: 'prima-t2', due: '2026-06-18', paidOn: '2026-06-18' },
    { id: 'b12', projectId: 'lestari', partner: 'Sigma Security', ref: 'SS-090', scope: 'Control room audit', amount: 120, fundedBy: 'lestari-t3', due: '2026-10-30', paidOn: '2026-10-30' },
  ],
  activity: [
    { id: 'a1', projectId: 'kencana', who: 'BP', text: 'marked the UAT report as signed', at: '2026-11-29' },
    { id: 'a2', projectId: 'kencana', who: 'FL', text: 'sent reminder 1 for the “UAT passed” invoice', at: '2026-11-18' },
    { id: 'a3', projectId: 'nusantara', who: 'FL', text: 'sent the “Gate 1 live” invoice', at: '2026-11-25' },
    { id: 'a4', projectId: 'prima', who: 'FL', text: 'recorded payment for Handover', at: '2026-11-17' },
    { id: 'a5', projectId: 'kencana', who: 'DS', text: 'changed termin 4 due date to 15 Mar 2027', at: '2026-11-24' },
  ],
});
