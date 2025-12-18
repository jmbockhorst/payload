import { rootEslintConfig, rootParserOptions } from '../../eslint.config.js'

/** @typedef {import('eslint').Linter.Config} Config */

/** @type {Config[]} */
export const index = [
  ...rootEslintConfig,
  {
    files: ['src/**/*.tsx'],
    rules: {
      '@typescript-eslint/no-throw-literal': 'off',
    },
  },
]

export default index
