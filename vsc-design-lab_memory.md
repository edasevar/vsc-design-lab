# vsc-design-lab Memory

## User Info

### GitHub
- Username: edasevar
- Primary repo(s): edasevar/vsc-design-lab
- Default branch: main
- PR style: atomic, labeled, small
- Issue tracker: https://github.com/edasevar/vsc-design-lab/issues

### Preferences
- Code style: 2-space indent, arrow functions, descriptive names, comments for purpose
- PRs: Small, atomic, reviewed before merge
- Documentation: Inline for code, detailed for features/commands

---

## Table of Contents
- [User Info](#user-info)
- [Project Brief](#project-brief)
- [Project Context](#project-context)
- [Repository Visual](#repository-visual)
- [Active Context](#active-context)
- [Decision Log](#decision-log)
- [Progress](#progress)
- [System Patterns](#system-patterns)
- [Architect Notes](#architect-notes)

---

## Project Brief

- Project: vsc-design-lab
- Owner: edasevar
- Date: 2025-08-15
- Version: 1.1.0 (update with changes)

### Goal
Ship a fast, stable design system preview and exploration extension for VS Code users, supporting live preview, import/export, and template management.

### Scope
- In:
  - Design system preview in webview
  - Import/export color and style templates
  - Live editing and preview
- Out:
  - Cloud sync
  - Multi-user collaboration

### Risks & Assumptions
- Risks: VS Code API changes, webview security, user adoption
- Assumptions: Users want local, visual design system tools
- Mitigations: Follow VS Code API best practices, test on stable/insiders, gather user feedback

### Links
- Repo: https://github.com/edasevar/vsc-design-lab
- Design/Docs: (TBD)
- Tracking: https://github.com/edasevar/vsc-design-lab/projects

---

## Project Context

### Repository & Workspace
- Repo: edasevar/vsc-design-lab
- Workspace root: E:/ravin/Projects/vsc-design-lab
- Packages/Apps: N/A (single extension)

### Environments
- Dev: Local VS Code
- Stage: N/A
- Prod: VS Code Marketplace (planned)

### Tech Stack
- Frontend: HTML/CSS/JS (webview)
- Backend: TypeScript (VS Code extension)
- DB/Storage: Local file system (user workspace)
- Infra/CI: GitHub Actions (planned)

### Tooling & Scripts
- Package manager: npm
- Key scripts: build, test, lint, package
- Linters/Formatters: eslint, prettier

### Conventions
- Branching: trunk + short-lived feature branches
- Versioning: SemVer
- Commits: Conventional Commits
- Naming: descriptive, kebab-case for files

### Constraints & Compliance
- Constraints: Must run on Windows/Mac/Linux, webview security
- Compliance: MIT License, no PII

---

## Repository Visual

### Directory Tree
```
vsc-design-lab/
  README.md
  package.json
  tsconfig.json
  CHANGELOG.md
  src/
    extension.ts
    WebviewHost.ts
    types.ts
    io/
      exporters.ts
      importers.ts
    preview/
      applyPreview.ts
  media/
    index.html
    app.js
    styles.css
    preview.css
    data/
      colors-template.json
```

### Module/Flow Diagram
```mermaid
flowchart TD
  ext[VS Code Extension] --> webview[Webview HTML & JS]
  webview --> user[User]
  ext --> fs[File System]
  webview -->|postMessage| ext
```

---

## Active Context

- Today: 2025-08-15
- Workspace: E:/ravin/Projects/vsc-design-lab

### Now
- [ ] Add more design system templates
- [ ] Improve preview interactivity
- [ ] Add tests for import/export logic
- [ ] Document extension commands in README

### Next
- [ ] Add CI workflow
- [ ] Publish to Marketplace

### Blockers
- None currently

### Quick Links
- Issue/PR board: https://github.com/edasevar/vsc-design-lab/projects
- Docs/Spec: (TBD)

### Notes
- Decisions go to Decision Log
- Update Progress weekly

---

## Decision Log

### 2025-08-15 — Memory file initiated
- Context: Project setup and memory tracking
- Decision: Use Copilot memory template, fill with project-specific info
- Alternatives: Custom format
- Consequences: Faster onboarding, better context
- Revisit: 2025-09-01
- Links: N/A

---

## Progress

### Weekly Summary
- Week of 2025-08-15
  - Done: Project memory file created, initial structure captured
  - Next: Add more templates, improve preview, add tests
  - Risks: None yet

### Metrics (optional)
- Build status: (TBD)
- Test coverage: (TBD)
- Performance: (TBD)

---

## System Patterns

### Architecture
- Overview: VS Code extension with webview for design system preview and editing
- Key components: Extension host, webview, import/export logic

### Data Contracts
- Schema: colors-template.json (see media/data)
- APIs: VS Code postMessage API

### Standards & Conventions
- Code style: eslint, prettier
- Error handling: try/catch, user notifications
- Logging: console for dev, minimal in prod

### Testing Strategy
- Unit: planned (Jest or Mocha)
- Integration: planned
- E2E: N/A

### Operations
- Environments: dev (local), prod (marketplace planned)
- Deploy: npm package, vsce (planned)
- Monitoring: N/A

---

## Architect Notes

### Context
- Problem: Need for local, visual design system tools in VS Code
- Constraints: Webview security, VS Code API limits

### Options
- Option A — Webview-based extension
  - Pros: Rich UI, easy updates
  - Cons: Security, API limitations
- Option B — Native VS Code UI
  - Pros: Consistent UX
  - Cons: Less flexible, more boilerplate

### Decision
- Selected: Webview-based extension
- Why: Best UX for design system preview
- Impact: More testing for security, but better user experience

### Diagram
```mermaid
flowchart LR
  A[Start] --> B{Webview or Native}
  B -->|Webview| C[Rich UI]
  B -->|Native| D[Consistent UX]
```

### Follow-ups
- [x] Add more design system templates
- [x] Add tests for import/export
- [ ] Improve preview interactivity
- [ ] Document extension commands in README
- [ ] Add CI workflow
- [ ] Publish to Marketplace
- [ ] Wire all webview buttons (Use Current / Blank / Import / Export*) to postMessage handlers
- [ ] Hydrate Colors/Tokens/Semantic controls from state on open
- [ ] Implement “Locate in Preview” pulse for each major group
- [ ] Expand preview surface (Problems, Terminal, Notifications, Hover, Indent guides)
- [ ] Add CI (build/lint) and smoke tests for import/export 
- [ ] Prepare Marketplace assets (icon/banner/description, keywords)
