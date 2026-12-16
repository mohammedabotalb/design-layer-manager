# Manual acceptance tests (pending)

Use a disposable 800 x 600 RGB 8-bit PSD with an off-center transparent layer, text, nested groups with hidden children, a hidden top-level layer and locked background.

## Export
Verify exports retain dimensions, position and transparency where appropriate; confirm hidden layers are skipped and original visibility/order is unchanged. Test duplicate and Arabic names, repeated runs, cancellation and rejection of CMYK/16-bit documents.

## Inventory
1. Run with numbering disabled. Verify one row per layer/group in top-to-bottom depth-first order, with distinct hierarchical paths (001, 001.001, etc.).
2. A visible child of a hidden group must be locally visible but effectively hidden.
3. Confirm original name, order, visibility and dirty state do not change.
4. Enable numbering. Verify a separate document opens, names reflect paths, and the locked background is preserved. Compare visible composite and original stack. Save the copy manually only if desired.
5. Run on a numbered copy again; check stable names. Test Arabic names, commas, quotes, formula-like names, duplicate names and output folder cancellation.
6. Run twice; verify files are not overwritten. Check failure reporting on an unwritable folder.

Record actual Photoshop version, OS, pass/fail, and any errors. Full acceptance testing remains pending.

## Initial runtime observation — 2026-12-14
- Environment: Windows, Photoshop 27.x (version reported by tester).
- Test: v0.2.0 exporter on an existing 19-layer design document.
- Evidence: tester-provided screenshot of the output folder showing 19 numbered asset files and a manifest, 20 items total.
- Result: basic output generation and numbered filenames observed. Full-canvas dimensions, actual alpha channels, manifest status values, compositing fidelity and source-document integrity have not been independently verified. The inventory script and other acceptance cases remain untested.
- Next: inspect the actual exported PNGs and manifest locally; compare against the original document. No artwork, filenames from the design, or screenshot published here.

## Output verification — 2026-12-14
The tester supplied the actual export archive and the original PSD for local inspection. All 19 PNGs decoded at 1080 × 1350; 18 had real RGBA transparency and the bottom background was opaque RGB. Manifest: 19 exported, zero error rows. Each PNG alpha bounding box matched the corresponding PSD layer bounds. Compositing the files in descending numeric order using Pillow alpha_composite gave an exact RGB pixel match to the stored PSD composite (1,458,000 of 1,458,000 pixels; mean absolute channel error 0). This is one design only, not a universal fidelity claim. Only one PNG contained an embedded ICC profile; profile preservation needs further testing. Original document dirty state during Photoshop execution was not observed. No private artwork or screenshot is included.

## Rebuild script acceptance (pending)
Run scripts/rebuild-layers.jsx on an export folder. Confirm all numbered PNGs become separate raster layers in the correct order, highest number at bottom. Confirm canvas size, layer placement, transparency, visual match and that no input PNG is modified. Save a separate PSD manually and compare its composite to the reference. Test duplicate indices, unequal dimensions, already-open input files, transparent bottom layer and cancellation. Color-profile handling and exact Photoshop positioning remain unverified. Inventory tests remain pending.

## Photoshop reconstruction verification — 2026-12-14
A tester returned the saved PSD after running the v0.3.0 rebuild script in the reported Windows / Photoshop 27.x environment. Local inspection with Pillow and ImageMagick compared the rebuilt PSD against the original. Both were 1080 × 1350 RGB, with 19 layers. All 19 layer names, stacking positions and layer bounding rectangles matched. The stored RGB composites matched exactly: 1,458,000 of 1,458,000 pixels, zero differing pixels, mean absolute channel error 0, maximum channel error 0. The reconstructed file was approximately 3.94 MiB versus approximately 18.7 MiB for the original; this is not a lossless preservation of original PSD editability. Raster-only output, profile handling, individual layer pixel fidelity, source state and negative test cases are not certified by this comparison. Inventory runtime testing remains pending. No artwork is published.

## Unified launcher acceptance (pending)
Open scripts/design-layer-manager.jsx through File > Scripts > Browse from a fully extracted repository. Verify each of the three choices launches its corresponding script after the dialog closes. Check selection changes, cancellation, a missing sibling script, no active document, and that the launcher does not modify the source itself. JavaScript syntax was checked outside Photoshop; ScriptUI behavior and evalFile dispatch still require Photoshop runtime verification.

