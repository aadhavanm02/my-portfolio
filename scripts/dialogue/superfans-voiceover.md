# Social Feed walkthrough, voiceover script

Read as yourself, the designer, telling Aditya's and Karan's story. Times are where each line starts in the video; finish each line before the next one starts. Repeats and pauses are fine, the best take of each line is kept and the scenes are fitted to your recording.

| Starts | Screen | Line |
|---|---|---|
| 0:00 | Title card | Meet Aditya. He runs the shopping app for Thread & Care, a scrubs brand on Superfans. His best videos live on Instagram, not in his app. |
| 0:11 | Connect Instagram | So first, he links the brand's Instagram account from the Social Feed dashboard. |
| 0:17 | Instagram posts | He picks two recent videos and brings them in, without making anything twice. |
| 0:22 | New post with preview | Then he adds a post of his own, tags the sweatshirt and checks it in the phone preview. |
| 0:29 | Post grid | Every post sits in one grid, from Instagram or made right here. |
| 0:34 | Single post | Opening a post shows the video beside its comments. |
| 0:38 | Access control | He decides who can see the feed, post and comment. |
| 0:42 | Moderation settings | And when reported content should hide on its own. |
| 0:46 | Feed tab | Now meet Karan, a nurse who shops at Thread & Care. He opens the app and finds a new Feed tab. |
| 0:54 | Swipe hint | A short hint shows he can swipe up for more. |
| 0:58 | Scrolling the feed, poll | He scrolls through the videos and answers a quick poll on the way. |
| 1:05 | Like and caption | He likes a post and opens the full caption. |
| 1:09 | Product from a tag | One video shows the sweatshirt he's been eyeing. A tap on the tag opens the product. |
| 1:17 | Comments | He asks about sizing in the comments. |
| 1:20 | Notification reply | Later, a notification takes him straight back to the reply. |
| 1:25 | Posting from the product page | A week later, he posts a video of his own from the product page, with the sweatshirt already tagged. |
| 1:33 | Post live | Once the brand approves it, his post goes live in the feed. |
| 1:38 | Post not published | If a post breaks the guidelines, he's told it couldn't be published, so he's never left guessing. |
| 1:45 | Reporting a comment | On his own video, he can report a comment and give a reason. |
| 1:50 | Restricted shopper | If the brand ever restricts him, he's told his access is restricted, not left with a blank screen. |
| 1:57 | Reported content | Back in the dashboard, offensive comments and ones with enough reports are already hidden. The rest wait for Aditya. |
| 2:05 | Reviewing a report | He opens each one and decides whether it stays up. |
| 2:10 | Reviewed tab | Decided items move to the Reviewed tab. |
| 2:13 | Closing card | Videos the brand already had, now inside its own app, and shoppers who open it just to watch. That's the feed I designed. |

Total length: 2:21. The lines come from scripts/superfans-video.py; change them there and the captions change too.

To use a recording: save it as one audio file that lines up with the times above (scene lengths can go in scripts/dialogue/superfans-timing.json), then run
`python3 scripts/superfans-video.py public/assets/superfans public/assets/videos/superfans-walkthrough.mp4 --voice RECORDING.m4a`.
The voice bars on the picture follow the recording.
