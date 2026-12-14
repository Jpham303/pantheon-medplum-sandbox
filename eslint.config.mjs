// ESLint settings for Pantheon.
// Starts from Medplum's shared rules, then adjusts them for this project.
import { defineConfig } from 'eslint/config';
import { medplumEslintConfig } from '@medplum/eslint-config';

const pantheonOverrides = {
  rules: {
    // Medplum's rules require their copyright header at the top of every file.
    // Pantheon's own files don't carry it, so this rule is turned off.
    'header/header': 'off',
  },
};

export default defineConfig([...medplumEslintConfig, pantheonOverrides]);
