# PostLens – Social Media Content Analyzer

PostLens is a privacy-conscious web application that extracts editable text from PDFs and images, then evaluates social-media writing with a transparent, deterministic engagement heuristic. It is designed as a focused technical-assessment project: reliable, deployable, and intentionally free of accounts, databases, paid APIs, and unnecessary infrastructure.

## Main features

- Drag-and-drop and file-picker upload for one PDF or image at a time
- Extension, MIME type, empty-file, and 10 MB size validation
- Page-by-page PDF extraction with `pdfjs-dist`
- English image OCR with `tesseract.js` and visible progress
- Editable extracted text with copy and TXT download actions
- Character count, word count, reading time, and PDF page count
- Deterministic 0–100 heuristic engagement score
- Transparent score breakdown, strengths, and 3–6 tailored suggestions
- Accessible status messages, errors, progress bars, focus restoration, and keyboard controls
- Responsive layout for desktop, tablet, and mobile
- Browser-local document processing with no application database or upload endpoint

## Screenshots

Screenshot placeholders are intentionally listed for the final GitHub submission:

| View                  | Placeholder path                               |
| --------------------- | ---------------------------------------------- |
| Desktop upload state  | `docs/screenshots/postlens-desktop-upload.png` |
| Extracted text review | `docs/screenshots/postlens-review.png`         |
| Engagement analysis   | `docs/screenshots/postlens-analysis.png`       |
| Mobile layout         | `docs/screenshots/postlens-mobile.png`         |

Replace these placeholders with captures from the locally running application before submission. Do not include uploaded document content that is private or sensitive.

## Technology stack

- Next.js 16 App Router
- React 19
- TypeScript 6
- Tailwind CSS 4
- `pdfjs-dist` for PDF text extraction
- `tesseract.js` for browser OCR
- Lucide React for icons
- Vitest, jsdom, and React Testing Library
- ESLint and Prettier
- Vercel-compatible production output

## Architecture and processing flow

```mermaid
flowchart LR
  A[Dropzone or file picker] --> B[File validation]
  B -->|PDF| C[pdfjs-dist page extraction]
  B -->|PNG, JPG, JPEG, WEBP| D[Tesseract English OCR]
  C --> E[Editable text review]
  D --> E
  E --> F[Copy or download TXT]
  E --> G[Rule-based analyzer]
  G --> H[Heuristic score, strengths, suggestions]
```

`PostLensWorkspace` owns the user workflow and processing state. Reusable UI lives in `src/components`; validation, extraction, statistics, downloads, and analysis live in `src/lib`; shared contracts live in `src/types`. PDF.js and Tesseract are loaded only when needed in the browser, avoiding browser-only APIs during server rendering. There is no API route, database, authentication layer, or persistence service.

## Local setup

Prerequisites:

- Node.js 20.9 or newer
- npm
- A modern browser with Web Worker, Clipboard, Blob, and object-URL support

