import type { ReactNode } from 'react';
import { Shell } from './components/Shell';
import { Toasts } from './components/ui';
import { useRoute, useStore } from './state/store';
import Overview from './pages/Overview';
import Pipeline from './pages/Pipeline';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Billing from './pages/Billing';
import { Payables, People, Revenue, Settings } from './pages/Finance';

export default function App() {
  const [head, id] = useRoute();
  const { db } = useStore();
  const [route, query] = head.split('?');
  const q = new URLSearchParams(query).get('q') ?? '';
  const project = route === 'projects' && id ? db.projects.find((p) => p.id === id) : undefined;
  const pages: Record<string, [string, () => ReactNode]> = {
    overview: ['Overview', () => <Overview />],
    pipeline: ['Pipeline', () => <Pipeline />],
    projects: ['Projects', () => (id ? <ProjectDetail id={id} /> : <Projects key={q} initialQuery={q} />)],
    billing: ['Billing & invoices', () => <Billing openId={id} />],
    revenue: ['Revenue', () => <Revenue />],
    payables: ['Partner payables', () => <Payables />],
    people: ['People', () => <People />],
    settings: ['Settings', () => <Settings />],
  };
  const [title, render] = pages[route] ?? pages.overview;
  const crumbs: [string, string?][] = project ? [['Projects', '#/projects'], [project.name]] : [[title]];
  document.title = `${project?.name ?? title} · Arus`;
  return (
    <>
      <Shell route={pages[route] ? route : 'overview'} crumbs={crumbs}>{render()}</Shell>
      <Toasts />
      <div className="narrow-note">Arus is designed for desktop screens. Widen the window for the full layout.</div>
    </>
  );
}
