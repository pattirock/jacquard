# @pmateos/tokens

## 0.2.0

### Minor Changes

- [#17](https://github.com/pattirock/jacquard/pull/17) [`3679654`](https://github.com/pattirock/jacquard/commit/3679654610e3cfba3683338c25bba593046999de) Thanks [@pattirock](https://github.com/pattirock)! - Brands, high contrast and system preferences.

  - New brand **calico** (terracotta, warm greys, rounded corners, Nunito), selected with `data-brand="calico"`. `jacquard` stays the default.
  - New mode **`high-contrast`** for both brands (text at 13:1 or more), selected with `data-mode="high-contrast"`.
  - **Pages without `data-mode` now follow the system**: `prefers-color-scheme: dark` selects dark and `prefers-contrast: more` selects high contrast. Set `data-mode="light"` to keep the previous always-light behaviour.
  - New variables and utilities: `--ds-font-family-body` (`font-sans`) and `--ds-radius-indicator` (`rounded-indicator`, for checkboxes). Jacquard's values are unchanged.
  - `data-brand` and `data-mode` are read from the same element; a subtree that switches mode inside a non-default brand must repeat `data-brand`.

## 0.1.2

### Patch Changes

- [#15](https://github.com/pattirock/jacquard/pull/15) [`6d5bd09`](https://github.com/pattirock/jacquard/commit/6d5bd09a3783fb6c5887717e92f17d58f894587a) Thanks [@pattirock](https://github.com/pattirock)! - `theme.css` is now generated from the DTCG tokens with Style Dictionary. Every variable and value is unchanged; `--ds-color-bg-scrim` moves next to the other backgrounds, and each variable now carries its description as a comment.

## 0.1.1

### Patch Changes

- [#12](https://github.com/pattirock/jacquard/pull/12) [`c8d461f`](https://github.com/pattirock/jacquard/commit/c8d461f9db9dce23670011782a3585c85d38aa49) Thanks [@pattirock](https://github.com/pattirock)! - Include `CHANGELOG.md` in the published package.
