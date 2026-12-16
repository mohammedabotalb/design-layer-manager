# Changelog

## Unreleased
- Remove incomplete inventory/preflight CSVs after write or close failure when possible; report failed cleanup and numbered-copy close errors.
- Add five regression checks and regenerate standalone distribution.
- Stop export and retain safety marker when a failed PNG cannot be removed; report reconstruction cleanup failures and reject invalid numeric layer indices.
- Add four regression checks and regenerate standalone distribution.
- Check PNG signatures, IHDR CRC and matching canvas dimensions before opening reconstruction inputs.
- Add eight mock checks; regenerate standalone distribution.
- Add an incomplete-export safety marker to block rebuild after interrupted runs, manifest failure or temporary-document cleanup failure.
- Add six regression checks and regenerate standalone distribution.
- Validate export manifest against numbered PNG files before rebuilding; warn about omitted or failed rows and missing manifests.
- Add eight mock regression checks for manifest handling; regenerate standalone distribution.
- Add a single-file standalone JSX distribution and deterministic rebuild/check commands.
- Add ten repeatable packaging and dispatch checks; all 58 checks pass outside Photoshop.
- Align preflight hierarchical indices with inventory.
- Detect report close failures in inventory and preflight instead of reporting success.
- Persist regression tests for inventory, preflight and launcher; 48 total syntax/mock checks passed outside Photoshop.

## 0.9.1 (beta)
- Compact launcher with shorter Arabic-only tool labels and guidance; attempt right-justified Arabic paragraphs.
- Clarify host smoke-test evidence and remaining limitations.
- 30 existing regression checks and six additional launcher mock checks passed. Updated UI host verification pending.
- No changes to export, rebuild, inventory or preflight implementations.

## 0.9.0 (experimental validation package)
- Preserve existing tool behavior; add repeatable mock regressions and syntax checks.
- Add consolidated English and Arabic Photoshop 27 acceptance checklists.
- Host validation pending; not a stable release.

## 0.8.0 (experimental)
- Add progress palette and cooperative cancellation between layers.
- Retain completed PNGs and record unprocessed rows; stop after temporary document cleanup failures.
- Fall back to export without progress UI if palette creation fails.
- Nine mock assertions passed; host runtime tests pending. No performance or ICC improvements claimed.

## 0.7.0 (experimental)
- Add export settings for all eligible or selected top-level layers, optional hidden layers, group exclusion and filename style.
- Preserve full canvas and original stack indices; report skipped rows and manifest write failures.
- Remove incomplete output on a handled save error when possible.
- Pass 11 mock assertions; Photoshop runtime validation pending.

## 0.6.0 (experimental)
- Add English/Arabic switching in the unified launcher and Arabic usage documentation.
- Preserve selected tool when switching languages; localize launcher errors.
- Pass seven mock UI assertions; Photoshop rendering and actual dispatch remain pending.
- Internal tool dialogs and CSV schema remain English.

## 0.5.0 (experimental)
- Add read-only group, mask and layer dependency preflight CSV report.
- Add preflight to the unified launcher.
- Check syntax and seven mock assertions outside Photoshop; host validation remains pending.
- Do not alter or restore editable masks; report unsupported and unknown cases.

## 0.4.0 (experimental)
- Add unified ScriptUI launcher for export, reconstruction, and inventory/numbering.
- Document setup and launcher acceptance cases. Runtime validation pending.

## 0.3.0 (experimental)
- Add numbered PNG-to-layered-document reconstruction script (Photoshop runtime testing pending).
- Record verified real-world export dimensions, alpha, manifest and exact offline pixel comparison.
- Document color-profile and raster-only reconstruction limitations.

## 0.2.0 (experimental)
- Add recursive CSV layer inventory with effective visibility.
- Add optional hierarchical numbering on a separate document copy.
- Escape formula-like CSV values; avoid truncated export numbering for very large layer stacks.
- Expand manual acceptance tests. Photoshop runtime validation remains pending.

## 0.1.0 (experimental)
- Initial full-canvas PNG exporter and CSV manifest.
