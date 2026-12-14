# Design Layer Manager

Experimental v0.2.0 prototype for Adobe Photoshop desktop. Initial exporter smoke test on Windows / Photoshop 27.x produced 19 numbered asset files and a manifest (screenshot evidence); full acceptance testing is pending.

## Tools
- [Export layers](scripts/export-layers.jsx): export visible top-level layers and groups as separate full-canvas PNGs using disposable document copies. Preserve placement and write a CSV manifest.
- [Layer inventory](scripts/layer-inventory.jsx): recursively inventory layers and nested groups in top-to-bottom order, recording local and effective visibility. Optionally open a separately numbered document copy without changing the original or rearranging the stack. Locked Background layers are preserved.

Both scripts run locally without network requests. CSV values that resemble spreadsheet formulas are escaped.

## Run
Download the JSX file you want. Open a disposable PSD in Photoshop desktop, choose File > Scripts > Browse, select the JSX, and follow the prompts. The exporter requires an 8-bit RGB document. For inventory, leave the numbering checkbox off for a read-only report. Save a numbered copy manually if desired.

## Limitations
Only basic export output generation has been observed in Photoshop; the inventory tool and full output fidelity remain unverified. Groups export as composites; hidden layers are skipped. Clipping masks, adjustment layers, cross-layer blend modes and artboards are not supported for faithful reconstruction. No automatic segmentation or reconstruction of occluded objects. Large files may be slow. No automatic semantic reordering: layer order can change the visual result. These are scripts, not an installable panel.

See [manual tests](docs/testing.md) and [changelog](CHANGELOG.md). Licensed under [MIT](LICENSE).
