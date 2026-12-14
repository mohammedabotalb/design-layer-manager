# Beta testing / v0.9.1

This is a preview for volunteer designers, not a production release. Download the repository ZIP, extract it into a permanent folder, and run scripts/design-layer-manager.jsx via Photoshop File > Scripts > Browse. No administrator privileges, installer or network access are required by the scripts. Keep all five JSX files together. To remove the toolkit, delete the extracted folder; separately created exports and PSDs remain.

Start with a disposable 8-bit RGB document. Verify both languages, then run the four tools. See [acceptance checklist](acceptance-v0.9.md). Report exact Photoshop build and OS, tool used, expected/actual result, and reproducible steps in GitHub Issues. Do not submit confidential designs, personal data or customer files. Independent test results are welcome; no independent adoption is claimed yet.

Known limitations: raster-only reconstruction, group composites, non-normal blends and clipping dependencies, unknown mask metadata, ICC handling, cooperative cancellation and incomplete RTL support. No automatic segmentation of flattened artwork. Do not replace original files with reconstructed output.
