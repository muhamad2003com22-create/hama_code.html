(function (root) {
  'use strict';

  const APPS = {
    explorer: { id: 'explorer', title: 'This PC', icon: '💻', w: 580, h: 380 },
    recycle: { id: 'recycle', title: 'Recycle Bin', icon: '🗑️', w: 480, h: 330 },
    cmd: { id: 'cmd', title: 'Command Prompt', icon: '⌨️', w: 580, h: 370 },
    notepad: { id: 'notepad', title: 'Notepad', icon: '📝', w: 500, h: 350 },
    calc: { id: 'calc', title: 'Calculator', icon: '🧮', w: 300, h: 420 },
    edge: { id: 'edge', title: 'Microsoft Edge', icon: '🌐', w: 580, h: 380 },
    settings: { id: 'settings', title: 'Settings', icon: '⚙️', w: 660, h: 430 },
    taskmgr: { id: 'taskmgr', title: 'Task Manager', icon: '📊', w: 480, h: 340 },
    paint: { id: 'paint', title: 'Paint', icon: '🎨', w: 560, h: 390 },
    notes: { id: 'notes', title: 'Sticky Notes', icon: '🗒️', w: 360, h: 350 },
    control: { id: 'control', title: 'Control Panel', icon: '🎛️', w: 560, h: 370 },
    run: { id: 'run', title: 'Run', icon: '▶️', w: 380, h: 190 },
    powershell: { id: 'powershell', title: 'Windows PowerShell', icon: '💠', w: 580, h: 370 },
    store: { id: 'store', title: 'Microsoft Store', icon: '🛍️', w: 560, h: 390 },
    minesweeper: { id: 'minesweeper', title: 'Minesweeper', icon: '💣', w: 340, h: 400 },
    snake: { id: 'snake', title: 'Snake Game', icon: '🐍', w: 360, h: 430 },
    photos: { id: 'photos', title: 'Photos', icon: '🖼️', w: 520, h: 380 }
  };

  const WALLPAPERS = {
    classic: { label: 'Windows 10 Hero', className: 'wp-classic' },
    dark: { label: 'Midnight Fluent', className: 'wp-dark' },
    sunset: { label: 'Warm Sunset', className: 'wp-sunset' },
    cyber: { label: 'CodeRek Cyber', className: 'wp-cyber' }
  };

  const CMD_COLORS = {
    '0': '#0c0c0c', '1': '#0037da', '2': '#13a10e', '3': '#3a96dd',
    '4': '#c50f1f', '5': '#881798', '6': '#c19c00', '7': '#cccccc',
    '8': '#767676', '9': '#3b78ff', 'a': '#16c60c', 'b': '#61d6d6',
    'c': '#e74856', 'd': '#b4009e', 'e': '#f9f1a5', 'f': '#f2f2f2'
  };

  const state = {
    initialized: false,
    visible: false,
    notify: null,
    startOpen: false,
    actionOpen: false,
    contextOpen: false,
    wallpaper: 'classic',
    winTheme: 'dark',
    nightLight: false,
    wifiOn: true,
    btOn: false,
    airplaneMode: false,
    brightness: 95,
    volume: 85,
    displayScale: '125% (Recommended)',
    displayRes: '2560 × 1440 (Recommended)',
    displayOrient: 'Landscape',
    settingsPage: 'home',
    settingsSub: 'display',
    settingsQuery: '',
    autoTime: true,
    privacyLoc: true,
    privacyCam: true,
    privacyMic: true,
    updateStatus: "You're up to date — Last checked: Today",
    zCounter: 20,
    activeWinId: null,
    windows: [],
    cmdCwd: 'C:\\Users\\Hama',
    cmdHistory: [],
    cmdTypedHistory: [],
    cmdTypedIdx: -1,
    cmdBg: '#0c0c0c',
    cmdFg: '#cccccc',
    notepadFile: 'welcome.txt',
    notepadFolder: 'Documents',
    calc: { display: '0', prev: null, op: null, fresh: true },
    edgeUrl: 'https://coderek.local/home',
    explorerPath: 'This PC',
    fs: {
      'Desktop': [
        { name: 'Notes.txt', type: 'file', size: '1 KB', content: 'Welcome to Windows 10 inside CodeRek!\nCreated by Hama (@IT_Kurd0).' }
      ],
      'Documents': [
        { name: 'welcome.txt', type: 'file', size: '2 KB', content: 'Windows 10 Pro (Virtual Edition)\nYou can edit and save files here from Notepad or CMD!' },
        { name: 'network-lab.txt', type: 'file', size: '1 KB', content: 'Gateway: 192.168.1.1\nDNS: 8.8.8.8\nSubnet: 255.255.255.0' },
        { name: 'Projects', type: 'folder', size: '--', children: [] }
      ],
      'Downloads': [
        { name: 'CodeRek-Setup.exe', type: 'file', size: '14.2 MB', content: 'Installer package (simulated).' }
      ],
      'Pictures': [
        { name: 'Wallpaper-Hero.png', type: 'file', size: '2.4 MB', content: 'Image preview not available in text mode.' }
      ]
    },
    recycleBin: [
      { name: 'old-draft.txt', type: 'file', size: '1 KB', origin: 'Documents', content: 'Old draft text.' }
    ],
    stickyNotes: [
      { id: 1, text: 'Welcome to Windows 10!\nTry CMD, Paint, Settings, or Win+R.', color: '#fef08a' }
    ],
    psHistory: [],
    photoIndex: 0,
    locked: false
  };

  const STORAGE_KEY = 'coderek_win10_v1';

  function saveWin10State() {
    try {
      if (typeof localStorage === 'undefined') return;
      const payload = {
        wallpaper: state.wallpaper,
        winTheme: state.winTheme,
        nightLight: state.nightLight,
        brightness: state.brightness,
        volume: state.volume,
        displayScale: state.displayScale,
        displayRes: state.displayRes,
        displayOrient: state.displayOrient,
        fs: state.fs,
        recycleBin: state.recycleBin,
        stickyNotes: state.stickyNotes
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function loadWin10State() {
    try {
      if (typeof localStorage === 'undefined') return;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved.wallpaper && WALLPAPERS[saved.wallpaper]) state.wallpaper = saved.wallpaper;
      if (saved.winTheme) state.winTheme = saved.winTheme;
      if (typeof saved.nightLight === 'boolean') state.nightLight = saved.nightLight;
      if (typeof saved.brightness === 'number') state.brightness = saved.brightness;
      if (typeof saved.volume === 'number') state.volume = saved.volume;
      if (saved.displayScale) state.displayScale = saved.displayScale;
      if (saved.displayRes) state.displayRes = saved.displayRes;
      if (saved.displayOrient) state.displayOrient = saved.displayOrient;
      if (saved.fs && typeof saved.fs === 'object') state.fs = saved.fs;
      if (Array.isArray(saved.recycleBin)) state.recycleBin = saved.recycleBin;
      if (Array.isArray(saved.stickyNotes)) state.stickyNotes = saved.stickyNotes;
    } catch (_) {}
  }

  const dom = {};
  let clockTimer = null;

  function toast(msg, type = 'info') {
    if (typeof state.notify === 'function') state.notify(msg, type);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function cacheDom() {
    dom.workspace = document.getElementById('win10-workspace');
    dom.desktop = document.getElementById('win10-desktop');
    dom.iconsLayer = document.getElementById('win10-icons');
    dom.windowsLayer = document.getElementById('win10-windows');
    dom.startBtn = document.getElementById('win10-start-btn');
    dom.startMenu = document.getElementById('win10-start-menu');
    dom.startApps = document.getElementById('win10-start-apps');
    dom.startTiles = document.getElementById('win10-start-tiles');
    dom.searchInput = document.getElementById('win10-search-input');
    dom.taskbarApps = document.getElementById('win10-taskbar-apps');
    dom.clock = document.getElementById('win10-clock');
    dom.date = document.getElementById('win10-date');
    dom.actionBtn = document.getElementById('win10-action-btn');
    dom.actionCenter = document.getElementById('win10-action-center');
    dom.contextMenu = document.getElementById('win10-context-menu');
    dom.nightOverlay = document.getElementById('win10-night-overlay');
    dom.lockScreen = document.getElementById('win10-lock-screen');
    dom.lockClock = document.getElementById('win10-lock-clock');
    dom.lockDate = document.getElementById('win10-lock-date');
    dom.unlockBtn = document.getElementById('win10-unlock-btn');
    dom.lockBtn = document.getElementById('win10-lock-btn');
  }

  function setLocked(locked) {
    state.locked = Boolean(locked);
    if (dom.lockScreen) dom.lockScreen.hidden = !state.locked;
    if (state.locked) {
      toggleStartMenu(false);
      toggleActionCenter(false);
      hideContextMenu();
    }
  }

  function updateClock() {
    if (!dom.clock || !dom.date) return;
    const now = new Date();
    let h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    dom.clock.textContent = `${h}:${m} ${ampm}`;
    dom.date.textContent = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;
    if (dom.lockClock) dom.lockClock.textContent = `${h}:${m}`;
    if (dom.lockDate) dom.lockDate.textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  }

  function applyDesktopAppearance() {
    if (!dom.desktop) return;
    Object.values(WALLPAPERS).forEach((wp) => {
      if (dom.desktop.classList) dom.desktop.classList.remove(wp.className);
    });
    const wp = WALLPAPERS[state.wallpaper] || WALLPAPERS.classic;
    if (dom.desktop.classList) {
      dom.desktop.classList.add(wp.className);
      dom.desktop.classList.toggle('win10-light', state.winTheme === 'light');
    }
    if (dom.nightOverlay) {
      dom.nightOverlay.hidden = !state.nightLight;
    }
    if (dom.desktop.style) {
      dom.desktop.style.filter = `brightness(${Math.max(45, Math.min(100, state.brightness))}%)`;
    }
  }

  function renderDesktopIcons() {
    if (!dom.iconsLayer) return;
    const desktopApps = ['explorer', 'recycle', 'cmd', 'powershell', 'notepad', 'calc', 'paint', 'photos', 'notes', 'edge', 'store', 'settings', 'control', 'taskmgr'];
    dom.iconsLayer.innerHTML = '';
    desktopApps.forEach((appId) => {
      const app = APPS[appId];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'win10-desktop-icon';
      btn.dataset.app = appId;
      btn.innerHTML = `<span class="win10-icon-glyph">${app.icon}</span><span class="win10-icon-label">${escapeHtml(app.title)}</span>`;
      btn.addEventListener('dblclick', () => openApp(appId));
      btn.addEventListener('click', () => {
        dom.iconsLayer.querySelectorAll('.win10-desktop-icon').forEach((el) => el.classList.remove('selected'));
        btn.classList.add('selected');
        if (typeof window !== 'undefined' && window.innerWidth <= 820) {
          openApp(appId);
        }
      });
      dom.iconsLayer.appendChild(btn);
    });
  }

  function renderStartMenu(filter = '') {
    if (!dom.startApps || !dom.startTiles) return;
    const q = filter.trim().toLowerCase();
    const list = Object.values(APPS).filter((a) => !q || a.title.toLowerCase().includes(q));
    dom.startApps.innerHTML = '';
    list.forEach((app) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'win10-start-app';
      item.innerHTML = `<span class="win10-start-app-ico">${app.icon}</span><span>${escapeHtml(app.title)}</span>`;
      item.addEventListener('click', () => {
        openApp(app.id);
        toggleStartMenu(false);
      });
      dom.startApps.appendChild(item);
    });

    const tileIds = ['explorer', 'edge', 'cmd', 'notepad', 'calc', 'settings'];
    dom.startTiles.innerHTML = '';
    tileIds.forEach((id) => {
      const app = APPS[id];
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `win10-tile win10-tile-${id}`;
      tile.innerHTML = `<span class="win10-tile-ico">${app.icon}</span><span class="win10-tile-name">${escapeHtml(app.title)}</span>`;
      tile.addEventListener('click', () => {
        openApp(id);
        toggleStartMenu(false);
      });
      dom.startTiles.appendChild(tile);
    });
  }

  function toggleStartMenu(force) {
    state.startOpen = typeof force === 'boolean' ? force : !state.startOpen;
    if (dom.startMenu) dom.startMenu.hidden = !state.startOpen;
    if (dom.startBtn && dom.startBtn.classList) dom.startBtn.classList.toggle('active', state.startOpen);
    if (state.startOpen) {
      toggleActionCenter(false);
      hideContextMenu();
      renderStartMenu(dom.searchInput ? dom.searchInput.value : '');
    }
  }

  function toggleActionCenter(force) {
    state.actionOpen = typeof force === 'boolean' ? force : !state.actionOpen;
    if (dom.actionCenter) dom.actionCenter.hidden = !state.actionOpen;
    if (dom.actionBtn && dom.actionBtn.classList) dom.actionBtn.classList.toggle('active', state.actionOpen);
    if (state.actionOpen) {
      toggleStartMenu(false);
      hideContextMenu();
      renderActionCenter();
    }
  }

  function renderActionCenter() {
    if (!dom.actionCenter) return;
    dom.actionCenter.innerHTML = `
      <div class="win10-ac-header">
        <span>Action Center</span>
        <span class="win10-ac-badge">Win 10 Pro</span>
      </div>
      <div class="win10-ac-grid">
        <button type="button" class="win10-ac-tile ${state.wifiOn ? 'active' : ''}" data-ac="wifi">📶 Wi-Fi<small>${state.wifiOn ? 'CodeRek-5G' : 'Off'}</small></button>
        <button type="button" class="win10-ac-tile ${state.btOn ? 'active' : ''}" data-ac="bt">🔵 Bluetooth<small>${state.btOn ? 'Ready' : 'Off'}</small></button>
        <button type="button" class="win10-ac-tile ${state.nightLight ? 'active' : ''}" data-ac="night">🌙 Night Light<small>${state.nightLight ? 'On' : 'Off'}</small></button>
        <button type="button" class="win10-ac-tile ${state.winTheme === 'light' ? 'active' : ''}" data-ac="theme">🎨 Light Mode<small>${state.winTheme === 'light' ? 'On' : 'Dark'}</small></button>
      </div>
      <label class="win10-ac-slider">
        <span>☀️ Brightness (${state.brightness}%)</span>
        <input type="range" min="50" max="100" value="${state.brightness}" id="win10-bright-range" />
      </label>
    `;
    dom.actionCenter.querySelectorAll('[data-ac]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.ac;
        if (k === 'wifi') state.wifiOn = !state.wifiOn;
        if (k === 'bt') state.btOn = !state.btOn;
        if (k === 'night') state.nightLight = !state.nightLight;
        if (k === 'theme') state.winTheme = state.winTheme === 'dark' ? 'light' : 'dark';
        applyDesktopAppearance();
        renderActionCenter();
      });
    });
    const range = dom.actionCenter.querySelector('#win10-bright-range');
    if (range) {
      range.addEventListener('input', (e) => {
        state.brightness = Number(e.target.value) || 95;
        applyDesktopAppearance();
      });
    }
  }

  function hideContextMenu() {
    state.contextOpen = false;
    if (dom.contextMenu) dom.contextMenu.hidden = true;
  }

  function showContextMenu(x, y) {
    if (!dom.contextMenu) return;
    state.contextOpen = true;
    dom.contextMenu.hidden = false;
    if (dom.contextMenu.style) {
      dom.contextMenu.style.left = `${Math.max(8, x)}px`;
      dom.contextMenu.style.top = `${Math.max(8, y)}px`;
    }
  }

  function renderTaskbar() {
    if (!dom.taskbarApps) return;
    dom.taskbarApps.innerHTML = '';
    state.windows.forEach((win) => {
      const app = APPS[win.appId];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `win10-tb-app ${state.activeWinId === win.id && !win.minimized ? 'active' : ''}`;
      btn.innerHTML = `<span>${app.icon}</span><span class="win10-tb-title">${escapeHtml(win.title)}</span>`;
      btn.addEventListener('click', () => {
        if (win.minimized) {
          win.minimized = false;
          focusWindow(win.id);
          renderWindows();
        } else if (state.activeWinId === win.id) {
          win.minimized = true;
          state.activeWinId = null;
          renderWindows();
        } else {
          focusWindow(win.id);
          syncWindowFocusStyles();
        }
        renderTaskbar();
      });
      dom.taskbarApps.appendChild(btn);
    });
  }

  function focusWindow(winId) {
    const win = state.windows.find((w) => w.id === winId);
    if (!win) return;
    state.zCounter += 1;
    win.z = state.zCounter;
    win.minimized = false;
    state.activeWinId = winId;
  }

  function syncWindowFocusStyles() {
    if (!dom.windowsLayer) return;
    state.windows.forEach((w) => {
      const el = dom.windowsLayer.querySelector(`[data-win-id="${w.id}"]`);
      if (!el) return;
      if (el.style) el.style.zIndex = String(w.z);
      if (el.classList) el.classList.toggle('active', state.activeWinId === w.id);
    });
  }

  function closeWindow(winId) {
    state.windows = state.windows.filter((w) => w.id !== winId);
    if (state.activeWinId === winId) {
      const top = state.windows[state.windows.length - 1];
      state.activeWinId = top ? top.id : null;
    }
    renderWindows();
    renderTaskbar();
  }

  function openApp(appId, opts = {}) {
    const app = APPS[appId];
    if (!app) return null;

    if (appId === 'notepad' && opts.fileName) {
      state.notepadFile = opts.fileName;
      if (opts.folder) state.notepadFolder = opts.folder;
    }
    if (appId === 'explorer' && opts.path) {
      state.explorerPath = opts.path;
    }

    const existing = state.windows.find((w) => w.appId === appId);
    if (existing) {
      focusWindow(existing.id);
      renderWindows();
      renderTaskbar();
      return existing;
    }

    const offset = (state.windows.length % 5) * 24;
    state.zCounter += 1;
    const win = {
      id: `win_${appId}_${Date.now()}`,
      appId,
      title: app.title,
      x: 56 + offset,
      y: 22 + offset,
      w: app.w,
      h: app.h,
      z: state.zCounter,
      minimized: false,
      maximized: false
    };
    state.windows.push(win);
    state.activeWinId = win.id;
    renderWindows();
    renderTaskbar();
    return win;
  }

  function makeDraggable(titleBar, win) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origX = 0;
    let origY = 0;

    titleBar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || win.maximized) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origX = win.x;
      origY = win.y;
      focusWindow(win.id);
      syncWindowFocusStyles();
      renderTaskbar();
      if (titleBar.setPointerCapture) {
        try { titleBar.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    titleBar.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      win.x = Math.max(0, origX + (e.clientX - startX));
      win.y = Math.max(0, origY + (e.clientY - startY));
      const el = dom.windowsLayer && dom.windowsLayer.querySelector(`[data-win-id="${win.id}"]`);
      if (el && el.style) {
        el.style.left = `${win.x}px`;
        el.style.top = `${win.y}px`;
      }
    });

    titleBar.addEventListener('pointerup', () => {
      dragging = false;
    });
  }

  function makeResizable(handle, win) {
    let resizing = false;
    let startX = 0;
    let startY = 0;
    let origW = 0;
    let origH = 0;

    handle.addEventListener('pointerdown', (e) => {
      if (win.maximized) return;
      e.stopPropagation();
      resizing = true;
      startX = e.clientX;
      startY = e.clientY;
      origW = win.w;
      origH = win.h;
      if (handle.setPointerCapture) {
        try { handle.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    handle.addEventListener('pointermove', (e) => {
      if (!resizing) return;
      win.w = Math.max(260, origW + (e.clientX - startX));
      win.h = Math.max(220, origH + (e.clientY - startY));
      const el = dom.windowsLayer && dom.windowsLayer.querySelector(`[data-win-id="${win.id}"]`);
      if (el && el.style) {
        el.style.width = `${win.w}px`;
        el.style.height = `${win.h}px`;
      }
    });

    handle.addEventListener('pointerup', () => {
      resizing = false;
    });
  }

  /* =========================================================================
   * VIRTUAL FILESYSTEM HELPERS (Shared by Explorer, CMD, Notepad)
   * ========================================================================= */

  function resolveCmdFolderName(cwd) {
    if (cwd === 'C:\\Users\\Hama') return null; // root of user profile
    const prefix = 'C:\\Users\\Hama\\';
    if (cwd.startsWith(prefix)) {
      const sub = cwd.slice(prefix.length).split('\\')[0];
      if (state.fs[sub]) return sub;
    }
    return null;
  }

  function getFolderList(folderName) {
    return state.fs[folderName] || null;
  }

  function refreshOpenExplorers() {
    const expWin = state.windows.find((w) => w.appId === 'explorer' && !w.minimized);
    if (expWin && dom.windowsLayer) {
      const body = dom.windowsLayer.querySelector(`[data-win-id="${expWin.id}"] .win10-win-body`);
      if (body) renderExplorerBody(body);
    }
  }

  /* =========================================================================
   * BUILT-IN WINDOWS 10 APPS
   * ========================================================================= */

  function renderExplorerBody(body) {
    const folders = Object.keys(state.fs);
    const inRoot = state.explorerPath === 'This PC';
    const items = inRoot ? [] : (state.fs[state.explorerPath] || []);

    body.innerHTML = `
      <div class="win10-exp-shell">
        <div class="win10-exp-toolbar">
          <button type="button" class="win10-btn" data-exp-up ${inRoot ? 'disabled' : ''}>↑ Up</button>
          <div class="win10-exp-path">💻 ${escapeHtml(state.explorerPath === 'This PC' ? 'This PC' : 'C:\\Users\\Hama\\' + state.explorerPath)}</div>
          ${!inRoot ? '<button type="button" class="win10-btn accent" data-exp-new>+ Folder</button><button type="button" class="win10-btn" data-exp-newfile>+ File</button>' : ''}
        </div>
        <div class="win10-exp-body">
          <aside class="win10-exp-nav">
            <button type="button" class="win10-exp-nav-item ${inRoot ? 'active' : ''}" data-exp-go="This PC">💻 This PC</button>
            ${folders.map((f) => `<button type="button" class="win10-exp-nav-item ${state.explorerPath === f ? 'active' : ''}" data-exp-go="${escapeHtml(f)}">📁 ${escapeHtml(f)}</button>`).join('')}
          </aside>
          <div class="win10-exp-main">
            ${inRoot ? `
              <div class="win10-exp-section">Folders (${folders.length})</div>
              <div class="win10-exp-grid">
                ${folders.map((f) => `<button type="button" class="win10-exp-item" data-exp-go="${escapeHtml(f)}"><span>📁</span><span>${escapeHtml(f)}</span></button>`).join('')}
              </div>
              <div class="win10-exp-section">Devices and drives (2)</div>
              <div class="win10-exp-drives">
                <div class="win10-drive-card" data-exp-go="Documents">
                  <div class="win10-drive-head">💾 Local Disk (C:)</div>
                  <div class="win10-drive-bar"><span style="width:42%"></span></div>
                  <div class="win10-drive-meta">148 GB free of 256 GB</div>
                </div>
                <div class="win10-drive-card" data-exp-go="Downloads">
                  <div class="win10-drive-head">💿 Data (D:)</div>
                  <div class="win10-drive-bar"><span style="width:18%"></span></div>
                  <div class="win10-drive-meta">410 GB free of 500 GB</div>
                </div>
              </div>
            ` : `
              <div class="win10-exp-list">
                ${items.length === 0 ? '<div class="win10-empty">This folder is empty.</div>' : items.map((it, idx) => `
                  <div class="win10-exp-row">
                    <button type="button" class="win10-exp-file-btn" data-exp-open="${idx}">
                      <span>${it.type === 'folder' ? '📁' : '📄'}</span>
                      <span>${escapeHtml(it.name)}</span>
                      <small>${escapeHtml(it.size)}</small>
                    </button>
                    <button type="button" class="win10-exp-del" data-exp-del="${idx}" title="Move to Recycle Bin">🗑️</button>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-exp-go]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.explorerPath = btn.dataset.expGo;
        renderExplorerBody(body);
      });
    });
    const upBtn = body.querySelector('[data-exp-up]');
    if (upBtn) {
      upBtn.addEventListener('click', () => {
        state.explorerPath = 'This PC';
        renderExplorerBody(body);
      });
    }
    const newBtn = body.querySelector('[data-exp-new]');
    if (newBtn) {
      newBtn.addEventListener('click', () => {
        const list = state.fs[state.explorerPath];
        if (!list) return;
        const n = list.filter((i) => i.name.startsWith('New Folder')).length + 1;
        list.push({ name: n === 1 ? 'New Folder' : `New Folder (${n})`, type: 'folder', size: '--' });
        renderExplorerBody(body);
      });
    }
    const newFileBtn = body.querySelector('[data-exp-newfile]');
    if (newFileBtn) {
      newFileBtn.addEventListener('click', () => {
        const list = state.fs[state.explorerPath];
        if (!list) return;
        const n = list.filter((i) => i.name.startsWith('note')).length + 1;
        const fname = `note-${n}.txt`;
        list.push({ name: fname, type: 'file', size: '1 KB', content: '' });
        renderExplorerBody(body);
      });
    }
    body.querySelectorAll('[data-exp-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = items[Number(btn.dataset.expOpen)];
        if (!item) return;
        if (item.type === 'file' && item.name.endsWith('.txt')) {
          openApp('notepad', { fileName: item.name, folder: state.explorerPath });
        } else if (item.type === 'file' && item.name.endsWith('.png')) {
          const picIdx = (state.fs.Pictures || []).findIndex((p) => p.name === item.name);
          if (picIdx >= 0) state.photoIndex = picIdx;
          openApp('photos');
        } else {
          toast(`Opened ${item.name}`, 'info');
        }
      });
    });
    body.querySelectorAll('[data-exp-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.expDel);
        const [removed] = items.splice(idx, 1);
        if (removed) {
          state.recycleBin.push({ ...removed, origin: state.explorerPath });
          renderExplorerBody(body);
        }
      });
    });
  }

  function renderRecycleBody(body) {
    body.innerHTML = `
      <div class="win10-exp-shell">
        <div class="win10-exp-toolbar">
          <span>🗑️ Recycle Bin (${state.recycleBin.length} items)</span>
          <button type="button" class="win10-btn danger" data-rb-empty ${state.recycleBin.length === 0 ? 'disabled' : ''}>Empty Recycle Bin</button>
        </div>
        <div class="win10-exp-list" style="padding:10px">
          ${state.recycleBin.length === 0 ? '<div class="win10-empty">Recycle Bin is empty.</div>' : state.recycleBin.map((it, idx) => `
            <div class="win10-exp-row">
              <div class="win10-exp-file-btn">
                <span>${it.type === 'folder' ? '📁' : '📄'}</span>
                <span>${escapeHtml(it.name)}</span>
                <small>from ${escapeHtml(it.origin || 'Documents')}</small>
              </div>
              <button type="button" class="win10-btn accent" data-rb-restore="${idx}">Restore</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    const emptyBtn = body.querySelector('[data-rb-empty]');
    if (emptyBtn) {
      emptyBtn.addEventListener('click', () => {
        state.recycleBin = [];
        renderRecycleBody(body);
      });
    }
    body.querySelectorAll('[data-rb-restore]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.rbRestore);
        const [item] = state.recycleBin.splice(idx, 1);
        if (item) {
          const target = state.fs[item.origin] || state.fs.Documents;
          target.push({ name: item.name, type: item.type, size: item.size, content: item.content });
          renderRecycleBody(body);
          refreshOpenExplorers();
        }
      });
    });
  }

  function executeCmd(raw) {
    const line = String(raw || '').trim();
    if (!line) return '';

    // Support echo text > file.txt
    const redirMatch = line.match(/^echo\s+(.+?)\s*>\s*(\S+)$/i);
    if (redirMatch) {
      const content = redirMatch[1].replace(/^["']|["']$/g, '');
      const fileName = redirMatch[2];
      const folder = resolveCmdFolderName(state.cmdCwd) || 'Documents';
      const list = state.fs[folder];
      const existing = list.find((f) => f.name.toLowerCase() === fileName.toLowerCase() && f.type === 'file');
      if (existing) {
        existing.content = content;
        existing.size = `${Math.max(1, Math.ceil(content.length / 1024))} KB`;
      } else {
        list.push({ name: fileName, type: 'file', size: `${Math.max(1, Math.ceil(content.length / 1024))} KB`, content });
      }
      refreshOpenExplorers();
      return '';
    }

    const parts = line.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').trim();

    if (cmd === 'help') {
      return [
        'For more information on a specific command, type HELP command-name',
        'CD             Displays the name of or changes the current directory.',
        'CLS            Clears the screen.',
        'COLOR          Sets the default console foreground and background colors (e.g. color 0a).',
        'COPY           Copies a file inside the current folder.',
        'DATE           Displays the date.',
        'DEL            Deletes one or more files.',
        'DIR            Displays a list of files and subdirectories in a directory.',
        'ECHO           Displays messages or writes to a file (echo hi > note.txt).',
        'EXIT           Quits the CMD.EXE program.',
        'HOSTNAME       Prints the name of the current host.',
        'IPCONFIG       Displays all current TCP/IP network configuration values.',
        'MKDIR / MD     Creates a directory.',
        'NSLOOKUP       Queries DNS records for a domain.',
        'PING           Sends ICMP Echo Request packets to a host.',
        'REN            Renames a file or directory.',
        'RMDIR / RD     Removes a directory.',
        'START          Starts a Windows 10 app (calc, notepad, explorer, edge, settings).',
        'SYSTEMINFO     Displays machine specific properties and configuration.',
        'TASKKILL       Terminates a running app (e.g. taskkill notepad).',
        'TASKLIST       Displays all currently running tasks.',
        'TIME           Displays the system time.',
        'TRACERT        Traces route to a remote host.',
        'TREE           Graphically displays the directory structure.',
        'TYPE           Displays the contents of a text file.',
        'VER            Displays the Windows version.',
        'WHOAMI         Displays user, group and privileges information.'
      ].join('\n');
    }
    if (cmd === 'ver' || cmd === 'winver') return 'Microsoft Windows [Version 10.0.19045.4651]';
    if (cmd === 'whoami') return arg === '/all' ? 'USER: desktop-coderek\\hama\nSID:  S-1-5-21-1001\nPRIVILEGES: SeDebugPrivilege, SeShutdownPrivilege (Enabled)' : 'desktop-coderek\\hama';
    if (cmd === 'hostname') return 'DESKTOP-CODEREK';
    if (cmd === 'date') return `The current date is: ${new Date().toLocaleDateString()}`;
    if (cmd === 'time') return `The current time is: ${new Date().toLocaleTimeString()}`;
    if (cmd === 'echo') return arg || 'ECHO is on.';
    if (cmd === 'pwd') return state.cmdCwd;

    if (cmd === 'cd' || cmd === 'chdir') {
      if (!arg) return state.cmdCwd;
      if (arg === '\\' || arg === '/' || arg === '~') {
        state.cmdCwd = 'C:\\Users\\Hama';
        return '';
      }
      if (arg === '..') {
        if (state.cmdCwd !== 'C:\\Users\\Hama') {
          state.cmdCwd = 'C:\\Users\\Hama';
        }
        return '';
      }
      const matchFolder = Object.keys(state.fs).find((k) => k.toLowerCase() === arg.toLowerCase());
      if (matchFolder) {
        state.cmdCwd = `C:\\Users\\Hama\\${matchFolder}`;
        return '';
      }
      return 'The system cannot find the path specified.';
    }

    if (cmd === 'dir' || cmd === 'ls') {
      const folderName = resolveCmdFolderName(state.cmdCwd);
      if (!folderName) {
        const rows = Object.keys(state.fs).map((k) => `12/26/2026  06:55 PM    <DIR>          ${k}`);
        return ` Volume in drive C is Windows\n Volume Serial Number is 4A2E-9F10\n\n Directory of ${state.cmdCwd}\n\n` +
          rows.join('\n') + `\n               0 File(s)              0 bytes\n               ${rows.length} Dir(s)  148,210,432,000 bytes free`;
      }
      const items = state.fs[folderName] || [];
      const rows = items.map((it) =>
        it.type === 'folder'
          ? `12/26/2026  06:55 PM    <DIR>          ${it.name}`
          : `12/26/2026  06:55 PM         ${String(it.size).padStart(8)} ${it.name}`
      );
      return ` Directory of ${state.cmdCwd}\n\n` + (rows.length ? rows.join('\n') : '(empty)') +
        `\n               ${items.filter((i) => i.type === 'file').length} File(s)\n               ${items.filter((i) => i.type === 'folder').length} Dir(s)`;
    }

    if (cmd === 'tree') {
      const lines = [state.cmdCwd];
      Object.entries(state.fs).forEach(([folder, items], idx, arr) => {
        const last = idx === arr.length - 1;
        lines.push(`${last ? '└───' : '├───'}${folder}`);
        items.forEach((it, j) => {
          const jLast = j === items.length - 1;
          lines.push(`${last ? '    ' : '│   '}${jLast ? '└───' : '├───'}${it.name}`);
        });
      });
      return lines.join('\n');
    }

    if (cmd === 'mkdir' || cmd === 'md') {
      if (!arg) return 'The syntax of the command is incorrect.';
      const folderName = resolveCmdFolderName(state.cmdCwd);
      if (!folderName) {
        if (!state.fs[arg]) state.fs[arg] = [];
      } else {
        state.fs[folderName].push({ name: arg, type: 'folder', size: '--' });
      }
      refreshOpenExplorers();
      return '';
    }

    if (cmd === 'rmdir' || cmd === 'rd') {
      if (!arg) return 'The syntax of the command is incorrect.';
      const folderName = resolveCmdFolderName(state.cmdCwd);
      if (folderName) {
        const idx = state.fs[folderName].findIndex((i) => i.name.toLowerCase() === arg.toLowerCase() && i.type === 'folder');
        if (idx >= 0) {
          state.fs[folderName].splice(idx, 1);
          refreshOpenExplorers();
          return '';
        }
      }
      return 'The system cannot find the file specified.';
    }

    if (cmd === 'type' || cmd === 'cat') {
      if (!arg) return 'The syntax of the command is incorrect.';
      const folderName = resolveCmdFolderName(state.cmdCwd) || 'Documents';
      const f = (state.fs[folderName] || []).find((i) => i.name.toLowerCase() === arg.toLowerCase() && i.type === 'file');
      if (!f) return 'The system cannot find the file specified.';
      return f.content || '';
    }

    if (cmd === 'del' || cmd === 'erase') {
      if (!arg) return 'The syntax of the command is incorrect.';
      const folderName = resolveCmdFolderName(state.cmdCwd);
      if (!folderName) return 'Access is denied.';
      const idx = state.fs[folderName].findIndex((i) => i.name.toLowerCase() === arg.toLowerCase() && i.type === 'file');
      if (idx < 0) return `Could Not Find ${state.cmdCwd}\\${arg}`;
      const [removed] = state.fs[folderName].splice(idx, 1);
      state.recycleBin.push({ ...removed, origin: folderName });
      refreshOpenExplorers();
      return '';
    }

    if (cmd === 'ren' || cmd === 'rename') {
      const [oldName, newName] = parts.slice(1);
      if (!oldName || !newName) return 'The syntax of the command is incorrect.';
      const folderName = resolveCmdFolderName(state.cmdCwd);
      if (!folderName) return 'Access is denied.';
      const item = state.fs[folderName].find((i) => i.name.toLowerCase() === oldName.toLowerCase());
      if (!item) return 'The system cannot find the file specified.';
      item.name = newName;
      refreshOpenExplorers();
      return '';
    }

    if (cmd === 'copy') {
      const [src, dst] = parts.slice(1);
      if (!src || !dst) return 'The syntax of the command is incorrect.';
      const folderName = resolveCmdFolderName(state.cmdCwd) || 'Documents';
      const item = state.fs[folderName].find((i) => i.name.toLowerCase() === src.toLowerCase() && i.type === 'file');
      if (!item) return 'The system cannot find the file specified.';
      state.fs[folderName].push({ ...item, name: dst });
      refreshOpenExplorers();
      return '        1 file(s) copied.';
    }

    if (cmd === 'color') {
      const code = (arg || '07').toLowerCase();
      if (code.length === 2 && CMD_COLORS[code[0]] && CMD_COLORS[code[1]] && code[0] !== code[1]) {
        state.cmdBg = CMD_COLORS[code[0]];
        state.cmdFg = CMD_COLORS[code[1]];
        return '__COLOR__';
      }
      if (code.length === 1 && CMD_COLORS[code]) {
        state.cmdBg = '#0c0c0c';
        state.cmdFg = CMD_COLORS[code];
        return '__COLOR__';
      }
      return 'Usage: COLOR [bg][fg] (e.g. color 0a for green, color 07 for default)';
    }

    if (cmd === 'ipconfig') {
      const base = [
        'Windows IP Configuration',
        '',
        'Wireless LAN adapter Wi-Fi:',
        `   Connection-specific DNS Suffix  . : coderek.local`,
        `   Media State . . . . . . . . . . . : ${state.wifiOn ? 'Connected' : 'Media disconnected'}`,
        '   IPv4 Address. . . . . . . . . . . : 192.168.1.105',
        '   Subnet Mask . . . . . . . . . . . : 255.255.255.0',
        '   Default Gateway . . . . . . . . . : 192.168.1.1'
      ];
      if (arg.toLowerCase() === '/all') {
        base.push('   Physical Address. . . . . . . . . : 4C-ED-FB-9A-12-88');
        base.push('   DHCP Enabled. . . . . . . . . . . : Yes');
        base.push('   DNS Servers . . . . . . . . . . . : 8.8.8.8');
      }
      return base.join('\n');
    }

    if (cmd === 'ping') {
      if (!state.wifiOn) return 'PING: transmit failed. General failure. (Wi-Fi is Off)';
      const target = arg || '8.8.8.8';
      return [
        `Pinging ${target} with 32 bytes of data:`,
        `Reply from ${target}: bytes=32 time=14ms TTL=56`,
        `Reply from ${target}: bytes=32 time=12ms TTL=56`,
        `Reply from ${target}: bytes=32 time=15ms TTL=56`,
        `Reply from ${target}: bytes=32 time=13ms TTL=56`,
        '',
        `Ping statistics for ${target}:`,
        '    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)'
      ].join('\n');
    }

    if (cmd === 'tracert') {
      if (!state.wifiOn) return 'Unable to resolve target system name (Wi-Fi is Off).';
      const target = arg || '8.8.8.8';
      return [
        `Tracing route to ${target} over a maximum of 30 hops:`,
        '  1     2 ms     1 ms     1 ms  192.168.1.1',
        '  2    11 ms    10 ms    12 ms  10.24.0.1',
        `  3    15 ms    14 ms    14 ms  ${target}`,
        'Trace complete.'
      ].join('\n');
    }

    if (cmd === 'nslookup') {
      const host = arg || 'coderek.local';
      return `Server:  dns.google\nAddress:  8.8.8.8\n\nName:    ${host}\nAddress:  142.250.185.78`;
    }

    if (cmd === 'netstat') {
      return [
        'Active Connections',
        '  Proto  Local Address          Foreign Address        State',
        '  TCP    192.168.1.105:51420    142.250.185.78:443     ESTABLISHED',
        '  TCP    127.0.0.1:8080         0.0.0.0:0              LISTENING'
      ].join('\n');
    }

    if (cmd === 'systeminfo') {
      return [
        'Host Name:                 DESKTOP-CODEREK',
        'OS Name:                   Microsoft Windows 10 Pro',
        'OS Version:                10.0.19045 N/A Build 19045',
        'System Manufacturer:       CodeRek Virtual Studio',
        'Processor(s):              1 Processor(s) Installed (x64)',
        'Total Physical Memory:     16,384 MB',
        'Network Card(s):           1 NIC(s) Installed (CodeRek-5G Wi-Fi)'
      ].join('\n');
    }

    if (cmd === 'tasklist') {
      const rows = state.windows.map((w, i) => `${w.appId}.exe`.padEnd(20) + `${1240 + i * 312}`.padEnd(10) + 'Running');
      return ['Image Name          PID       Status', '=================== ========= =========', ...rows].join('\n');
    }

    if (cmd === 'taskkill') {
      const target = arg.replace(/\.exe$/i, '').toLowerCase();
      const w = state.windows.find((win) => win.appId === target);
      if (!w) return `ERROR: The process "${arg}" not found.`;
      closeWindow(w.id);
      return `SUCCESS: The process "${target}.exe" has been terminated.`;
    }

    if (cmd === 'start' && arg) {
      const target = arg.toLowerCase();
      if (APPS[target]) {
        openApp(target);
        return '';
      }
    }

    if (APPS[cmd]) {
      openApp(cmd);
      return `Launching ${APPS[cmd].title}...`;
    }

    if (cmd === 'cls') return '__CLS__';
    if (cmd === 'exit') return '__EXIT__';
    return `'${parts[0]}' is not recognized as an internal or external command,\noperable program or batch file. Type 'help' for commands.`;
  }

  function renderCmdBody(body, win) {
    if (state.cmdHistory.length === 0) {
      state.cmdHistory.push('Microsoft Windows [Version 10.0.19045.4651]\n(c) Microsoft Corporation. Type "help" for commands.\n');
    }
    body.innerHTML = `
      <div class="win10-cmd-shell" style="background:${state.cmdBg};color:${state.cmdFg}">
        <pre class="win10-cmd-log" id="win10-cmd-log">${escapeHtml(state.cmdHistory.join('\n'))}</pre>
        <form class="win10-cmd-form" id="win10-cmd-form">
          <span class="win10-cmd-prompt" id="win10-cmd-prompt" style="color:${state.cmdFg}">${escapeHtml(state.cmdCwd)}&gt;</span>
          <input type="text" class="win10-cmd-input" id="win10-cmd-input" style="color:${state.cmdFg}" autocomplete="off" spellcheck="false" placeholder="help / dir / cd Documents / color 0a / ping 8.8.8.8" />
        </form>
      </div>
    `;
    const shell = body.querySelector('.win10-cmd-shell');
    const logEl = body.querySelector('#win10-cmd-log');
    const promptEl = body.querySelector('#win10-cmd-prompt');
    const form = body.querySelector('#win10-cmd-form');
    const input = body.querySelector('#win10-cmd-input');

    if (shell && input) {
      shell.addEventListener('click', () => input.focus());
    }
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp' && state.cmdTypedHistory.length > 0) {
          e.preventDefault();
          state.cmdTypedIdx = Math.min(state.cmdTypedHistory.length - 1, state.cmdTypedIdx + 1);
          input.value = state.cmdTypedHistory[state.cmdTypedHistory.length - 1 - state.cmdTypedIdx] || '';
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          state.cmdTypedIdx = Math.max(-1, state.cmdTypedIdx - 1);
          input.value = state.cmdTypedIdx === -1 ? '' : (state.cmdTypedHistory[state.cmdTypedHistory.length - 1 - state.cmdTypedIdx] || '');
        }
      });
    }
    if (form && input) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = input.value;
        if (!val.trim()) return;
        state.cmdTypedHistory.push(val);
        state.cmdTypedIdx = -1;
        const prevCwd = state.cmdCwd;
        const out = executeCmd(val);
        if (out === '__CLS__') {
          state.cmdHistory = [];
        } else if (out === '__EXIT__') {
          closeWindow(win.id);
          return;
        } else if (out === '__COLOR__') {
          state.cmdHistory.push(`${prevCwd}>${val}`);
          if (shell && shell.style) {
            shell.style.background = state.cmdBg;
            shell.style.color = state.cmdFg;
          }
          if (promptEl && promptEl.style) promptEl.style.color = state.cmdFg;
          if (input.style) input.style.color = state.cmdFg;
        } else {
          state.cmdHistory.push(out ? `${prevCwd}>${val}\n${out}` : `${prevCwd}>${val}`);
        }
        if (promptEl) promptEl.textContent = `${state.cmdCwd}>`;
        if (logEl) {
          logEl.textContent = state.cmdHistory.join('\n');
          logEl.scrollTop = logEl.scrollHeight;
        }
        input.value = '';
      });
    }
  }

  function findDocFile(name) {
    for (const folder of Object.values(state.fs)) {
      const f = folder.find((item) => item.name === name && item.type === 'file');
      if (f) return f;
    }
    return null;
  }

  function renderNotepadBody(body) {
    const file = findDocFile(state.notepadFile);
    const initialText = file ? (file.content || '') : '';
    body.innerHTML = `
      <div class="win10-np-shell">
        <div class="win10-np-bar">
          <input type="text" class="win10-np-name-input" id="win10-np-name" value="${escapeHtml(state.notepadFile)}" />
          <div class="win10-np-actions">
            <button type="button" class="win10-btn" data-np-new>New</button>
            <button type="button" class="win10-btn accent" data-np-save>Save</button>
          </div>
        </div>
        <textarea class="win10-np-area" id="win10-np-area" spellcheck="false">${escapeHtml(initialText)}</textarea>
        <div class="win10-np-status" id="win10-np-status">UTF-8 | Windows (CRLF) | ${initialText.length} chars</div>
      </div>
    `;
    const nameInput = body.querySelector('#win10-np-name');
    const area = body.querySelector('#win10-np-area');
    const status = body.querySelector('#win10-np-status');
    if (area && status) {
      area.addEventListener('input', () => {
        status.textContent = `UTF-8 | Windows (CRLF) | ${area.value.length} chars`;
      });
    }
    const newBtn = body.querySelector('[data-np-new]');
    if (newBtn && area) {
      newBtn.addEventListener('click', () => {
        state.notepadFile = `note-${Date.now().toString().slice(-4)}.txt`;
        area.value = '';
        renderNotepadBody(body);
      });
    }
    const saveBtn = body.querySelector('[data-np-save]');
    if (saveBtn && area) {
      saveBtn.addEventListener('click', () => {
        const targetName = (nameInput && nameInput.value.trim()) || state.notepadFile;
        state.notepadFile = targetName;
        const existing = findDocFile(targetName);
        if (existing) {
          existing.content = area.value;
          existing.size = `${Math.max(1, Math.ceil(area.value.length / 1024))} KB`;
        } else {
          const targetFolder = state.fs[state.notepadFolder] || state.fs.Documents;
          targetFolder.push({
            name: targetName,
            type: 'file',
            size: `${Math.max(1, Math.ceil(area.value.length / 1024))} KB`,
            content: area.value
          });
        }
        refreshOpenExplorers();
        toast(`Saved ${targetName} to ${state.notepadFolder}`, 'success');
      });
    }
  }

  function pressCalcKey(key) {
    const c = state.calc;
    if (key === 'C') {
      c.display = '0'; c.prev = null; c.op = null; c.fresh = true;
      return;
    }
    if (key === 'CE') {
      c.display = '0'; c.fresh = true;
      return;
    }
    if (key === 'DEL') {
      c.display = c.display.length > 1 ? c.display.slice(0, -1) : '0';
      return;
    }
    if (/^[0-9.]$/.test(key)) {
      if (c.fresh) {
        c.display = key === '.' ? '0.' : key;
        c.fresh = false;
      } else if (!(key === '.' && c.display.includes('.'))) {
        c.display += key;
      }
      return;
    }
    const current = parseFloat(c.display);
    if (['+', '-', '*', '/'].includes(key)) {
      if (c.prev !== null && c.op && !c.fresh) {
        c.prev = computeCalc(c.prev, current, c.op);
        c.display = String(c.prev);
      } else {
        c.prev = current;
      }
      c.op = key;
      c.fresh = true;
      return;
    }
    if (key === '=' && c.prev !== null && c.op) {
      const res = computeCalc(c.prev, current, c.op);
      c.display = String(res);
      c.prev = null;
      c.op = null;
      c.fresh = true;
    }
  }

  function computeCalc(a, b, op) {
    if (op === '+') return Number((a + b).toFixed(8));
    if (op === '-') return Number((a - b).toFixed(8));
    if (op === '*') return Number((a * b).toFixed(8));
    if (op === '/') return b === 0 ? 'Error' : Number((a / b).toFixed(8));
    return b;
  }

  function renderCalcBody(body) {
    const keys = [
      'CE', 'C', 'DEL', '/',
      '7', '8', '9', '*',
      '4', '5', '6', '-',
      '1', '2', '3', '+',
      '0', '.', '='
    ];
    body.innerHTML = `
      <div class="win10-calc-shell" tabindex="0">
        <div class="win10-calc-expr">${state.calc.prev !== null ? `${state.calc.prev} ${state.calc.op || ''}` : '&nbsp;'}</div>
        <div class="win10-calc-display" id="win10-calc-display">${escapeHtml(state.calc.display)}</div>
        <div class="win10-calc-grid">
          ${keys.map((k) => `<button type="button" class="win10-calc-key ${k === '=' ? 'eq' : ['+', '-', '*', '/'].includes(k) ? 'op' : ''} ${k === '0' ? 'wide' : ''}" data-calc="${k}">${k === '*' ? '×' : k === '/' ? '÷' : k === 'DEL' ? '⌫' : k}</button>`).join('')}
        </div>
      </div>
    `;
    body.querySelectorAll('[data-calc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pressCalcKey(btn.dataset.calc);
        renderCalcBody(body);
      });
    });
    const shell = body.querySelector('.win10-calc-shell');
    if (shell) {
      shell.addEventListener('keydown', (e) => {
        const map = { Enter: '=', Backspace: 'DEL', Escape: 'C' };
        const k = map[e.key] || e.key;
        if (/^[0-9.+\-*/=]$/.test(k) || k === 'DEL' || k === 'C') {
          e.preventDefault();
          pressCalcKey(k);
          renderCalcBody(body);
        }
      });
    }
  }

  function renderEdgeBody(body) {
    const pages = {
      'https://coderek.local/home': {
        html: `
          <div class="win10-edge-hero">
            <h3>🌐 Microsoft Edge (Windows 10)</h3>
            <p>ئەزموونی ویندۆز ١٠ لە ناو CodeRek — بە خێرایی و ڕووکاری مۆدێرن.</p>
            <div class="win10-edge-cards">
              <button type="button" class="win10-edge-card" data-edge-nav="https://coderek.local/guide">📘 CMD Commands</button>
              <button type="button" class="win10-edge-card" data-edge-nav="https://coderek.local/network">🌐 Network Status</button>
            </div>
          </div>
        `
      },
      'https://coderek.local/guide': {
        html: `
          <div class="win10-edge-hero">
            <h3>📘 Useful Windows 10 CMD Commands</h3>
            <ul class="win10-edge-list">
              <li><code>dir</code> / <code>cd Documents</code> / <code>tree</code> — Browse folders</li>
              <li><code>echo Hello &gt; test.txt</code> / <code>type test.txt</code> — Create &amp; read files</li>
              <li><code>color 0a</code> — Switch CMD to hacker green</li>
              <li><code>ipconfig /all</code> / <code>ping</code> / <code>tracert</code> — Network tools</li>
            </ul>
          </div>
        `
      },
      'https://coderek.local/network': {
        html: `
          <div class="win10-edge-hero">
            <h3>📡 Connection: ${state.wifiOn ? 'Connected (CodeRek-5G)' : 'Disconnected'}</h3>
            <p>IPv4: 192.168.1.105 • Gateway: 192.168.1.1 • DNS: 8.8.8.8</p>
          </div>
        `
      }
    };
    const page = pages[state.edgeUrl] || {
      html: `<div class="win10-edge-hero"><h3>🔎 ${escapeHtml(state.edgeUrl)}</h3><p>Simulated offline browser view inside Windows 10.</p></div>`
    };
    body.innerHTML = `
      <div class="win10-edge-shell">
        <form class="win10-edge-bar" id="win10-edge-form">
          <button type="button" class="win10-btn" data-edge-nav="https://coderek.local/home">🏠</button>
          <input type="text" class="win10-edge-url" id="win10-edge-url" value="${escapeHtml(state.edgeUrl)}" />
          <button type="submit" class="win10-btn accent">Go</button>
        </form>
        <div class="win10-edge-page">${page.html}</div>
      </div>
    `;
    const form = body.querySelector('#win10-edge-form');
    const urlInput = body.querySelector('#win10-edge-url');
    if (form && urlInput) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        state.edgeUrl = urlInput.value.trim() || 'https://coderek.local/home';
        renderEdgeBody(body);
      });
    }
    body.querySelectorAll('[data-edge-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.edgeUrl = btn.dataset.edgeNav;
        renderEdgeBody(body);
      });
    });
  }

  function renderSettingsBody(body) {
    const categories = [
      { id: 'system', icon: '💻', title: 'System', sub: 'Display, notifications, apps, power', defaultSub: 'display' },
      { id: 'devices', icon: '⌨️', title: 'Devices', sub: 'Bluetooth, printers, mouse', defaultSub: 'bluetooth' },
      { id: 'network', icon: '🌐', title: 'Network & Internet', sub: 'Wi-Fi, airplane mode, VPN', defaultSub: 'wifi' },
      { id: 'personalization', icon: '🖌️', title: 'Personalization', sub: 'Background, lock screen, colors', defaultSub: 'background' },
      { id: 'accounts', icon: '👤', title: 'Accounts', sub: 'Your accounts, email, sync, work, family', defaultSub: 'info' },
      { id: 'time', icon: '🕒', title: 'Time & Language', sub: 'Speech, region, date', defaultSub: 'datetime' },
      { id: 'ease', icon: '♿', title: 'Ease of Access', sub: 'Narrator, magnifier, high contrast', defaultSub: 'display_ease' },
      { id: 'privacy', icon: '🔒', title: 'Privacy', sub: 'Location, camera', defaultSub: 'general' },
      { id: 'update', icon: '🔄', title: 'Update & Security', sub: 'Windows Update, recovery, backup', defaultSub: 'winupdate' }
    ];

    const subMenus = {
      system: [
        { id: 'display', icon: '🖥️', label: 'Display' },
        { id: 'sound', icon: '🔊', label: 'Sound' },
        { id: 'power', icon: '🔋', label: 'Power & sleep' },
        { id: 'storage', icon: '💾', label: 'Storage' },
        { id: 'about', icon: 'ℹ️', label: 'About' }
      ],
      devices: [
        { id: 'bluetooth', icon: '🔵', label: 'Bluetooth & other devices' }
      ],
      network: [
        { id: 'wifi', icon: '📶', label: 'Wi-Fi' },
        { id: 'airplane', icon: '✈️', label: 'Airplane mode' }
      ],
      personalization: [
        { id: 'background', icon: '🖼️', label: 'Background' },
        { id: 'colors', icon: '🎨', label: 'Colors' }
      ],
      accounts: [
        { id: 'info', icon: '👤', label: 'Your info' }
      ],
      time: [
        { id: 'datetime', icon: '🕒', label: 'Date & time' }
      ],
      ease: [
        { id: 'display_ease', icon: '👁️', label: 'Display & contrast' }
      ],
      privacy: [
        { id: 'general', icon: '🔒', label: 'App permissions' }
      ],
      update: [
        { id: 'winupdate', icon: '🔄', label: 'Windows Update' }
      ]
    };

    const q = state.settingsQuery.trim().toLowerCase();

    if (state.settingsPage === 'home') {
      const filtered = categories.filter((c) => !q || c.title.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q));
      body.innerHTML = `
        <div class="win10-ms-home">
          <h2 class="win10-ms-title">Windows Settings</h2>
          <div class="win10-ms-search-wrap">
            <input type="text" class="win10-ms-search" id="win10-set-search" value="${escapeHtml(state.settingsQuery)}" placeholder="Find a setting" />
            <span class="win10-ms-search-ico">🔍</span>
          </div>
          <div class="win10-ms-grid">
            ${filtered.map((c) => `
              <button type="button" class="win10-ms-card" data-set-cat="${c.id}" data-set-sub="${c.defaultSub}">
                <div class="win10-ms-card-ico">${c.icon}</div>
                <div class="win10-ms-card-title">${escapeHtml(c.title)}</div>
                <div class="win10-ms-card-sub">${escapeHtml(c.sub)}</div>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else {
      const cat = categories.find((c) => c.id === state.settingsPage) || categories[0];
      const subs = subMenus[cat.id] || [];
      let detailHtml = '';

      if (state.settingsSub === 'display') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Display</h2>
          <h4 class="win10-ms-sub-h4">Scale and layout</h4>
          <label class="win10-ms-field">
            <span>Change the size of text, apps, and other items</span>
            <select id="set-scale" class="win10-ms-select">
              ${['100%', '125% (Recommended)', '150%', '175%'].map((v) => `<option ${state.displayScale === v ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </label>
          <label class="win10-ms-field">
            <span>Display resolution</span>
            <select id="set-res" class="win10-ms-select">
              ${['2560 × 1440 (Recommended)', '1920 × 1080', '1600 × 900', '1366 × 768'].map((v) => `<option ${state.displayRes === v ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </label>
          <label class="win10-ms-field">
            <span>Display orientation</span>
            <select id="set-orient" class="win10-ms-select">
              ${['Landscape', 'Portrait', 'Landscape (flipped)'].map((v) => `<option ${state.displayOrient === v ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </label>
          <h4 class="win10-ms-sub-h4">Brightness and color</h4>
          <label class="win10-ms-field">
            <span>Change brightness (${state.brightness}%)</span>
            <input type="range" min="50" max="100" value="${state.brightness}" id="set-bright" />
          </label>
          <label class="win10-ms-toggle">
            <input type="checkbox" id="set-night" ${state.nightLight ? 'checked' : ''} />
            <span>Night light</span>
          </label>
        `;
      } else if (state.settingsSub === 'sound') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Sound</h2>
          <label class="win10-ms-field">
            <span>Master volume (${state.volume}%)</span>
            <input type="range" min="0" max="100" value="${state.volume}" id="set-vol" />
          </label>
          <div class="win10-about-card">Output device: Speakers (Realtek High Definition Audio)</div>
        `;
      } else if (state.settingsSub === 'power') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Power &amp; sleep</h2>
          <div class="win10-about-card">
            <div><strong>Screen:</strong> Turn off after 10 minutes</div>
            <div><strong>Sleep:</strong> PC goes to sleep after 30 minutes</div>
          </div>
        `;
      } else if (state.settingsSub === 'storage') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Storage</h2>
          <div class="win10-drive-card" style="margin-bottom:10px">
            <div class="win10-drive-head">💾 Local Disk (C:) — 108 GB used of 256 GB</div>
            <div class="win10-drive-bar"><span style="width:42%"></span></div>
            <div class="win10-drive-meta">148 GB free</div>
          </div>
        `;
      } else if (state.settingsSub === 'about') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">About</h2>
          <div class="win10-about-card">
            <div><strong>Device name:</strong> DESKTOP-CODEREK</div>
            <div><strong>Processor:</strong> Virtual x64 Studio CPU @ 3.60GHz</div>
            <div><strong>Installed RAM:</strong> 16.0 GB</div>
            <div><strong>Edition:</strong> Windows 10 Pro</div>
            <div><strong>Version:</strong> 22H2 (OS build 19045.4651)</div>
          </div>
        `;
      } else if (state.settingsSub === 'bluetooth') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Bluetooth &amp; other devices</h2>
          <label class="win10-ms-toggle">
            <input type="checkbox" id="set-bt" ${state.btOn ? 'checked' : ''} />
            <span>Bluetooth (${state.btOn ? 'On' : 'Off'})</span>
          </label>
          <div class="win10-about-card" style="margin-top:10px">
            <div>🖱️ HID-compliant mouse — Connected</div>
            <div>⌨️ Standard PS/2 Keyboard — Connected</div>
          </div>
        `;
      } else if (state.settingsSub === 'wifi' || state.settingsSub === 'airplane') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">${state.settingsSub === 'wifi' ? 'Wi-Fi' : 'Airplane mode'}</h2>
          <label class="win10-ms-toggle">
            <input type="checkbox" id="set-wifi" ${state.wifiOn ? 'checked' : ''} />
            <span>Wi-Fi (${state.wifiOn ? 'Connected: CodeRek-5G' : 'Off'})</span>
          </label>
          <label class="win10-ms-toggle" style="margin-top:8px">
            <input type="checkbox" id="set-plane" ${state.airplaneMode ? 'checked' : ''} />
            <span>Airplane mode</span>
          </label>
        `;
      } else if (state.settingsSub === 'background' || state.settingsSub === 'colors') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">${state.settingsSub === 'background' ? 'Background' : 'Colors'}</h2>
          <h4 class="win10-ms-sub-h4">Choose your picture</h4>
          <div class="win10-wp-grid">
            ${Object.entries(WALLPAPERS).map(([id, wp]) => `
              <button type="button" class="win10-wp-chip ${state.wallpaper === id ? 'active' : ''}" data-wp="${id}">${escapeHtml(wp.label)}</button>
            `).join('')}
          </div>
          <h4 class="win10-ms-sub-h4" style="margin-top:14px">Choose your color</h4>
          <div class="win10-wp-grid">
            <button type="button" class="win10-wp-chip ${state.winTheme === 'dark' ? 'active' : ''}" data-wtheme="dark">Dark</button>
            <button type="button" class="win10-wp-chip ${state.winTheme === 'light' ? 'active' : ''}" data-wtheme="light">Light</button>
          </div>
        `;
      } else if (state.settingsSub === 'info') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Your info</h2>
          <div class="win10-about-card">
            <div><strong>👤 Hama</strong></div>
            <div>Local Account • Administrator</div>
            <div>Telegram: @IT_Kurd0</div>
          </div>
        `;
      } else if (state.settingsSub === 'datetime') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Date &amp; time</h2>
          <div class="win10-about-card" style="margin-bottom:10px">Current time: ${new Date().toLocaleString()}</div>
          <label class="win10-ms-toggle">
            <input type="checkbox" id="set-autotime" ${state.autoTime ? 'checked' : ''} />
            <span>Set time automatically</span>
          </label>
        `;
      } else if (state.settingsSub === 'display_ease') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Ease of Access</h2>
          <label class="win10-ms-toggle">
            <input type="checkbox" id="set-night" ${state.nightLight ? 'checked' : ''} />
            <span>Warm Night Light filter</span>
          </label>
        `;
      } else if (state.settingsSub === 'general') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Privacy</h2>
          <label class="win10-ms-toggle"><input type="checkbox" id="set-ploc" ${state.privacyLoc ? 'checked' : ''} /><span>Location access</span></label>
          <label class="win10-ms-toggle"><input type="checkbox" id="set-pcam" ${state.privacyCam ? 'checked' : ''} /><span>Camera access</span></label>
          <label class="win10-ms-toggle"><input type="checkbox" id="set-pmic" ${state.privacyMic ? 'checked' : ''} /><span>Microphone access</span></label>
        `;
      } else if (state.settingsSub === 'winupdate') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Windows Update</h2>
          <div class="win10-about-card" style="margin-bottom:10px">✅ ${escapeHtml(state.updateStatus)}</div>
          <button type="button" class="win10-btn accent" id="set-check-upd">Check for updates</button>
        `;
      }

      body.innerHTML = `
        <div class="win10-ms-subshell">
          <aside class="win10-ms-sidebar">
            <button type="button" class="win10-ms-home-btn" id="set-go-home">🏠 Home</button>
            <div class="win10-ms-cat-label">${escapeHtml(cat.title)}</div>
            ${subs.map((s) => `
              <button type="button" class="win10-ms-nav-item ${state.settingsSub === s.id ? 'active' : ''}" data-set-subnav="${s.id}">
                <span>${s.icon}</span><span>${escapeHtml(s.label)}</span>
              </button>
            `).join('')}
          </aside>
          <div class="win10-ms-content">${detailHtml}</div>
        </div>
      `;
    }

    const searchEl = body.querySelector('#win10-set-search');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        state.settingsQuery = e.target.value;
        renderSettingsBody(body);
        const again = body.querySelector('#win10-set-search');
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      });
    }
    body.querySelectorAll('[data-set-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settingsPage = btn.dataset.setCat;
        state.settingsSub = btn.dataset.setSub;
        renderSettingsBody(body);
      });
    });
    const homeBtn = body.querySelector('#set-go-home');
    if (homeBtn) {
      homeBtn.addEventListener('click', () => {
        state.settingsPage = 'home';
        renderSettingsBody(body);
      });
    }
    body.querySelectorAll('[data-set-subnav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settingsSub = btn.dataset.setSubnav;
        renderSettingsBody(body);
      });
    });

    const bindSelect = (id, key) => {
      const el = body.querySelector(id);
      if (el) el.addEventListener('change', (e) => { state[key] = e.target.value; });
    };
    bindSelect('#set-scale', 'displayScale');
    bindSelect('#set-res', 'displayRes');
    bindSelect('#set-orient', 'displayOrient');

    const brightEl = body.querySelector('#set-bright');
    if (brightEl) brightEl.addEventListener('input', (e) => { state.brightness = Number(e.target.value) || 95; applyDesktopAppearance(); renderSettingsBody(body); });
    const volEl = body.querySelector('#set-vol');
    if (volEl) volEl.addEventListener('input', (e) => { state.volume = Number(e.target.value) || 0; renderSettingsBody(body); });
    const nightEl = body.querySelector('#set-night');
    if (nightEl) nightEl.addEventListener('change', (e) => { state.nightLight = e.target.checked; applyDesktopAppearance(); });
    const btEl = body.querySelector('#set-bt');
    if (btEl) btEl.addEventListener('change', (e) => { state.btOn = e.target.checked; renderSettingsBody(body); });
    const wifiEl = body.querySelector('#set-wifi');
    if (wifiEl) wifiEl.addEventListener('change', (e) => { state.wifiOn = e.target.checked; if (e.target.checked) state.airplaneMode = false; renderSettingsBody(body); });
    const planeEl = body.querySelector('#set-plane');
    if (planeEl) planeEl.addEventListener('change', (e) => { state.airplaneMode = e.target.checked; if (e.target.checked) state.wifiOn = false; renderSettingsBody(body); });
    const autoTimeEl = body.querySelector('#set-autotime');
    if (autoTimeEl) autoTimeEl.addEventListener('change', (e) => { state.autoTime = e.target.checked; });
    const updBtn = body.querySelector('#set-check-upd');
    if (updBtn) updBtn.addEventListener('click', () => { state.updateStatus = 'You are up to date — Windows 10 22H2 (Build 19045.4651)'; renderSettingsBody(body); toast('Windows Update: Up to date', 'success'); });

    body.querySelectorAll('[data-wp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.wallpaper = btn.dataset.wp;
        applyDesktopAppearance();
        renderSettingsBody(body);
      });
    });
    body.querySelectorAll('[data-wtheme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.winTheme = btn.dataset.wtheme;
        applyDesktopAppearance();
        renderSettingsBody(body);
      });
    });
  }

  function renderTaskMgrBody(body) {
    body.innerHTML = `
      <div class="win10-tm-shell">
        <div class="win10-tm-head">
          <span>App Name</span>
          <span>CPU</span>
          <span>Memory</span>
          <span>Action</span>
        </div>
        <div class="win10-tm-rows">
          ${state.windows.map((w, i) => `
            <div class="win10-tm-row">
              <span>${APPS[w.appId].icon} ${escapeHtml(w.title)}</span>
              <span>${(1.2 + i * 0.7).toFixed(1)}%</span>
              <span>${32 + i * 18} MB</span>
              <button type="button" class="win10-btn danger" data-tm-kill="${w.id}">End Task</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    body.querySelectorAll('[data-tm-kill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeWindow(btn.dataset.tmKill);
      });
    });
  }

  function renderPaintBody(body) {
    body.innerHTML = `
      <div class="win10-paint-shell">
        <div class="win10-paint-bar">
          <label class="win10-paint-ctrl">Color <input type="color" id="win10-paint-color" value="#38bdf8" /></label>
          <label class="win10-paint-ctrl">Size <input type="range" id="win10-paint-size" min="2" max="24" value="4" /></label>
          <button type="button" class="win10-btn" id="win10-paint-eraser">Eraser</button>
          <button type="button" class="win10-btn danger" id="win10-paint-clear">Clear</button>
          <button type="button" class="win10-btn accent" id="win10-paint-save">Save to Pictures</button>
        </div>
        <div class="win10-paint-canvas-wrap">
          <canvas id="win10-paint-canvas" width="520" height="295"></canvas>
        </div>
      </div>
    `;
    const canvas = body.querySelector('#win10-paint-canvas');
    const colorEl = body.querySelector('#win10-paint-color');
    const sizeEl = body.querySelector('#win10-paint-size');
    const eraserBtn = body.querySelector('#win10-paint-eraser');
    const clearBtn = body.querySelector('#win10-paint-clear');
    const saveBtn = body.querySelector('#win10-paint-save');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let drawing = false;
    let erasing = false;
    const getPos = (e) => {
      const r = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: canvas.width, height: canvas.height };
      return {
        x: ((e.clientX - r.left) * canvas.width) / (r.width || canvas.width),
        y: ((e.clientY - r.top) * canvas.height) / (r.height || canvas.height)
      };
    };
    canvas.addEventListener('pointerdown', (e) => {
      drawing = true;
      const p = getPos(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = getPos(e);
      ctx.lineWidth = Number(sizeEl ? sizeEl.value : 4);
      ctx.lineCap = 'round';
      ctx.strokeStyle = erasing ? '#ffffff' : (colorEl ? colorEl.value : '#000000');
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });
    canvas.addEventListener('pointerup', () => { drawing = false; });
    if (eraserBtn) {
      eraserBtn.addEventListener('click', () => {
        erasing = !erasing;
        eraserBtn.classList.toggle('accent', erasing);
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      });
    }
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const fname = `drawing-${Date.now().toString().slice(-4)}.png`;
        let dataUrl = '';
        try { dataUrl = canvas.toDataURL('image/png'); } catch (_) {}
        state.fs.Pictures.push({ name: fname, type: 'file', size: '48 KB', content: 'PNG image created in Paint.', dataUrl });
        saveWin10State();
        refreshOpenExplorers();
        toast(`Saved ${fname} to Pictures`, 'success');
      });
    }
  }

  function renderNotesBody(body) {
    const colors = ['#fef08a', '#bae6fd', '#bbf7d0', '#fbcfe8'];
    body.innerHTML = `
      <div class="win10-notes-shell">
        <div class="win10-notes-bar">
          <button type="button" class="win10-btn accent" id="win10-note-add">+ New Note</button>
        </div>
        <div class="win10-notes-list">
          ${state.stickyNotes.map((n, idx) => `
            <div class="win10-sticky-card" style="background:${n.color}">
              <div class="win10-sticky-head">
                <span>Note #${idx + 1}</span>
                <button type="button" class="win10-sticky-del" data-note-del="${n.id}">✕</button>
              </div>
              <textarea class="win10-sticky-text" data-note-id="${n.id}">${escapeHtml(n.text)}</textarea>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    const addBtn = body.querySelector('#win10-note-add');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const col = colors[state.stickyNotes.length % colors.length];
        state.stickyNotes.push({ id: Date.now(), text: '', color: col });
        saveWin10State();
        renderNotesBody(body);
      });
    }
    body.querySelectorAll('[data-note-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.noteDel);
        state.stickyNotes = state.stickyNotes.filter((n) => n.id !== id);
        saveWin10State();
        renderNotesBody(body);
      });
    });
    body.querySelectorAll('.win10-sticky-text').forEach((ta) => {
      ta.addEventListener('input', () => {
        const id = Number(ta.dataset.noteId);
        const note = state.stickyNotes.find((n) => n.id === id);
        if (note) {
          note.text = ta.value;
          saveWin10State();
        }
      });
    });
  }

  function renderControlBody(body) {
    const items = [
      { icon: '🛡️', title: 'System and Security', sub: 'View system info & Task Manager', app: 'taskmgr' },
      { icon: '🌐', title: 'Network and Internet', sub: 'View network status & IP', app: 'settings', cat: 'network', subPage: 'wifi' },
      { icon: '🔊', title: 'Hardware and Sound', sub: 'Adjust volume & display', app: 'settings', cat: 'system', subPage: 'sound' },
      { icon: '🎨', title: 'Appearance and Personalization', sub: 'Change wallpaper & theme', app: 'settings', cat: 'personalization', subPage: 'background' },
      { icon: '👤', title: 'User Accounts', sub: 'Manage Hama account', app: 'settings', cat: 'accounts', subPage: 'info' },
      { icon: '🕒', title: 'Clock and Region', sub: 'Date, time & region', app: 'settings', cat: 'time', subPage: 'datetime' }
    ];
    body.innerHTML = `
      <div class="win10-cp-shell">
        <div class="win10-cp-head">Adjust your computer's settings</div>
        <div class="win10-cp-grid">
          ${items.map((it, i) => `
            <button type="button" class="win10-cp-card" data-cp-idx="${i}">
              <span class="win10-cp-ico">${it.icon}</span>
              <div>
                <div class="win10-cp-title">${escapeHtml(it.title)}</div>
                <div class="win10-cp-sub">${escapeHtml(it.sub)}</div>
              </div>
            </button>
          `).join('')}
        </div>
      </div>
    `;
    body.querySelectorAll('[data-cp-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const it = items[Number(btn.dataset.cpIdx)];
        if (!it) return;
        if (it.cat) {
          state.settingsPage = it.cat;
          state.settingsSub = it.subPage;
        }
        openApp(it.app);
      });
    });
  }

  function renderRunBody(body, win) {
    body.innerHTML = `
      <form class="win10-run-shell" id="win10-run-form">
        <div class="win10-run-desc">Type the name of a program, folder, or document, and Windows will open it for you.</div>
        <label class="win10-run-row">
          <span>Open:</span>
          <input type="text" id="win10-run-input" placeholder="cmd, notepad, calc, mspaint, control, ms-settings:" autocomplete="off" />
        </label>
        <div class="win10-run-actions">
          <button type="submit" class="win10-btn accent">OK</button>
          <button type="button" class="win10-btn" id="win10-run-cancel">Cancel</button>
        </div>
      </form>
    `;
    const form = body.querySelector('#win10-run-form');
    const input = body.querySelector('#win10-run-input');
    const cancel = body.querySelector('#win10-run-cancel');
    if (input && input.focus) setTimeout(() => input.focus(), 20);
    if (cancel) cancel.addEventListener('click', () => closeWindow(win.id));
    if (form && input) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = input.value.trim().toLowerCase().replace(/\.exe$/, '');
        const alias = { mspaint: 'paint', 'ms-settings:': 'settings', iexplore: 'edge', 'sticky': 'notes' };
        const target = alias[val] || val;
        if (APPS[target]) {
          closeWindow(win.id);
          openApp(target);
        } else {
          toast(`Windows cannot find '${input.value}'.`, 'error');
        }
      });
    }
  }

  function execPowerShell(raw) {
    const line = String(raw || '').trim();
    if (!line) return '';
    const parts = line.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    if (cmd === 'help' || cmd === 'get-help') {
      return [
        'Windows PowerShell Cmdlets:',
        '  Get-Process (gps)       List running Windows 10 apps',
        '  Get-ChildItem (ls/dir)  List files in current directory',
        '  Get-Date                Display current date and time',
        '  Get-NetIPAddress        Show IPv4 interface details',
        '  Get-ComputerInfo        Display system hardware & OS info',
        '  Test-Connection <host>  Ping a remote host',
        '  Start-Process <app>     Launch an app (calc, notepad, paint)',
        '  Clear-Host (cls)        Clear the PowerShell screen'
      ].join('\n');
    }
    if (cmd === 'clear-host' || cmd === 'cls' || cmd === 'clear') return '__CLS__';
    if (cmd === 'exit') return '__EXIT__';
    if (cmd === 'get-date') return new Date().toString();
    if (cmd === 'write-output' || cmd === 'echo') return arg.replace(/^["']|["']$/g, '');
    if (cmd === 'get-process' || cmd === 'gps') {
      const rows = state.windows.map((w, i) => `${String(1200 + i * 240).padEnd(8)} ${w.appId.padEnd(16)} ${(28 + i * 14)} MB`);
      return ['Id       ProcessName      WS', '--       -----------      --', ...rows].join('\n');
    }
    if (cmd === 'get-childitem' || cmd === 'gci' || cmd === 'dir' || cmd === 'ls') {
      return Object.keys(state.fs).map((f) => `d-----        12/26/2026   7:15 PM                ${f}`).join('\n');
    }
    if (cmd === 'get-netipaddress') {
      return 'InterfaceAlias : Wi-Fi (CodeRek-5G)\nIPAddress      : 192.168.1.105\nPrefixLength   : 24\nDefaultGateway : 192.168.1.1';
    }
    if (cmd === 'get-computerinfo') {
      return 'CsName            : DESKTOP-CODEREK\nOsName            : Microsoft Windows 10 Pro\nOsVersion         : 10.0.19045\nCsTotalPhysicalMemory : 16 GB';
    }
    if (cmd === 'test-connection' || cmd === 'ping') {
      const host = arg || '8.8.8.8';
      return `Source        Destination     IPV4Address      Bytes    Time(ms)\n------        -----------     -----------      -----    --------\nDESKTOP       ${host.padEnd(15)} ${host.padEnd(16)} 32       13`;
    }
    if (cmd === 'start-process' && arg) {
      const t = arg.toLowerCase().replace(/\.exe$/, '');
      if (APPS[t]) { openApp(t); return ''; }
    }
    return `${parts[0]} : The term '${parts[0]}' is not recognized as a cmdlet. Type 'help'.`;
  }

  function renderPowerShellBody(body, win) {
    if (state.psHistory.length === 0) {
      state.psHistory.push('Windows PowerShell\nCopyright (C) Microsoft Corporation. All rights reserved.\nType "help" for cmdlets.\n');
    }
    body.innerHTML = `
      <div class="win10-ps-shell">
        <pre class="win10-cmd-log" id="win10-ps-log">${escapeHtml(state.psHistory.join('\n'))}</pre>
        <form class="win10-cmd-form" id="win10-ps-form">
          <span class="win10-ps-prompt">PS C:\\Users\\Hama&gt;</span>
          <input type="text" class="win10-cmd-input" id="win10-ps-input" autocomplete="off" spellcheck="false" placeholder="Get-Process / Get-Date / Test-Connection 8.8.8.8" />
        </form>
      </div>
    `;
    const shell = body.querySelector('.win10-ps-shell');
    const logEl = body.querySelector('#win10-ps-log');
    const form = body.querySelector('#win10-ps-form');
    const input = body.querySelector('#win10-ps-input');
    if (shell && input) shell.addEventListener('click', () => input.focus());
    if (form && input) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = input.value;
        if (!val.trim()) return;
        const out = execPowerShell(val);
        if (out === '__CLS__') state.psHistory = [];
        else if (out === '__EXIT__') { closeWindow(win.id); return; }
        else state.psHistory.push(out ? `PS C:\\Users\\Hama> ${val}\n${out}` : `PS C:\\Users\\Hama> ${val}`);
        if (logEl) {
          logEl.textContent = state.psHistory.join('\n');
          logEl.scrollTop = logEl.scrollHeight;
        }
        input.value = '';
      });
    }
  }

  function renderStoreBody(body) {
    const items = [
      { id: 'minesweeper', icon: '💣', name: 'Microsoft Minesweeper', cat: 'Classic Puzzle Game', rating: '4.9 ★' },
      { id: 'snake', icon: '🐍', name: 'Retro Snake', cat: 'Arcade Game', rating: '4.8 ★' },
      { id: 'paint', icon: '🎨', name: 'Paint Studio', cat: 'Creativity', rating: '4.7 ★' },
      { id: 'powershell', icon: '💠', name: 'Windows PowerShell', cat: 'Developer Tools', rating: '4.9 ★' }
    ];
    body.innerHTML = `
      <div class="win10-store-shell">
        <div class="win10-store-banner">
          <div>
            <h3>🛍️ Microsoft Store</h3>
            <p>Apps &amp; Games ready to launch inside Windows 10</p>
          </div>
        </div>
        <div class="win10-store-grid">
          ${items.map((it) => `
            <div class="win10-store-card">
              <div class="win10-store-ico">${it.icon}</div>
              <div class="win10-store-info">
                <div class="win10-store-name">${escapeHtml(it.name)}</div>
                <div class="win10-store-cat">${escapeHtml(it.cat)} • ${it.rating}</div>
              </div>
              <button type="button" class="win10-btn accent" data-store-open="${it.id}">Open</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    body.querySelectorAll('[data-store-open]').forEach((btn) => {
      btn.addEventListener('click', () => openApp(btn.dataset.storeOpen));
    });
  }

  function renderMinesweeperBody(body) {
    const size = 8;
    const minesCount = 10;
    let grid = [];
    let gameOver = false;
    let statusText = 'Click to reveal • Right-click to flag';

    function setup() {
      gameOver = false;
      statusText = 'Find all safe squares!';
      grid = Array.from({ length: size * size }, () => ({ mine: false, rev: false, flag: false, adj: 0 }));
      let placed = 0;
      while (placed < minesCount) {
        const idx = Math.floor(Math.random() * grid.length);
        if (!grid[idx].mine) {
          grid[idx].mine = true;
          placed += 1;
        }
      }
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          let count = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < size && nc >= 0 && nc < size && grid[nr * size + nc].mine) count++;
            }
          }
          grid[r * size + c].adj = count;
        }
      }
      draw();
    }

    function reveal(idx) {
      const cell = grid[idx];
      if (!cell || cell.rev || cell.flag || gameOver) return;
      cell.rev = true;
      if (cell.mine) {
        gameOver = true;
        statusText = '💥 Boom! Game Over.';
        grid.forEach((g) => { if (g.mine) g.rev = true; });
        return;
      }
      if (cell.adj === 0) {
        const r = Math.floor(idx / size), c = idx % size;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size) reveal(nr * size + nc);
          }
        }
      }
      const unrevealedSafe = grid.filter((g) => !g.mine && !g.rev).length;
      if (unrevealedSafe === 0) {
        gameOver = true;
        statusText = '🎉 You Win!';
      }
    }

    function draw() {
      body.innerHTML = `
        <div class="win10-msw-shell">
          <div class="win10-msw-top">
            <span>${escapeHtml(statusText)}</span>
            <button type="button" class="win10-btn accent" id="msw-reset">New Game</button>
          </div>
          <div class="win10-msw-grid">
            ${grid.map((cell, idx) => `
              <button type="button" class="win10-msw-cell ${cell.rev ? 'rev' : ''} ${cell.rev && cell.mine ? 'mine' : ''}" data-msw-idx="${idx}">
                ${cell.rev ? (cell.mine ? '💣' : (cell.adj || '')) : (cell.flag ? '🚩' : '')}
              </button>
            `).join('')}
          </div>
        </div>
      `;
      const resetBtn = body.querySelector('#msw-reset');
      if (resetBtn) resetBtn.addEventListener('click', setup);
      body.querySelectorAll('[data-msw-idx]').forEach((btn) => {
        const idx = Number(btn.dataset.mswIdx);
        btn.addEventListener('click', () => { reveal(idx); draw(); });
        btn.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          if (!gameOver && !grid[idx].rev) {
            grid[idx].flag = !grid[idx].flag;
            draw();
          }
        });
      });
    }
    setup();
  }

  function renderSnakeBody(body) {
    body.innerHTML = `
      <div class="win10-snake-shell" tabindex="0">
        <div class="win10-msw-top">
          <span id="snake-score">Score: 0</span>
          <button type="button" class="win10-btn accent" id="snake-restart">Restart</button>
        </div>
        <canvas id="snake-canvas" width="300" height="260"></canvas>
        <div class="win10-snake-dpad">
          <button type="button" data-dir="U">▲</button>
          <div>
            <button type="button" data-dir="L">◀</button>
            <button type="button" data-dir="D">▼</button>
            <button type="button" data-dir="R">▶</button>
          </div>
        </div>
      </div>
    `;
    const shell = body.querySelector('.win10-snake-shell');
    const canvas = body.querySelector('#snake-canvas');
    const scoreEl = body.querySelector('#snake-score');
    const restartBtn = body.querySelector('#snake-restart');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const box = 15;
    let snake, dir, food, score, dead, timer;

    function spawnFood() {
      return {
        x: Math.floor(Math.random() * (canvas.width / box)) * box,
        y: Math.floor(Math.random() * (canvas.height / box)) * box
      };
    }

    function start() {
      if (timer) clearInterval(timer);
      snake = [{ x: 150, y: 120 }];
      dir = 'R';
      food = spawnFood();
      score = 0;
      dead = false;
      if (scoreEl) scoreEl.textContent = 'Score: 0';
      timer = setInterval(tick, 130);
    }

    function tick() {
      if (!document.body.contains(canvas)) { clearInterval(timer); return; }
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#ef4444';
      ctx.fillRect(food.x, food.y, box - 1, box - 1);

      snake.forEach((s, i) => {
        ctx.fillStyle = i === 0 ? '#38bdf8' : '#10b981';
        ctx.fillRect(s.x, s.y, box - 1, box - 1);
      });

      if (dead) return;
      let nx = snake[0].x;
      let ny = snake[0].y;
      if (dir === 'L') nx -= box;
      if (dir === 'R') nx += box;
      if (dir === 'U') ny -= box;
      if (dir === 'D') ny += box;

      if (nx < 0 || ny < 0 || nx >= canvas.width || ny >= canvas.height || snake.some((s) => s.x === nx && s.y === ny)) {
        dead = true;
        if (scoreEl) scoreEl.textContent = `Game Over! Score: ${score}`;
        return;
      }
      snake.unshift({ x: nx, y: ny });
      if (nx === food.x && ny === food.y) {
        score += 10;
        if (scoreEl) scoreEl.textContent = `Score: ${score}`;
        food = spawnFood();
      } else {
        snake.pop();
      }
    }

    const setDir = (d) => {
      if (d === 'L' && dir !== 'R') dir = 'L';
      if (d === 'R' && dir !== 'L') dir = 'R';
      if (d === 'U' && dir !== 'D') dir = 'U';
      if (d === 'D' && dir !== 'U') dir = 'D';
    };

    if (shell) {
      shell.addEventListener('keydown', (e) => {
        const m = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' };
        if (m[e.key]) { e.preventDefault(); setDir(m[e.key]); }
      });
    }
    body.querySelectorAll('[data-dir]').forEach((btn) => {
      btn.addEventListener('click', () => setDir(btn.dataset.dir));
    });
    if (restartBtn) restartBtn.addEventListener('click', start);
    start();
  }

  function renderPhotosBody(body) {
    const pics = state.fs.Pictures || [];
    if (pics.length === 0) {
      body.innerHTML = '<div class="win10-empty" style="padding:20px">No photos in Pictures folder. Draw something in Paint and save it!</div>';
      return;
    }
    const idx = Math.max(0, Math.min(state.photoIndex, pics.length - 1));
    const pic = pics[idx];
    body.innerHTML = `
      <div class="win10-photos-shell">
        <div class="win10-exp-toolbar">
          <button type="button" class="win10-btn" id="photo-prev">◀ Prev</button>
          <span style="flex:1;text-align:center;font-size:0.78rem">${escapeHtml(pic.name)} (${idx + 1}/${pics.length})</span>
          <button type="button" class="win10-btn" id="photo-next">Next ▶</button>
        </div>
        <div class="win10-photos-stage">
          ${pic.dataUrl
            ? `<img src="${pic.dataUrl}" alt="${escapeHtml(pic.name)}" />`
            : `<div class="win10-photo-placeholder">🖼️ ${escapeHtml(pic.name)}<small>${escapeHtml(pic.content || '')}</small></div>`}
        </div>
      </div>
    `;
    const prev = body.querySelector('#photo-prev');
    const next = body.querySelector('#photo-next');
    if (prev) prev.addEventListener('click', () => { state.photoIndex = (idx - 1 + pics.length) % pics.length; renderPhotosBody(body); });
    if (next) next.addEventListener('click', () => { state.photoIndex = (idx + 1) % pics.length; renderPhotosBody(body); });
  }

  function renderWindowContent(body, win) {
    if (win.appId === 'explorer') renderExplorerBody(body);
    else if (win.appId === 'recycle') renderRecycleBody(body);
    else if (win.appId === 'cmd') renderCmdBody(body, win);
    else if (win.appId === 'notepad') renderNotepadBody(body);
    else if (win.appId === 'calc') renderCalcBody(body);
    else if (win.appId === 'edge') renderEdgeBody(body);
    else if (win.appId === 'settings') renderSettingsBody(body);
    else if (win.appId === 'taskmgr') renderTaskMgrBody(body);
    else if (win.appId === 'paint') renderPaintBody(body);
    else if (win.appId === 'notes') renderNotesBody(body);
    else if (win.appId === 'control') renderControlBody(body);
    else if (win.appId === 'run') renderRunBody(body, win);
    else if (win.appId === 'powershell') renderPowerShellBody(body, win);
    else if (win.appId === 'store') renderStoreBody(body);
    else if (win.appId === 'minesweeper') renderMinesweeperBody(body);
    else if (win.appId === 'snake') renderSnakeBody(body);
    else if (win.appId === 'photos') renderPhotosBody(body);
  }

  function renderWindows() {
    if (!dom.windowsLayer) return;
    dom.windowsLayer.innerHTML = '';
    state.windows.forEach((win) => {
      if (win.minimized) return;
      const app = APPS[win.appId];
      const el = document.createElement('section');
      el.className = `win10-window ${state.activeWinId === win.id ? 'active' : ''} ${win.maximized ? 'maximized' : ''} ${win.snap ? 'snap-' + win.snap : ''}`;
      el.dataset.winId = win.id;
      if (el.style) {
        el.style.zIndex = String(win.z);
        if (!win.maximized && !win.snap) {
          el.style.left = `${win.x}px`;
          el.style.top = `${win.y}px`;
          el.style.width = `${win.w}px`;
          el.style.height = `${win.h}px`;
        }
      }

      const titleBar = document.createElement('header');
      titleBar.className = 'win10-titlebar';
      titleBar.innerHTML = `
        <div class="win10-title-left">
          <span>${app.icon}</span>
          <span>${escapeHtml(win.title)}</span>
        </div>
        <div class="win10-win-controls">
          <button type="button" class="win10-wc-btn" data-act="snap-left" title="Snap Left">◧</button>
          <button type="button" class="win10-wc-btn" data-act="snap-right" title="Snap Right">◨</button>
          <button type="button" class="win10-wc-btn" data-act="min" title="Minimize">─</button>
          <button type="button" class="win10-wc-btn" data-act="max" title="Maximize">□</button>
          <button type="button" class="win10-wc-btn close" data-act="close" title="Close">✕</button>
        </div>
      `;
      titleBar.addEventListener('dblclick', (e) => {
        if (e.target.closest('button')) return;
        win.snap = null;
        win.maximized = !win.maximized;
        focusWindow(win.id);
        renderWindows();
        renderTaskbar();
      });
      titleBar.querySelectorAll('[data-act]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const act = btn.dataset.act;
          if (act === 'snap-left') {
            win.maximized = false;
            win.snap = win.snap === 'left' ? null : 'left';
            focusWindow(win.id);
            renderWindows();
          } else if (act === 'snap-right') {
            win.maximized = false;
            win.snap = win.snap === 'right' ? null : 'right';
            focusWindow(win.id);
            renderWindows();
          } else if (act === 'min') {
            win.minimized = true;
            state.activeWinId = null;
            renderWindows();
            renderTaskbar();
          } else if (act === 'max') {
            win.snap = null;
            win.maximized = !win.maximized;
            focusWindow(win.id);
            renderWindows();
          } else if (act === 'close') {
            closeWindow(win.id);
          }
        });
      });

      el.addEventListener('mousedown', () => {
        if (state.activeWinId !== win.id) {
          focusWindow(win.id);
          syncWindowFocusStyles();
          renderTaskbar();
        }
      });

      makeDraggable(titleBar, win);

      const body = document.createElement('div');
      body.className = 'win10-win-body';
      renderWindowContent(body, win);

      const resizeHandle = document.createElement('div');
      resizeHandle.className = 'win10-resize-handle';
      makeResizable(resizeHandle, win);

      el.appendChild(titleBar);
      el.appendChild(body);
      el.appendChild(resizeHandle);
      dom.windowsLayer.appendChild(el);
    });
  }

  function bindEvents() {
    if (dom.startBtn) {
      dom.startBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleStartMenu();
      });
    }
    if (dom.actionBtn) {
      dom.actionBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleActionCenter();
      });
    }
    if (dom.searchInput) {
      dom.searchInput.addEventListener('input', () => {
        if (!state.startOpen) toggleStartMenu(true);
        renderStartMenu(dom.searchInput.value);
      });
      dom.searchInput.addEventListener('focus', () => toggleStartMenu(true));
    }
    if (dom.desktop) {
      dom.desktop.addEventListener('click', (e) => {
        if (!e.target.closest('#win10-start-menu') && !e.target.closest('#win10-start-btn') && !e.target.closest('#win10-search-input')) {
          if (state.startOpen) toggleStartMenu(false);
        }
        if (!e.target.closest('#win10-action-center') && !e.target.closest('#win10-action-btn')) {
          if (state.actionOpen) toggleActionCenter(false);
        }
        if (!e.target.closest('#win10-context-menu')) {
          hideContextMenu();
        }
      });
      dom.desktop.addEventListener('contextmenu', (e) => {
        if (e.target.closest('.win10-window') || e.target.closest('.win10-taskbar')) return;
        e.preventDefault();
        toggleStartMenu(false);
        toggleActionCenter(false);
        const rect = dom.desktop.getBoundingClientRect ? dom.desktop.getBoundingClientRect() : { left: 0, top: 0 };
        showContextMenu((e.clientX || 120) - rect.left, (e.clientY || 120) - rect.top);
      });
    }
    if (dom.unlockBtn) {
      dom.unlockBtn.addEventListener('click', () => setLocked(false));
    }
    if (dom.lockBtn) {
      dom.lockBtn.addEventListener('click', () => setLocked(true));
    }
    if (dom.contextMenu) {
      dom.contextMenu.querySelectorAll('[data-ctx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.ctx;
          hideContextMenu();
          if (act === 'refresh') {
            renderDesktopIcons();
            toast('Desktop refreshed', 'info');
          } else if (act === 'new-folder') {
            state.fs.Desktop.push({ name: `New Folder ${state.fs.Desktop.length + 1}`, type: 'folder', size: '--' });
            openApp('explorer', { path: 'Desktop' });
          } else if (act === 'cmd') {
            openApp('cmd');
          } else if (act === 'personalize') {
            openApp('settings');
          }
        });
      });
    }
  }

  function init(options = {}) {
    if (options.notify) state.notify = options.notify;
    if (state.initialized) return;
    state.initialized = true;
    loadWin10State();
    cacheDom();
    applyDesktopAppearance();
    renderDesktopIcons();
    renderStartMenu();
    updateClock();
    if (!clockTimer && typeof setInterval === 'function') {
      clockTimer = setInterval(updateClock, 15000);
    }
    bindEvents();
    openApp('explorer');
  }

  function setVisible(show) {
    state.visible = Boolean(show);
    if (!dom.workspace) cacheDom();
    if (dom.workspace) dom.workspace.hidden = !state.visible;
    if (!state.visible) {
      toggleStartMenu(false);
      toggleActionCenter(false);
      hideContextMenu();
    }
  }

  root.CodeRekWin10UI = {
    init,
    setVisible,
    openApp,
    toggleStartMenu,
    executeCmd,
    pressCalcKey,
    getState: () => state
  };
})(typeof self !== 'undefined' ? self : this);
