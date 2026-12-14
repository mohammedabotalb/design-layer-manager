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

Record actual Photoshop version, OS, pass/fail, and any errors. No Photoshop runtime tests performed yet.