## Preflight / group and mask audit (v0.5.0)
Outside Photoshop, JavaScript syntax checks and seven mock assertions passed: formula-like names are escaped, clipping and known masks produce warnings, hidden parent visibility propagates, unavailable mask metadata is reported, counts match, and the mock source visibility remains unchanged. These tests do not validate Photoshop Action Manager keys or ScriptUI.

Photoshop acceptance pending: create nested groups, hidden parents, clipping layers, pixel masks, vector masks, smart filters, adjustment layers and non-normal blends. Run scripts/preflight.jsx, inspect the CSV against the Layers panel, and verify original document history, selection, visibility, masks and ordering remain unchanged. Compare known mask flags; record unknown values explicitly. Test cancellation and unwritable destinations. Launcher acceptance now covers four tools.

## Bilingual launcher (v0.6.0)
Syntax validation and seven mock UI assertions passed outside Photoshop: Arabic tool selection dispatches correctly, Arabic Run and language labels update, English preflight dispatches, cancellation does not dispatch, missing-file text uses Arabic, and dispatch errors use English. Mock controls do not validate ScriptUI layout, Arabic shaping, font coverage, or real script dispatch. In Photoshop 27.x, switch both languages, verify text is legible and not clipped, keep a selected tool while switching, and run each tool. Individual dialogs and CSV headers remain English. No host test has been performed for this version.

## Selective export settings (v0.7.0)
JavaScript syntax and 11 mock assertions passed outside Photoshop: default visible exports, hidden skip reason, custom selection with hidden inclusion and generic naming, original numeric indices, unselected skip reason, exclusion of groups leaving no files, single-item selection, partial-file cleanup on simulated save failure, manifest write failure reporting, both cancellation paths and unchanged mock source state. These are not Photoshop runtime tests.

Host acceptance pending: run default and custom export on a disposable PSD; check selection UI, group inclusion/exclusion, hidden-layer visibility in copies, full-canvas dimensions, original index gaps, name options, CSV statuses, error reporting, and unchanged source. Compare the default output to the previously verified round trip. Verify actual file write return values in ExtendScript, output cleanup and color profile handling. Partial exports must not be represented as complete reconstructions. Do not infer support for nested group selection or editable masks.

## Export progress and cleanup (v0.8.0)
Nine mock assertions passed for ordinary completion, cancellation between layers, manifest cancellation statuses, cleanup-failure stop, palette fallback and restored mock source state. Syntax checked outside Photoshop. Host testing pending: verify palette visibility and responsiveness, cancel during a large export, inspect manifest and completed PNGs, ensure no original document changes, verify clean exit and dialog settings. Native saves may block cancellation. No actual performance benchmark or ICC preservation improvement is claimed.

## v0.9.0 validation package
30 checks (5 syntax checks and 25 mock assertions) passed in an isolated JavaScript runtime against the v0.8.0 tool code. The same regression function is retained in tests/regression.js and can be run with Node.js 18+. Launcher version text is updated for v0.9.0; no new tool behavior is claimed. Photoshop host tests for the current version remain pending. See docs/acceptance-v0.9.md.

## v0.9.0 launcher host observation — 2026-12-14
Tester screenshots from the reported Photoshop 27.x / Windows environment show the main launcher opening and switching from English to Arabic, with all four tool labels and translated buttons displayed. Basic launch and language switching observed. Arabic layout is only a partial pass: labels and paragraphs remain left-aligned, and mixed Arabic/Latin strings (PSD, PNG, CSV) show bidirectional word-order issues. Review RTL layout and separate Latin abbreviations from Arabic prose before calling localization complete. The screenshots do not establish tool dispatch, actual export/rebuild behavior for v0.9.0, or inventory/preflight results. No screenshots or artwork published.

