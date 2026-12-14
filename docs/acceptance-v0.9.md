# Photoshop 27 acceptance checklist — v0.9.0 experimental

Use a disposable copy, never a client original. Record exact Photoshop version, OS and pass/fail for each item. Do not upload private artwork. A single design round trip was previously verified in Photoshop 27.x, but subsequent changes need new host validation.

## A. Setup and launcher
1. Download and extract the full repository. Keep all JSX scripts together.
2. Open a disposable RGB 8-bit PSD. File > Scripts > Browse > scripts/design-layer-manager.jsx.
3. Switch English/Arabic and verify all labels are readable, select each tool, confirm the correct dialog opens, and test Cancel.

## B. Export and rebuild
1. Use the previously tested 19-layer design, or a non-confidential RGB 8-bit design with separate pixel layers and opaque background.
2. Run default Export Layers. Inspect PNG count, canvas size, alpha, manifest and unchanged source document.
3. Run Rebuild PSD on the default folder. Save as a new PSD; compare layer count, names, stacking, bounds and stored composite. Keep source intact.
4. Run selective export with two non-adjacent top-level layers. Confirm original index gaps and full canvas. Test hidden inclusion and group exclusion on a fixture with those features. Generic filenames intentionally lose original names.
5. On a larger disposable document, try cancellation. If the progress palette is unavailable or nonresponsive, record this; verify completed outputs and manifest. Do not treat partial exports as full reconstructions.

## C. Inventory and preflight
Create a small 800 × 600 RGB fixture with nested groups, hidden parent, a pixel mask, vector mask, clipping layer, adjustment layer, non-normal blend, text, and locked background.
1. Inventory: compare hierarchy and local/effective visibility against the Layers panel. Test numbered copy and verify original unchanged.
2. Preflight: compare known mask, blend and clipping flags against the UI. Record unknown metadata; verify no source edits.
3. Export dependent layers only for visual comparison, not as a requirement for exact reconstruction.

## D. Negative tests
- Cancel folder selection, select no eligible layers, open unsupported 16-bit or CMYK document.
- Rebuild with duplicate indices, mismatched dimensions, or an already-open input PNG.
- Check no unwanted source edits, overwrites or unreported temporary documents.
- Check ICC profile preservation separately; do not claim exact color-managed fidelity from RGB comparison.

## Evidence to return
Exact Photoshop version and OS; checklist pass/fail/blocked; any error message; export manifest and inventory/preflight CSVs if they contain no private data. A screenshot of the launcher and a disposable reconstructed PSD are optional. No acceptance results are assumed before host testing.
