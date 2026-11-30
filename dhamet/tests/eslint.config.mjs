import { appGlobals, browserGlobals, nodeGlobals, pageTestGlobals, webWorkerGlobals, workerGlobals } from './lint-globals.mjs';

const rules = {
  'no-undef': 'error',
  'no-empty': ['error', { allowEmptyCatch: true }],
  'no-restricted-globals': ['error', { name: 'self', message: 'In the browser `self` is the window. Use `globalThis`, or bind the object explicitly (`const self = this`).' }],
};

export default [
  { ignores: ['**/node_modules/**', '**/.deploy/**'] },
  {
    files: ['dhamet/site/js/**/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals: { ...browserGlobals, ...appGlobals } },
    rules,
  },
  {
    files: ['dhamet/site/js/ai.worker.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals: { ...webWorkerGlobals, ...appGlobals } },
    rules: { ...rules, 'no-restricted-globals': 'off' },
  },
  {
    files: ['dhamet/shared/**/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals: { ...browserGlobals } },
    rules,
  },
  {
    files: ['dhamet/worker/**/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...workerGlobals } },
    rules,
  },
  {
    files: ['dhamet/tests/**/*.mjs'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...nodeGlobals } },
    rules,
  },
  {
    files: ['dhamet/tests/browser/**/*.mjs', 'dhamet/tests/helpers/browser.mjs'],
    languageOptions: { globals: { ...browserGlobals, ...appGlobals, ...pageTestGlobals } },
  },
  {
    files: ['dhamet/tests/**/*.cjs'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'commonjs', globals: { ...nodeGlobals } },
    rules,
  },
];
