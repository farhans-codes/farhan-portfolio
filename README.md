# Farhan — Portfolio

Muhammed Farhan Sadique Mahi-এর পোর্টফোলিও। সম্পূর্ণ **HTML ও CSS**; React, TypeScript, JavaScript বা npm প্রয়োজন নেই।

## অডিট ও উন্নয়নের পরিকল্পনা

[পূর্ণ পোর্টফোলিও অডিট ও কাজের তালিকা](docs/PORTFOLIO_AUDIT_BN.md) — ২১ সেপ্টেম্বর ২০২৬-এর যাচাই, ভালো দিক, নির্দিষ্ট সমস্যা, অগ্রাধিকার ও পরবর্তী আপডেটের চেকলিস্ট।

## সাইট দেখুন

[Public portfolio](https://muhammedfarhan.is-a.dev/) — এই production address-ই canonical ও social metadata-তে ব্যবহার করা হয়েছে।

`index.html` ডাবলক্লিক করে ব্রাউজারে খুলুন। ছবি, ফন্ট, ডিজাইন ও CV একই ফোল্ডারের `assets/` থেকে লোড হয়। বাইরের ওয়েবসাইটের লিংক খুলতে ইন্টারনেট লাগবে।

চাইলে লোকাল সার্ভারেও চালাতে পারেন:

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

তারপর [localhost:3000](http://localhost:3000) খুলুন। লেখা বা ডিজাইন বদলে ব্রাউজার রিফ্রেশ করুন।

## কোন ফাইলে কী বদলাবেন

- `index.html` — নাম, পরিচিতি, প্রজেক্ট, অভিজ্ঞতা, গবেষণা, যোগাযোগ, পেজ টাইটেল ও শেয়ার মেটাডেটা।
- `styles.css` — রং, ফন্ট, স্পেসিং, লেআউট ও মোবাইলের ডিজাইন। ফাইলের শুরুতে `:root`-এ সাধারণ ডিজাইন টোকেন আছে।
- `assets/images/farhan-portrait-480.webp`, `-768.webp` ও `farhan-portrait.webp` — responsive portrait resources।
- `assets/images/farhan-portrait.png` — ছবির পূর্ণ রেজোলিউশনের কপি।
- `assets/images/ai-limit-status.webp` ও `.png` — প্রজেক্টের screenshot ও fallback।
- `assets/images/social-preview.png` — 1200×630 social share card; Open Graph ও Twitter card metadata-তে production URL দিয়ে যুক্ত।
- `assets/farhan-mahi-cv.pdf` — মালিকের দেওয়া আসল downloadable CV; এই PDF-ই CV-এর source of truth।
- `assets/favicon.svg` — ব্রাউজার ট্যাবের আইকন।

`index.html`, `styles.css` ও `assets/` একসঙ্গে রাখুন। কোনো build ছাড়াই সাইট চলে।

## হোস্টিংয়ের ফাইল

হোস্টিংয়ের জন্য শুধু প্রয়োজনীয় ফাইলগুলো `dist/`-এ কপি করতে:

```sh
sh scripts/build.sh
```

`dist/`-এর ভেতরের ফাইলগুলো স্ট্যাটিক হোস্টে আপলোড করুন। Build প্রতিবার পুরোনো `dist/` পরিষ্কার করে, source ও output যাচাই করে এবং publish package থেকে বড় portrait PNG master বাদ দেয়। সাইটের সব asset path relative, তাই GitHub Pages-এর repository subfolder-এও আলাদা base-path বদলাতে হয় না।

`netlify.toml`-এ এই কপি কমান্ড ও `dist` প্রকাশের সেটিং দেওয়া আছে। `.openai/hosting.json`-ও একই ফোল্ডার ব্যবহার করে। এই স্ক্রিপ্টগুলো নিজে থেকে Git commit, push বা deployment করে না।

## ঐচ্ছিক যাচাই

Python থাকলে source আলাদাভাবে যাচাই করা যায়:

```sh
python3 scripts/check_site.py
```

`sh scripts/build.sh` একই checker source ও generated output—দুই জায়গাতেই চালায় এবং কোনো referenced local asset না থাকলে build বন্ধ করে। Checker local references, section anchors, image labels, metadata ও ব্যক্তিগত project scope যাচাই করে; external URL availability বা browser layout যাচাই করে না।

## CV আপডেট

CV বদলাতে মালিকের অনুমোদিত নতুন PDF দিয়ে `assets/farhan-mahi-cv.pdf` সরাসরি প্রতিস্থাপন করুন। তারপর সব পৃষ্ঠা render করে clipping/overlap দেখুন এবং text selection ও প্রয়োজনীয় link পরীক্ষা করুন।

## Content update checklist

1. Role, date, project বা skill বদলালে `index.html` এবং author-provided PDF-এর তথ্য মিলিয়ে নিন।
2. নতুন CV-এর সব পৃষ্ঠা visually review করুন এবং text/link যাচাই করুন।
3. নতুন local asset বা `srcset` path checker-এ ধরা পড়ছে নিশ্চিত করতে `sh scripts/build.sh` চালান।
4. Production domain বদলালে canonical ও Open Graph/Twitter URL একই address-এ update করুন।

## Journey layout

হিরোর পরের জার্নি ছয়টি অধ্যায়ে সাজানো: পরিচয়ের শুরু → চাকরির অভিজ্ঞতা → ব্যক্তিগত প্রজেক্ট → কাজের ধরন → গবেষণা → যোগাযোগ। শেখার আগ্রহ, জটিল সমস্যা সমাধান ও কাজ ঠিকমতো শেষ করার তাগিদের লেখাগুলো মালিকের দেওয়া উত্তর থেকে এসেছে।

ডেস্কটপে পাশের অধ্যায়-নেভিগেশন, ছোট স্ক্রিনে ওপরের নেভিগেশন ও চাকরির ক্রমানুসারী টাইমলাইন আছে। CSS scroll-driven animation সমর্থন করলে কনটেন্ট ধীরে প্রবেশ করে ও পাশের রেখা অগ্রগতি দেখায়; অন্য ব্রাউজারে সব কনটেন্ট স্বাভাবিকভাবে দৃশ্যমান থাকে। `prefers-reduced-motion` থাকলে অ্যানিমেশন বন্ধ এবং প্রযুক্তির সারি হাতে স্ক্রল করা যায়।

গবেষণার রেফারেন্স: [Brittany Chiang](https://brittanychiang.com/)-এর পরিচয়/অভিজ্ঞতা/কাজের বিন্যাস ও [Bruno Simon](https://bruno-simon.com/)-এর আবিষ্কারভিত্তিক পোর্টফোলিও। নিজস্ব অধ্যায়ভিত্তিক নকশা রাখা হয়েছে; তাঁদের লেখা বা নকশা কপি করা হয়নি। অ্যানিমেশনের রেফারেন্স: [MDN animation-timeline](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline)।

## Published Dart package

[bangladesh_holidays](https://pub.dev/packages/bangladesh_holidays) personal projects-এর দ্বিতীয় প্রধান কাজ। Hero-র নিচের **Published Package** highlight সরাসরি `#bangladesh-holidays`-এ যায়। Project-এ সরকারি সূত্রসহ ২০২৬–২০২৭ সালের bundled data, office rules, offline API এবং প্রকাশিত package-এর case study আছে। Flutter demo-র link ব্যবহার দেখানোর জন্য; package নিজে pure Dart।

Code example-এ Dhaka calendar দিয়ে `[12 April 2027, 19 April 2027)` range-এর ফল **৪ working days**: ১২, ১৩, ১৫ ও ১৮ এপ্রিল। ১৪ এপ্রিল বাংলা নববর্ষ এবং ১৬–১৭ এপ্রিল সাপ্তাহিক ছুটি। End date গণনায় আসে না।

`v0.1.0` ও **160/160 pub points** ১৯ নভেম্বর ২০২৬-এ যাচাই করা হয়েছে; score-এর পাশে তারিখ ও pub.dev analysis link আছে। নতুন release বা score দেখাতে package API/result আবার যাচাই করে version, date ও description একসঙ্গে বদলান। সরকারি snapshot-কে live feed হিসেবে উপস্থাপন করবেন না।

এই update-এ downloadable CV পরিবর্তন করা হয়নি।

## Content sources

Portfolio facts were checked against the supplied two-page CV, connected GitHub profile, repository source and publication records. Employment details reflect the CV supplied on 24 September 2026.

- [GitHub profile](https://github.com/farhans-codes)
- [AI Limit Status](https://github.com/farhans-codes/ai_limit_status): featured **personal** open-source project. Real screenshot from `docs/screenshots/macos-usage-popover.png` in that repository. Independent project, not endorsed by OpenAI or Anthropic.
- [Bangladesh Holidays source](https://github.com/farhans-codes/bangladesh_holidays), [published package](https://pub.dev/packages/bangladesh_holidays), [analysis](https://pub.dev/packages/bangladesh_holidays/score) and [government source ledger](https://github.com/farhans-codes/bangladesh_holidays/blob/main/doc/sources.md): package API, coverage, limitations and publication evidence.
- [Task Manager](https://github.com/farhans-codes/task_manager): Flutter source verifies REST integration, authentication and task status views.
- [Brain tumour classification prototype](https://github.com/farhans-codes/brain_tumor_webapp): Python/Flask/TensorFlow academic project; no patient images or reports are copied into this site.
- [One Ummah](https://ummah.one/): appears **only in employment experience**, as a MaxCode Lab project for IRD Foundation.
- [DeepMedScan](https://doi.org/10.1504/IJAIH.2026.154457): co-authored journal article, 2026.
- [DragonFruitQualityNet](https://arxiv.org/abs/2508.07306): co-authored preprint. The supplied CV says 2026; the authoritative arXiv record says 10 August 2025, so the portfolio uses 2025 while preserving the author-provided CV unchanged.

The downloadable CV is the author-provided two-page PDF supplied on 24 September 2026 and is preserved byte-for-byte.

## Portrait edit

The current portrait was edited with built-in ImageGen on 8 September 2026 from the newly supplied `IMG_20260908_144033288_HDR.jpg`. The room background was replaced with a dark charcoal studio backdrop and the T-shirt with a dark collared overshirt. The edit prioritised the original facial features, hair, full beard and neutral expression; generated lighting and fine texture are not pixel-identical to the source.

The PNG master is `assets/images/farhan-portrait.png`. The website uses 480 × 600, 768 × 960 and native 1122 × 1402 WebP resources through `srcset`; the browser selects a suitable size and no image is enlarged. The project screenshot also has a visually checked WebP resource with the original PNG as fallback.

Final prompt:

```text
Use case: identity-preserve
Asset type: developer portfolio photographic portrait, 4:5 vertical
Input images: Image 1 is the sole edit target and sole identity reference, the supplied original selfie.
Primary request: Edit this exact photograph, preserving this exact person. Change only the room background to a seamless dark charcoal studio backdrop (approximately #101113 with very subtle tonal variation), and the T-shirt to a clean dark charcoal/navy collared overshirt. Tasteful, understated developer portfolio presentation.
Composition/framing: Centered frontal head-and-shoulders portrait, 4:5 vertical. Preserve the same frontal head angle, gaze, neutral expression and body proportions. Include all natural hair with modest headroom and chest/shoulders visible.
Lighting: Natural soft photographic lighting, preserving skin tone and realistic skin texture.
Identity constraints: Preserve the exact face geometry, eyes, nose, lips, cheeks, forehead, eyebrows, ears, skin marks and texture. Preserve the natural voluminous hair and long full beard exactly in shape and character. Keep the face unchanged; do not reconstruct or reinterpret it. No beautification, face slimming, age change, skin smoothing, beard trimming or hair restyling.
Avoid: harsh rim lighting, painterly textures, illustrated or synthetic appearance, exaggerated retouching, accessories, props, logos, text, watermark.
```

## Asset licenses

The self-hosted Geist and Geist Mono fonts use the SIL Open Font License (`assets/fonts/OFL.txt`). The inline SVG icons retain the Lucide/Feather notices in `assets/icons-LICENSE.txt`. The technology marquee uses locally stored Devicon original SVG logos in `assets/icons/`; their MIT notice and pinned source are included in the same license file. GitHub's monochrome mark is displayed in white for the dark theme.

## Portfolio assistant ও Telegram notification

সাইটের chat widget-এর উত্তর আসে Cloudflare Worker (`worker/`) থেকে; তথ্যের উৎস `knowledge/` ফোল্ডার। Site নিজে Vercel-এ চলে।

কেউ সাইট খুললে বা chat করলে মালিকের Telegram-এ notification যায়:

- **Visit:** আনুমানিক শহর ও দেশ (IP থেকে, পুরো IP পাঠানো বা জমা রাখা হয় না), device/OS/browser, কোন সাইট থেকে এসেছে (referrer), ভাষা, timezone, screen size, পাতা ও সময়।
- **Chat:** প্রশ্ন ও bot-এর উত্তর, একই visit নম্বরসহ।

কোনো cookie নেই। একই tab-এ বারবার visit না গোনার জন্য শুধু `sessionStorage`-এ একটা random visit ID থাকে, tab বন্ধ করলে মুছে যায়। Footer ও chat panel-এ বিষয়টি জানানো আছে।

Telegram-এর `TELEGRAM_BOT_TOKEN` ও `TELEGRAM_CHAT_ID` Cloudflare secret হিসেবে থাকে, repo-তে নয়। `wrangler.toml`-এ `NOTIFY_VISITS` বা `NOTIFY_CHATS` `"off"` করে deploy করলে সংশ্লিষ্ট notification বন্ধ হয়।
