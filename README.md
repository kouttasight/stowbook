# Stowbook

A luggage storage visit log with editable first-person review drafts, side-by-side comparisons, manual redaction, PDF creation and size-limited ZIP export.

[Open Stowbook](https://kouttasight.github.io/stowbook/)

## Privacy

This GitHub Pages edition saves visits and evidence in IndexedDB in the current browser profile. Anyone using the same profile or a script on the same web origin may access those records. Visit storage has no cloud sync. The optional AI writer uses Puter sign-in. The private Sites edition is separate. Keep original files and export before clearing browser data. Never commit personal information or visit evidence to this repository.

Sample visits are temporary. Add a new visit to start your own log. Review all generated wording before submission. To cover a sensitive area, choose View & cover, drag across the area, then apply covers and save the visit.

## Development

Use Node 22.12 or later. In the source directory, run npm install and npm run dev. Run npm run build to generate dist. Publish the contents of dist at the root of gh-pages, retaining .nojekyll and Licences.txt. The PDF.js worker in public must match the installed pdfjs-dist version.

## AI writer

In a visit, turn on AI writer under Review. With notes entered, choose Write with AI to check the draft, or leave the review empty and choose Draft & save. A Puter account is required and Puter usage charges may apply. The preference persists in this browser. Switching off the writer stops further AI requests. The offline template option requires no account.

When enabled the app loads the Puter client. AI requests include the visit notes, outcome, rating and price. Remove sensitive data from notes before submitting. Attached files, receipt fields, address fields and other visits are excluded from the prompt. Always verify drafts before using them.
