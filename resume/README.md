# Resume

Ananya's resume lives here. Edit the source, never a PDF.

## Files

| File | What it is |
| --- | --- |
| `resume.html` | The resume itself. All wording, links and layout are in this one file. |
| `logos.png` | DTU and Department of Design logos, top right. |
| `fonts/` | Open Sans, bundled so the PDF looks the same on any computer (SIL Open Font License, `fonts/OFL.txt`). |
| `pdfs/` | Every exported PDF, named `AnanyaBhatt_Resume_<day><Mon><year>.pdf`. The newest date is the latest version. |

## How to update it (for Claude)

1. Edit `resume.html`. Change only what Ananya asks for.
2. Export to PDF with headless Chrome, A4, no headers or footers:
   `google-chrome --headless=new --no-sandbox --allow-file-access-from-files --no-pdf-header-footer --print-to-pdf="pdfs/AnanyaBhatt_Resume_<date>.pdf" "file://$PWD/resume.html"`
3. Check that it is still one page, that the text can be selected, and that every link opens the right page.
4. Save the new PDF in `pdfs/` with today's date. If one already exists for today, replace it.
5. Commit and push to GitHub.
6. The website's download (`public/files/ananya-bhatt-resume.pdf`) is a separate copy. Replace it only when Ananya says so, because that changes the live site.

## Writing rules

- Ananya's own voice: plain, short, no em dashes, no "it's not X, it's Y" lines.
- Divine Lab interviews were drafted, not conducted.
- SIP pause: she led the research and ran 2 of the 6 usability sessions. Don't name teammates.
- ims is "Solo, 1 week". Mool Pachaan survey is 93 people.
- Keep the DPS RK Puram row.
- Don't copy the tone or layout of peers' resumes.
