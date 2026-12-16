# Stowbook

A luggage storage visit log with editable first-person review drafts, side-by-side comparisons, manual redaction, PDF creation and size-limited ZIP export.

[Open Stowbook](https://kouttasight.github.io/stowbook/)

## Privacy

This GitHub Pages edition saves visits and evidence in IndexedDB in the current browser profile. Anyone using the same profile or a script on the same web origin may access those records. It has no sign-in or cloud sync. The private Sites edition is separate. Keep original files and export before clearing browser data. Never commit personal information or visit evidence to this repository.

Sample visits are temporary. Add a new visit to start your own log. Review all generated wording before submission. To cover a sensitive area, choose View & cover, drag across the area, then apply covers and save the visit.

## Development

Use Node 22.12 or later. In the source directory, run npm install and npm run dev. Run npm run build to generate dist. Publish the contents of dist at the root of gh-pages, retaining .nojekyll and Licences.txt. The PDF.js worker in public must match the installed pdfjs-dist version.
