# #133 Data Entry Bot Simulator — Intermediate

A labelled **simulation** of a data-entry bot: it types dataset rows, character by character, into a mock form on the same page, with speed control, injected errors, and automatic retries.

## Features
- Sample dataset (5 rows) plus add/delete/clear/restore rows, with validation (name, email format, city, 10-digit phone) and inline error messages
- Bot run with typing-speed control (Slow/Normal/Fast/Turbo), pause/resume, stop, and reset
- Error injection slider (0–80%): a corrupted field makes the mock form reject the submission; the bot retries up to the chosen limit, then marks the row failed
- Live queue table with per-row status, progress bar, statistics (submitted/failed/retries/elapsed), and a timestamped log you can download as `.txt`
- Empty state when the queue is cleared; dataset and lifetime totals persist in `localStorage`

## Run
Open `index.html` in any browser (works from `file://`, fully offline, no dependencies).

## Tech
Single self-contained HTML file: inline CSS + vanilla JavaScript, inline SVG logo, `localStorage` only.

## Honest limits
- This is a **simulation**. It does not automate your computer, browser, keyboard, or any real website, and it submits nothing anywhere.
- "Submission" and "rejection" are decided locally in the page; the error rate is artificial, for demonstrating retry logic.
- Data never leaves the browser.

Built by MITHAIGHAR TOUFIQ
