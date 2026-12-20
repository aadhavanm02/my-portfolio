# ModernCart walkthrough, voiceover script

Read as yourself, the designer. Times are where each line starts in the video. Repeats and pauses are fine, the best take of each line is kept and the scenes are fitted to your recording.

| Starts | Line |
|---|---|
| 0:00 | Meet Vikram. He runs DNK, a clothing store on WooCommerce. He wants a better cart, and he doesn't write code. |
| 0:09 | He opens ModernCart's settings. Every tab has one job, so he knows where to look. |
| 0:15 | In General, the choices that matter most come first, each with a line explaining it. |
| 0:22 | In Text Label, every line shoppers read is already written. He only changes what doesn't sound like DNK. |
| 0:30 | The cart icon follows shoppers around the store, so it gets a tab of its own. He keeps it at the bottom right. |
| 0:38 | In Styling, every color has a reset button, so trying something bold never feels risky. |
| 0:45 | Now meet Arjun, who's shopping at DNK. He opens the cart before adding anything. |
| 0:51 | Instead of a dead end, it shows him a belt he might like. One click adds it. |
| 0:57 | He adds another, and a bar shows how close he is to free shipping. |
| 1:02 | Below his items, a few suggestions keep him browsing. |
| 1:07 | Shipping, tax and savings are all listed before he pays, so nothing comes as a surprise. |
| 1:14 | Then he remembers a coupon. A quiet link opens into a field, and his code becomes a tag he can remove anytime. |
| 1:22 | One clear button, and he's on his way to checkout. |
| 1:26 | And if Vikram ever wants the cart front and center, he can switch it to a popup. |
| 1:32 | Vikram never wrote a line of code, and Arjun never hit a dead end. That's the ModernCart I designed. |

Total length: 1:41. The lines live in scripts/cart-videos.py; change them there, then run it with --fit and --script again.

To use a recording: put its scene lengths in scripts/dialogue/modern-cart-timing.json, then run
`python3 scripts/cart-videos.py modern-cart public/assets/videos/modern-cart-walkthrough.mp4 --voice RECORDING.m4a`.
