module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', 'coverage', '.nyc_output', '.eslintrc.cjs'],
  overrides: [
    {
      files: ['**/*.cy.{js,jsx}', 'cypress/**/*.{js,jsx}'],
      env: { mocha: true },
      globals: { cy: 'readonly', Cypress: 'readonly', expect: 'readonly' },
    },
  ],
  parser: '@typescript-eslint/parser',
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
  },
}
