# CoreCs.visuals Website

A mobile-first, fast, and smoothly animated portfolio and interactive tool hub for **CoreCs.visuals**. Built with plain HTML, CSS, and vanilla JavaScript — no frameworks, no build step, and ready for Vercel.

## Folder Structure

```text
CoreCS.Visuals/
├── index.html                 # Main landing page and all sections
├── css/
│   └── style.css              # Mobile-first design system, layout, and animations
├── js/
│   ├── config.js              # Your name, contact info, social links, and videos
│   ├── tools.js               # Tool registry ("New This Week" updates from dateAdded)
│   ├── animations.js          # Scroll reveals, hero entrance, and background network
│   └── main.js                # Search, deep-linking, mobile menu, form, and tracking
├── tools/
│   └── dsa-visualizer.html    # Placeholder — replace with your existing tool file
├── assets/
│   ├── demo-poster.svg        # Poster image shown before/without assets/demo.mp4
│   ├── favicon.svg            # Brand icon
│   ├── og-image.png           # 1200x630 social preview image
│   ├── tool-dsa.svg           # DSA Visualizer card thumbnail
│   ├── video-1.svg            # Instagram video card cover 1
│   ├── video-2.svg            # Instagram video card cover 2
│   └── video-3.svg            # Instagram video card cover 3
└── README.md
```

## 1. Add Your Personal Details and Links

Open `js/config.js` and replace the placeholder values:

- `MY_NAME`: Your name (displayed in the About section).
- `PHONE_NUMBER`: Your phone number (shown on the Phone and WhatsApp contact cards).
- `WHATSAPP_NUMBER`: Digits only in international format, no `+`, spaces, or dashes (for example `15551234567`). Used for the floating button, Suggest form, Contact card, and Pro access button.
- `EMAIL`: Your email address.
- `WHATSAPP_CHANNEL_URL`: Your WhatsApp Channel invite URL.
- `INSTAGRAM_URL`: Already set to `https://www.instagram.com/corecs.visuals/`.
- `VIDEOS`: Replace each `url` with a direct Instagram Reel URL, and customize `title`, `caption`, and `thumbnail` anytime.

## 2. Replace the DSA Visualizer Placeholder

Replace `tools/dsa-visualizer.html` with your existing single-file DSA Visualizer HTML file. Both the **Open in Browser** and **Download** buttons already point to this path.

> **Important:** Never place paid **Pro** tool files inside this public repository or folder. Keep Pro files private and link Pro cards to WhatsApp access requests only.

## 3. Add Your Hero Demo Video and Images

- Record a 10–12 second screen recording of a real tool, compress it to MP4 (H.264, muted, under 2–3 MB for mobile loading), save it as `assets/demo.mp4`, and set `DEMO_VIDEO_URL: 'assets/demo.mp4'` in `js/config.js`.
- While `DEMO_VIDEO_URL` is empty, the hero displays `assets/demo-poster.svg` immediately with zero 404 network errors.
- You can also swap `assets/demo-poster.svg`, `assets/tool-dsa.svg`, `assets/video-1.svg`–`video-3.svg`, and `assets/og-image.png` with your own screenshots (keeping the same filenames or updating paths in `index.html`, `js/config.js`, and `js/tools.js`).

## 4. Add a New Tool Every Weekend

Open `js/tools.js` and add one object to the `TOOLS` array:

```js
{
  id: 'my-new-tool',
  name: 'My New Tool',
  description: 'One clear line describing the problem this tool solves.',
  keywords: 'optional extra search words',
  thumbnail: 'assets/my-new-tool.svg',
  badge: 'Free', // or 'Pro'
  openUrl: 'tools/my-new-tool.html',
  downloadUrl: 'tools/my-new-tool.html',
  dateAdded: '2026-12-27' // YYYY-MM-DD
}
```

- Any tool with a `dateAdded` within the last **7 days** automatically appears in the **New This Week** row.
- Every tool automatically receives a direct hash link (`#my-new-tool`) that scrolls to its card and highlights it — ideal for automatic Instagram DMs.

## 5. Connect Analytics (Optional)

`js/main.js` exposes `window.trackClick(toolId, action)`. Replace its body (or listen for the `corecs:track` window event) to forward clicks to Plausible, Umami, Google Analytics, or any tool you choose.

## 6. Deploy on Vercel

1. Push this folder to a GitHub repository.
2. Go to [vercel.com](https://vercel.com), click **Add New Project**, and import the repository.
3. Leave the **Framework Preset** as **Other**, with no build command and output directory `.` (root).
4. Click **Deploy**.
5. When you are ready for a custom domain, open **Project Settings → Domains** in Vercel and connect it. All asset paths are relative, so everything continues to work seamlessly.

## Quality & In-App Browser Notes

- All interactive buttons and links meet the 44px minimum tap target size.
- Inside the Instagram in-app browser, file downloads can sometimes be restricted, so every free tool prominently offers **Open** alongside **Download**, and the Suggest form displays a direct WhatsApp fallback link if automatic tab opening is blocked.
- All scroll animations use `IntersectionObserver` with `transform` and `opacity` only, remain visible if JavaScript fails, and turn off for users who prefer reduced motion.
