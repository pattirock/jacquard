# @pmateos/ui

## 0.2.1

### Patch Changes

- [#12](https://github.com/pattirock/jacquard/pull/12) [`c8d461f`](https://github.com/pattirock/jacquard/commit/c8d461f9db9dce23670011782a3585c85d38aa49) Thanks [@pattirock](https://github.com/pattirock)! - Include `CHANGELOG.md` in the published package.
- Updated dependencies [[`c8d461f`](https://github.com/pattirock/jacquard/commit/c8d461f9db9dce23670011782a3585c85d38aa49)]:
  - @pmateos/tokens@0.1.1

## 0.2.0

### Minor Changes

- [#10](https://github.com/pattirock/jacquard/pull/10) [`fe64181`](https://github.com/pattirock/jacquard/commit/fe6418163c7b6aeb31a599b65e3d0c550141297b) Thanks [@pattirock](https://github.com/pattirock)! - `Toaster`: add `regionLabel` to name the notifications region, and deprecate `label`, which was easy to confuse with `toastLabel`. `label` keeps working until 0.3.0 and logs a one-time console warning; rename it to `regionLabel` with the same value. If both are set, `regionLabel` wins.
