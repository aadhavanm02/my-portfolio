# ModernCart walkthrough, voiceover script

Read as yourself, the designer. Times are where each line starts in the video. Repeats and pauses are fine, the best take of each line is kept and the scenes are fitted to your recording.

| Starts | Line |
|---|---|
| 0:00 | Meet Vikram. He runs DNK, a clothing store on WooCommerce. He wants a better cart, and he doesn't write code. |
| 0:11 | He opens ModernCart's settings. Every tab has one job, so he knows where to look. |
| 0:19 | In General, the choices that matter most come first, each with a line explaining it. |
| 0:27 | In Text Label, every line shoppers read is already written. He only changes what doesn't sound like DNK. |
| 0:38 | The floating cart icon stays on screen around the store, so it gets a tab of its own. He keeps it at the bottom right. |
| 0:50 | In Styling, every colour has a reset button, so trying something bold never feels risky. |
| 0:57 | Now meet Arjun, who's shopping at DNK. He opens the cart before adding anything. |
| 1:05 | It's empty, so it suggests a belt he might like. One click adds it. |
| 1:13 | He adds one more item, and a bar shows how close he is to free shipping. |
| 1:21 | Below his items, a few suggestions keep him browsing. |
| 1:25 | Shipping, tax and savings are all listed before he pays, so nothing comes as a surprise. |
| 1:34 | Then he remembers a coupon. A quiet link opens into a field, and his code becomes a tag he can remove anytime. |
| 1:44 | One clear button, and he's on his way to checkout. |
| 1:49 | And if Vikram ever wants the cart in the centre of the page, he can switch it to a popup. |
| 1:57 | Vikram set it all up without code, and Arjun filled his cart without leaving the page. That's the ModernCart I designed. |

Total length: 2:10. The lines live in scripts/cart-videos.py; change them there, then run it with --fit and --script again.

To use a recording: put its scene lengths in scripts/dialogue/modern-cart-timing.json, then run
`python3 scripts/cart-videos.py modern-cart public/assets/videos/modern-cart-walkthrough.mp4 --voice RECORDING.m4a`.
