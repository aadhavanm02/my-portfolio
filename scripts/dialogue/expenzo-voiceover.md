# Expenzo walkthrough, voiceover script

Read as yourself, the designer, telling Ravi's story. Times are where each line starts in the video; finish each line before the next one starts.

| Starts | Screen | Line |
|---|---|---|
| 0:00 | Title card | Meet Ravi. He runs a small printing business, and every month he has to send his expenses to his accountant for GST. |
| 0:11 | Phone home screen | Until now, that meant typing every receipt into a notebook and an Excel sheet. This month, Expenzo reminds him it's GST day. |
| 0:23 | Expenzo home | He opens Expenzo with the month's receipts beside him. |
| 0:29 | Camera | He taps scan in the middle of the bar and photographs the first receipt. |
| 0:36 | Scanning | He doesn't have to wait. He taps Wait for Autoscan and moves on to the next one. |
| 0:43 | Notification | A notification tells him the receipt has been read. |
| 0:48 | Record Expense, filled in | It opens the expense already filled in, from the invoice number to the GST details. |
| 0:56 | Category sheet | Materials doesn't really fit his business, so he opens the categories, |
| 1:02 | Add Category | and adds his own, Printing Supply. |
| 1:07 | Record Expense, saved | He checks the details once and saves it. |
| 1:11 | Home, updated | It shows up right away, at the top of his latest transactions. |
| 1:17 | Repeat by month | His internet bill comes every month, so he sets it to repeat. Next month, it's already there. |
| 1:26 | Analytics | Before sending anything, he opens Analytics. The summary shows this month's income and expenses, and the chart breaks them down week by week, so anything unusual stands out. |
| 1:41 | Export button | When it all looks right, he taps export. |
| 1:45 | Export choices | He picks the dates, chooses his expenses, and exports one file for his accountant. |
| 1:53 | Done | No notebook, and not a single bill typed by hand. |
| 1:59 | Closing card | From a pile of receipts to a GST-ready file. That's the GST day I designed Expenzo for. |

Total length: 2:07. The lines come from scripts/expenzo-video.py; change them there and the captions change too.

To use a recording: save it as one audio file that lines up with the times above, then run
`python3 scripts/expenzo-video.py public/assets/expenzo public/assets/videos/expenzo-walkthrough.mp4 --voice RECORDING.m4a`.
The voice bars on the picture follow the recording.

The recorded voiceover is in scripts/dialogue/expenzo-voice.m4a (later takes kept, pauses tightened), and scenes are lengthened to fit it in scripts/dialogue/expenzo-timing.json. Re-render with `--voice scripts/dialogue/expenzo-voice.m4a`.
