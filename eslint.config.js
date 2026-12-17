// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', 'server/*'] },
  { rules: { 'react/no-unescaped-entities': 'off' } }, // apostrophes are safe inside <Text>
]);
