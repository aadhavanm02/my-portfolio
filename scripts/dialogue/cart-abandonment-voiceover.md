# Cart Abandonment Recovery walkthrough, voiceover script

Read as yourself, the designer. Times are where each line starts in the video. Repeats and pauses are fine, the best take of each line is kept and the scenes are fitted to your recording.

| Starts | Line |
|---|---|
| 0:00 | Meet Karthik. He runs Leaf & Loom, a home decor store on WooCommerce. Shoppers fill their carts, reach checkout and disappear. |
| 0:14 | So he opens the Dashboard. Six numbers show what's at risk and what came back. |
| 0:22 | Below them, one chart compares the two, day by day. |
| 0:28 | Next, his follow-up emails. Each one shows how many were sent, opened and clicked, so he knows which one brings shoppers back. |
| 0:40 | He opens the first email in a drawer, with the list still behind it. |
| 0:47 | He sets it to go out after thirty minutes, and adds a rule so it only reaches the right shoppers. |
| 0:57 | Last, the email popup. He keeps it optional, and the list counts how many shoppers say no thanks. |
| 1:06 | Now meet Rohan, who's shopping at Leaf & Loom. He adds a lamp to his cart, and the popup asks for his email. |
| 1:16 | He isn't ready to share it, so he closes the popup and keeps browsing. |
| 1:22 | At checkout he types his email, then gets distracted and closes the tab. The plugin marks his cart as abandoned. |
| 1:33 | Thirty minutes later, Karthik's email goes out with a link back to the cart. |
| 1:40 | One click brings everything back, and this time Rohan buys the lamp. |
| 1:46 | Back in the admin, Karthik can search, filter and export every cart from one report. |
| 1:54 | Opening a cart shows the emails it got, the addresses and every item in it. |
| 2:01 | And on the Dashboard, every sale that came back adds to his recovered revenue. |
| 2:09 | Karthik can see which emails bring sales back, and Rohan got his lamp. That's the recovery plugin I designed. |

Total length: 2:23. The lines live in scripts/cart-videos.py; change them there, then run it with --fit and --script again.

To use a recording: put its scene lengths in scripts/dialogue/cart-abandonment-timing.json, then run
`python3 scripts/cart-videos.py cart-abandonment public/assets/videos/cart-abandonment-walkthrough.mp4 --voice RECORDING.m4a`.
