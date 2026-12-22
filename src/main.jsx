import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LangProvider } from './lib/i18n.jsx';
import { SettingsProvider } from './lib/settings.jsx';
import { AuthProvider } from './lib/auth.jsx';
import { loadData } from './lib/data.js';
import App from './App.jsx';
import './styles/theme.css';
import './styles/app.css';

// Хуудас шууд нээгдэнэ. Өгөгдөл ирэх хүртэл (хамгийн ихдээ 3 секунд) App "Ачаалж байна" гэж харуулна.
const dataLoaded = loadData();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SettingsProvider>
      <LangProvider>
        <AuthProvider>
          <App dataLoaded={dataLoaded} />
        </AuthProvider>
      </LangProvider>
    </SettingsProvider>
  </StrictMode>
);
