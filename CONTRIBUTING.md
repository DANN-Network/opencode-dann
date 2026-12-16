# Contributing to DANN

Thanks for your interest in contributing to DANN! This document covers the basics.

## Getting Started

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/opencode-dann.git
   cd opencode-dann
   ```
3. Install dependencies:
   ```bash
   bun install
   ```

## Development Workflow

### Making Changes

1. Create a branch:
   ```bash
   git checkout -b feature/your-feature
   ```

2. Make your changes in `src/dann.ts`

3. Type check:
   ```bash
   bun run typecheck
   ```

4. Build:
   ```bash
   bun run build
   ```

5. Test locally:
   ```bash
   ./install.sh .
   ```

### Code Style

- TypeScript strict mode enabled
- Use explicit types where possible
- Keep functions focused and small
- Add JSDoc comments for public APIs
- Follow existing patterns in the codebase

### Commit Messages

Use conventional commits:

- `feat: add new feature`
- `fix: fix a bug`
- `docs: update documentation`
- `refactor: refactor code`
- `test: add tests`
- `chore: maintenance tasks`

## Adding New Tools

To add a new tool to DANN:

1. Define the tool in the `tool` object inside `DannPlugin`:

```typescript
tool: {
  dann_newtool: tool({
    description: "Tool description",
    args: {
      param: tool.schema.string(),
    },
    async execute(args, ctx) {
      return `Result: ${args.param}`
    },
  }),
}
```

2. Add it to the `SYSTEM_PROMPT` string so the LLM knows about it.

3. Update the README with usage examples.

## Security Considerations

- Always sanitize user inputs
- Use the `isSafeInput()` helper for search queries
- Validate file paths before operations
- Never log sensitive information
- Follow OWASP guidelines

## Testing

Before submitting:

1. Run type checker: `bun run typecheck`
2. Build: `bun run build`
3. Test installation: `./install.sh .`
4. Test in OpenCode: activate with `/active`, try your changes
5. Test deactivation: `/off`

## Pull Requests

1. Update README if adding features
2. Add yourself to CONTRIBUTORS.md (optional)
3. Keep PRs focused on one change
4. Write clear PR description
5. Reference any related issues

## Questions?

Open an issue at https://github.com/dann-dev/opencode-dann/issues

## Adding a security domain

1. Create `src/cybersecurity/skills/<NN>-<slug>/`
2. Add `SKILL.md` with front-matter:

```yaml
---
name: 26-my-domain
description: One sentence that says what the domain covers and when to use it.
domain: offensive-security
keywords: [keyword, keyword]
mitre: [T0000]
---
```

3. Add `examples/example_usage.md` and any runnable helpers under `scripts/`.
4. Register the domain in **all four** adapters (`src/dann.ts`, `dann-mimo.ts`,
   `dann-codex.ts`, `dann-claude.ts`) in the `CYBER_DOMAINS` array. Every entry
   needs `id`, `label`, `dir`, and `keywords` — the adapters resolve skills by
   `dir`, so a missing field silently breaks lookup.
5. Update the domain count in the tool descriptions and README.
6. Run `bun run verify`.

## Adding a design template

1. Create `src/design/design-templates/<slug>/`
2. Add `SKILL.md` with front-matter (`name`, `description`, `triggers`, `od.craft.requires`).
3. Add `example.html` — production-grade, responsive, accessible, no placeholder copy.
4. Run the anti-slop checklist in `src/design/craft/anti-slop-expanded.md`.
5. Run `bun run verify`.

## Adding a craft rulebook

Create `src/design/craft/<slug>.md` with dense, specific rules. No filler, no
motivational introductions. Every rule must be testable.

## Releasing

```bash
bun run verify
git tag v2.0.0
git push --tags
```
