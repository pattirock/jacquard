# Figma exports

Upload here the files exported from Figma ("Export mode" on a collection) to bring a change from
Figma back to the repository. The `Tokens sync from Figma` workflow translates them into
`tokens/`, regenerates `theme.css` and the Figma import files, adds a changeset, deletes the
uploaded files and opens a pull request with a table of the changes.

1. In Figma, right-click the mode of the collection you changed and choose **Export mode**.
2. On GitHub, open this folder, choose **Add file → Upload files**, drop the file and choose
   **Create a new branch** (any name).
3. Wait for the workflow. If Figma has something the repository does not accept (a value typed by
   hand instead of an alias, a variable added or removed), the pull request lists the errors and
   nothing is applied.

See [tokens-003](../../docs/adr/003-figma-sync.md).
