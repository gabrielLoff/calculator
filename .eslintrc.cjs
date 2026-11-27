module.exports = {
  root: true,
  env: { browser: true, es2021: true },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
    'prettier',
  ],
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint'],
  ignorePatterns: ['dist', 'node_modules', 'coverage', '.eslintrc.cjs'],
  rules: {},
  overrides: [
    {
      // One-way dependency rule: ui -> app -> core (see docs/IMPLEMENTATION.md).
      files: ['src/core/**'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['**/app', '**/app/**', '**/ui', '**/ui/**'],
                message:
                  'src/core must not import from src/app or src/ui (one-way dependency: ui -> app -> core).',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['src/app/**'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['**/ui', '**/ui/**'],
                message:
                  'src/app must not import from src/ui (one-way dependency: ui -> app -> core).',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['*.test.ts', '*.test.tsx', 'src/test/**'],
      env: { node: true },
    },
  ],
};