```bash
git clone <your-repository-url>
cd <repository-directory>
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

No environment variables are required. There is intentionally no `.env.example` because the application has no configurable secrets.

## Available npm commands

| Command                | Purpose                                                 |
| ---------------------- | ------------------------------------------------------- |
| `npm run dev`          | Start the Next.js development server                    |
| `npm run build`        | Create the production build with supported webpack mode |
| `npm start`            | Run the completed production build                      |
| `npm test`             | Run all Vitest tests once                               |
| `npm run test:watch`   | Run Vitest in watch mode                                |
| `npm run typecheck`    | Run TypeScript without emitting files                   |
| `npm run lint`         | Check the repository with ESLint                        |
| `npm run lint:fix`     | Apply safe ESLint fixes                                 |
| `npm run format`       | Format supported files with Prettier                    |
| `npm run format:check` | Verify formatting without modifying files               |

The build script uses `next build --webpack`. Next.js 16 supports this mode officially; it avoids a managed-environment restriction where Turbopack's CSS worker cannot bind its internal temporary port. The resulting application remains compatible with Vercel.

## Supported files

| Format | Extensions      | MIME types        |
| ------ | --------------- | ----------------- |
| PDF    | `.pdf`          | `application/pdf` |
| PNG    | `.png`          | `image/png`       |
| JPEG   | `.jpg`, `.jpeg` | `image/jpeg`      |
| WebP   | `.webp`         | `image/webp`      |

- Maximum size: **10 MB**
- Files per operation: **one**
- OCR language: **English**

Extension and reported MIME type must agree when the browser provides a MIME type.

## Error-handling approach

Validation rejects empty, oversized, unsupported, mismatched, and multiple-file selections before processing. Extraction code converts library failures into concise application errors for corrupted PDFs, password protection, PDFs without a text layer, unreadable images, OCR failures, cancellation, and unexpected failures. Messages explain both what happened and the next action to try. Processing resources are released in `finally` blocks: PDF loading tasks are destroyed, pages are cleaned up, OCR workers are terminated, and download object URLs are revoked.

## Privacy

Uploaded files are processed in the user's browser. PostLens has no file-upload endpoint, database, analytics pipeline, or extracted-text logging. Files and extracted content are not sent to or stored by the application server.

On first OCR use, Tesseract may download its worker and English language assets. Recognition still runs locally in the browser, and the selected image is passed to the local worker rather than a PostLens backend. Browser downloads and clipboard writes occur only when the user selects those actions.

## Testing

Run the complete local quality gate:

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

The delivered project was validated with 56 passing tests across 10 test files. Focused coverage includes file validation, PDF layout reconstruction and error mapping, OCR cleanup/progress/error behavior, text statistics, TXT download cleanup, engagement-score edge cases, and important accessible component behavior.

The production browser matrix was also exercised with:

- A text-based one-page PDF
- A two-page PDF
- An image-only/scanned PDF with no text layer
- PNG and JPEG images containing text
- Unsupported, oversized, empty, and corrupted files

See [`samples/README.md`](samples/README.md) for reproducible fixture instructions.

## Vercel deployment

### Vercel dashboard

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Select **Add New → Project** in Vercel and import the repository.
3. Keep the detected framework as **Next.js**.
4. Keep the install command as `npm install` and build command as `npm run build`.
5. Do not add environment variables.
6. Select **Deploy**.

### Vercel CLI

```bash
npm ci
npm run build
npx vercel
npx vercel --prod
```

The first `npx vercel` command links and previews the project; `npx vercel --prod` creates the production deployment.

## Assumptions

- The application handles one file at a time to keep state and resource use predictable.
- PDFs are analyzed through their selectable text layer; embedded scanned pages are not automatically rasterized for OCR.
- English is the only OCR language loaded.
- Engagement guidance is platform-neutral rather than tuned to one social network.
- A general reading speed of 200 words per minute is used.
- The engagement score is a writing heuristic, not a scientific forecast.

## Known limitations

- OCR accuracy depends on image resolution, contrast, font, rotation, and background complexity.
- Stylized headings may be recognized imperfectly even when confidence is high.
- Scanned PDFs must be supplied page-by-page as images for OCR.
- Complex PDF columns, tables, or unusual text positioning may not reconstruct perfectly.
- Password-protected PDFs cannot be opened.
- Large images can consume significant browser memory and take time to process.
- Hashtag, emoji, CTA, sentence, and readability detection are deterministic approximations.
- The application does not retain work after a page refresh.

## Future improvements

- Optional multi-language OCR selection
- Automatic scanned-PDF page rendering and OCR
- OCR rotation and image preprocessing controls
- Platform-specific analysis profiles
- Offline caching of OCR language assets
- End-to-end browser tests in CI
- Optional local session restoration using explicit user consent

## Approach — under 200 words

PostLens uses a browser-first architecture so document content does not need an application backend. A small validation layer first checks file count, size, extension, and MIME type. PDF.js is then loaded dynamically for page-by-page text extraction, while Tesseract is loaded only for image OCR. Both processors expose progress and convert library failures into actionable, user-facing errors. Their resources are always released after success, cancellation, or failure.

The extracted text becomes controlled editable state shared by the statistics, copy, download, and analysis features. Engagement analysis is intentionally deterministic: five visible categories—length, clarity, actionability, conversation cues, and discoverability—contribute up to 20 points each. This keeps the 0–100 score explainable and prevents any claim that it predicts real engagement scientifically.

UI components remain small and reusable, while extraction and analysis logic stay framework-independent and unit-testable. The application uses no authentication, database, paid API, or environment variable. This scope keeps the project realistic for an eight-hour assessment while still demonstrating TypeScript design, browser workers, accessibility, error handling, testing, responsive UI, and production deployment.

## Suggested Git commit messages

1. `chore: initialize Next.js TypeScript project`
2. `feat: build responsive PostLens upload interface`
3. `feat: validate supported document uploads`
4. `feat: extract structured text from PDFs`
5. `feat: add browser-based image OCR`
6. `feat: add editable results and export utilities`
7. `feat: add deterministic engagement analysis`
8. `refactor: polish responsive and accessible workflows`
9. `test: validate production build and file-processing matrix`
10. `docs: complete delivery documentation and checklist`

## Submission

Use [`SUBMISSION_CHECKLIST.md`](SUBMISSION_CHECKLIST.md) for the final repository and deployment review.