## v0.9.0 functional smoke-test report — 2026-12-14
The tester subsequently reported that all four tools work in Photoshop 27.x on Windows. Record this as a user-reported basic functional smoke-test pass for Export Layers, Rebuild PSD, Layer Inventory / Organizer, and Preflight / Mask & Group Audit. The report does not specify which options or edge cases were exercised, and no new export archive, reconstructed PSD, or CSV results were supplied for independent verification of v0.9.0. Arabic bidirectional layout remains a known defect. Full acceptance testing, color profile validation, cancellation behavior, mask flag accuracy, and independent user testing remain open. Earlier verified export/rebuild results are documented separately above.

## v0.9.1 beta launcher refresh
Replaced the oversized list with compact native radio choices and shortened guidance. Arabic labels and paragraphs avoid embedded Latin abbreviations, with separate right-justified static text controls. This is a mitigation, not certified RTL support. All 30 existing syntax/mock regression checks and six additional in-session launcher mocks passed (dispatch, language labels, cancellation and missing-file message). Photoshop rendering, sizing and dispatch need a new host smoke test; the four tool implementations are unchanged.

## Reporting robustness and persisted regression coverage
Expanded the checked-in regression suite to 48 checks (5 syntax checks, 43 mock assertions). Inventory and preflight now use matching padded hierarchical paths; both report a failed file close rather than falsely reporting a saved report. Inventory discards the numbered copy on report failure. Persisted mock tests now cover inventory hierarchy and numbering, source preservation, write/close failure, preflight mask warnings and unknown metadata, and bilingual launcher dispatch. These checks ran in an isolated JavaScript runtime, not Photoshop. Host testing remains required for the actual ExtendScript file API and Action Manager metadata.

## Single-file beta distribution
Added a deterministic dependency-free Node build that embeds the four existing tools inside the launcher, retaining the MIT license. The tracked bundle was regenerated from the current source files. All 48 existing regression checks and 10 standalone checks passed in an isolated JavaScript runtime: bundle equality, license, single target directive, no external dispatch, syntax, all four dispatch paths, language switch and cancellation. Photoshop execution of the single-file package remains pending; no new Photoshop host evidence or change in tool fidelity is claimed. Developers should run the build and check after source edits.

## Rebuild manifest guard
56 regression and 10 standalone checks passed outside Photoshop. New cases cover BOM, quoted fields including multiline names, missing/extra numbered PNG files, failed export warnings, malformed/unreadable manifests and missing row indices. Manifest-free folders remain supported with a warning. The guard checks inventory consistency only, not pixel fidelity or whether a valid-looking manifest was truncated exactly at a row boundary. Host validation of ExtendScript UTF-8 reading and filename decoding is pending.

## Interrupted export guard
62 regression checks and 10 standalone checks passed outside Photoshop. The exporter writes a safety marker before opening temporary documents and removes it only after successful manifest writing and cleanup. Deliberate cancellation with a successfully saved manifest permits a warned partial rebuild. Marker creation failure prevents PNG writes; removal failure is reported and rebuild remains blocked. Host file API behavior and crash durability remain unverified; the marker does not replace content validation.

## PNG header validation
70 regression checks and 10 standalone checks passed outside Photoshop. Rebuild now reads only 33 bytes per numbered PNG to verify signature, first IHDR chunk, CRC and dimensions before opening Photoshop documents. Tests cover malformed headers, truncation, CRC, inconsistent or zero dimensions and read failure. This is a header check, not a full image integrity or color-profile check. Host verification of binary File.read is pending. References: https://www.w3.org/TR/png/ and https://extendscript.docsforadobe.dev/file-system-access/file-object/.

## Cleanup and index safety — 2026-12-15
74 regression checks and 10 standalone checks passed in an isolated JavaScript runtime. Simulated unremovable partial PNG stops export and retains the incomplete-run marker; reconstruction reports failed input/output closure instead of silently swallowing it. Zero and out-of-range numeric layer indices are rejected before Photoshop opens inputs. Actual host failure behavior remains unverified.

## Report failure cleanup — 2026-12-16
79 regression and 10 standalone checks passed in an isolated JavaScript runtime. Inventory and preflight attempt to remove newly created incomplete reports after write/close failure, report removal failures, and inventory reports numbered-copy close failures. Failed opens do not trigger removal. Successful reports are retained. Actual ExtendScript file cleanup and Photoshop document close behavior remain unverified.
