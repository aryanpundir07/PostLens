# Reproducible PostLens sample files

The repository does not include third-party documents or large binary fixtures. Use [`sample-social-post.html`](sample-social-post.html) to create safe local test files containing known text.

## Text-based PDF

1. Open `sample-social-post.html` in Chrome, Edge, Firefox, or Safari.
2. Choose **Print**.
3. Select **Save as PDF** and save it as `postlens-text.pdf`.
4. Upload the PDF to PostLens and confirm the text is extracted.

## Multi-page PDF

1. Duplicate the sample `<article>` in the HTML file.
2. Add `style="break-before: page"` to the second article.
3. Print the page to PDF.
4. Confirm PostLens shows two page separators and a page count of two.

## PNG, JPG, JPEG, and WEBP

1. Open the sample HTML at 100% zoom.
2. Capture the white sample card with a system screenshot tool.
3. Save or export the capture in each required format.
4. Confirm OCR produces readable editable text. Minor differences between formats are expected.

## Scanned or image-only PDF

1. Create the PNG screenshot above.
2. Open the PNG in an image viewer.
3. Print the image to PDF without running OCR.
4. Confirm PostLens reports that the PDF has no selectable text and recommends image OCR.

## Error fixtures

Create these only in a disposable scratch directory:

```bash
# Empty file
touch empty.pdf

# Invalid PDF structure
printf '%s\n' 'This is not a real PDF.' > corrupted.pdf

# Unsupported format
printf '%s\n' 'PostLens unsupported-file test' > unsupported.txt

# Oversized sparse file on macOS
mkfile 11m oversized.pdf

# Oversized file on Linux
truncate -s 11M oversized.pdf
```

Never use confidential documents for screenshots, public demos, or repository fixtures.
