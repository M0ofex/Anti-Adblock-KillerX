<div align="center">

# 🛡️ Anti-Adblock Elite X

**Advanced heuristic protection against adblock detection and soft paywalls.**

[![Version](https://img.shields.io/badge/Version-4.4.0-4361ee.svg?style=for-the-badge)](https://github.com/M0ofex/Anti-Adblock-KillerX)
[![License](https://img.shields.io/badge/License-MIT-10b981.svg?style=for-the-badge)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-4cc9f0.svg?style=for-the-badge)](https://github.com/M0ofex/Anti-Adblock-KillerX/pulls)

*Dual-layer protection combining a behavioral Userscript engine with a curated Filter Ruleset for clean, uninterrupted browsing.*

</div>

---

## ✨ Key Features

| Feature | Description |
| :--- | :--- |
| 🧠 **Heuristic Engine** | Detects and removes anti-adblock overlays by behavior, fixed positioning, and Arabic/English keywords. |
| 🕵️ **Stealth Cloaking** | Spoofs `document.referrer` and injects common ad-ready bait flags (`canRunAds`, `isAdblockerActive`, `adsAllowed`). |
| 🔓 **Paywall & Scroll Fix** | Restores page scrolling (`overflow: auto`) and removes blocking classes (`no-scroll`, `blocked`, `adblock-active`). |
| ⚙️ **Live Dashboard** | Built-in settings panel (`⚙️`) to toggle **Protection**, **Referrer Spoof**, **Strict Mode**, and **Debug Logs** on-the-fly. |
| ⚡ **Lightweight** | Runs at `document-start` with targeted `MutationObserver` scanning. |

---

## 📥 Installation (2-Step Setup)

For full protection, complete both steps below:

### 1️⃣ Install the Userscript
1. Install a userscript manager: [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. [**Install AakScript X (v4.4.0)**](https://raw.githubusercontent.com/M0ofex/Anti-Adblock-KillerX/main/AakXScript.user.js)

### 2️⃣ Subscribe to the Filter List
- **Automatic Setup:** Open the [Landing Page](https://m0ofex.github.io/AakEliteX/) and click **Subscribe to Filter List**.
- **Manual Setup:** Copy this URL into your adblocker's **Custom Filters / Filter Lists** (recommended with **uBlock Origin** or **AdGuard** for full `:has()` / `:contains()` support):
  ```text
  https://raw.githubusercontent.com/M0ofex/Anti-Adblock-KillerX/main/AakEliteX-filters.txt
  ```

---

## 🛠️ Dashboard Settings (`⚙️`)

Click the **⚙️** button at the bottom-right of any page to configure:

- **Enable Protection** — Master toggle for the script (dashboard stays accessible so you can re-enable it anytime).
- **Referrer Spoof** — Spoofs `document.referrer` to `https://t.co/` for soft-paywall bypasses.
- **Strict Mode** — Lowers the overlay `z-index` threshold, enables broader keyword matching, and removes blur filters on restricted content.
- **Debug Logs** — Prints `[Elite X]` actions to the browser DevTools console.

---

## 🤝 Contributing

Contributions are welcome:
- **Report a site:** [Open an Issue](https://github.com/M0ofex/Anti-Adblock-KillerX/issues) with the URL and screenshot.
- **Add filter rules:** Submit a Pull Request to update [`AakEliteX-filters.txt`](AakEliteX-filters.txt).

---

## ⚖️ Legal Disclaimer

This project is provided for educational and research purposes only. Users are solely responsible for complying with the Terms of Service of the websites they visit.

## 📜 License

Licensed under the [MIT License](LICENSE).
