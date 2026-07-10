let isActive = false;
let swaps = {};

// 1. Helper function to escape special characters
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function replaceText(node) {
  if (!isActive || Object.keys(swaps).length === 0) return;

  // Skip scripts, styles, and ALL our highlight classes
  if (node.nodeType === Node.ELEMENT_NODE &&
     (node.tagName === 'SCRIPT' || node.tagName === 'STYLE' ||
      node.classList.contains('madlib-highlight') ||
      node.classList.contains('theme-highlight') ||
      node.classList.contains('censor-stealth'))) {
    return;
  }

  if (node.nodeType === Node.TEXT_NODE) {
    let text = node.nodeValue;
    let newHtml = text;

    for (const [pattern, data] of Object.entries(swaps)) {
      let regex;

      if (data.isDynamicRegex) {
        const startBound = /^\w/.test(pattern) ? '\\b' : '';
        const endBound = /\w$/.test(pattern) ? '\\b' : '';
        regex = new RegExp(`${startBound}(${pattern})${endBound}`, "gi");
      } else {
        // Standard legacy logic for your plain text theme/censor words
        const escaped = escapeRegExp(pattern);
        const startBound = /^\w/.test(pattern) ? '\\b' : '';
        const endBound = /\w$/.test(pattern) ? '\\b' : '';
        regex = new RegExp(`${startBound}(${escaped})${endBound}`, "gi");
      }

      // Your styling logic remains completely unchanged!
      let className = 'theme-highlight';
      if (data.source === 'user') {
        className = 'madlib-highlight';
      } else if (data.source === 'stealth') {
        className = 'censor-stealth';
      }

      newHtml = newHtml.replace(regex, (match) => {
        return `<span class="${className}" data-original="${match}">${data.text}</span>`;
      });
    }

    if (newHtml !== text) {
      const tempSpan = document.createElement('span');
      tempSpan.innerHTML = newHtml;
      node.replaceWith(...tempSpan.childNodes);
    }
  } else {
    node.childNodes.forEach(replaceText);
  }
}

function revertChanges() {
  // Select all three potential classes for cleanup
  const highlights = document.querySelectorAll('.madlib-highlight, .theme-highlight, .censor-stealth');
  highlights.forEach(span => {
    const originalText = span.getAttribute('data-original') || span.textContent;
    span.replaceWith(document.createTextNode(originalText));
  });
  document.body.normalize();
}

async function loadAndApply() {
  try {
    const [themeRes, censorRes] = await Promise.all([
      fetch(chrome.runtime.getURL('themes.json')),
      fetch(chrome.runtime.getURL('censortheme.json'))
    ]);

    const themes = await themeRes.json();
    const censorData = await censorRes.json();

    chrome.storage.local.get([
      'madlibsActive',
      'customSwaps',
      'selectedTheme',
      'censorActive',
      'censorVisibility'
    ], (result) => {
      isActive = result.madlibsActive || false;

      const userSwaps = result.customSwaps || {};
      const themeName = result.selectedTheme || 'cleanMode';
      const themeSwaps = themes[themeName] || {};

      const isCensorActive = result.censorActive !== undefined ? result.censorActive : true;
      const censorVisibility = result.censorVisibility || 'stars';

      swaps = {};

      // Layer 1: Themes
      for (let [find, replace] of Object.entries(themeSwaps)) {
        swaps[find] = { text: replace, source: 'theme' };
      }

      // Layer 2: User
      for (let [find, replace] of Object.entries(userSwaps)) {
        swaps[find] = { text: replace, source: 'user' };
      }

      // Layer 3: Censor
            if (isCensorActive && censorData.words) {
              for (let [find, replace] of Object.entries(censorData.words)) {
                let finalReplace = replace;
                let finalSource = 'theme';

                if (censorVisibility === 'stars') {
                  finalReplace = '*'.repeat(find.length);
                  finalSource = 'stealth';
                } else if (censorVisibility === 'discrete') {
                  finalReplace = replace;
                  finalSource = 'stealth';
                }

                swaps[find] = { text: finalReplace, source: finalSource };
              }
            }

            // Execution Layer: Revert and Apply changes to the DOM
            if (isActive) {
              revertChanges();
              replaceText(document.body);
            } else {
              revertChanges();
            }
          });

        } catch (err) {
          console.error("Error loading files:", err);
        }
      }

// Listeners & Initialization
chrome.storage.onChanged.addListener(() => loadAndApply());
loadAndApply();

const observer = new MutationObserver((mutations) => {
  if (!isActive) return;
  mutations.forEach(mutation => {
    mutation.addedNodes.forEach(node => replaceText(node));
  });
});
observer.observe(document.body, { childList: true, subtree: true });


document.addEventListener('copy', (event) => {
  if (isActive) return;

  // 1. Get the text the user actually highlighted
  const selectedText = window.getSelection().toString();
  if (!selectedText) return;

  let sanitizedText = selectedText;

  // 2. Run that text through every dynamic regex we built in swaps
  for (const [pattern, data] of Object.entries(swaps)) {
    let regex;
    if (data.isDynamicRegex) {
      regex = new RegExp(`(${pattern})`, "gi");
    } else {
      const escaped = escapeRegExp(pattern);
      regex = new RegExp(`\\b(${escaped})\\b`, "gi");
    }

    // Replace the sensitive match with your placeholder text (e.g., [REDACTED])
    sanitizedText = sanitizedText.replace(regex, data.text);
  }

  // 3. Intercept the clipboard and force it to take our sanitized version instead
  if (sanitizedText !== selectedText) {
    event.clipboardData.setData('text/plain', sanitizedText);
    event.preventDefault(); // Prevents the browser from copying the original text
    console.log("Clipboard sanitized safely!");
  }
});
