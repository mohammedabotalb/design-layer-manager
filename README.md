# Design Layer Manager

Experimental v0.6.0 prototype for Adobe Photoshop desktop. One real Photoshop 27.x export and rebuild round trip was verified: the returned PSD contained 19 layers with matching names, stacking order, bounds and an identical stored RGB composite. See testing notes for scope and limitations.

[Arabic user guide / دليل الاستخدام بالعربية](docs/guide-ar.md)

## Unified launcher
Download the repository as ZIP and extract it. In Photoshop choose File > Scripts > Browse and open `scripts/design-layer-manager.jsx`. The launcher offers the four tools in one dialog with an English/Arabic language selector; individual tool dialogs and CSV reports remain English. Arabic rendering and bidirectional layout require host testing; keep all scripts in the same directory. It is a ScriptUI dialog, not an installable or dockable UXP panel. Launcher runtime validation is pending. Language changes are session-only.

## Tools
- [Export layers](scripts/export-layers.jsx): export visible top-level layers and groups as separate full-canvas PNGs using disposable document copies. Preserve placement and write a CSV manifest.
- [Layer inventory](scripts/layer-inventory.jsx): recursively inventory layers and nested groups in top-to-bottom order, recording local and effective visibility. Optionally open a separately numbered document copy without changing the original or rearranging the stack. Locked Background layers are preserved.

- [Rebuild layers](scripts/rebuild-layers.jsx): open a new unsaved layered document from numbered full-canvas PNGs, highest index at bottom. Save as PSD manually after inspecting.

- [Preflight](scripts/preflight.jsx): read-only CSV audit of nested groups, clipping, blend modes, opacity, visibility and available mask metadata. Missing metadata is reported as unknown, not as no mask. Warnings are advisory and do not block export or guarantee fidelity. No mask editing or restoration is implemented.

All scripts run locally without network requests. CSV values that resemble spreadsheet formulas are escaped.

## Run
Download the JSX file you want. Open a disposable PSD in Photoshop desktop, choose File > Scripts > Browse, select the JSX, and follow the prompts. The exporter requires an 8-bit RGB document. For inventory, leave the numbering checkbox off for a read-only report. Save a numbered copy manually if desired.

## Help test or contribute
Independent test reports are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, reproducible test reporting, privacy guidance and contribution scope. Use GitHub Issues to report bugs and compatibility observations.

## Limitations
One export/rebuild round trip passed stored-composite and layer metadata comparisons; inventory runtime tests and broader rebuild acceptance cases remain pending. PNG reconstruction creates raster layers, not original editable text, vectors, masks or smart objects. Color profile handling needs further validation. Groups export as composites; hidden layers are skipped. Clipping masks, adjustment layers, cross-layer blend modes and artboards are not supported for faithful reconstruction. No automatic segmentation or reconstruction of occluded objects. Large files may be slow. No automatic semantic reordering: layer order can change the visual result. These are scripts, not an installable panel.

See [manual tests](docs/testing.md) and [changelog](CHANGELOG.md). Licensed under [MIT](LICENSE).
