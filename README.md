# madlibs
Madlibs is a lightweight, front‑end browser extension (built for Firefox) that replaces words live on any website. It’s designed for fun, creativity, accessibility, and optional parental control. All replacements happen client‑side through content scripts, with user‑managed rules stored in JSON.

------Features------
Popup Control Panel

Manage all extension settings from a simple popup UI. Toggle modes, add custom rules, switch themes, or disable the extension entirely.
Custom Word Replacements

Users can define their own word → replacement pairs.
Custom replacements are visually marked with blue background + white text so they’re easy to spot.
Theme Packs

Madlibs includes optional themed word‑replacement sets loaded from themes.json, such as:

    Pirate Mode — “mateys” → “mateys”, “hello” → “ahoy”

    Fantasy Quest Mode — “laptop” → “spellbook”, “email” → “scroll”

Theme replacements appear with red background + white text.

------Censor Mode------

A protected mode (double‑click to unlock) designed for parental control or content filtering.
It uses a predefined JSON dictionary of rude words and their safe replacements.

Censor mode supports multiple display styles:

    Obvious — replacement highlighted with a red background

    Stars — each character replaced with *

    Discrete — silent replacement with no styling

------Global On/Off Switch------

A single toggle disables or re‑enables all word replacements instantly.

------File Structure------

madlibs/
│
├── manifest.json
├── popup.html
├── madlibs.css
├── popup.js
├── madlibs.js
├── pi.js
│
├── themes.json
└── censortheme.json

------How It Works------

Madlibs injects content scripts into every page and scans text nodes for matches based on:

    User‑defined custom rules

    Active theme packs

    Censor mode dictionary

Matched words are replaced in real time and styled according to the active mode.
All logic runs entirely in the browser — no backend, no tracking, no external requests.

------Installation (Firefox)------

    Open about:debugging#/runtime/this-firefox

    Click Load Temporary Add‑on

    Select your manifest.json

    Madlibs will appear in your toolbar

------Privacy------

Madlibs performs all processing locally.
No data leaves the browser.
No analytics, no logging, no external APIs.

------License------
MIT License

Copyright (c) 2026 [Xander-Vaskr]

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


