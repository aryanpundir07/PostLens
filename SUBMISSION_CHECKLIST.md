# PostLens submission checklist

## Repository

- [x] Next.js App Router and production-quality TypeScript
- [x] Tailwind CSS configured
- [x] Only required runtime and test dependencies installed
- [x] `.next`, `node_modules`, coverage, logs, environment files, and build artifacts ignored
- [x] No secrets or required environment variables
- [x] README includes setup, architecture, testing, privacy, limitations, and deployment
- [ ] Replace README screenshot placeholders with final application captures
- [ ] Initialize Git if needed, review the diff, and push to the submission repository

## Functional behavior

- [x] PDF, PNG, JPG, JPEG, and WEBP selection supported
- [x] Drag-and-drop and normal file-picker workflows implemented
- [x] One-file and 10 MB limits displayed and enforced
- [x] Text PDFs extracted page-by-page
- [x] Scanned/no-text PDFs receive image-OCR guidance
- [x] English image OCR shows progress and terminates its worker
- [x] Extracted text is editable, copyable, and downloadable
- [x] Character, word, reading-time, and PDF-page statistics displayed
- [x] Deterministic heuristic score, breakdown, strengths, and suggestions displayed
- [x] Process-another-file workflow resets state and focus

## Accessibility and privacy

- [x] Keyboard-accessible dropzone with Enter and Space support
- [x] Visible focus styles and skip link
- [x] Accessible labels, alerts, statuses, and progress bars
- [x] Reduced-motion preference respected
- [x] Desktop, tablet, and mobile layouts checked
- [x] Browser-local processing notice displayed
- [x] No uploaded file or extracted text logging

## Verified quality commands

Run these commands from the repository root before submitting:

```bash
npm ci
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

Latest verified result:

- [x] Formatting passed
- [x] ESLint passed
- [x] TypeScript passed
- [x] 56 Vitest tests passed across 10 files
- [x] Production build passed
- [x] Production server smoke test passed
- [x] Development server restored successfully

## Verified manual matrix

- [x] Text-based one-page PDF
- [x] Text-based two-page PDF
- [x] Scanned/image-only PDF
- [x] PNG containing text
- [x] JPEG containing text
- [x] Unsupported text file
- [x] File larger than 10 MB
- [x] Empty PDF
- [x] Corrupted PDF
- [x] Browser console checked for application errors

## Deployment

- [ ] Push final commits to the remote repository
- [ ] Import the project into Vercel or run `npx vercel`
- [ ] Confirm no environment variables are configured
- [ ] Confirm Vercel uses `npm run build`
- [ ] Test PDF extraction and image OCR on the preview deployment
- [ ] Run `npx vercel --prod`
- [ ] Add the live deployment URL to the README and submission form

## Exact command reference

```bash
# Installation
npm ci

# Local development
npm run dev

# Tests
npm test

# Complete local quality gate
npm run format:check && npm run lint && npm run typecheck && npm test

# Production build and local production server
npm run build
npm start

# Vercel preview and production deployment
npx vercel
npx vercel --prod
```

## Final human review

- [ ] Use only non-sensitive files in screenshots and the deployed smoke test
- [ ] Verify the repository URL, deployment URL, and assessment instructions
- [ ] Confirm OCR accuracy limitations are described honestly
- [ ] Confirm the score is always labelled as heuristic
- [ ] Submit before the placement-drive deadline
