import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import { parseRoute } from './routes.js';
import './styles/app.css';

const base = import.meta.env.BASE_URL.replace(/\/$/, ''), root = document.getElementById('root');
// 404.html аль ч хаягт гарч болох тул өөрийнхөө төрлийг хэлнэ.
const route = root.dataset.view === 'notfound' ? { ...parseRoute('/'), view: 'notfound' } : parseRoute(location.pathname.slice(base.length) || '/');
const app = <App route={route} />;
if (root.firstElementChild) hydrateRoot(root, app);
else { document.documentElement.lang = route.locale; createRoot(root).render(app); }
