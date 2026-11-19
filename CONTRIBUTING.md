# Contributing to Atithi AI

Thanks for helping improve Atithi AI! This guide covers the local development workflow.

## Set up the project

1. Fork and clone the repository.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a local environment file from the example:

   ```bash
   cp .env.example .env
   ```

   Add credentials only to your local `.env` file when needed. Never commit API keys, database credentials, or other secrets.

4. Start the development server:

   ```bash
   npm run dev
   ```

## Run checks

Before submitting a change, run the checks relevant to your work:

```bash
npm test
npm run lint
npm run build
```

Please include tests for behavior changes where practical, and describe any checks you could not run in your pull request.

## Pull requests

Keep changes focused, explain the user-facing impact, and include screenshots for visual changes when useful. Please avoid committing generated output, local environment files, or dependency directories.
