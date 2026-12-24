/**
 * Base ESLint partagée.
 * Les apps/composants étendent ce profil selon leur stack
 * (Next.js / NestJS) en important ce module.
 */
module.exports = {
  root: false,
  env: {
    node: true,
    es2022: true,
  },
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  ignorePatterns: ['dist', 'build', '.next', 'node_modules', '*.config.js', '*.config.mjs'],
  rules: {
    'no-unused-vars': 'off',
    'no-console': 'warn',
  },
};
