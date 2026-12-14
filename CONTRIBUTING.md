# Contributing

Design Layer Manager is an experimental desktop Photoshop toolkit. Real test reports, reproducible bugs, documentation corrections and small focused improvements are welcome.

## Test the toolkit
1. Download and extract the repository.
2. Work on a disposable RGB 8-bit PSD containing artwork you have permission to share, or use simple shapes and text.
3. In Photoshop, choose File > Scripts > Browse and run scripts/design-layer-manager.jsx.
4. Select a tool and follow the manual checks in [docs/testing.md](docs/testing.md).
5. Open an issue with your actual Photoshop version, OS, script version, reproduction steps, expected result and actual result. State which checks you ran and whether each passed.

Please do not upload private client work, personal information, or copyrighted assets without permission. A small synthetic PSD is preferable. Do not report a test as passed unless you performed it.

## Code changes
Open an issue for substantial changes first. Keep changes focused and avoid modifications to the source PSD unless explicitly requested by the user. Document any limitations, test results and new dependencies. If you cannot test inside Photoshop, state that clearly. Changes are subject to review before merging.

## Scope
The project exports existing layers; it does not separate flattened images or reconstruct original editable text, vectors or smart objects from PNGs. See the README for current limitations.
