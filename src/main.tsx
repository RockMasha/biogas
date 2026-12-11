import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { EnvErrorScreen } from '@/components/layout/EnvErrorScreen';
import { isEnvValidationError } from '@/types';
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
