# Contributing

## Setup

```bash
git clone https://github.com/zapatify/trello-mcp-readonly.git
cd trello-mcp-readonly
npm install
```

## Workflow

1. Branch off `main`: `git checkout -b feature/short-description`.
2. Write a failing test first (`test/**/*.test.ts`), then the implementation.
3. Run the full check before opening a PR:

   ```bash
   npm run lint && npm run typecheck && npm test && npm run build
   ```

4. Open a PR against `main`.

## Ground rules

- **No write/update/delete/archive tool, ever.** This is the project's core
  guarantee. A PR that adds any Trello mutation, in any form, will not be
  merged — not behind a flag, not as an opt-in.
- Every tool needs a `msw`-mocked success test and a representative error
  test (401 or 404) in `test/tools/`.
- Match the existing tool file shape: `registerXTool(server, trelloClient)`
  exported from `src/tools/x.ts`, wired into `src/server.ts`.
