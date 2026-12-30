# Aftershoot — RawUX prototype (responsive)

A React + MUI recreation of the RawUX photo workflow (import → cull → edit → retouch → compare → export), built from a token-based design system and documented in Storybook.

```bash
npm install
npm run dev          # app        → http://localhost:5180
npm run storybook    # Storybook  → http://localhost:6006  (MCP: /mcp)
npm run build        # static build → dist/ (Vercel / AWS Amplify)
```

| Doc | What it covers |
|---|---|
| [PRD.md](PRD.md) | Product behaviour, screens, flows |
| [DesignSystem.md](DesignSystem.md) | Tokens (L0 / L1 semantic / L1 component) and components |
| [Architecture.md](Architecture.md) | Codebase, state, conventions, deploy |
| [CLAUDE.md](CLAUDE.md) | Working rules (docs and stories stay in sync) |
| [handover.md](handover.md) | The original RawUX handover |
