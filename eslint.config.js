import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Шари FSD: хто кого може імпортувати (див. CLAUDE.md, розділ 3)
const elements = [
  { type: 'app', pattern: 'src/*.{ts,tsx}', partialMatch: false },
  { type: 'page', pattern: 'src/pages' },
  { type: 'widget', pattern: 'src/widgets/*' },
  { type: 'feature', pattern: 'src/features/*' },
  { type: 'layout', pattern: 'src/components/layout/*' },
  { type: 'modul', pattern: 'src/components/moduls/*' },
  { type: 'ui', pattern: 'src/components/ui/*' },
  { type: 'store', pattern: 'src/store' },
  { type: 'shared', pattern: 'src/shared' },
  { type: 'types', pattern: 'src/types' },
  { type: 'styles', pattern: 'src/styles' },
  { type: 'assets', pattern: 'src/assets' },
];

const base = ['shared', 'types', 'styles', 'assets'];
const allow = (from, to) => ({
  from: { element: { type: from } },
  allow: { to: { element: { types: to } } },
});

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'public/scene'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.strict],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      boundaries,
    },
    settings: {
      'boundaries/elements': elements,
      'boundaries/include': ['src/**/*'],
      'import/resolver': { typescript: { project: './tsconfig.app.json' } },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            allow('app', [
              'app',
              'page',
              'widget',
              'feature',
              'layout',
              'modul',
              'ui',
              'store',
              ...base,
            ]),
            allow('page', ['widget', 'feature', 'layout', 'modul', 'ui', 'store', ...base]),
            allow('widget', ['feature', 'layout', 'modul', 'ui', 'store', ...base]),
            allow('feature', ['layout', 'modul', 'ui', 'store', ...base]),
            allow('layout', ['modul', 'ui', ...base]),
            allow('modul', ['ui', ...base]),
            allow('ui', ['ui', ...base]),
            allow('store', ['shared', 'types']),
            allow('shared', ['shared', 'types']),
            allow('types', ['types']),
            allow('styles', ['styles', 'assets']),
          ],
        },
      ],
      // Назовні widgets/features — лише через index.ts
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/widgets/*/*', '@/features/*/*', '@/components/*/*/*'],
              message: 'Імпортуй модуль лише через його index.ts',
            },
          ],
        },
      ],
    },
  },
  prettier,
);
