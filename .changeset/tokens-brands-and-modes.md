---
"@pmateos/tokens": minor
---

Brands, high contrast and system preferences.

- New brand **calico** (terracotta, warm greys, rounded corners, Nunito), selected with `data-brand="calico"`. `jacquard` stays the default.
- New mode **`high-contrast`** for both brands (text at 13:1 or more), selected with `data-mode="high-contrast"`.
- **Pages without `data-mode` now follow the system**: `prefers-color-scheme: dark` selects dark and `prefers-contrast: more` selects high contrast. Set `data-mode="light"` to keep the previous always-light behaviour.
- New variables and utilities: `--ds-font-family-body` (`font-sans`) and `--ds-radius-indicator` (`rounded-indicator`, for checkboxes). Jacquard's values are unchanged.
- `data-brand` and `data-mode` are read from the same element; a subtree that switches mode inside a non-default brand must repeat `data-brand`.
