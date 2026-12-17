<div align="center">

# Anti-Adblock Elite X

**Heuristic anti-adblock & soft-paywall bypass.**

[![Version](https://img.shields.io/badge/version-4.5.0-4361ee?style=flat-square)](https://github.com/M0ofex/Anti-Adblock-KillerX)
[![License](https://img.shields.io/badge/license-MIT-10b981?style=flat-square)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-4cc9f0?style=flat-square)](https://github.com/M0ofex/Anti-Adblock-KillerX/pulls)

[Install Script](https://raw.githubusercontent.com/M0ofex/Anti-Adblock-KillerX/main/AakXScript.user.js) · [Landing Page](https://m0ofex.github.io/AakEliteX/) · [Report Issue](https://github.com/M0ofex/Anti-Adblock-KillerX/issues)

</div>

---

## Quick Start

Complete these steps in order:

1. **Install an Ad Blocker**
   Install [uBlock Origin](https://ublockorigin.com/), [AdGuard](https://adguard.com/), [Adblock Plus](https://adblockplus.org/), or [AdBlock](https://getadblock.com/).

2. **Install a UserScript Manager & AakScript X**
   Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/), then [**install AakScript X**](https://raw.githubusercontent.com/M0ofex/Anti-Adblock-KillerX/main/AakXScript.user.js).

3. **Subscribe to the Filter List**
   Click **Subscribe** on the [Landing Page](https://m0ofex.github.io/AakEliteX/), or paste this URL into your adblocker's custom filter lists:
   ```text
   https://raw.githubusercontent.com/M0ofex/Anti-Adblock-KillerX/main/AakEliteX-filters.txt
   ```

> [!TIP]
> **uBlock Origin** or **AdGuard** is recommended for full `:has()` and `:contains()` filter support.

---

## Features

- **Heuristic Overlay Removal** — Detects fixed anti-adblock modals by behavior, viewport coverage, `z-index`, and Arabic/English keywords.
- **Framework Neutralization** — Stubs `BlockAdBlock` / `FuckAdBlock`, removes Google Funding Choices & Piano overlays, and protects `.adsbox` bait elements.
- **Per-Site Learning** — Automatically remembers detected overlay selectors per domain (or via 1-click **Pick Overlay**) for instant removal on future visits.
- **Stealth Cloaking & Scroll Recovery** — Spoofs `document.referrer`, restores scrolling, and strips blocking classes.

---

## Settings

| Option | What it does |
| :--- | :--- |
| **Enable Protection** | Master on/off switch (the `⚙️` button stays visible so you can re-enable it anytime). |
| **Referrer Spoof** | Sets `document.referrer` to `https://t.co/` for soft-paywall bypasses. |
| **Strict Mode** | Lowers overlay `z-index` threshold, widens keyword matching, and removes `blur` filters. |
| **Debug Logs** | Prints `[Elite X]` diagnostics to the browser DevTools console. |
| **Whitelist Site** | Disables protection on the current domain only. |
| **Pick Overlay / Reset** | Click any missed overlay to hide and remember it for that domain, or reset learned rules. |

---

## Contributing

- **Broken site?** [Open an issue](https://github.com/M0ofex/Anti-Adblock-KillerX/issues) with the URL.
- **New rule?** Submit a PR updating [`AakEliteX-filters.txt`](AakEliteX-filters.txt).

---

<sub>Provided for educational and research purposes only. Licensed under the [MIT License](LICENSE).</sub>
