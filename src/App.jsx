import Shell from './components/Shell.jsx';
import { Locale } from './components/ui.jsx';
import Compare from './views/Compare.jsx';
import Dashboard from './views/Dashboard.jsx';
import Home from './views/Home.jsx';
import { Developers, How, NotFound } from './views/Info.jsx';
import Project from './views/Project.jsx';

const VIEWS = { home: Home, compare: Compare, how: How, developers: Developers, dashboard: Dashboard, project: Project, notfound: NotFound };
export default function App({ route }) {
  const View = VIEWS[route.view];
  return <Locale.Provider value={route.locale}><Shell route={route}><View slug={route.slug} /></Shell></Locale.Provider>;
}
