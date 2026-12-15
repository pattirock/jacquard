# @pmateos/ui

## 0.2.0

### Minor Changes

- [#10](https://github.com/pattirock/jacquard/pull/10) [`fe64181`](https://github.com/pattirock/jacquard/commit/fe6418163c7b6aeb31a599b65e3d0c550141297b) Thanks [@pattirock](https://github.com/pattirock)! - `Toaster`: add `regionLabel` to name the notifications region, and deprecate `label`, which was easy to confuse with `toastLabel`. `label` keeps working until 0.3.0 and logs a one-time console warning; rename it to `regionLabel` with the same value. If both are set, `regionLabel` wins.
