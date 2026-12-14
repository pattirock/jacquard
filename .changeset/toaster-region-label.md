---
"@pmateos/ui": minor
---

`Toaster`: add `regionLabel` to name the notifications region, and deprecate `label`, which was easy to confuse with `toastLabel`. `label` keeps working until 0.3.0 and logs a one-time console warning; rename it to `regionLabel` with the same value. If both are set, `regionLabel` wins.
