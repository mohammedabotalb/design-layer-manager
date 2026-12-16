# Design Layer Manager

Experimental v0.9.1 beta for Adobe Photoshop desktop. One real Photoshop 27.x export and rebuild round trip was verified: the returned PSD contained 19 layers with matching names, stacking order, bounds and an identical stored RGB composite. See testing notes for scope and limitations.

[Arabic user guide / دليل الاستخدام بالعربية](docs/guide-ar.md)

## Quick start: single-file beta
Download [Design-Layer-Manager.jsx](dist/Design-Layer-Manager.jsx) using GitHub's Download raw file button. In Photoshop choose File > Scripts > Browse and select the downloaded file. All four tools are embedded; no ZIP extraction or sibling scripts required. This standalone build passed mock checks but still needs a Photoshop host smoke test. It is not an installer or dockable panel.

## Unified launcher (source version)
Download the repository as ZIP and extract it. In Photoshop choose File > Scripts > Browse and open `scripts/design-layer-manager.jsx`. The launcher offers the four tools in one dialog with an English/Arabic language selector; individual tool dialogs and CSV reports remain English. The compact launcher uses Arabic-only labels and attempts right-justified Arabic paragraphs; native radio controls are not fully RTL and rendering requires host testing; keep all scripts in the same directory. It is a ScriptUI dialog, not an installable or dockable UXP panel. The v0.9.0 launcher and all four tools received a user-reported Windows / Photoshop 27.x smoke-test pass. The updated v0.9.1 launcher needs host verification. Language changes are session-only.

## Tools
- [Export layers](scripts/export-layers.jsx): choose all eligible top-level layers or a custom selection. Optionally include hidden layers or exclude groups; choose original-name or generic-name filenames. Export full-canvas PNGs from disposable copies, retain original numeric stack indices, and record all skipped and failed rows in a CSV manifest.
- [Layer inventory](scripts/layer-inventory.jsx): recursively inventory layers and nested groups in top-to-bottom order, recording local and effective visibility. Optionally open a separately numbered document copy without changing the original or rearranging the stack. Locked Background layers are preserved.

- [Rebuild layers](scripts/rebuild-layers.jsx): open a new unsaved layered document from numbered full-canvas PNGs, highest index at bottom. If a DLM manifest exists, verify numbered PNG filenames and row indices before opening any image; show omitted or failed rows in the confirmation. Folders without a manifest remain supported with a completeness warning. Before opening any Photoshop document, check each numbered PNG signature, IHDR header CRC and matching canvas dimensions. This is not full PNG stream validation. Save as PSD manually after inspecting.

- [Preflight](scripts/preflight.jsx): read-only CSV audit of nested groups, clipping, blend modes, opacity, visibility and available mask metadata. Missing metadata is reported as unknown, not as no mask. Warnings are advisory and do not block export or guarantee fidelity. No mask editing or restoration is implemented.

Inventory and preflight attempt to remove newly created incomplete CSV reports after write or close failure and warn if cleanup fails. All scripts run locally without network requests. CSV values that resemble spreadsheet formulas are escaped.

## Run
Download the JSX file you want. Open a disposable PSD in Photoshop desktop, choose File > Scripts > Browse, select the JSX, and follow the prompts. The exporter requires an 8-bit RGB document. For inventory, leave the numbering checkbox off for a read-only report. Save a numbered copy manually if desired.

## Export progress
New exports create an incomplete-run safety marker before writing PNGs. The marker is removed only after the manifest is saved and temporary-document cleanup succeeds. Rebuild refuses folders containing the marker; repeat the export into a fresh folder rather than deleting it blindly. Older folders without markers still use manifest checks. If a failed PNG cannot be removed, export stops and retains the marker. Rebuild reports cleanup failures and rejects nonpositive or out-of-range layer indices. This is a conservative guard, not proof of crash-proof filesystem durability.

The exporter attempts to open a progress palette with cooperative cancellation between layers. Completed PNGs are retained; cancelled or unprocessed layers are recorded in the manifest. If the palette cannot open, export continues without it. Native Photoshop saves may block UI events. Per-layer disposable copies are retained for isolation; no speed or memory improvement is claimed. Photoshop host validation is pending.

## Validation package
Run `node tests/regression.js`, `node tests/standalone.js`, and `node tools/build-standalone.js --check` with Node.js 18+ for reproducible mock, syntax and distribution checks. Rebuild the single-file distribution with `node tools/build-standalone.js` after editing any source script. Follow the [Photoshop 27 acceptance checklist](docs/acceptance-v0.9.md) or [Arabic checklist](docs/acceptance-v0.9-ar.md) for actual host validation. This is a test-ready prototype, not a stable release.

## Help test or contribute
Independent test reports are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, reproducible test reporting, privacy guidance and contribution scope. Use GitHub Issues to report bugs and compatibility observations.

## Limitations
One export/rebuild round trip passed stored-composite and layer metadata comparisons; all four tools received a basic user-reported smoke-test pass, but detailed inventory and rebuild acceptance cases remain pending. PNG reconstruction creates raster layers, not original editable text, vectors, masks or smart objects. Color profile handling needs further validation. Groups export as composites or can be excluded; hidden top-level layers are skipped by default. Explicitly including hidden layers changes their visibility in exported copies only. Manifest checks verify listed filenames, not image integrity, contents, or faithful appearance. A partial export, a generic-name export or one including hidden layers cannot be assumed to reconstruct original names or appearance. Nested group children are not separately selectable. Canvas size is intentionally fixed to the original. Clipping masks, adjustment layers, cross-layer blend modes and artboards are not supported for faithful reconstruction. No automatic segmentation or reconstruction of occluded objects. Large files may be slow. No automatic semantic reordering: layer order can change the visual result. These are scripts, not an installable panel.

See [manual tests](docs/testing.md) and [changelog](CHANGELOG.md). Licensed under [MIT](LICENSE).
