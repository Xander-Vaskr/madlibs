const powerCheck = document.getElementById('power-check');
const findInput = document.getElementById('find-word');
const replaceInput = document.getElementById('replace-word');
const addBtn = document.getElementById('add-pair');
const wordList = document.getElementById('word-list');

// Load settings and word pairs
chrome.storage.local.get(['madlibsActive', 'customSwaps'], (result) => {
  powerCheck.checked = result.madlibsActive || false;
  const swaps = result.customSwaps || {};
  renderList(swaps);
});

// Save toggle state
powerCheck.addEventListener('change', () => {
  chrome.storage.local.set({ madlibsActive: powerCheck.checked });
});

// Add a new word pair
addBtn.addEventListener('click', () => {
  const find = findInput.value.trim().toLowerCase();
  const replace = replaceInput.value.trim();

  if (find && replace) {
    chrome.storage.local.get(['customSwaps'], (result) => {
      const swaps = result.customSwaps || {};
      swaps[find] = replace;
      chrome.storage.local.set({ customSwaps: swaps }, () => {
        renderList(swaps);
        findInput.value = '';
        replaceInput.value = '';
      });
    });
  }
});

function renderList(swaps) {
  wordList.innerHTML = '';
  for (const [find, replace] of Object.entries(swaps)) {
    const li = document.createElement('li');
    li.innerHTML = `
      <span style="font-size: 12px;"><b>${find}</b> → ${replace}</span>
      <button class="del-btn" data-key="${find}" style="margin-left: 5px; color: red; cursor: pointer;">x</button>
    `;
    wordList.appendChild(li);
  }
}

// Delete a word pair
wordList.addEventListener('click', (e) => {
  if (e.target.classList.contains('del-btn')) {
    const keyToDelete = e.target.getAttribute('data-key');
    chrome.storage.local.get(['customSwaps'], (result) => {
      const swaps = result.customSwaps || {};
      delete swaps[keyToDelete];
      chrome.storage.local.set({ customSwaps: swaps }, () => renderList(swaps));
    });
  }
});

// Load current settings when popup opens
chrome.storage.local.get(['selectedTheme', 'censorActive', 'censorVisibility'], (res) => {
  document.getElementById('themeSelect').value = res.selectedTheme || 'cleanMode';
  document.getElementById('censorToggle').checked = res.censorActive || false;
  document.getElementById('censorVisibility').value = res.censorVisibility || 'discrete';
});

// Save Theme
document.getElementById('themeSelect').addEventListener('change', (e) => {
  chrome.storage.local.set({ selectedTheme: e.target.value });
});

// Unlock Parental Controls
document.getElementById('parentalHeader').addEventListener('dblclick', () => {
  const controls = document.getElementById('parentalControls');
  controls.style.display = controls.style.display === 'none' ? 'block' : 'none';
});

// Save Censor Toggle
document.getElementById('censorToggle').addEventListener('change', (e) => {
  chrome.storage.local.set({ censorActive: e.target.checked });
});

// Save Censor Visibility
document.getElementById('censorVisibility').addEventListener('change', (e) => {
  chrome.storage.local.set({ censorVisibility: e.target.value });
});

async function initPopup() {
  const themeSelect = document.getElementById('themeSelect');

  try {
    // 1. Fetch the themes file
    const response = await fetch(chrome.runtime.getURL('themes.json'));
    const themes = await response.json();

    // 2. Get the keys (cleanMode, pirateMode, fantasyQuest, etc.)
    const themeNames = Object.keys(themes);

    // 3. Generate the options dynamically
    themeNames.forEach(name => {
      const option = document.createElement('option');
      option.value = name;
      // This makes "cleanMode" look like "Clean Mode" in the dropdown
      option.textContent = name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
      themeSelect.appendChild(option);
    });

    // 4. Set the current selected value from storage
    chrome.storage.local.get(['selectedTheme'], (res) => {
      if (res.selectedTheme) {
        themeSelect.value = res.selectedTheme;
      }
    });

  } catch (err) {
    console.error("Failed to load themes for popup:", err);
  }
}

// Handle the theme change saving
document.getElementById('themeSelect').addEventListener('change', (e) => {
  chrome.storage.local.set({ selectedTheme: e.target.value });
});

// Run the setup
initPopup();