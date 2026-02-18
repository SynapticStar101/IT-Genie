# 🧞 IT Genie — Network Troubleshooting Wizard

> **Your Wish To Fix Is My Command!**

An interactive, gamified training tool for IT support teams — teaching real-world network troubleshooting through decision-tree scenarios, CLI commands, XP rewards, and achievements.

[![Deploy to Azure Static Web Apps](https://aka.ms/deploytoazurebutton)](https://portal.azure.com/#create/Microsoft.StaticApp)

---

## ✨ Features

| Feature | Details |
|---------|---------|
| 🔐 **Cisco VPN** | AnyConnect connectivity, split tunnel, VPN drops, cert errors |
| 🛡️ **Cisco Firewall** | ASA/FTD ACLs, NAT/PAT, site-to-site IPSec, packet-tracer |
| 📡 **Meraki** | AP offline, client auth, AutoVPN, dashboard diagnostics |
| 📶 **WiFi** | SSID visibility, RSSI/signal, DHCP, DNS, speed testing |
| 🏆 **XP & Achievements** | 8 unlockable badges, Grand Wizard finale, persistent progress |
| 📲 **PWA** | Installable on desktop & mobile, works fully offline |
| ♿ **Accessible** | ARIA labels, keyboard navigation, focus styles |

---

## 🏗️ Repository Structure

```
it-Genie/
├── .github/
│   └── workflows/
│       └── azure-static-web-apps.yml   ← CI/CD pipeline (auto-deploy on push)
├── css/
│   └── style.css                       ← All styles (dark purple/gold theme, responsive)
├── icons/
│   ├── icon.svg                        ← Vector favicon
│   ├── icon-192.png                    ← PWA icon (generate from SVG — see icons/README.txt)
│   ├── icon-512.png                    ← PWA splash icon
│   └── og-preview.png                  ← Social sharing preview (1200×630)
├── js/
│   ├── app.js                          ← App logic, PWA install, localStorage, service worker
│   └── data.js                         ← All training modules, scenarios, steps, commands
├── index.html                          ← Main HTML (SPA — 6 screens)
├── manifest.json                       ← PWA web app manifest
├── staticwebapp.config.json            ← Azure SWA routing, caching, security headers
├── sw.js                               ← Service worker (cache-first, offline support)
└── README.md                           ← This file
```

---

## 🚀 Deploy to Azure Static Web Apps

### Prerequisites
- [Azure account](https://azure.microsoft.com/free/) (free tier works perfectly)
- [GitHub account](https://github.com) with this repo pushed to it
- No build tools, no Node.js, no package.json — pure static HTML/CSS/JS

---

### Step 1 — Push to GitHub

```bash
# From the it-Genie folder:
git init
git add .
git commit -m "🧞 Initial IT Genie deployment"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/it-Genie.git
git push -u origin main
```

---

### Step 2 — Create Azure Static Web App

**Option A — Azure Portal (recommended for first time):**

1. Go to [portal.azure.com](https://portal.azure.com)
2. Search for **"Static Web Apps"** → Click **Create**
3. Fill in:
   | Field | Value |
   |-------|-------|
   | Subscription | Your Azure subscription |
   | Resource Group | Create new → `rg-it-genie` |
   | Name | `it-genie` |
   | Plan type | **Free** (sufficient for this app) |
   | Region | East US 2 (or closest to your users) |
   | Source | **GitHub** |
   | GitHub Account | Authorize and select your account |
   | Organization | Your GitHub username |
   | Repository | `it-Genie` |
   | Branch | `main` |
   | Build Presets | **Custom** |
   | App location | `/` |
   | Api location | *(leave empty)* |
   | Output location | *(leave empty)* |

4. Click **Review + Create** → **Create**
5. Azure automatically creates the GitHub Actions workflow and deploys

**Option B — Azure CLI:**

```bash
# Install Azure CLI if needed: https://docs.microsoft.com/cli/azure/install-azure-cli
az login

az staticwebapp create \
  --name it-genie \
  --resource-group rg-it-genie \
  --source https://github.com/YOUR-USERNAME/it-Genie \
  --location "eastus2" \
  --branch main \
  --app-location "/" \
  --output-location "" \
  --login-with-github
```

---

### Step 3 — Add GitHub Secret

After Azure creates the Static Web App:

1. In Azure Portal → your Static Web App → **Manage deployment token**
2. Copy the deployment token
3. In GitHub → your repo → **Settings** → **Secrets and variables** → **Actions**
4. Click **New repository secret**:
   - Name: `AZURE_STATIC_WEB_APPS_API_TOKEN`
   - Value: *(paste the token)*
5. Click **Add secret**

> The GitHub Actions workflow (`.github/workflows/azure-static-web-apps.yml`) uses this secret to authenticate deployments.

---

### Step 4 — Verify Deployment

1. Go to **GitHub** → your repo → **Actions** tab
2. Watch the `🧞 Deploy IT Genie to Azure Static Web Apps` workflow
3. On success → your app is live at:
   - `https://[auto-generated-name].azurestaticapps.net`
   - Or your custom domain if configured

---

### Step 5 — Custom Domain (Optional)

1. Azure Portal → Static Web App → **Custom domains** → **+ Add**
2. Enter your domain (e.g., `it-genie.yourcompany.com`)
3. Add the CNAME/TXT record to your DNS provider
4. Azure provisions a free SSL certificate automatically

---

## 🔄 Continuous Deployment

Every push to `main` triggers an automatic deployment:

```bash
# Make a change, then:
git add .
git commit -m "Add new WiFi scenario"
git push

# GitHub Actions auto-deploys to Azure — usually ~2 minutes
```

**Pull Request Previews:** Every PR gets a unique preview URL (e.g., `https://[name]-pr-42.azurestaticapps.net`). Merge or close the PR to destroy the preview.

---

## 📱 PWA — Install on Any Device

The app is a full Progressive Web App:

| Platform | How to Install |
|----------|---------------|
| **Chrome/Edge (Desktop)** | Address bar → install icon → Install |
| **Android Chrome** | Browser menu → "Add to Home Screen" |
| **iOS Safari** | Share button → "Add to Home Screen" |
| **Edge (Mobile)** | Menu → "Add to phone" |

**Offline support:** Once installed, the app works completely offline using the service worker cache. All training content, styles, and JavaScript are cached locally.

---

## ✏️ Adding New Training Content

Edit `js/data.js` to add scenarios. Each scenario follows this structure:

```javascript
{
  id: 'vpn-s4',           // Unique ID within the module
  title: 'Scenario Title',
  desc: 'One-line description shown in the scenario list',
  steps: [
    {
      q: 'Question or decision point?',
      hint: 'Genie coaching hint shown above options',
      commands: [
        { label: 'Button label', code: 'show run\nshow version' }
      ],
      options: [
        {
          text: '✅ The correct answer',
          correct: true,
          explain: 'Why this is right and what to do next.'
        },
        {
          text: '❌ An incorrect path',
          correct: false,
          explain: 'What mistake this represents and how to recover.'
        }
      ]
    }
    // Add more steps...
  ],
  resolution: 'Summary of how this issue is fully resolved.'
}
```

---

## 🔒 Security

The app is configured with production security headers via `staticwebapp.config.json`:

| Header | Value |
|--------|-------|
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` (clickjacking protection) |
| `X-XSS-Protection` | `1; mode=block` |
| `Strict-Transport-Security` | `max-age=31536000` (HTTPS enforced) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Content-Security-Policy` | Allows only `self` + Google Fonts |
| `Permissions-Policy` | Camera, mic, geolocation all denied |

---

## 🧪 Testing Locally

No server required — open `index.html` directly:

```bash
# Option 1: Just double-click index.html in Windows Explorer

# Option 2: Using a local server (recommended for testing service worker):
npx serve .
# Then open: http://localhost:3000

# Option 3: VS Code Live Server extension
# Right-click index.html → Open with Live Server
```

> **Note:** The service worker only activates over HTTPS or localhost. For full PWA testing (offline, install prompt), use the deployed Azure URL or `localhost`.

---

## 📊 Usage Analytics (Optional)

To track how many people use the app, add to `index.html` `<head>`:

```html
<!-- Plausible Analytics (privacy-friendly, no cookies) -->
<script defer data-domain="it-genie.yourcompany.com"
        src="https://plausible.io/js/script.js"></script>
```

Or use Azure Application Insights for deeper telemetry.

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/add-bgp-module`
3. Add your training content in `js/data.js`
4. Test locally
5. Open a PR → Azure creates a preview environment automatically

---

*🧞 IT Genie — Your Wish To Fix Is My Command!*
*Built as a pure static web app · Zero dependencies · Runs anywhere*
