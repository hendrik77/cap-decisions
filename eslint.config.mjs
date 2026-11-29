import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

export default [
  // .claude holds worktrees of release branches, each a full copy with its own tsconfig.json.
  { ignores: ['dist/**', 'node_modules/**', 'examples/cap-app/node_modules/**', '.claude/**'] },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['tests/**/*.cjs', 'scripts/**/*.cjs', 'cds-plugin.js', 'examples/provider-package/**/*.js', 'examples/provider-package/**/*.cjs'],
    languageOptions: { globals: { require: 'readonly', module: 'readonly', __dirname: 'readonly', process: 'readonly', Buffer: 'readonly', setTimeout: 'readonly' } },
    rules: { '@typescript-eslint/no-require-imports': 'off' }
  }
];
