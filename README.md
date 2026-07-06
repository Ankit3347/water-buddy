<div align="center">

# 💧 Dewy — Your Desktop Water Reminder Buddy

A cute, animated desktop companion that lives on your screen, wanders around doing playful little activities, and pops up every so often to remind you to drink water.

Built with **Electron**.

![platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-blue)
![electron](https://img.shields.io/badge/built%20with-Electron-47848F?logo=electron&logoColor=white)
![license](https://img.shields.io/badge/license-MIT-green)

</div>

---

## ✨ What is Dewy?

Dewy is a small droplet-shaped character that floats on top of your desktop while you work. It's not a browser tab or a website — it's a real background desktop app, so it keeps running and popping up no matter what other application you're using.

- **Roams around** the screen with a little hop-walk, and randomly stops to stretch, spin-jump, bounce a ball, blow bubbles, or nap with a floating "z" — never the same idle animation twice in a row.
- **Checks in on a timer** (default: every 60 minutes) — walks to the middle of the screen, does a real drinking animation with a little cup, then asks *"Did you drink water?"*
  - **Yes** → a happy spin, a burst of hearts and sparkles, and a random thank-you line.
  - **Snooze** → a little droop, then it wanders off and checks back sooner (default: 10 minutes).
- **Fully controllable** — a small settings panel (⚙️) lets you change the reminder interval and snooze time, and test the whole sequence on demand.
- **Hide anytime** — one click (🙈) or from the system tray icon.

## 📸 Preview

*(Add a screenshot or a short screen-recording GIF of Dewy here once you've got one — drag it into this README on GitHub and it'll render automatically.)*

## 🚀 Getting Started

### Requirements

- [Node.js](https://nodejs.org) (LTS version recommended) — includes npm.

### Installation

```bash
git clone https://github.com/<your-username>/dewy-water-buddy.git
cd dewy-water-buddy
npm install
```

### Run it

```bash
npm start
```

Dewy should appear on your screen and start wandering around.

## ⚙️ Configuring Dewy

Once running, click the small ⚙️ icon in the pill above Dewy's head to open settings:

- **Remind me every (minutes)** — how often Dewy checks in on you.
- **Snooze for (minutes)** — how soon Dewy comes back after you hit Snooze.
- **✨ Test Pop-up Now** — preview the full reminder sequence immediately.

You can also click the tray icon for a quick **Hide / Show** toggle and a test trigger.

### Changing Dewy's colors

Open `renderer/style.css` and edit the CSS variables at the top:

```css
--body-main: #7fd8e8;   /* main body color */
--body-shade: #4bb9cf;
--body-dark: #3a9fb5;
--bow: #ff8fa8;          /* bow accessory color */
--bow-dark: #e8677f;
```

Swap in a pink/lavender/mint palette for a completely different look.

## 📦 Building a standalone installer

To package Dewy into a proper installable app (`.exe` on Windows, `.app` on macOS, `.AppImage` on Linux):

```bash
npm run build
```

This uses [electron-builder](https://www.electron.build/) and outputs installers into a `dist/` folder. You can then add Dewy to your system's Startup Apps / Login Items so it launches automatically.

## 🛠️ How it works

- **`main.js`** — the Electron main process. Creates a small, transparent, frameless, always-on-top window that repositions itself as Dewy roams, plus a system tray icon for Hide/Show/Test controls.
- **`preload.js`** — a secure bridge (via `contextBridge`) exposing a small `window.dewyBridge` API to the renderer, so the UI can ask the main process to move the window or toggle visibility without direct Node.js access.
- **`renderer/`** — the actual UI: Dewy's SVG character, all CSS animations (idle activities, walking, drinking, celebrating), and the JavaScript state machine driving the roam → idle → reminder cycle.

## 📁 Project structure

```
dewy-water-buddy/
├── main.js              # Electron main process
├── preload.js           # Secure IPC bridge
├── package.json
├── assets/              # App & tray icons
└── renderer/
    ├── index.html
    ├── style.css
    └── app.js
```

## 🗺️ Roadmap / ideas

- [ ] Persist settings across restarts
- [ ] Daily hydration streak counter
- [ ] More idle activities and character skins
- [ ] Cross-platform packaged releases (GitHub Releases)

Contributions and ideas are welcome — feel free to open an issue or a pull request.

## 📝 License

MIT — do whatever you'd like with it.

## 🙏 Credits

Designed and built by **[Your Name]**, with the character animation, Electron architecture, and this documentation created in collaboration with **[Claude](https://claude.ai)** (Anthropic).

---

<div align="center">
Stay hydrated 💙
</div>
