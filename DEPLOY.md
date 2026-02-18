# IT Genie — Deployment Guide

## ✅ TODO List: Publishing as a Live Web App

---

### 🧪 PHASE 1 — Test Locally (Do This First!)

- [ ] **Open the app locally**
  - Double-click `index.html` in Windows Explorer
  - OR drag it into Chrome/Edge/Firefox
  - The app should load fully — no server needed for local testing

- [ ] **Test all 4 modules** — click each one, run through at least one scenario

- [ ] **Test on mobile** — open Chrome DevTools (F12) → Toggle device toolbar (Ctrl+Shift+M) to simulate phone/tablet

- [ ] **Verify all command modals work** — click any "💻 Show Command" button

---

### 🌐 PHASE 2 — Choose Your Hosting Platform

Pick ONE of these options based on your needs:

#### Option A — GitHub Pages (FREE, easiest, no backend needed)
Best for: Internal team training, personal use, public sharing

- [ ] Create a GitHub account at github.com (if you don't have one)
- [ ] Create a new repository (e.g., `it-genie`)
- [ ] Upload all 4 files maintaining folder structure:
  ```
  it-genie/
  ├── index.html
  ├── css/style.css
  ├── js/app.js
  └── js/data.js
  ```
- [ ] Go to repository **Settings → Pages**
- [ ] Under "Source" select **main branch, / (root)**
- [ ] Click Save — your URL will be: `https://[your-username].github.io/it-genie/`
- [ ] Share URL with your team!

**Git commands to deploy:**
```bash
git init
git add .
git commit -m "Initial IT Genie deployment"
git remote add origin https://github.com/[YOUR-USERNAME]/it-genie.git
git push -u origin main
```

---

#### Option B — Netlify (FREE, drag-and-drop, custom domain)
Best for: Easiest deployment with a shareable URL immediately

- [ ] Go to netlify.com → Sign up (free)
- [ ] Click **"Add new site" → "Deploy manually"**
- [ ] Drag the entire `it-genie` folder into the upload box
- [ ] Netlify generates a URL instantly (e.g., `https://mystical-genie-abc123.netlify.app`)
- [ ] Optionally: Go to **Site settings → Domain management** to set a custom subdomain like `it-genie.netlify.app`

---

#### Option C — Vercel (FREE, instant deploy)
Best for: Developers comfortable with CLI

- [ ] Install Node.js (nodejs.org)
- [ ] Run: `npm install -g vercel`
- [ ] Navigate to the `it-genie` folder in terminal
- [ ] Run: `vercel`
- [ ] Follow prompts → your app is live in seconds

---

#### Option D — Company Web Server / IIS / Nginx (Internal Only)
Best for: Corporate intranet, keeping it internal

- [ ] Copy the `it-genie` folder to your web server's root (e.g., `C:\inetpub\wwwroot\it-genie\`)
- [ ] Access at: `http://[SERVER-IP]/it-genie/`
- [ ] No special server config needed — it's pure static HTML/CSS/JS

---

### 📱 PHASE 3 — Make it Mobile-Friendly (Already Done!)

The app is already responsive. To verify:

- [ ] Test on a real iPhone/Android by opening the URL
- [ ] All touch targets (buttons) should be large enough to tap
- [ ] Text should be readable without zooming

---

### 🔒 PHASE 4 — Optional Enhancements Before Publishing

These are nice-to-haves if you want to make it more polished:

- [ ] **Add a favicon** — create a small genie emoji favicon:
  - Use: https://favicon.io/emoji-favicons/ → search "genie"
  - Download the `.ico` file, place in `it-genie/` folder
  - Add to `index.html` `<head>`: `<link rel="icon" href="favicon.ico">`

- [ ] **Add a meta description** (for SEO / link previews):
  ```html
  <meta name="description" content="IT Genie — Interactive network troubleshooting training for Cisco VPN, Firewalls, Meraki, and WiFi">
  <meta property="og:title" content="IT Genie — Your Wish To Fix Is My Command">
  <meta property="og:description" content="Learn network troubleshooting the fun, interactive way">
  ```

- [ ] **Save progress in localStorage** — so users don't lose progress on refresh:
  - Add to `app.js`: `localStorage.setItem('itgenie-state', JSON.stringify(state))`
  - On load: `const saved = JSON.parse(localStorage.getItem('itgenie-state') || '{}')`
  - Merge saved state into initial state

- [ ] **Add more scenarios** — in `js/data.js`, add more entries to each module's `scenarios[]` array following the same structure

- [ ] **Add a search/filter** — if you add many scenarios, a filter by keyword helps navigation

- [ ] **Add a print/export** — let users export a "cheat sheet" of commands as PDF (window.print() with print CSS)

---

### 🔗 PHASE 5 — Share With Your Team

- [ ] Send the URL to your IT team via Slack/Teams/Email
- [ ] Add a link in your IT onboarding documentation
- [ ] Bookmark on shared team browser profile
- [ ] Consider adding a QR code on the office wall linking to it

---

### 📊 PHASE 6 — Optional: Track Usage (Analytics)

If you want to know how many people are using it:

- [ ] Sign up for Google Analytics (analytics.google.com) — free
- [ ] Add their tracking snippet to `<head>` in `index.html`
- [ ] OR use Plausible.io (privacy-friendly, paid) or Umami (self-hosted, free)

---

## 🏗️ File Structure Reference

```
it-genie/
├── index.html          ← Main HTML (screens, layout)
├── css/
│   └── style.css       ← All visual styling (theme, animations, responsive)
├── js/
│   ├── data.js         ← All training content (modules, scenarios, steps, commands)
│   └── app.js          ← Application logic (navigation, scoring, state)
└── DEPLOY.md           ← This file
```

## 💡 Content Customization

To add a new troubleshooting scenario, edit `js/data.js`:

```javascript
// Add to any module's scenarios array:
{
  id: 'vpn-s4',                          // Unique ID
  title: 'My New Scenario',              // Short title
  desc: 'Brief description of the issue', // Shown in list
  steps: [
    {
      q: 'Your question here?',           // The question/decision
      hint: 'Genie hint text here',       // Coaching hint
      commands: [
        { label: 'Show command', code: 'show run\nshow version' }
      ],
      options: [
        {
          text: '✅ This is the right answer',
          correct: true,
          explain: 'Explanation of WHY this is correct and what to do next.'
        },
        {
          text: '❌ This is a wrong path',
          correct: false,
          explain: 'Explanation of the mistake and how to recover.'
        }
      ]
    }
    // Add more steps...
  ],
  resolution: 'Final summary of how this issue gets resolved.'
}
```

---

*IT Genie — Your Wish To Fix Is My Command! 🧞✨*
