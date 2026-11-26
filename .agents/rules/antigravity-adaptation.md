---
trigger: glob
globs: "**/user-insights/**"
---

# Antigravity Local Adaptation (user-insights)

When working on `user-insights` from the repository root in Antigravity:

- Read `user-insights/AGENTS.md` before modifying code in `user-insights/`.
- Treat Codex-only terms in `user-insights/AGENTS.md` and `blossomview-card-builder/SKILL.md` as their Antigravity equivalents:
  - Skill invocation syntax like `$blossomview-card-builder`, `$design-ui-with-restraint`, or `$write-practical-copy` maps to reading and following the corresponding `SKILL.md` directly.
  - "in-app browser" / "CDP" inspection maps to Antigravity's `browser` subagent (verify rendered layout at `390`, `720`, `721`, `768`, and `1440px`, check console errors, and verify `document.documentElement.scrollWidth <= document.documentElement.clientWidth`).
  - Keep temporary verification screenshots in the conversation's `scratch/` or artifact directory rather than inside the repository unless explicitly asked to commit them.
  - "ExecPlan" maps to Antigravity planning (`/plan` or plan artifacts) only when explicitly requested.
  - Check `user-insights/package.json` and available lockfiles before choosing `npm` vs `pnpm` commands (`README.md` uses `npm`, `user-insights/AGENTS.md` mentions `pnpm`).
  - Do not assume `.github/pull_request_template.md` exists unless present in the workspace.
