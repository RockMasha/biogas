import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { EnvErrorScreen } from '@/components/layout/EnvErrorScreen';
import { isEnvValidationError } from '@/types';
// Шрифти локально (офлайн-режим на захисті), docs/DESIGN.md, розділ 3
import '@fontsource/inter-tight/500.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/oswald/600.css';
import '@fontsource/oswald/700.css';
import './styles/global.scss';

const container = document.getElementById('root');

if (container) {
  const root = createRoot(container);
  // App (і все, що читає env.ts) вантажимо динамічно: якщо .env невалідний,
  // env.ts кидає EnvValidationError і ми показуємо екран зі списком змінних.
  import('./App')
    .then(({ App }) => {
      root.render(
        <StrictMode>
          <App />
        </StrictMode>,
      );
    })
    .catch((error: unknown) => {
      const issues = isEnvValidationError(error)
        ? error.issues
        : [{ variable: '—', message: error instanceof Error ? error.message : String(error) }];
      root.render(<EnvErrorScreen issues={issues} />);
    });
}
