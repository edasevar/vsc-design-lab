# Changelog
All notable changes to **VSC Design Lab** will be documented here.

## [1.1.0] - 2025-08-11
### Fixed
- Activation error when bundling `jsonc-parser` (`./impl/format`) by externalizing the module in esbuild.
- Misaligned command IDs (`themeLab.*` → `designLab.*`) and setting key now consistent.
- Removed accidental `vscode` runtime dependency (extension host provides it).
### Changed
- Documented activation events and added troubleshooting section in README.
- CSP updated to webview origin. Colors always hydrate (template or fallback).

## [1.0.0] - 2025-08-10
### Added
- Initial release: two-panel editor, color categories with descriptions and alpha, Locate in Preview pulse, tokens & semantic editors, global search, import (Use Current/Blank/JSON/JSONC/VSIX), export (JSON/CSS/VSIX), workspace/user preview scope.
