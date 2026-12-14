# Design Layer Manager
Experimental v0.1.0 prototype for Adobe Photoshop desktop. Exports visible top-level layers and groups as separate full-canvas PNGs using disposable document copies, preserving original placement and writing a CSV manifest. No network requests.

## Run
Open a disposable 8-bit RGB PSD. Choose File > Scripts > Browse, select scripts/export-layers.jsx, and choose an output folder. Inspect PNGs and manifest.csv.

## Limitations
Not runtime-tested in Photoshop. Groups export as composites; hidden layers are skipped. Clipping masks, adjustment layers, cross-layer blend modes and artboards are not supported for faithful reconstruction. No automatic segmentation or reconstruction of hidden objects. Large files may be slow. This is a JSX script, not an installable panel.

See [manual tests](docs/testing.md). Licensed under [MIT](LICENSE).
