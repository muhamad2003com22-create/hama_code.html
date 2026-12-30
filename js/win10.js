(function (root) {
  'use strict';

  const svgIcon = (inner) => `<svg class="win10-svg-icon" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

  const WIN10_ICONS = {
    explorer: svgIcon('<rect x="5" y="7" width="38" height="26" rx="2.5" fill="#1e293b" stroke="#60a5fa" stroke-width="2"/><rect x="8" y="10" width="32" height="20" rx="1" fill="#0284c7"/><path d="M12 14h24v12H12z" fill="#38bdf8" opacity="0.35"/><path d="M19 33h10l2 6H17l2-6z" fill="#94a3b8"/><rect x="13" y="39" width="22" height="3" rx="1.5" fill="#cbd5e1"/>'),
    recycle: svgIcon('<path d="M11 14h26l-3 27a2 2 0 0 1-2 1.8H16a2 2 0 0 1-2-1.8L11 14z" fill="#cbd5e1" fill-opacity="0.88" stroke="#64748b" stroke-width="2"/><rect x="8" y="10" width="32" height="4" rx="1.5" fill="#94a3b8"/><rect x="19" y="6" width="10" height="4" rx="1.5" fill="#64748b"/><path d="M24 20l4 6h-8l4-6zm-5 12l-3-5h6l-3 5zm10 0l-3-5h6l-3 5z" fill="#16a34a"/>'),
    cmd: svgIcon('<rect x="4" y="8" width="40" height="32" rx="3" fill="#0f172a" stroke="#475569" stroke-width="2"/><rect x="4" y="8" width="40" height="7" rx="2" fill="#334155"/><path d="M11 22l6 4.5-6 4.5" stroke="#e2e8f0" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 31h11" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>'),
    notepad: svgIcon('<rect x="9" y="7" width="30" height="35" rx="3" fill="#f8fafc" stroke="#0284c7" stroke-width="2"/><rect x="9" y="7" width="30" height="8" rx="2" fill="#0284c7"/><path d="M16 5v5M24 5v5M32 5v5" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/><path d="M14 22h20M14 28h20M14 34h14" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>'),
    calc: svgIcon('<rect x="9" y="5" width="30" height="38" rx="3" fill="#1e293b" stroke="#475569" stroke-width="2"/><rect x="13" y="9" width="22" height="8" rx="1.5" fill="#0f172a"/><rect x="13" y="21" width="5" height="4" rx="1" fill="#475569"/><rect x="21" y="21" width="5" height="4" rx="1" fill="#475569"/><rect x="29" y="21" width="6" height="4" rx="1" fill="#475569"/><rect x="13" y="28" width="5" height="4" rx="1" fill="#475569"/><rect x="21" y="28" width="5" height="4" rx="1" fill="#475569"/><rect x="29" y="28" width="6" height="11" rx="1" fill="#0078d4"/><rect x="13" y="35" width="5" height="4" rx="1" fill="#475569"/><rect x="21" y="35" width="5" height="4" rx="1" fill="#475569"/>'),
    edge: svgIcon('<circle cx="24" cy="24" r="18" fill="#0284c7"/><path d="M12 27c2-7 9-12 17-10 5 1 9 5 9 10 0 4-3 7-7 7-3 0-6-2-6-5 0-2 2-4 4-4 1 0 2 .5 3 1-1-4-5-6-9-5-5 1-8 6-7 11 1 5 6 8 11 8 4 0 8-2 10-5-3 6-9 9-16 8-8-1-13-8-11-16z" fill="#38bdf8"/>'),
    settings: svgIcon('<path d="M21 6h6l1.2 4.2a14 14 0 0 1 3.6 1.5l3.8-2.1 4.2 4.2-2.1 3.8a14 14 0 0 1 1.5 3.6L42 21v6l-4.2 1.2a14 14 0 0 1-1.5 3.6l2.1 3.8-4.2 4.2-3.8-2.1a14 14 0 0 1-3.6 1.5L27 42h-6l-1.2-4.2a14 14 0 0 1-3.6-1.5l-3.8 2.1-4.2-4.2 2.1-3.8a14 14 0 0 1-1.5-3.6L6 27v-6l4.2-1.2a14 14 0 0 1 1.5-3.6l-2.1-3.8 4.2-4.2 3.8 2.1a14 14 0 0 1 3.6-1.5L21 6z" fill="#64748b" stroke="#cbd5e1" stroke-width="1.5"/><circle cx="24" cy="24" r="7" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>'),
    taskmgr: svgIcon('<rect x="5" y="8" width="38" height="32" rx="3" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><path d="M9 28h7l4-10 5 15 4-9 4 4h6" stroke="#22c55e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'),
    paint: svgIcon('<path d="M24 7C13.5 7 6 14 6 23c0 7 5 11 11 11h3c1.5 0 2.5 1 2.5 2.5 0 2.5 2 4.5 5 4.5 8 0 14.5-6.5 14.5-15C42 14.5 34 7 24 7z" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><circle cx="15" cy="20" r="2.8" fill="#ef4444"/><circle cx="21" cy="14" r="2.8" fill="#3b82f6"/><circle cx="30" cy="15" r="2.8" fill="#22c55e"/><circle cx="34" cy="23" r="2.8" fill="#a855f7"/>'),
    notes: svgIcon('<path d="M8 8h32v24l-8 8H8V8z" fill="#fde047" stroke="#eab308" stroke-width="2"/><path d="M32 40v-8h8l-8 8z" fill="#ca8a04"/><path d="M14 17h20M14 23h16M14 29h11" stroke="#854d0e" stroke-width="2" stroke-linecap="round"/>'),
    control: svgIcon('<rect x="5" y="8" width="38" height="32" rx="3" fill="#1e3a8a" stroke="#60a5fa" stroke-width="2"/><path d="M12 17h24M12 24h24M12 31h24" stroke="#93c5fd" stroke-width="2" stroke-linecap="round"/><circle cx="19" cy="17" r="3" fill="#38bdf8"/><circle cx="29" cy="24" r="3" fill="#38bdf8"/><circle cx="16" cy="31" r="3" fill="#38bdf8"/>'),
    run: svgIcon('<rect x="5" y="10" width="38" height="28" rx="3" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><rect x="5" y="10" width="38" height="7" rx="2" fill="#0078d4"/><path d="M18 22l10 6-10 6V22z" fill="#38bdf8"/>'),
    powershell: svgIcon('<rect x="4" y="8" width="40" height="32" rx="3" fill="#012456" stroke="#38bdf8" stroke-width="2"/><path d="M11 19l7 5-7 5" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 30h12" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round"/>'),
    store: svgIcon('<path d="M16 14v-3a8 8 0 0 1 16 0v3" stroke="#cbd5e1" stroke-width="2.5"/><rect x="7" y="14" width="34" height="27" rx="3" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><rect x="17" y="21" width="6" height="6" fill="#f25022"/><rect x="25" y="21" width="6" height="6" fill="#7fba00"/><rect x="17" y="29" width="6" height="6" fill="#00a4ef"/><rect x="25" y="29" width="6" height="6" fill="#ffb900"/>'),
    minesweeper: svgIcon('<circle cx="24" cy="25" r="10" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/><path d="M24 10v6M24 34v6M9 25h6M33 25h6M13 14l4 4M31 32l4 4M35 14l-4 4M17 32l-4 4" stroke="#ef4444" stroke-width="2.2" stroke-linecap="round"/><circle cx="21" cy="22" r="2.5" fill="#f8fafc"/>'),
    snake: svgIcon('<rect x="6" y="6" width="36" height="36" rx="6" fill="#064e3b" stroke="#10b981" stroke-width="2"/><path d="M14 32h14a4 4 0 0 0 0-8h-8a4 4 0 0 1 0-8h14" stroke="#34d399" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="16" r="2.5" fill="#fde047"/>'),
    photos: svgIcon('<rect x="5" y="9" width="38" height="30" rx="3" fill="#0284c7" stroke="#7dd3fc" stroke-width="2"/><circle cx="15" cy="18" r="3.5" fill="#fde047"/><path d="M7 35l11-11 7 7 6-5 10 9H7z" fill="#0f172a" fill-opacity="0.65"/>'),
    snipping: svgIcon('<rect x="6" y="10" width="36" height="28" rx="3" fill="#1e293b" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3"/><circle cx="17" cy="29" r="3.5" stroke="#f43f5e" stroke-width="2"/><circle cx="31" cy="29" r="3.5" stroke="#f43f5e" stroke-width="2"/><path d="M19 26l10-10M29 26L19 16" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>'),
    mediaplayer: svgIcon('<circle cx="24" cy="24" r="18" fill="#0078d4" stroke="#7dd3fc" stroke-width="2"/><path d="M19 16l14 8-14 8V16z" fill="#ffffff"/>'),
    winsetup: svgIcon('<circle cx="24" cy="24" r="18" fill="#0ea5e9" stroke="#bae6fd" stroke-width="2"/><circle cx="24" cy="24" r="5" fill="#0f172a" stroke="#e0f2fe" stroke-width="1.5"/><rect x="13" y="13" width="8" height="8" fill="#ffffff" opacity="0.9"/><rect x="27" y="13" width="8" height="8" fill="#ffffff" opacity="0.9"/><rect x="13" y="27" width="8" height="8" fill="#ffffff" opacity="0.9"/><rect x="27" y="27" width="8" height="8" fill="#ffffff" opacity="0.9"/>'),
    vscode: svgIcon('<path d="M34 6l8 4v28l-8 4-16-14-8 6-4-2V16l4-2 8 6L34 6z" fill="#007acc"/><path d="M34 6v36l8-4V10l-8-4z" fill="#1f9cf0"/><path d="M10 18l8 6-8 6v-12z" fill="#0065a9"/>'),
    clock: svgIcon('<circle cx="24" cy="24" r="17" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/><path d="M24 14v10l7 4" stroke="#f8fafc" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'),
    security: svgIcon('<path d="M24 6l15 6v12c0 10-6.5 16.5-15 20-8.5-3.5-15-10-15-20V12l15-6z" fill="#0284c7" stroke="#7dd3fc" stroke-width="2"/><path d="M17 24l5 5 10-10" stroke="#4ade80" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),
    wordpad: svgIcon('<rect x="8" y="6" width="32" height="36" rx="3" fill="#f8fafc" stroke="#2563eb" stroke-width="2"/><rect x="8" y="6" width="32" height="9" rx="2" fill="#2563eb"/><path d="M14 22h20M14 28h16M14 34h12" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/><text x="14" y="13" fill="#ffffff" font-size="7" font-weight="bold" font-family="Segoe UI,sans-serif">W</text>'),
    rdp: svgIcon('<rect x="4" y="8" width="40" height="28" rx="3" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><path d="M16 18l-5 4 5 4M32 18l5 4-5 4M26 16l-4 12" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 36h12l2 5H16l2-5z" fill="#64748b"/>'),
    folder: svgIcon('<path d="M5 12a3 3 0 0 1 3-3h10l3 4h19a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V12z" fill="#eab308" stroke="#ca8a04" stroke-width="1.5"/><path d="M5 16h38v20a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V16z" fill="#facc15"/>'),
    file: svgIcon('<path d="M11 6h18l8 8v28H11V6z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><path d="M29 6v8h8" fill="#cbd5e1"/><path d="M16 21h16M16 27h16M16 33h10" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>'),
    exe: svgIcon('<rect x="7" y="9" width="34" height="30" rx="3" fill="#0284c7" stroke="#7dd3fc" stroke-width="2"/><rect x="7" y="9" width="34" height="7" rx="2" fill="#0369a1"/><path d="M24 21v12m0 0l-5-5m5 5l5-5" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>')
  };

  const APPS = {
    explorer: { id: 'explorer', title: 'This PC', icon: WIN10_ICONS.explorer, w: 580, h: 380 },
    recycle: { id: 'recycle', title: 'Recycle Bin', icon: WIN10_ICONS.recycle, w: 480, h: 330 },
    cmd: { id: 'cmd', title: 'Command Prompt', icon: WIN10_ICONS.cmd, w: 580, h: 370 },
    notepad: { id: 'notepad', title: 'Notepad', icon: WIN10_ICONS.notepad, w: 500, h: 350 },
    calc: { id: 'calc', title: 'Calculator', icon: WIN10_ICONS.calc, w: 300, h: 420 },
    edge: { id: 'edge', title: 'Microsoft Edge', icon: WIN10_ICONS.edge, w: 580, h: 380 },
    settings: { id: 'settings', title: 'Settings', icon: WIN10_ICONS.settings, w: 660, h: 430 },
    taskmgr: { id: 'taskmgr', title: 'Task Manager', icon: WIN10_ICONS.taskmgr, w: 480, h: 340 },
    paint: { id: 'paint', title: 'Paint', icon: WIN10_ICONS.paint, w: 560, h: 390 },
    notes: { id: 'notes', title: 'Sticky Notes', icon: WIN10_ICONS.notes, w: 360, h: 350 },
    control: { id: 'control', title: 'Control Panel', icon: WIN10_ICONS.control, w: 560, h: 370 },
    run: { id: 'run', title: 'Run', icon: WIN10_ICONS.run, w: 380, h: 190 },
    powershell: { id: 'powershell', title: 'Windows PowerShell', icon: WIN10_ICONS.powershell, w: 580, h: 370 },
    store: { id: 'store', title: 'Microsoft Store', icon: WIN10_ICONS.store, w: 560, h: 390 },
    minesweeper: { id: 'minesweeper', title: 'Minesweeper', icon: WIN10_ICONS.minesweeper, w: 340, h: 400 },
    snake: { id: 'snake', title: 'Snake Game', icon: WIN10_ICONS.snake, w: 360, h: 430 },
    photos: { id: 'photos', title: 'Photos', icon: WIN10_ICONS.photos, w: 520, h: 380 },
    snipping: { id: 'snipping', title: 'Snipping Tool', icon: WIN10_ICONS.snipping, w: 460, h: 350 },
    mediaplayer: { id: 'mediaplayer', title: 'Media Player', icon: WIN10_ICONS.mediaplayer, w: 460, h: 350 },
    winsetup: { id: 'winsetup', title: 'Windows 10 Setup (22H2)', icon: WIN10_ICONS.winsetup, w: 540, h: 410 },
    vscode: { id: 'vscode', title: 'Visual Studio Code', icon: WIN10_ICONS.vscode, w: 660, h: 430 },
    clock: { id: 'clock', title: 'Alarms & Clock', icon: WIN10_ICONS.clock, w: 420, h: 360 },
    security: { id: 'security', title: 'Windows Security', icon: WIN10_ICONS.security, w: 500, h: 370 },
    wordpad: { id: 'wordpad', title: 'WordPad', icon: WIN10_ICONS.wordpad, w: 560, h: 400 },
    rdp: { id: 'rdp', title: 'Remote Desktop (noVNC)', icon: WIN10_ICONS.rdp, w: 660, h: 440 }
  };

  const KU_TITLES = {
    explorer: 'ئەم کۆمپیوتەرە',
    recycle: 'سەتڵی خۆڵ',
    cmd: 'فرمانەکان (CMD)',
    notepad: 'تێبینینامە',
    calc: 'ژمێریار',
    edge: 'بڕاوسەری Edge',
    settings: 'ڕێکخستنەکان',
    taskmgr: 'بەڕێوەبەری ئەرک',
    paint: 'نیگارکێشان',
    notes: 'تێبینی خێرا',
    control: 'کۆنتڕۆڵ پانێڵ',
    powershell: 'PowerShell',
    store: 'فرۆشگای مایکرۆسۆفت',
    photos: 'وێنەکان',
    snipping: 'سکرینشۆت',
    mediaplayer: 'پلەیەر',
    winsetup: 'دامەزراندنی Win 10',
    vscode: 'VS Code',
    clock: 'کاتژمێر',
    security: 'پاراستنی ویندۆز',
    wordpad: 'وۆردپاد',
    rdp: 'ڕیمۆت دێسکتۆپ'
  };

  function isKu() {
    if (typeof document === 'undefined') return false;
    const lbl = document.getElementById('ui-lang-label');
    if (lbl && /ku|کوردی/i.test(lbl.textContent || '')) return true;
    return (document.documentElement.lang || '').toLowerCase().startsWith('ku');
  }

  function appTitle(appId) {
    if (isKu() && KU_TITLES[appId]) return KU_TITLES[appId];
    return APPS[appId] ? APPS[appId].title : appId;
  }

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
    accentColor: '#0078d4',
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
    explorerQuery: '',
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
        {
          name: 'MediaCreationTool_22H2.exe',
          type: 'file',
          size: '18.6 MB',
          assetUrl: 'assets/win/MediaCreationTool_22H2.exe',
          content: 'Official Microsoft Windows 10 22H2 Media Creation Tool (Original).'
        },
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
    locked: false,
    taskViewOpen: false,
    trayFlyout: null,
    powerMenuOpen: false,
    iconsVisible: true,
    iconsSorted: false,
    muted: false,
    showDesktopSaved: null,
    pinnedApps: ['explorer', 'edge', 'cmd', 'settings', 'store'],
    clipboard: null,
    selectedDesktopItem: null,
    notifications: [
      { title: 'Windows Defender', body: 'No threats found during quick scan.', time: 'Just now' }
    ],
    soundEnabled: true,
    altTabOpen: false,
    altTabIndex: 0,
    playerTrack: 0,
    playerPlaying: false,
    vpnOn: false,
    snapEnabled: true,
    autocorrect: true,
    autoplay: true,
    highContrast: false,
    narratorOn: false,
    diagLevel: 'Required diagnostic data',
    startupApps: { defender: true, audio: true, coderek: true },
    installedStoreApps: ['minesweeper', 'snake', 'wordpad', 'security'],
    wifiSsid: 'CodeRek-5G',
    customWallpaperUrl: '',
    appsFilter: '',
    timeZone: '(UTC+03:00) Baghdad / Erbil',
    updatesPaused: false,
    wifiNetworks: [
      { ssid: 'CodeRek-5G', band: '5 GHz', speed: '866/866 Mbps', signal: 'Excellent' },
      { ssid: 'CodeRek-2.4G', band: '2.4 GHz', speed: '144/144 Mbps', signal: 'Good' },
      { ssid: 'Kurdistan-Fiber', band: '5 GHz', speed: '1200/1200 Mbps', signal: 'Strong' },
      { ssid: 'Guest-WiFi', band: '2.4 GHz', speed: '72/72 Mbps', signal: 'Fair' }
    ],
    btDevices: [
      { id: 'bt1', name: 'Logitech MX Master 3', type: 'Mouse', connected: true },
      { id: 'bt2', name: 'AirPods Pro', type: 'Audio', connected: false },
      { id: 'bt3', name: 'Xbox Wireless Controller', type: 'Gamepad', connected: false }
    ]
  };

  const STORAGE_KEY = 'coderek_win10_v1';

  function saveWin10State() {
    try {
      if (typeof localStorage === 'undefined') return;
      const payload = {
        wallpaper: state.wallpaper,
        winTheme: state.winTheme,
        accentColor: state.accentColor,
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
      if (saved.accentColor) state.accentColor = saved.accentColor;
      if (typeof saved.nightLight === 'boolean') state.nightLight = saved.nightLight;
      if (typeof saved.brightness === 'number') state.brightness = saved.brightness;
      if (typeof saved.volume === 'number') state.volume = saved.volume;
      if (saved.displayScale) state.displayScale = saved.displayScale;
      if (saved.displayRes) state.displayRes = saved.displayRes;
      if (saved.displayOrient) state.displayOrient = saved.displayOrient;
      if (saved.fs && typeof saved.fs === 'object') {
        state.fs = saved.fs;
        if (!Array.isArray(state.fs.Downloads)) state.fs.Downloads = [];
        if (!state.fs.Downloads.some((it) => it && it.name === 'MediaCreationTool_22H2.exe')) {
          state.fs.Downloads.unshift({
            name: 'MediaCreationTool_22H2.exe',
            type: 'file',
            size: '18.6 MB',
            assetUrl: 'assets/win/MediaCreationTool_22H2.exe',
            content: 'Official Microsoft Windows 10 22H2 Media Creation Tool (Original).'
          });
        }
      }
      if (Array.isArray(saved.recycleBin)) state.recycleBin = saved.recycleBin;
      if (Array.isArray(saved.stickyNotes)) state.stickyNotes = saved.stickyNotes;
    } catch (_) {}
  }

  const dom = {};
  let clockTimer = null;

  let audioCtx = null;

  function playWinSound(type = 'notify') {
    try {
      if (!state.soundEnabled || state.muted || state.volume <= 0) return;
      const Ctx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const gain = audioCtx.createGain();
      const osc = audioCtx.createOscillator();
      const vol = Math.min(0.12, (state.volume / 100) * 0.12);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (type === 'open' ? 0.18 : 0.28));

      if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.setValueAtTime(165, now + 0.1);
      } else if (type === 'recycle') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.22);
      } else if (type === 'open') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.07);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.09);
      }
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch (_) {}
  }

  function toast(msg, type = 'info') {
    if (typeof state.notify === 'function') state.notify(msg, type);
    if (state.initialized) {
      const t = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      state.notifications.unshift({ title: type === 'error' ? 'Windows Alert' : 'System', body: String(msg), time: t });
      if (state.notifications.length > 8) state.notifications.length = 8;
      if (type === 'error') playWinSound('error');
    }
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
    dom.snapPreview = document.getElementById('win10-snap-preview');
    dom.marquee = document.getElementById('win10-marquee');
    dom.taskView = document.getElementById('win10-taskview');
    dom.taskViewBtn = document.getElementById('win10-taskview-btn');
    dom.powerBtn = document.getElementById('win10-power-btn');
    dom.powerMenu = document.getElementById('win10-power-menu');
    dom.powerOverlay = document.getElementById('win10-power-overlay');
    dom.powerMsg = document.getElementById('win10-power-msg');
    dom.trayFlyout = document.getElementById('win10-tray-flyout');
    dom.trayWifi = document.getElementById('win10-tray-wifi');
    dom.trayVol = document.getElementById('win10-tray-vol');
    dom.trayClock = document.getElementById('win10-tray-clock');
    dom.showDesktop = document.getElementById('win10-show-desktop');
    dom.itemMenu = document.getElementById('win10-item-menu');
    dom.propsModal = document.getElementById('win10-props-modal');
    dom.ctxPaste = document.getElementById('win10-ctx-paste');
    dom.altTab = document.getElementById('win10-alttab');
  }

  function setLocked(locked) {
    state.locked = Boolean(locked);
    if (dom.lockScreen) dom.lockScreen.hidden = !state.locked;
    if (state.locked) {
      toggleStartMenu(false);
      toggleActionCenter(false);
      toggleTaskView(false);
      closeTrayFlyout();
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
      if (dom.desktop.style.setProperty) {
        dom.desktop.style.setProperty('--win10-accent', state.accentColor || '#0078d4');
      }
    }
    if (dom.iconsLayer) {
      dom.iconsLayer.hidden = !state.iconsVisible;
    }
    syncTrayIcons();
  }

  function syncTrayIcons() {
    const tSvg = (d) => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${d}</svg>`;
    if (dom.trayWifi) {
      dom.trayWifi.innerHTML = state.airplaneMode
        ? tSvg('<path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>')
        : (state.wifiOn
          ? tSvg('<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/>')
          : tSvg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18"/>'));
      dom.trayWifi.title = state.airplaneMode ? 'Airplane mode' : (state.wifiOn ? `${state.wifiSsid}: Connected` : 'Not connected');
    }
    if (dom.trayVol) {
      const vol = state.muted ? 0 : state.volume;
      dom.trayVol.innerHTML = vol === 0
        ? tSvg('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>')
        : (vol < 45
          ? tSvg('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>')
          : tSvg('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>'));
      dom.trayVol.title = state.muted ? 'Speakers: Muted' : `Speakers: ${state.volume}%`;
    }
  }

  function renderDesktopIcons() {
    if (!dom.iconsLayer) return;
    let desktopApps = ['explorer', 'recycle', 'cmd', 'powershell', 'notepad', 'vscode', 'wordpad', 'calc', 'paint', 'photos', 'notes', 'edge', 'store', 'clock', 'security', 'rdp', 'winsetup', 'settings', 'control', 'taskmgr', ...state.installedStoreApps.filter((id) => APPS[id] && !['wordpad', 'security'].includes(id))];
    if (state.iconsSorted) {
      desktopApps = [...desktopApps].sort((a, b) => APPS[a].title.localeCompare(APPS[b].title));
    }
    let desktopItems = Array.isArray(state.fs.Desktop) ? [...state.fs.Desktop] : [];
    if (state.iconsSorted) {
      desktopItems.sort((a, b) => a.name.localeCompare(b.name));
    }

    dom.iconsLayer.innerHTML = '';
    desktopApps.forEach((appId) => {
      const app = APPS[appId];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'win10-desktop-icon';
      btn.dataset.app = appId;
      btn.innerHTML = `<span class="win10-icon-glyph">${app.icon}</span><span class="win10-icon-label">${escapeHtml(appTitle(appId))}</span>`;
      btn.addEventListener('dblclick', () => openApp(appId));
      btn.addEventListener('click', () => {
        dom.iconsLayer.querySelectorAll('.win10-desktop-icon').forEach((el) => el.classList.remove('selected'));
        btn.classList.add('selected');
        state.selectedDesktopItem = { kind: 'app', appId };
        if (typeof window !== 'undefined' && window.innerWidth <= 820) {
          openApp(appId);
        }
      });
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        dom.iconsLayer.querySelectorAll('.win10-desktop-icon').forEach((el) => el.classList.remove('selected'));
        btn.classList.add('selected');
        state.selectedDesktopItem = { kind: 'app', appId };
        openItemMenuAtEvent(e, { kind: 'app', appId });
      });
      if (appId === 'recycle') {
        btn.addEventListener('dragover', (e) => {
          e.preventDefault();
          if (btn.classList) btn.classList.add('drop-target');
        });
        btn.addEventListener('dragleave', () => {
          if (btn.classList) btn.classList.remove('drop-target');
        });
        btn.addEventListener('drop', (e) => {
          e.preventDefault();
          if (btn.classList) btn.classList.remove('drop-target');
          const itemName = e.dataTransfer && e.dataTransfer.getData('text/plain');
          if (itemName) deleteDesktopItem(itemName);
        });
      }
      dom.iconsLayer.appendChild(btn);
    });

    desktopItems.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'win10-desktop-icon win10-desktop-user-item';
      btn.dataset.desktopItem = item.name;
      btn.draggable = true;
      btn.addEventListener('dragstart', (e) => {
        if (e.dataTransfer) {
          e.dataTransfer.setData('text/plain', item.name);
          e.dataTransfer.effectAllowed = 'move';
        }
      });
      const isFolder = item.type === 'folder';
      const isImg = /\.(png|jpg|jpeg|webp|gif)$/i.test(item.name);
      const isExe = /\.exe$/i.test(item.name);
      const glyph = isFolder ? WIN10_ICONS.folder : (isImg ? WIN10_ICONS.photos : (isExe ? WIN10_ICONS.exe : WIN10_ICONS.file));
      btn.innerHTML = `<span class="win10-icon-glyph">${glyph}</span><span class="win10-icon-label">${escapeHtml(item.name)}</span>`;
      const openItem = () => {
        if (isFolder) openApp('explorer', { path: `Desktop/${item.name}` });
        else if (isImg) openApp('photos');
        else openApp('notepad', { fileName: item.name, folder: 'Desktop' });
      };
      btn.addEventListener('dblclick', openItem);
      btn.addEventListener('click', () => {
        dom.iconsLayer.querySelectorAll('.win10-desktop-icon').forEach((el) => el.classList.remove('selected'));
        btn.classList.add('selected');
        state.selectedDesktopItem = { kind: 'item', name: item.name };
        if (typeof window !== 'undefined' && window.innerWidth <= 820) {
          openItem();
        }
      });
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        dom.iconsLayer.querySelectorAll('.win10-desktop-icon').forEach((el) => el.classList.remove('selected'));
        btn.classList.add('selected');
        state.selectedDesktopItem = { kind: 'item', name: item.name };
        openItemMenuAtEvent(e, { kind: 'item', name: item.name });
      });
      dom.iconsLayer.appendChild(btn);
    });
  }

  function deleteDesktopItem(name) {
    const idx = state.fs.Desktop.findIndex((it) => it.name === name);
    if (idx === -1) return;
    const [removed] = state.fs.Desktop.splice(idx, 1);
    state.recycleBin.push({ ...removed, origin: 'Desktop' });
    state.selectedDesktopItem = null;
    saveWin10State();
    refreshOpenExplorers();
    const rbWin = state.windows.find((w) => w.appId === 'recycle' && !w.minimized);
    if (rbWin && dom.windowsLayer) {
      const body = dom.windowsLayer.querySelector(`[data-win-id="${rbWin.id}"] .win10-win-body`);
      if (body) renderRecycleBody(body);
    }
    playWinSound('recycle');
    toast(`Moved "${name}" to Recycle Bin`, 'info');
  }

  function startInlineRename(name) {
    if (!dom.iconsLayer) return;
    const btn = Array.from(dom.iconsLayer.querySelectorAll('.win10-desktop-user-item'))
      .find((el) => el.dataset.desktopItem === name);
    if (!btn) return;
    const label = btn.querySelector('.win10-icon-label');
    if (!label) return;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'win10-rename-input';
    input.value = name;
    label.replaceWith(input);
    input.focus();
    const dotIdx = name.lastIndexOf('.');
    if (dotIdx > 0 && input.setSelectionRange) {
      input.setSelectionRange(0, dotIdx);
    } else if (input.select) {
      input.select();
    }

    let finished = false;
    const commit = (save) => {
      if (finished) return;
      finished = true;
      const nextName = input.value.trim();
      if (save && nextName && nextName !== name) {
        const exists = state.fs.Desktop.some((it) => it.name.toLowerCase() === nextName.toLowerCase());
        if (exists) {
          toast(`"${nextName}" already exists on Desktop`, 'error');
        } else {
          const target = state.fs.Desktop.find((it) => it.name === name);
          if (target) {
            target.name = nextName;
            if (state.selectedDesktopItem && state.selectedDesktopItem.name === name) {
              state.selectedDesktopItem.name = nextName;
            }
            saveWin10State();
            toast(`Renamed to "${nextName}"`, 'success');
          }
        }
      }
      refreshOpenExplorers();
    };

    input.addEventListener('click', (e) => e.stopPropagation());
    input.addEventListener('dblclick', (e) => e.stopPropagation());
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') commit(true);
      if (e.key === 'Escape') commit(false);
    });
    input.addEventListener('blur', () => commit(true));
  }

  function copyOrCutDesktopItem(name, mode) {
    const item = state.fs.Desktop.find((it) => it.name === name);
    if (!item) return;
    state.clipboard = { item: { ...item }, mode, origin: 'Desktop' };
    toast(`${mode === 'cut' ? 'Cut' : 'Copied'} "${name}"`, 'info');
  }

  function pasteToDesktop() {
    if (!state.clipboard || !state.clipboard.item) return;
    const src = state.clipboard.item;
    let newName = src.name;
    let counter = 1;
    while (state.fs.Desktop.some((it) => it.name.toLowerCase() === newName.toLowerCase())) {
      const dot = src.name.lastIndexOf('.');
      const base = dot > 0 ? src.name.slice(0, dot) : src.name;
      const ext = dot > 0 ? src.name.slice(dot) : '';
      newName = counter === 1 ? `${base} - Copy${ext}` : `${base} - Copy (${counter})${ext}`;
      counter += 1;
    }
    state.fs.Desktop.push({ ...src, name: newName });
    if (state.clipboard.mode === 'cut') {
      const list = state.fs[state.clipboard.origin] || [];
      const idx = list.findIndex((it) => it.name === src.name);
      if (idx !== -1) list.splice(idx, 1);
      state.clipboard = null;
    }
    saveWin10State();
    refreshOpenExplorers();
    toast(`Pasted "${newName}"`, 'success');
  }

  function showPropertiesModal(info) {
    if (!dom.propsModal) return;
    dom.propsModal.hidden = false;
    dom.propsModal.innerHTML = `
      <div class="win10-props-box">
        <div class="win10-props-head">
          <span>${escapeHtml(info.title)} Properties</span>
          <button type="button" class="win10-wc-btn close" id="win10-props-x">✕</button>
        </div>
        <div class="win10-props-body">
          <div class="win10-props-top">
            <span class="win10-props-ico">${info.icon}</span>
            <strong>${escapeHtml(info.title)}</strong>
          </div>
          <div class="win10-props-rows">
            <div><span>Type:</span><span>${escapeHtml(info.type)}</span></div>
            <div><span>Location:</span><span>${escapeHtml(info.location)}</span></div>
            <div><span>Size:</span><span>${escapeHtml(info.size)}</span></div>
            <div><span>Created:</span><span>${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span></div>
          </div>
        </div>
        <div class="win10-props-foot">
          <button type="button" class="win10-btn accent" id="win10-props-ok">OK</button>
        </div>
      </div>
    `;
    const closeProps = () => { dom.propsModal.hidden = true; };
    const xBtn = dom.propsModal.querySelector('#win10-props-x');
    const okBtn = dom.propsModal.querySelector('#win10-props-ok');
    if (xBtn) xBtn.addEventListener('click', closeProps);
    if (okBtn) okBtn.addEventListener('click', closeProps);
  }

  function openItemMenuAtEvent(e, target) {
    if (!dom.itemMenu) return;
    toggleStartMenu(false);
    toggleActionCenter(false);
    closeTrayFlyout();
    hideContextMenu();

    const rect = dom.desktop && dom.desktop.getBoundingClientRect
      ? dom.desktop.getBoundingClientRect()
      : { left: 0, top: 0, width: 800, height: 560 };
    const x = Math.min((e.clientX || 140) - rect.left, Math.max(8, rect.width - 220));
    const y = Math.min((e.clientY || 140) - rect.top, Math.max(8, rect.height - 260));

    if (target.kind === 'item') {
      const item = state.fs.Desktop.find((it) => it.name === target.name);
      if (!item) return;
      const isFolder = item.type === 'folder';
      dom.itemMenu.innerHTML = `
        <button type="button" data-im="open"><strong>📂 Open</strong></button>
        <div class="win10-ctx-sep"></div>
        <button type="button" data-im="cut">✂️ Cut <span class="win10-ctx-shortcut">Ctrl+X</span></button>
        <button type="button" data-im="copy">📋 Copy <span class="win10-ctx-shortcut">Ctrl+C</span></button>
        <div class="win10-ctx-sep"></div>
        <button type="button" data-im="rename">✏️ Rename <span class="win10-ctx-shortcut">F2</span></button>
        <button type="button" data-im="delete" class="win10-ctx-danger">🗑️ Delete <span class="win10-ctx-shortcut">Del</span></button>
        <div class="win10-ctx-sep"></div>
        <button type="button" data-im="props">ℹ️ Properties</button>
      `;
      dom.itemMenu.querySelectorAll('[data-im]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.im;
          hideContextMenu();
          if (act === 'open') {
            if (isFolder) openApp('explorer', { path: `Desktop/${item.name}` });
            else openApp('notepad', { fileName: item.name, folder: 'Desktop' });
          } else if (act === 'cut') {
            copyOrCutDesktopItem(item.name, 'cut');
          } else if (act === 'copy') {
            copyOrCutDesktopItem(item.name, 'copy');
          } else if (act === 'rename') {
            startInlineRename(item.name);
          } else if (act === 'delete') {
            deleteDesktopItem(item.name);
          } else if (act === 'props') {
            showPropertiesModal({
              title: item.name,
              icon: isFolder ? '📁' : '📄',
              type: isFolder ? 'File folder' : 'Text Document',
              location: 'C:\\Users\\Hama\\Desktop',
              size: item.size || '--'
            });
          }
        });
      });
    } else {
      const app = APPS[target.appId];
      if (!app) return;
      const isPinned = state.pinnedApps.includes(app.id);
      dom.itemMenu.innerHTML = `
        <button type="button" data-im="open"><strong>${app.icon} Open</strong></button>
        <button type="button" data-im="pin">${isPinned ? '📌 Unpin from Taskbar' : '📌 Pin to Taskbar'}</button>
        ${app.id === 'recycle' ? `<button type="button" data-im="empty-rb" ${state.recycleBin.length === 0 ? 'disabled' : ''}>🗑️ Empty Recycle Bin</button>` : ''}
        <div class="win10-ctx-sep"></div>
        <button type="button" data-im="props">ℹ️ Properties</button>
      `;
      dom.itemMenu.querySelectorAll('[data-im]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.im;
          hideContextMenu();
          if (act === 'open') {
            openApp(app.id);
          } else if (act === 'pin') {
            if (isPinned) {
              state.pinnedApps = state.pinnedApps.filter((id) => id !== app.id);
              toast(`Unpinned ${app.title} from Taskbar`, 'info');
            } else {
              state.pinnedApps.push(app.id);
              toast(`Pinned ${app.title} to Taskbar`, 'success');
            }
            renderTaskbar();
          } else if (act === 'empty-rb') {
            state.recycleBin = [];
            saveWin10State();
            toast('Recycle Bin emptied', 'info');
          } else if (act === 'props') {
            showPropertiesModal({
              title: app.title,
              icon: app.icon,
              type: 'Windows 10 Application',
              location: 'C:\\Windows\\System32',
              size: 'Built-in'
            });
          }
        });
      });
    }

    dom.itemMenu.hidden = false;
    if (dom.itemMenu.style) {
      dom.itemMenu.style.left = `${Math.max(8, x)}px`;
      dom.itemMenu.style.top = `${Math.max(8, y)}px`;
    }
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

    if (q) {
      const fileHits = [];
      const walkSearch = (arr, folderPath) => {
        (arr || []).forEach((entry) => {
          if (entry.name.toLowerCase().includes(q)) {
            fileHits.push({ entry, folderPath });
          }
          if (entry.type === 'folder' && Array.isArray(entry.children)) {
            walkSearch(entry.children, `${folderPath}/${entry.name}`);
          }
        });
      };
      Object.entries(state.fs).forEach(([k, arr]) => walkSearch(arr, k));
      if (fileHits.length > 0) {
        const hdr = document.createElement('div');
        hdr.className = 'win10-start-heading';
        hdr.style.marginTop = '10px';
        hdr.textContent = 'Files & Folders';
        dom.startApps.appendChild(hdr);
        fileHits.slice(0, 8).forEach(({ entry, folderPath }) => {
          const fBtn = document.createElement('button');
          fBtn.type = 'button';
          fBtn.className = 'win10-start-app';
          fBtn.innerHTML = `<span class="win10-start-app-ico">${entry.type === 'folder' ? WIN10_ICONS.folder : WIN10_ICONS.file}</span><span>${escapeHtml(entry.name)} <small style="opacity:0.6">(${escapeHtml(folderPath)})</small></span>`;
          fBtn.addEventListener('click', () => {
            if (entry.type === 'folder') openApp('explorer', { path: `${folderPath}/${entry.name}` });
            else openApp('notepad', { fileName: entry.name, folder: folderPath });
            toggleStartMenu(false);
          });
          dom.startApps.appendChild(fBtn);
        });
      }
    }

    const tileSpecs = [
      { id: 'edge', wide: true, color: '#0078d4', sub: 'Browse the web' },
      { id: 'explorer', color: '#ca8a04' },
      { id: 'cmd', color: '#1e293b' },
      { id: 'notepad', color: '#0284c7' },
      { id: 'calc', color: '#334155' },
      { id: 'photos', wide: true, color: '#0d9488', sub: 'Memories & Screenshots' },
      { id: 'store', color: '#2563eb' },
      { id: 'settings', color: '#475569' },
      { id: 'minesweeper', color: '#7c3aed' },
      { id: 'snake', color: '#15803d' }
    ];
    dom.startTiles.innerHTML = '';
    tileSpecs.forEach((spec) => {
      const app = APPS[spec.id];
      if (!app) return;
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `win10-tile win10-tile-${spec.id} ${spec.wide ? 'wide' : ''}`;
      if (tile.style) tile.style.background = spec.color;
      tile.innerHTML = `
        <span class="win10-tile-ico">${app.icon}</span>
        <span class="win10-tile-meta">
          <span class="win10-tile-name">${escapeHtml(app.title)}</span>
          ${spec.sub ? `<span class="win10-tile-sub">${escapeHtml(spec.sub)}</span>` : ''}
        </span>
      `;
      tile.addEventListener('click', () => {
        openApp(spec.id);
        toggleStartMenu(false);
      });
      dom.startTiles.appendChild(tile);
    });
  }

  function togglePowerMenu(force) {
    state.powerMenuOpen = typeof force === 'boolean' ? force : !state.powerMenuOpen;
    if (dom.powerMenu) dom.powerMenu.hidden = !state.powerMenuOpen;
  }

  function toggleStartMenu(force) {
    state.startOpen = typeof force === 'boolean' ? force : !state.startOpen;
    if (dom.startMenu) dom.startMenu.hidden = !state.startOpen;
    if (dom.startBtn && dom.startBtn.classList) dom.startBtn.classList.toggle('active', state.startOpen);
    if (!state.startOpen) togglePowerMenu(false);
    if (state.startOpen) {
      toggleActionCenter(false);
      toggleTaskView(false);
      closeTrayFlyout();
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
      toggleTaskView(false);
      closeTrayFlyout();
      hideContextMenu();
      renderActionCenter();
    }
  }

  function closeTrayFlyout() {
    state.trayFlyout = null;
    if (dom.trayFlyout) dom.trayFlyout.hidden = true;
    [dom.trayWifi, dom.trayVol, dom.trayClock].forEach((b) => {
      if (b && b.classList) b.classList.remove('active');
    });
  }

  function openTrayFlyout(type) {
    if (state.trayFlyout === type) {
      closeTrayFlyout();
      return;
    }
    toggleStartMenu(false);
    toggleActionCenter(false);
    toggleTaskView(false);
    hideContextMenu();
    state.trayFlyout = type;
    if (!dom.trayFlyout) return;
    dom.trayFlyout.hidden = false;
    [dom.trayWifi, dom.trayVol, dom.trayClock].forEach((b) => {
      if (b && b.classList) b.classList.remove('active');
    });
    if (type === 'wifi' && dom.trayWifi && dom.trayWifi.classList) dom.trayWifi.classList.add('active');
    if (type === 'vol' && dom.trayVol && dom.trayVol.classList) dom.trayVol.classList.add('active');
    if (type === 'clock' && dom.trayClock && dom.trayClock.classList) dom.trayClock.classList.add('active');
    renderTrayFlyout();
  }

  function renderTrayFlyout() {
    if (!dom.trayFlyout || !state.trayFlyout) return;
    if (state.trayFlyout === 'wifi') {
      const wifiSvg = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/></svg>';
      const online = state.wifiOn && !state.airplaneMode;
      dom.trayFlyout.innerHTML = `
        <div class="win10-fly-title">Network &amp; Internet</div>
        <div class="win10-fly-list">
          ${state.wifiNetworks.map((n) => {
            const isConn = online && n.ssid === state.wifiSsid;
            return `
            <button type="button" class="win10-wifi-row ${isConn ? 'connected' : ''}" data-fly-ssid="${escapeHtml(n.ssid)}" style="width:100%;text-align:left;background:transparent;border:0;color:inherit;cursor:pointer;">
              <span style="color:${isConn ? '#38bdf8' : 'inherit'}">${wifiSvg}</span>
              <div class="win10-wifi-meta">
                <strong>${escapeHtml(n.ssid)}</strong>
                <small>${isConn ? 'Connected, secured' : `${escapeHtml(n.band)} • ${escapeHtml(n.signal)}`}</small>
              </div>
              ${isConn ? '<span class="win10-wifi-badge">✓</span>' : ''}
            </button>`;
          }).join('')}
        </div>
        <div class="win10-fly-actions">
          <button type="button" class="win10-ac-tile ${online ? 'active' : ''}" data-fly="wifi">Wi-Fi<small>${state.wifiOn ? 'On' : 'Off'}</small></button>
          <button type="button" class="win10-ac-tile ${state.airplaneMode ? 'active' : ''}" data-fly="plane">Airplane<small>${state.airplaneMode ? 'On' : 'Off'}</small></button>
        </div>
      `;
      dom.trayFlyout.querySelectorAll('[data-fly-ssid]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.wifiOn = true;
          state.airplaneMode = false;
          state.wifiSsid = btn.dataset.flySsid;
          syncTrayIcons();
          renderTrayFlyout();
          toast(`Connected to ${state.wifiSsid}`, 'success');
        });
      });
      dom.trayFlyout.querySelectorAll('[data-fly]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.dataset.fly === 'wifi') {
            state.wifiOn = !state.wifiOn;
            if (state.wifiOn) state.airplaneMode = false;
          } else {
            state.airplaneMode = !state.airplaneMode;
          }
          syncTrayIcons();
          renderTrayFlyout();
        });
      });
    } else if (state.trayFlyout === 'vol') {
      const effectiveVol = state.muted ? 0 : state.volume;
      dom.trayFlyout.innerHTML = `
        <div class="win10-fly-title">Speakers (Realtek High Definition Audio)</div>
        <div class="win10-vol-row">
          <button type="button" class="win10-btn" id="win10-fly-mute" title="Mute/Unmute">${effectiveVol === 0 ? '🔇' : '🔊'}</button>
          <input type="range" min="0" max="100" value="${effectiveVol}" id="win10-fly-vol-range" />
          <span class="win10-vol-val" id="win10-fly-vol-val">${effectiveVol}%</span>
        </div>
      `;
      const muteBtn = dom.trayFlyout.querySelector('#win10-fly-mute');
      const range = dom.trayFlyout.querySelector('#win10-fly-vol-range');
      const valEl = dom.trayFlyout.querySelector('#win10-fly-vol-val');
      if (muteBtn) {
        muteBtn.addEventListener('click', () => {
          state.muted = !state.muted;
          syncTrayIcons();
          renderTrayFlyout();
        });
      }
      if (range) {
        range.addEventListener('input', (e) => {
          state.volume = Number(e.target.value) || 0;
          state.muted = state.volume === 0;
          if (valEl) valEl.textContent = `${state.volume}%`;
          syncTrayIcons();
        });
      }
    } else if (state.trayFlyout === 'clock') {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      const today = now.getDate();
      const firstDay = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      const fullDate = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
      const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' });

      let cells = '';
      for (let i = 0; i < firstDay; i += 1) cells += '<span class="win10-cal-cell empty"></span>';
      for (let d = 1; d <= daysInMonth; d += 1) {
        cells += `<span class="win10-cal-cell ${d === today ? 'today' : ''}">${d}</span>`;
      }
      dom.trayFlyout.innerHTML = `
        <div class="win10-cal-time">${timeStr}</div>
        <div class="win10-cal-date">${fullDate}</div>
        <div class="win10-cal-month">${monthLabel}</div>
        <div class="win10-cal-weekdays"><span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span></div>
        <div class="win10-cal-grid">${cells}</div>
      `;
    }
  }

  function toggleTaskView(force) {
    state.taskViewOpen = typeof force === 'boolean' ? force : !state.taskViewOpen;
    if (dom.taskView) dom.taskView.hidden = !state.taskViewOpen;
    if (dom.taskViewBtn && dom.taskViewBtn.classList) dom.taskViewBtn.classList.toggle('active', state.taskViewOpen);
    if (state.taskViewOpen) {
      toggleStartMenu(false);
      toggleActionCenter(false);
      closeTrayFlyout();
      hideContextMenu();
      renderTaskView();
    }
  }

  function renderTaskView() {
    if (!dom.taskView) return;
    if (state.windows.length === 0) {
      dom.taskView.innerHTML = `
        <div class="win10-tv-header"><span>Task View — Desktop 1</span><button type="button" class="win10-btn" id="win10-tv-close">Close</button></div>
        <div class="win10-tv-empty">No open windows right now. Open an app from Start or the desktop.</div>
      `;
    } else {
      dom.taskView.innerHTML = `
        <div class="win10-tv-header"><span>Task View — ${state.windows.length} open window${state.windows.length > 1 ? 's' : ''}</span><button type="button" class="win10-btn" id="win10-tv-close">Close</button></div>
        <div class="win10-tv-grid">
          ${state.windows.map((w) => {
            const app = APPS[w.appId];
            return `
              <div class="win10-tv-card ${state.activeWinId === w.id ? 'active' : ''}" data-tv-win="${w.id}">
                <div class="win10-tv-card-head">
                  <span>${app.icon} ${escapeHtml(w.title)}</span>
                  <button type="button" class="win10-tv-x" data-tv-close="${w.id}" title="Close">✕</button>
                </div>
                <div class="win10-tv-preview">${app.icon}</div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }
    const closeBtn = dom.taskView.querySelector('#win10-tv-close');
    if (closeBtn) closeBtn.addEventListener('click', () => toggleTaskView(false));
    dom.taskView.querySelectorAll('[data-tv-win]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-tv-close]')) return;
        const winId = card.dataset.tvWin;
        focusWindow(winId);
        toggleTaskView(false);
        renderWindows();
        renderTaskbar();
      });
    });
    dom.taskView.querySelectorAll('[data-tv-close]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeWindow(btn.dataset.tvClose);
        renderTaskView();
      });
    });
  }

  function renderActionCenter() {
    if (!dom.actionCenter) return;
    dom.actionCenter.innerHTML = `
      <div class="win10-ac-header">
        <span>Action Center</span>
        ${state.notifications.length > 0 ? '<button type="button" class="win10-btn" id="win10-ac-clear" style="font-size:0.68rem;padding:2px 6px">Clear all</button>' : '<span class="win10-ac-badge">Win 10 Pro</span>'}
      </div>
      <div class="win10-ac-notifs">
        ${state.notifications.length === 0
          ? '<div class="win10-ac-empty">No new notifications</div>'
          : state.notifications.slice(0, 5).map((n) => `
            <div class="win10-ac-notif">
              <div class="win10-ac-notif-head"><strong>${escapeHtml(n.title)}</strong><span>${escapeHtml(n.time)}</span></div>
              <div class="win10-ac-notif-body">${escapeHtml(n.body)}</div>
            </div>
          `).join('')}
      </div>
      <div class="win10-ac-grid">
        <button type="button" class="win10-ac-tile ${state.wifiOn ? 'active' : ''}" data-ac="wifi">📶 Wi-Fi<small>${state.wifiOn ? 'CodeRek-5G' : 'Off'}</small></button>
        <button type="button" class="win10-ac-tile ${state.btOn ? 'active' : ''}" data-ac="bt">🔵 Bluetooth<small>${state.btOn ? 'Ready' : 'Off'}</small></button>
        <button type="button" class="win10-ac-tile ${state.nightLight ? 'active' : ''}" data-ac="night">🌙 Night Light<small>${state.nightLight ? 'On' : 'Off'}</small></button>
        <button type="button" class="win10-ac-tile ${state.soundEnabled ? 'active' : ''}" data-ac="sound">🔔 Sounds<small>${state.soundEnabled ? 'On' : 'Muted'}</small></button>
      </div>
      <label class="win10-ac-slider">
        <span>☀️ Brightness (${state.brightness}%)</span>
        <input type="range" min="50" max="100" value="${state.brightness}" id="win10-bright-range" />
      </label>
    `;
    const clearBtn = dom.actionCenter.querySelector('#win10-ac-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.notifications = [];
        renderActionCenter();
      });
    }
    dom.actionCenter.querySelectorAll('[data-ac]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.ac;
        if (k === 'wifi') state.wifiOn = !state.wifiOn;
        if (k === 'bt') state.btOn = !state.btOn;
        if (k === 'night') state.nightLight = !state.nightLight;
        if (k === 'sound') state.soundEnabled = !state.soundEnabled;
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
    if (dom.itemMenu) dom.itemMenu.hidden = true;
  }

  function showContextMenu(x, y) {
    if (!dom.contextMenu) return;
    if (dom.itemMenu) dom.itemMenu.hidden = true;
    if (dom.ctxPaste) dom.ctxPaste.disabled = !(state.clipboard && state.clipboard.item);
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

    const openByApp = new Map();
    state.windows.forEach((w) => {
      if (!openByApp.has(w.appId)) openByApp.set(w.appId, w);
    });

    const items = [];
    const seen = new Set();
    state.pinnedApps.forEach((appId) => {
      seen.add(appId);
      items.push({ appId, win: openByApp.get(appId) || null, pinned: true });
    });
    state.windows.forEach((win) => {
      if (!seen.has(win.appId)) {
        seen.add(win.appId);
        items.push({ appId: win.appId, win, pinned: false });
      }
    });

    items.forEach(({ appId, win, pinned }) => {
      const app = APPS[appId];
      if (!app) return;
      const isOpen = Boolean(win);
      const isActive = isOpen && state.activeWinId === win.id && !win.minimized;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `win10-tb-app ${isOpen ? 'is-open' : 'is-pinned'} ${isActive ? 'active' : ''}`;
      btn.title = app.title;
      btn.innerHTML = `<span>${app.icon}</span>${!pinned || isOpen ? `<span class="win10-tb-title">${escapeHtml(win ? win.title : app.title)}</span>` : ''}`;
      btn.addEventListener('click', () => {
        if (!win) {
          openApp(appId);
          return;
        }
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
    if (state.windows.length > 1) playWinSound('open');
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
    let pendingSnap = null;

    function updateSnapPreview(snapZone) {
      pendingSnap = snapZone;
      if (!dom.snapPreview) return;
      if (!snapZone) {
        dom.snapPreview.hidden = true;
        dom.snapPreview.className = 'win10-snap-preview';
        return;
      }
      dom.snapPreview.hidden = false;
      dom.snapPreview.className = `win10-snap-preview zone-${snapZone}`;
    }

    titleBar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      if (win.maximized || win.snap) {
        win.maximized = false;
        win.snap = null;
      }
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
      if (el) {
        if (el.classList) {
          el.classList.remove('maximized', 'snap-left', 'snap-right');
        }
        if (el.style) {
          el.style.left = `${win.x}px`;
          el.style.top = `${win.y}px`;
          el.style.width = `${win.w}px`;
          el.style.height = `${win.h}px`;
        }
      }
      if (dom.desktop && dom.desktop.getBoundingClientRect) {
        const rect = dom.desktop.getBoundingClientRect();
        const relX = e.clientX - rect.left;
        const relY = e.clientY - rect.top;
        if (relY <= 10) updateSnapPreview('top');
        else if (relX <= 16) updateSnapPreview('left');
        else if (relX >= rect.width - 16) updateSnapPreview('right');
        else updateSnapPreview(null);
      }
    });

    titleBar.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      if (pendingSnap === 'top') {
        win.maximized = true;
        win.snap = null;
        renderWindows();
      } else if (pendingSnap === 'left' || pendingSnap === 'right') {
        win.maximized = false;
        win.snap = pendingSnap;
        renderWindows();
      }
      updateSnapPreview(null);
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

  function getFolderList(pathStr) {
    if (!pathStr || pathStr === 'This PC') return null;
    const parts = String(pathStr).split('/').filter(Boolean);
    let current = state.fs[parts[0]];
    if (!Array.isArray(current)) return null;
    for (let i = 1; i < parts.length; i += 1) {
      const sub = current.find((it) => it.type === 'folder' && it.name === parts[i]);
      if (!sub) return null;
      if (!Array.isArray(sub.children)) sub.children = [];
      current = sub.children;
    }
    return current;
  }

  function refreshOpenExplorers() {
    renderDesktopIcons();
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
    const rawItems = inRoot ? [] : (getFolderList(state.explorerPath) || []);
    const eq = (state.explorerQuery || '').trim().toLowerCase();
    const items = eq ? rawItems.filter((it) => it.name.toLowerCase().includes(eq)) : rawItems;
    const winPath = state.explorerPath === 'This PC' ? 'This PC' : 'C:\\Users\\Hama\\' + state.explorerPath.replace(/\//g, '\\');
    const rootFolder = state.explorerPath.split('/')[0];

    body.innerHTML = `
      <div class="win10-exp-shell">
        <div class="win10-exp-toolbar">
          <button type="button" class="win10-btn" data-exp-up ${inRoot ? 'disabled' : ''}>↑ Up</button>
          <div class="win10-exp-path">${WIN10_ICONS.explorer} ${escapeHtml(winPath)}</div>
          ${!inRoot ? `<input type="text" id="exp-search" value="${escapeHtml(state.explorerQuery || '')}" placeholder="Search..." style="width:110px;padding:3px 7px;border-radius:4px;border:1px solid rgba(148,163,184,0.3);background:rgba(15,23,42,0.5);color:inherit;font-size:12px;">` : ''}
          ${!inRoot ? '<button type="button" class="win10-btn accent" data-exp-new>+ Folder</button><button type="button" class="win10-btn" data-exp-newfile>+ File</button>' : ''}
        </div>
        <div class="win10-exp-body">
          <aside class="win10-exp-nav">
            <button type="button" class="win10-exp-nav-item ${inRoot ? 'active' : ''}" data-exp-go="This PC">${WIN10_ICONS.explorer} This PC</button>
            ${folders.map((f) => `<button type="button" class="win10-exp-nav-item ${rootFolder === f ? 'active' : ''}" data-exp-go="${escapeHtml(f)}">${WIN10_ICONS.folder} ${escapeHtml(f)}</button>`).join('')}
          </aside>
          <div class="win10-exp-main">
            ${inRoot ? `
              <div class="win10-exp-section">Folders (${folders.length})</div>
              <div class="win10-exp-grid">
                ${folders.map((f) => `<button type="button" class="win10-exp-item" data-exp-go="${escapeHtml(f)}"><span>${WIN10_ICONS.folder}</span><span>${escapeHtml(f)}</span></button>`).join('')}
              </div>
              <div class="win10-exp-section">Devices and drives (2)</div>
              <div class="win10-exp-drives">
                <div class="win10-drive-card" data-exp-go="Documents">
                  <div class="win10-drive-head">${WIN10_ICONS.explorer} Local Disk (C:)</div>
                  <div class="win10-drive-bar"><span style="width:42%"></span></div>
                  <div class="win10-drive-meta">148 GB free of 256 GB</div>
                </div>
                <div class="win10-drive-card" data-exp-go="Downloads">
                  <div class="win10-drive-head">${WIN10_ICONS.winsetup} Data (D:)</div>
                  <div class="win10-drive-bar"><span style="width:18%"></span></div>
                  <div class="win10-drive-meta">410 GB free of 500 GB</div>
                </div>
              </div>
            ` : `
              <div class="win10-exp-list">
                ${items.length === 0 ? '<div class="win10-empty">This folder is empty.</div>' : items.map((it, idx) => `
                  <div class="win10-exp-row">
                    <button type="button" class="win10-exp-file-btn" data-exp-open="${idx}">
                      <span>${it.type === 'folder' ? WIN10_ICONS.folder : (/\.exe$/i.test(it.name) ? (it.assetUrl ? WIN10_ICONS.winsetup : WIN10_ICONS.exe) : WIN10_ICONS.file)}</span>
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
        state.explorerQuery = '';
        state.explorerPath = btn.dataset.expGo;
        renderExplorerBody(body);
      });
    });
    const expSearch = body.querySelector('#exp-search');
    if (expSearch) {
      expSearch.addEventListener('input', (e) => {
        state.explorerQuery = e.target.value;
        renderExplorerBody(body);
        const again = body.querySelector('#exp-search');
        if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
      });
    }
    const upBtn = body.querySelector('[data-exp-up]');
    if (upBtn) {
      upBtn.addEventListener('click', () => {
        const parts = state.explorerPath.split('/').filter(Boolean);
        state.explorerPath = parts.length > 1 ? parts.slice(0, -1).join('/') : 'This PC';
        renderExplorerBody(body);
      });
    }
    const newBtn = body.querySelector('[data-exp-new]');
    if (newBtn) {
      newBtn.addEventListener('click', () => {
        const list = getFolderList(state.explorerPath);
        if (!list) return;
        const n = list.filter((i) => i.name.startsWith('New Folder')).length + 1;
        list.push({ name: n === 1 ? 'New Folder' : `New Folder (${n})`, type: 'folder', size: '--', children: [] });
        saveWin10State();
        refreshOpenExplorers();
      });
    }
    const newFileBtn = body.querySelector('[data-exp-newfile]');
    if (newFileBtn) {
      newFileBtn.addEventListener('click', () => {
        const list = getFolderList(state.explorerPath);
        if (!list) return;
        const n = list.filter((i) => i.name.startsWith('note')).length + 1;
        const fname = `note-${n}.txt`;
        list.push({ name: fname, type: 'file', size: '1 KB', content: '' });
        saveWin10State();
        refreshOpenExplorers();
      });
    }
    body.querySelectorAll('[data-exp-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = items[Number(btn.dataset.expOpen)];
        if (!item) return;
        if (item.type === 'folder') {
          state.explorerPath = `${state.explorerPath}/${item.name}`;
          renderExplorerBody(body);
        } else if (item.type === 'file' && item.name.endsWith('.txt')) {
          openApp('notepad', { fileName: item.name, folder: state.explorerPath });
        } else if (item.type === 'file' && item.name === 'MediaCreationTool_22H2.exe') {
          openApp('winsetup');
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
          saveWin10State();
          refreshOpenExplorers();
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
          const target = getFolderList(item.origin) || state.fs.Documents;
          target.push({ name: item.name, type: item.type, size: item.size, content: item.content, children: item.children });
          saveWin10State();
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
    const searchArr = (arr) => {
      if (!Array.isArray(arr)) return null;
      for (const item of arr) {
        if (item.name === name && item.type === 'file') return item;
        if (item.type === 'folder' && Array.isArray(item.children)) {
          const nested = searchArr(item.children);
          if (nested) return nested;
        }
      }
      return null;
    };
    for (const folder of Object.values(state.fs)) {
      const f = searchArr(folder);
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
        title: 'New Tab — Edge',
        html: `
          <div class="win10-edge-hero">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
              <span style="width:28px;height:28px;display:inline-flex;">${WIN10_ICONS.edge}</span>
              <h3 style="margin:0;">Microsoft Edge (Windows 10)</h3>
            </div>
            <p>ئەزموونی وێب و ویندۆز ١٠ لە ناو CodeRek — خێرا و مۆدێرن.</p>
            <div class="win10-edge-cards">
              <button type="button" class="win10-edge-card" data-edge-nav="https://coderek.local/guide">CMD Commands Guide</button>
              <button type="button" class="win10-edge-card" data-edge-nav="https://coderek.local/network">Network &amp; IP Status</button>
              <button type="button" class="win10-edge-card" data-edge-nav="https://coderek.local/about">About CodeRek</button>
            </div>
          </div>
        `
      },
      'https://coderek.local/guide': {
        title: 'CMD Guide',
        html: `
          <div class="win10-edge-hero">
            <h3>Useful Windows 10 CMD Commands</h3>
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
        title: 'Network Status',
        html: `
          <div class="win10-edge-hero">
            <h3>Connection: ${state.wifiOn && !state.airplaneMode ? `Connected (${escapeHtml(state.wifiSsid)})` : 'Disconnected'}</h3>
            <p>IPv4: 192.168.1.105 • Gateway: 192.168.1.1 • DNS: 8.8.8.8</p>
          </div>
        `
      },
      'https://coderek.local/about': {
        title: 'About CodeRek',
        html: `
          <div class="win10-edge-hero">
            <h3>CodeRek Studio</h3>
            <p>Created by Hama (@IT_Kurd0) — Multi-language IDE, Cisco Packet Tracer &amp; Windows 10 Simulator.</p>
          </div>
        `
      }
    };
    const page = pages[state.edgeUrl] || {
      title: state.edgeUrl,
      html: `<div class="win10-edge-hero"><h3>${escapeHtml(state.edgeUrl)}</h3><p>Simulated offline browser view inside Windows 10.</p></div>`
    };
    body.innerHTML = `
      <div class="win10-edge-shell">
        <div style="display:flex;gap:4px;padding:4px 8px 0;background:rgba(15,23,42,0.75);border-bottom:1px solid rgba(255,255,255,0.08);font-size:11px;">
          <button type="button" data-edge-nav="https://coderek.local/home" style="padding:5px 10px;border:0;border-radius:5px 5px 0 0;cursor:pointer;background:${state.edgeUrl === 'https://coderek.local/home' ? 'rgba(56,189,248,0.2)' : 'transparent'};color:#e2e8f0;">Home</button>
          <button type="button" data-edge-nav="https://coderek.local/guide" style="padding:5px 10px;border:0;border-radius:5px 5px 0 0;cursor:pointer;background:${state.edgeUrl === 'https://coderek.local/guide' ? 'rgba(56,189,248,0.2)' : 'transparent'};color:#e2e8f0;">CMD Guide</button>
          <button type="button" data-edge-nav="https://coderek.local/network" style="padding:5px 10px;border:0;border-radius:5px 5px 0 0;cursor:pointer;background:${state.edgeUrl === 'https://coderek.local/network' ? 'rgba(56,189,248,0.2)' : 'transparent'};color:#e2e8f0;">Network</button>
        </div>
        <form class="win10-edge-bar" id="win10-edge-form">
          <button type="button" class="win10-btn" data-edge-nav="https://coderek.local/home" title="Home">Home</button>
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
    const sIcon = (d) => `<svg class="win10-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const setIcons = {
      system: sIcon('<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>'),
      devices: sIcon('<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/>'),
      network: sIcon('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
      personalization: sIcon('<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/>'),
      apps: sIcon('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
      accounts: sIcon('<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>'),
      time: sIcon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
      ease: sIcon('<circle cx="12" cy="4.5" r="1.5"/><path d="M5 8h14M12 8v6l-3 6M12 14l3 6"/>'),
      privacy: sIcon('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
      update: sIcon('<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>'),
      home: sIcon('<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>'),
      search: sIcon('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
      wifi: sIcon('<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/>'),
      bell: sIcon('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'),
      shield: sIcon('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>'),
      sub: sIcon('<circle cx="12" cy="12" r="3"/>')
    };

    const categories = [
      { id: 'system', icon: setIcons.system, title: 'System', sub: 'Display, sound, notifications, power', defaultSub: 'display' },
      { id: 'devices', icon: setIcons.devices, title: 'Devices', sub: 'Bluetooth, printers, mouse', defaultSub: 'bluetooth' },
      { id: 'network', icon: setIcons.network, title: 'Network & Internet', sub: 'Wi-Fi, airplane mode, VPN', defaultSub: 'wifi' },
      { id: 'personalization', icon: setIcons.personalization, title: 'Personalization', sub: 'Background, lock screen, colors', defaultSub: 'background' },
      { id: 'apps', icon: setIcons.apps, title: 'Apps', sub: 'Installed apps, defaults, features', defaultSub: 'apps_list' },
      { id: 'accounts', icon: setIcons.accounts, title: 'Accounts', sub: 'Your accounts, email, sync, work', defaultSub: 'info' },
      { id: 'time', icon: setIcons.time, title: 'Time & Language', sub: 'Speech, region, date', defaultSub: 'datetime' },
      { id: 'ease', icon: setIcons.ease, title: 'Ease of Access', sub: 'Narrator, magnifier, high contrast', defaultSub: 'display_ease' },
      { id: 'privacy', icon: setIcons.privacy, title: 'Privacy', sub: 'Location, camera, microphone', defaultSub: 'general' },
      { id: 'update', icon: setIcons.update, title: 'Update & Security', sub: 'Windows Update, recovery, backup', defaultSub: 'winupdate' }
    ];

    const subMenus = {
      system: [
        { id: 'display', icon: setIcons.system, label: 'Display' },
        { id: 'sound', icon: setIcons.bell, label: 'Sound' },
        { id: 'notifications', icon: setIcons.bell, label: 'Notifications & actions' },
        { id: 'power', icon: setIcons.sub, label: 'Power & sleep' },
        { id: 'storage', icon: setIcons.sub, label: 'Storage' },
        { id: 'multitasking', icon: setIcons.apps, label: 'Multitasking' },
        { id: 'about', icon: setIcons.sub, label: 'About' }
      ],
      devices: [
        { id: 'bluetooth', icon: setIcons.devices, label: 'Bluetooth & other devices' },
        { id: 'printers', icon: setIcons.sub, label: 'Printers & scanners' },
        { id: 'typing', icon: setIcons.devices, label: 'Typing & AutoPlay' }
      ],
      network: [
        { id: 'wifi', icon: setIcons.wifi, label: 'Status & Wi-Fi' },
        { id: 'vpn', icon: setIcons.shield, label: 'VPN' },
        { id: 'airplane', icon: setIcons.network, label: 'Airplane mode' },
        { id: 'ethernet', icon: setIcons.sub, label: 'Ethernet & Proxy' }
      ],
      personalization: [
        { id: 'background', icon: setIcons.personalization, label: 'Background' },
        { id: 'colors', icon: setIcons.personalization, label: 'Colors' },
        { id: 'themes', icon: setIcons.apps, label: 'Themes' },
        { id: 'lockscreen', icon: setIcons.privacy, label: 'Lock screen' },
        { id: 'taskbar_set', icon: setIcons.system, label: 'Taskbar & Desktop' }
      ],
      apps: [
        { id: 'apps_list', icon: setIcons.apps, label: 'Apps & features' },
        { id: 'default_apps', icon: setIcons.sub, label: 'Default apps' },
        { id: 'startup', icon: setIcons.update, label: 'Startup' }
      ],
      accounts: [
        { id: 'info', icon: setIcons.accounts, label: 'Your info' },
        { id: 'signin', icon: setIcons.privacy, label: 'Sign-in options' },
        { id: 'family', icon: setIcons.accounts, label: 'Family & other users' }
      ],
      time: [
        { id: 'datetime', icon: setIcons.time, label: 'Date & time' },
        { id: 'region', icon: setIcons.network, label: 'Region & language' },
        { id: 'speech', icon: setIcons.bell, label: 'Speech' }
      ],
      ease: [
        { id: 'display_ease', icon: setIcons.ease, label: 'Display & contrast' },
        { id: 'narrator', icon: setIcons.bell, label: 'Narrator & Magnifier' }
      ],
      privacy: [
        { id: 'general', icon: setIcons.privacy, label: 'App permissions' },
        { id: 'diagnostics', icon: setIcons.shield, label: 'Diagnostics & feedback' }
      ],
      update: [
        { id: 'winupdate', icon: setIcons.update, label: 'Windows Update' },
        { id: 'winsec', icon: setIcons.shield, label: 'Windows Security' },
        { id: 'backup', icon: setIcons.sub, label: 'Backup' },
        { id: 'activation', icon: setIcons.shield, label: 'Activation' },
        { id: 'recovery', icon: setIcons.update, label: 'Recovery' }
      ]
    };

    const accentSwatches = [
      { name: 'Windows Blue', hex: '#0078d4' },
      { name: 'Cobalt Sky', hex: '#0284c7' },
      { name: 'Royal Purple', hex: '#7c3aed' },
      { name: 'Emerald', hex: '#059669' },
      { name: 'Crimson', hex: '#dc2626' },
      { name: 'Amber Gold', hex: '#d97706' }
    ];

    const renderSwitch = (id, checked, label) => `
      <label class="win10-ms-switch-row">
        <span class="win10-ms-switch-label">${escapeHtml(label)}</span>
        <span class="win10-ms-switch-ctrl">
          <input type="checkbox" id="${id}" ${checked ? 'checked' : ''} />
          <span class="win10-ms-switch-track"></span>
          <span class="win10-ms-switch-state">${checked ? 'On' : 'Off'}</span>
        </span>
      </label>
    `;

    const q = state.settingsQuery.trim().toLowerCase();

    if (state.settingsPage === 'home') {
      const filtered = categories.filter((c) => !q || c.title.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q));
      body.innerHTML = `
        <div class="win10-ms-home">
          <div class="win10-ms-banner">
            <div class="win10-ms-user-pill">
              <div class="win10-ms-avatar">${setIcons.accounts}</div>
              <div>
                <div class="win10-ms-uname">Hama</div>
                <div class="win10-ms-umeta">DESKTOP-CODEREK • Administrator</div>
              </div>
            </div>
            <div class="win10-ms-banner-actions">
              <button type="button" class="win10-ms-stat-pill" data-set-cat="network" data-set-sub="wifi">
                <span>${state.wifiOn && !state.airplaneMode ? setIcons.wifi : setIcons.network}</span>
                <div><strong>${state.wifiOn && !state.airplaneMode ? escapeHtml(state.wifiSsid) : 'Offline'}</strong><small>Network</small></div>
              </button>
              <button type="button" class="win10-ms-stat-pill" data-set-cat="update" data-set-sub="winupdate">
                <span>${setIcons.update}</span>
                <div><strong>Up to date</strong><small>Windows Update</small></div>
              </button>
            </div>
          </div>

          <h2 class="win10-ms-title">${isKu() ? 'ڕێکخستنەکانی ویندۆز' : 'Windows Settings'}</h2>
          <div class="win10-ms-search-wrap">
            <input type="text" class="win10-ms-search" id="win10-set-search" value="${escapeHtml(state.settingsQuery)}" placeholder="Find a setting" />
            <span class="win10-ms-search-ico">${setIcons.search}</span>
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
          <div class="win10-ms-monitor-box">
            <div class="win10-ms-monitor"><span>1</span></div>
            <div class="win10-ms-monitor-meta">
              <strong>Generic PnP Monitor</strong>
              <small>${escapeHtml(state.displayRes)} • ${escapeHtml(state.displayOrient)}</small>
            </div>
          </div>
          <h4 class="win10-ms-sub-h4">Brightness and color</h4>
          <div class="win10-ms-card-panel">
            <label class="win10-ms-field">
              <span>Change brightness (${state.brightness}%)</span>
              <input type="range" min="50" max="100" value="${state.brightness}" id="set-bright" />
            </label>
            ${renderSwitch('set-night', state.nightLight, 'Night light (warm colors)')}
          </div>
          <h4 class="win10-ms-sub-h4">Scale and layout</h4>
          <div class="win10-ms-card-panel">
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
          </div>
        `;
      } else if (state.settingsSub === 'sound') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Sound</h2>
          <div class="win10-ms-card-panel">
            <h4 class="win10-ms-sub-h4" style="margin-top:0">Output</h4>
            <div class="win10-about-card" style="margin-bottom:12px">🔊 Speakers (Realtek High Definition Audio)</div>
            <label class="win10-ms-field">
              <span>Master volume (${state.muted ? 0 : state.volume}%)</span>
              <input type="range" min="0" max="100" value="${state.muted ? 0 : state.volume}" id="set-vol" />
            </label>
            ${renderSwitch('set-mute', state.muted, 'Mute audio output')}
          </div>
        `;
      } else if (state.settingsSub === 'power') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Power &amp; sleep</h2>
          <div class="win10-ms-card-panel">
            <div><strong>Screen:</strong> On battery power, turn off after 10 minutes</div>
            <div style="margin-top:6px"><strong>Sleep:</strong> When plugged in, PC goes to sleep after 30 minutes</div>
            <div style="margin-top:10px;color:#7dd3fc">🔋 Battery: 98% (Plugged in)</div>
          </div>
        `;
      } else if (state.settingsSub === 'storage') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Storage</h2>
          <div class="win10-ms-card-panel">
            <div class="win10-drive-head">💾 Local Disk (C:) — 108 GB used of 256 GB</div>
            <div class="win10-drive-bar"><span style="width:42%"></span></div>
            <div class="win10-drive-meta" style="margin-bottom:12px">148 GB free</div>
            <div class="win10-ms-storage-rows">
              <div><span>⚙️ System &amp; reserved</span><span>42.4 GB</span></div>
              <div><span>📦 Apps &amp; features</span><span>38.6 GB</span></div>
              <div><span>📄 Documents &amp; Desktop</span><span>18.2 GB</span></div>
              <div><span>🗑️ Temporary files</span><span>8.8 GB</span></div>
            </div>
            <button type="button" class="win10-btn" id="set-clean-temp" style="margin-top:10px">Clean temporary files</button>
          </div>
        `;
      } else if (state.settingsSub === 'about') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">About</h2>
          <div class="win10-ms-card-panel">
            <h4 class="win10-ms-sub-h4" style="margin-top:0">Device specifications</h4>
            <div class="win10-ms-kv-list">
              <div><span>Device name</span><strong>DESKTOP-CODEREK</strong></div>
              <div><span>Processor</span><strong>Virtual x64 Studio CPU @ 3.60GHz</strong></div>
              <div><span>Installed RAM</span><strong>16.0 GB</strong></div>
              <div><span>System type</span><strong>64-bit operating system, x64-based processor</strong></div>
            </div>
          </div>
          <div class="win10-ms-card-panel" style="margin-top:12px">
            <h4 class="win10-ms-sub-h4" style="margin-top:0">Windows specifications</h4>
            <div class="win10-ms-kv-list">
              <div><span>Edition</span><strong>Windows 10 Pro</strong></div>
              <div><span>Version</span><strong>22H2</strong></div>
              <div><span>OS build</span><strong>19045.4651</strong></div>
              <div><span>Experience</span><strong>Windows Feature Experience Pack 1000.19060</strong></div>
            </div>
            <button type="button" class="win10-btn" id="set-copy-about" style="margin-top:10px">Copy specifications</button>
          </div>
        `;
      } else if (state.settingsSub === 'bluetooth') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Bluetooth &amp; other devices</h2>
          <div class="win10-ms-card-panel">
            ${renderSwitch('set-bt', state.btOn, 'Bluetooth')}
            ${state.btOn ? `
              <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:12px;opacity:0.8">Paired &amp; nearby Bluetooth devices</span>
                <button type="button" class="win10-btn accent" id="set-bt-scan">Scan for devices</button>
              </div>
              <div class="win10-ms-kv-list" style="margin-top:8px">
                ${state.btDevices.map((d) => `
                  <div>
                    <span>${setIcons.devices} ${escapeHtml(d.name)} <small style="opacity:0.65">(${escapeHtml(d.type)})</small></span>
                    <button type="button" class="win10-btn" data-bt-toggle="${d.id}" style="padding:2px 8px;font-size:11px;">${d.connected ? 'Disconnect' : 'Connect'}</button>
                  </div>
                `).join('')}
              </div>
            ` : '<div style="margin-top:8px;font-size:12px;opacity:0.65">Turn on Bluetooth to connect wireless devices.</div>'}
          </div>
          <div class="win10-ms-card-panel" style="margin-top:12px">
            <h4 class="win10-ms-sub-h4" style="margin-top:0">Mouse, keyboard, &amp; pen</h4>
            <div class="win10-ms-kv-list">
              <div><span>${setIcons.devices} HID-compliant mouse</span><span style="color:#4ade80">Connected</span></div>
              <div><span>${setIcons.devices} Standard PS/2 Keyboard</span><span style="color:#4ade80">Connected</span></div>
            </div>
          </div>
        `;
      } else if (state.settingsSub === 'wifi' || state.settingsSub === 'airplane') {
        const curNet = state.wifiNetworks.find((n) => n.ssid === state.wifiSsid) || state.wifiNetworks[0];
        const online = state.wifiOn && !state.airplaneMode;
        detailHtml = `
          <h2 class="win10-ms-sub-h2">${state.settingsSub === 'wifi' ? 'Network status &amp; Wi-Fi' : 'Airplane mode'}</h2>
          <div class="win10-ms-net-diagram">
            <div class="win10-ms-net-node" style="color:#38bdf8">${setIcons.system}<span>This PC</span></div>
            <div class="win10-ms-net-line ${online ? 'ok' : 'off'}"></div>
            <div class="win10-ms-net-node" style="color:${online ? '#4ade80' : '#94a3b8'}">${setIcons.wifi}<span>${online ? escapeHtml(state.wifiSsid) : 'Disconnected'}</span></div>
            <div class="win10-ms-net-line ${online ? 'ok' : 'off'}"></div>
            <div class="win10-ms-net-node" style="color:${online ? '#38bdf8' : '#94a3b8'}">${setIcons.network}<span>Internet</span></div>
          </div>
          <div class="win10-ms-card-panel">
            ${renderSwitch('set-wifi', state.wifiOn, 'Wi-Fi')}
            ${renderSwitch('set-plane', state.airplaneMode, 'Airplane mode')}
          </div>
          ${online ? `
            <div class="win10-ms-card-panel" style="margin-top:12px">
              <h4 class="win10-ms-sub-h4" style="margin-top:0">Available Wi-Fi networks</h4>
              <div class="win10-ms-kv-list">
                ${state.wifiNetworks.map((n) => `
                  <div>
                    <span>${setIcons.wifi} <strong>${escapeHtml(n.ssid)}</strong> <small style="opacity:0.65">(${escapeHtml(n.band)} • ${escapeHtml(n.signal)})</small></span>
                    <button type="button" class="win10-btn ${n.ssid === state.wifiSsid ? 'accent' : ''}" data-wifi-pick="${escapeHtml(n.ssid)}" style="padding:2px 8px;font-size:11px;">${n.ssid === state.wifiSsid ? 'Connected' : 'Connect'}</button>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
          <div class="win10-ms-card-panel" style="margin-top:12px">
            <div class="win10-ms-kv-list">
              <div><span>IPv4 address</span><strong>${online ? '192.168.1.105' : 'Not assigned'}</strong></div>
              <div><span>DNS servers</span><strong>${online ? '8.8.8.8, 1.1.1.1' : '--'}</strong></div>
              <div><span>Link speed</span><strong>${online ? escapeHtml(curNet.speed) : '0 Mbps'}</strong></div>
            </div>
            <button type="button" class="win10-btn" id="set-net-trouble" style="margin-top:10px">Network troubleshooter</button>
          </div>
        `;
      } else if (state.settingsSub === 'background' || state.settingsSub === 'colors') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">${state.settingsSub === 'background' ? 'Background' : 'Colors'}</h2>
          <div class="win10-ms-preview-stage wp-preview-${state.wallpaper}">
            <div class="win10-ms-preview-win ${state.winTheme}">
              <div class="win10-ms-preview-bar" style="background:${state.accentColor}"></div>
              <span>Active Window</span>
            </div>
            <div class="win10-ms-preview-tb"></div>
          </div>
          <h4 class="win10-ms-sub-h4">Choose your wallpaper</h4>
          <div class="win10-ms-wp-thumbs">
            ${Object.entries(WALLPAPERS).map(([id, wp]) => `
              <button type="button" class="win10-ms-wp-thumb ${!state.customWallpaperUrl && state.wallpaper === id ? 'active' : ''}" data-wp="${id}">
                <span class="win10-ms-wp-swatch wp-preview-${id}"></span>
                <span>${escapeHtml(wp.label)}</span>
              </button>
            `).join('')}
          </div>
          <div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap;">
            <label class="win10-btn accent" style="cursor:pointer;">
              Browse custom image
              <input type="file" id="set-wp-upload" accept="image/*" hidden />
            </label>
            ${state.customWallpaperUrl ? '<button type="button" class="win10-btn" id="set-wp-clear">Clear custom image</button>' : ''}
          </div>
          <h4 class="win10-ms-sub-h4">Choose your mode</h4>
          <div class="win10-wp-grid">
            <button type="button" class="win10-wp-chip ${state.winTheme === 'dark' ? 'active' : ''}" data-wtheme="dark">${sIcon('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>')} Dark</button>
            <button type="button" class="win10-wp-chip ${state.winTheme === 'light' ? 'active' : ''}" data-wtheme="light">${sIcon('<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>')} Light</button>
          </div>
          <h4 class="win10-ms-sub-h4">Choose your accent color</h4>
          <div class="win10-ms-swatches">
            ${accentSwatches.map((s) => `
              <button type="button" class="win10-ms-swatch ${state.accentColor === s.hex ? 'active' : ''}" style="background:${s.hex}" data-accent="${s.hex}" title="${s.name}"></button>
            `).join('')}
          </div>
        `;
      } else if (state.settingsSub === 'apps_list') {
        const aq = state.appsFilter.trim().toLowerCase();
        const appRows = Object.values(APPS).filter((a) => !aq || a.title.toLowerCase().includes(aq));
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Apps &amp; features</h2>
          <div style="margin-bottom:10px;">
            <input type="text" class="win10-ms-search" id="set-apps-filter" value="${escapeHtml(state.appsFilter)}" placeholder="Search this list" />
          </div>
          <div class="win10-ms-apps-list">
            ${appRows.map((a) => `
              <div class="win10-ms-app-row">
                <span class="win10-ms-app-ico">${a.icon}</span>
                <div class="win10-ms-app-info">
                  <strong>${escapeHtml(a.title)}</strong>
                  <small>Microsoft Corporation • Built-in</small>
                </div>
                <button type="button" class="win10-btn" data-open-app="${a.id}">Open</button>
              </div>
            `).join('')}
          </div>
        `;
      } else if (state.settingsSub === 'info') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Your info</h2>
          <div class="win10-ms-card-panel">
            <div class="win10-ms-user-pill">
              <div class="win10-ms-avatar" style="width:48px;height:48px;">${setIcons.accounts}</div>
              <div>
                <div class="win10-ms-uname">Hama</div>
                <div class="win10-ms-umeta">Local Account • Administrator</div>
                <div class="win10-ms-umeta">Telegram: @IT_Kurd0</div>
              </div>
            </div>
            <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="win10-btn" data-set-subnav="signin">Sign-in options</button>
              <button type="button" class="win10-btn" data-set-subnav="family">Family &amp; other users</button>
            </div>
          </div>
        `;
      } else if (state.settingsSub === 'datetime') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Date &amp; time</h2>
          <div class="win10-ms-card-panel">
            <div style="display:flex;align-items:center;gap:8px;font-size:1.05rem;font-weight:600;margin-bottom:10px">${setIcons.time} ${new Date().toLocaleString()}</div>
            ${renderSwitch('set-autotime', state.autoTime, 'Set time automatically')}
            <label class="win10-ms-field" style="margin-top:10px;">
              <span>Time zone</span>
              <select id="set-timezone" class="win10-ms-select">
                ${['(UTC+03:00) Baghdad / Erbil', '(UTC+00:00) London / UTC', '(UTC+01:00) Berlin / Paris', '(UTC-05:00) Eastern Time (US)'].map((z) => `<option ${state.timeZone === z ? 'selected' : ''}>${z}</option>`).join('')}
              </select>
            </label>
            <button type="button" class="win10-btn accent" id="set-sync-time" style="margin-top:10px">Sync now</button>
          </div>
        `;
      } else if (state.settingsSub === 'display_ease') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Ease of Access</h2>
          <div class="win10-ms-card-panel">
            ${renderSwitch('set-night', state.nightLight, 'Warm Night Light filter')}
            ${renderSwitch('set-contrast', state.highContrast, 'High contrast mode')}
            <label class="win10-ms-field" style="margin-top:10px;">
              <span>Make text bigger</span>
              <select id="set-scale" class="win10-ms-select">
                ${['100%', '125% (Recommended)', '150%', '175%'].map((v) => `<option ${state.displayScale === v ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </label>
          </div>
        `;
      } else if (state.settingsSub === 'general') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">App permissions</h2>
          <div class="win10-ms-card-panel">
            ${renderSwitch('set-ploc', state.privacyLoc, 'Location access for apps')}
            ${renderSwitch('set-pcam', state.privacyCam, 'Camera access for apps')}
            ${renderSwitch('set-pmic', state.privacyMic, 'Microphone access for apps')}
            <div style="margin-top:10px;font-size:12px;opacity:0.75">
              Active permissions: ${[state.privacyLoc && 'Location', state.privacyCam && 'Camera', state.privacyMic && 'Microphone'].filter(Boolean).join(', ') || 'None'}
            </div>
          </div>
        `;
      } else if (state.settingsSub === 'winupdate') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Windows Update</h2>
          <div class="win10-ms-card-panel">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
              <span style="color:#4ade80;font-size:1.5rem">${setIcons.shield}</span>
              <div>
                <strong>${state.updatesPaused ? 'Updates paused for 7 days' : escapeHtml(state.updateStatus)}</strong>
                <div style="font-size:0.74rem;color:#94a3b8">Windows 10 Pro, version 22H2 (OS Build 19045.4651)</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="win10-btn accent" id="set-check-upd">Check for updates</button>
              <button type="button" class="win10-btn" id="set-pause-upd">${state.updatesPaused ? 'Resume updates' : 'Pause updates for 7 days'}</button>
            </div>
          </div>
          <div class="win10-ms-card-panel" style="margin-top:12px">
            <h4 class="win10-ms-sub-h4" style="margin-top:0">Update history</h4>
            <div class="win10-ms-kv-list">
              <div><span>2026-12 Cumulative Update (KB5046613)</span><strong style="color:#4ade80">Installed</strong></div>
              <div><span>Windows Defender Intelligence Update</span><strong style="color:#4ade80">Installed</strong></div>
            </div>
          </div>
        `;
      } else if (state.settingsSub === 'notifications') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Notifications &amp; actions</h2>
          <div class="win10-ms-card-panel">
            ${renderSwitch('set-soundfx', state.soundEnabled, 'Play Windows system sounds')}
            <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:12px;opacity:0.8">Recent notifications: ${state.notifications.length}</span>
              <button type="button" class="win10-btn" id="set-clear-notif">Clear all notifications</button>
            </div>
          </div>
        `;
      } else if (state.settingsSub === 'printers') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Printers &amp; scanners</h2>
          <div class="win10-ms-card-panel">
            <div class="win10-ms-kv-list">
              <div><span>Microsoft Print to PDF</span><span style="color:#4ade80">Ready</span></div>
              <div><span>Microsoft XPS Document Writer</span><span style="color:#4ade80">Ready</span></div>
              <div><span>Fax</span><span>Idle</span></div>
            </div>
            <button type="button" class="win10-btn accent" id="set-test-print" style="margin-top:10px">Print test page</button>
          </div>
        `;
      } else if (state.settingsSub === 'ethernet') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Ethernet &amp; Proxy</h2>
          <div class="win10-ms-card-panel">
            <div class="win10-ms-kv-list">
              <div><span>Adapter</span><strong>Intel(R) Virtual Ethernet</strong></div>
              <div><span>Automatic proxy setup</span><strong>On (Direct)</strong></div>
              <div><span>Manual proxy</span><strong>Off</strong></div>
            </div>
          </div>
        `;
      } else if (state.settingsSub === 'lockscreen') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Lock screen</h2>
          <div class="win10-ms-card-panel">
            <div style="margin-bottom:10px">Background: <strong>Windows Spotlight (${escapeHtml(WALLPAPERS[state.wallpaper]?.label || 'Hero')})</strong></div>
            <button type="button" class="win10-btn accent" id="set-lock-now">Lock PC now</button>
          </div>
        `;
      } else if (state.settingsSub === 'taskbar_set') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Taskbar &amp; Desktop</h2>
          <div class="win10-ms-card-panel">
            ${renderSwitch('set-show-icons', state.iconsVisible, 'Show desktop icons')}
            ${renderSwitch('set-sort-icons', state.iconsSorted, 'Sort desktop icons alphabetically')}
          </div>
        `;
      } else if (state.settingsSub === 'default_apps') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Default apps</h2>
          <div class="win10-ms-card-panel">
            <div class="win10-ms-kv-list">
              <div><span>Web browser</span><strong>Microsoft Edge</strong></div>
              <div><span>Text editor</span><strong>Notepad / VS Code</strong></div>
              <div><span>Photo viewer</span><strong>Photos</strong></div>
              <div><span>Music player</span><strong>Media Player</strong></div>
            </div>
          </div>
        `;
      } else if (state.settingsSub === 'signin') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Sign-in options</h2>
          <div class="win10-ms-card-panel">
            <div style="margin-bottom:10px">Account: <strong>Hama (Administrator)</strong> • Passwordless Local Sign-in</div>
            <button type="button" class="win10-btn" id="set-lock-now">Test Lock Screen</button>
          </div>
        `;
      } else if (state.settingsSub === 'region') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Region &amp; language</h2>
          <div class="win10-ms-card-panel">
            <div class="win10-ms-kv-list">
              <div><span>Country or region</span><strong>Iraq / Kurdistan</strong></div>
              <div><span>Windows display language</span><strong>English (United States)</strong></div>
              <div><span>Regional format</span><strong>English (12-hour)</strong></div>
            </div>
          </div>
        `;
      } else if (state.settingsSub === 'activation') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Activation</h2>
          <div class="win10-ms-card-panel">
            <div class="win10-ms-kv-list">
              <div><span>Edition</span><strong>Windows 10 Pro</strong></div>
              <div><span>Activation</span><strong style="color:#4ade80">Windows is activated with a digital license</strong></div>
            </div>
          </div>
        `;
      } else if (state.settingsSub === 'recovery') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Recovery</h2>
          <div class="win10-ms-card-panel">
            <div style="margin-bottom:10px;font-size:12px;opacity:0.85">Reset saved Win 10 wallpaper, files, and settings back to factory defaults.</div>
            <button type="button" class="win10-btn danger" id="set-reset-win">Reset this PC (Clear saved state)</button>
          </div>
        `;
      } else if (state.settingsSub === 'multitasking') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Multitasking</h2>
          <div class="win10-ms-card-panel">
            ${renderSwitch('set-snap-toggle', state.snapEnabled, 'Snap windows when dragged to screen edges')}
            <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="win10-btn" id="set-open-taskview">Open Task View</button>
              <button type="button" class="win10-btn" id="set-open-alttab">Test Alt+Tab Switcher</button>
            </div>
          </div>
        `;
      } else if (state.settingsSub === 'typing') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Typing &amp; AutoPlay</h2>
          <div class="win10-ms-card-panel">
            ${renderSwitch('set-autocorrect', state.autocorrect, 'Autocorrect misspelled words')}
            ${renderSwitch('set-autoplay', state.autoplay, 'Use AutoPlay for all media and devices')}
          </div>
        `;
      } else if (state.settingsSub === 'vpn') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">VPN</h2>
          <div class="win10-ms-card-panel">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
              <div>
                <strong>CodeRek WireGuard VPN</strong>
                <div style="font-size:12px;opacity:0.75">${state.vpnOn ? 'Connected • 10.8.0.2 (Encrypted)' : 'Disconnected'}</div>
              </div>
              <button type="button" class="win10-btn ${state.vpnOn ? '' : 'accent'}" id="set-vpn-toggle">${state.vpnOn ? 'Disconnect' : 'Connect'}</button>
            </div>
          </div>
        `;
      } else if (state.settingsSub === 'themes') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Themes</h2>
          <div class="win10-ms-wp-thumbs">
            ${Object.entries(WALLPAPERS).map(([id, wp]) => `
              <button type="button" class="win10-ms-wp-thumb ${state.wallpaper === id ? 'active' : ''}" data-wp="${id}">
                <span class="win10-ms-wp-swatch wp-preview-${id}"></span>
                <span>${escapeHtml(wp.label)}</span>
              </button>
            `).join('')}
          </div>
        `;
      } else if (state.settingsSub === 'startup') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Startup Apps</h2>
          <div class="win10-ms-card-panel">
            ${renderSwitch('set-su-defender', state.startupApps.defender, 'Windows Security notification icon')}
            ${renderSwitch('set-su-audio', state.startupApps.audio, 'Realtek HD Audio Universal Service')}
            ${renderSwitch('set-su-coderek', state.startupApps.coderek, 'CodeRek Shell Helper')}
          </div>
        `;
      } else if (state.settingsSub === 'family') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Family &amp; other users</h2>
          <div class="win10-ms-card-panel">
            <div class="win10-ms-kv-list">
              <div><span>Hama</span><strong style="color:#38bdf8">Administrator</strong></div>
              <div><span>Guest</span><span>Standard User (Disabled)</span></div>
            </div>
          </div>
        `;
      } else if (state.settingsSub === 'speech') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Speech</h2>
          <div class="win10-ms-card-panel">
            <div class="win10-ms-kv-list">
              <div><span>Speech language</span><strong>English (United States)</strong></div>
              <div><span>Voice output</span><strong style="color:#4ade80">Ready</strong></div>
            </div>
            <button type="button" class="win10-btn accent" id="set-test-speech" style="margin-top:10px">Test Voice</button>
          </div>
        `;
      } else if (state.settingsSub === 'narrator') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Narrator &amp; Magnifier</h2>
          <div class="win10-ms-card-panel">
            ${renderSwitch('set-narrator', state.narratorOn, 'Narrator (Voice feedback)')}
            ${renderSwitch('set-contrast', state.highContrast, 'High contrast mode')}
          </div>
        `;
      } else if (state.settingsSub === 'diagnostics') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Diagnostics &amp; feedback</h2>
          <div class="win10-ms-card-panel">
            <label class="win10-ms-field">
              <span>Diagnostic data level</span>
              <select id="set-diag-level" class="win10-ms-select">
                ${['Required diagnostic data', 'Optional diagnostic data'].map((v) => `<option ${state.diagLevel === v ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </label>
          </div>
        `;
      } else if (state.settingsSub === 'winsec') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Windows Security</h2>
          <div class="win10-ms-card-panel">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
              <span style="color:#4ade80">${setIcons.shield}</span>
              <div><strong>Virus &amp; threat protection</strong><div style="font-size:12px;opacity:0.75">No current threats.</div></div>
            </div>
            <button type="button" class="win10-btn accent" id="set-quick-scan">Quick scan</button>
          </div>
        `;
      } else if (state.settingsSub === 'backup') {
        detailHtml = `
          <h2 class="win10-ms-sub-h2">Backup</h2>
          <div class="win10-ms-card-panel">
            <div class="win10-ms-kv-list">
              <div><span>LocalStorage Auto-Save</span><strong style="color:#4ade80">Active</strong></div>
              <div><span>Storage Key</span><strong>coderek_win10_v1</strong></div>
            </div>
          </div>
        `;
      }

      body.innerHTML = `
        <div class="win10-ms-subshell">
          <aside class="win10-ms-sidebar">
            <button type="button" class="win10-ms-home-btn" id="set-go-home">${setIcons.home} Home</button>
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
      if (el) el.addEventListener('change', (e) => { state[key] = e.target.value; saveWin10State(); });
    };
    bindSelect('#set-scale', 'displayScale');
    bindSelect('#set-res', 'displayRes');
    bindSelect('#set-orient', 'displayOrient');

    const brightEl = body.querySelector('#set-bright');
    if (brightEl) brightEl.addEventListener('input', (e) => { state.brightness = Number(e.target.value) || 95; applyDesktopAppearance(); saveWin10State(); renderSettingsBody(body); });
    const volEl = body.querySelector('#set-vol');
    if (volEl) volEl.addEventListener('input', (e) => { state.volume = Number(e.target.value) || 0; state.muted = state.volume === 0; syncTrayIcons(); saveWin10State(); renderSettingsBody(body); });
    const muteEl = body.querySelector('#set-mute');
    if (muteEl) muteEl.addEventListener('change', (e) => { state.muted = e.target.checked; syncTrayIcons(); renderSettingsBody(body); });
    const nightEl = body.querySelector('#set-night');
    if (nightEl) nightEl.addEventListener('change', (e) => { state.nightLight = e.target.checked; applyDesktopAppearance(); saveWin10State(); renderSettingsBody(body); });
    const btEl = body.querySelector('#set-bt');
    if (btEl) btEl.addEventListener('change', (e) => { state.btOn = e.target.checked; renderSettingsBody(body); });
    const btScanBtn = body.querySelector('#set-bt-scan');
    if (btScanBtn) btScanBtn.addEventListener('click', () => {
      btScanBtn.disabled = true;
      btScanBtn.textContent = 'Scanning...';
      setTimeout(() => {
        if (!state.btDevices.some((d) => d.id === 'bt4')) {
          state.btDevices.push({ id: 'bt4', name: 'JBL Flip 6', type: 'Audio', connected: false });
        }
        renderSettingsBody(body);
        toast('Bluetooth scan complete', 'info');
      }, 600);
    });
    body.querySelectorAll('[data-bt-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dev = state.btDevices.find((d) => d.id === btn.dataset.btToggle);
        if (dev) {
          dev.connected = !dev.connected;
          renderSettingsBody(body);
          toast(`${dev.name} ${dev.connected ? 'connected' : 'disconnected'}`, 'info');
        }
      });
    });
    const wifiEl = body.querySelector('#set-wifi');
    if (wifiEl) wifiEl.addEventListener('change', (e) => { state.wifiOn = e.target.checked; if (e.target.checked) state.airplaneMode = false; syncTrayIcons(); renderSettingsBody(body); });
    body.querySelectorAll('[data-wifi-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.wifiSsid = btn.dataset.wifiPick;
        renderSettingsBody(body);
        toast(`Connected to ${state.wifiSsid}`, 'success');
      });
    });
    const netTroubleBtn = body.querySelector('#set-net-trouble');
    if (netTroubleBtn) netTroubleBtn.addEventListener('click', () => {
      const ok = state.wifiOn && !state.airplaneMode;
      toast(ok ? `Diagnostics complete: ${state.wifiSsid} is healthy` : 'No active internet connection detected', ok ? 'success' : 'error');
    });
    const planeEl = body.querySelector('#set-plane');
    if (planeEl) planeEl.addEventListener('change', (e) => { state.airplaneMode = e.target.checked; if (e.target.checked) state.wifiOn = false; syncTrayIcons(); renderSettingsBody(body); });
    const autoTimeEl = body.querySelector('#set-autotime');
    if (autoTimeEl) autoTimeEl.addEventListener('change', (e) => { state.autoTime = e.target.checked; renderSettingsBody(body); });
    const pLoc = body.querySelector('#set-ploc');
    if (pLoc) pLoc.addEventListener('change', (e) => { state.privacyLoc = e.target.checked; renderSettingsBody(body); });
    const pCam = body.querySelector('#set-pcam');
    if (pCam) pCam.addEventListener('change', (e) => { state.privacyCam = e.target.checked; renderSettingsBody(body); });
    const pMic = body.querySelector('#set-pmic');
    if (pMic) pMic.addEventListener('change', (e) => { state.privacyMic = e.target.checked; renderSettingsBody(body); });

    const cleanTempBtn = body.querySelector('#set-clean-temp');
    if (cleanTempBtn) cleanTempBtn.addEventListener('click', () => toast('Cleaned 8.8 GB of temporary files', 'success'));

    const updBtn = body.querySelector('#set-check-upd');
    if (updBtn) {
      updBtn.addEventListener('click', () => {
        updBtn.disabled = true;
        updBtn.textContent = 'Checking for updates...';
        setTimeout(() => {
          state.updateStatus = "You're up to date — Last checked: Just now";
          renderSettingsBody(body);
          toast('Windows Update: Up to date', 'success');
        }, 700);
      });
    }

    body.querySelectorAll('[data-wp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.customWallpaperUrl = '';
        if (dom.desktop) { dom.desktop.style.backgroundImage = ''; }
        state.wallpaper = btn.dataset.wp;
        applyDesktopAppearance();
        saveWin10State();
        renderSettingsBody(body);
      });
    });
    const wpUpload = body.querySelector('#set-wp-upload');
    if (wpUpload) {
      wpUpload.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          state.customWallpaperUrl = String(reader.result || '');
          if (dom.desktop && state.customWallpaperUrl) {
            dom.desktop.style.backgroundImage = `url("${state.customWallpaperUrl}")`;
            dom.desktop.style.backgroundSize = 'cover';
            dom.desktop.style.backgroundPosition = 'center';
          }
          renderSettingsBody(body);
          toast(`Wallpaper set to ${file.name}`, 'success');
        };
        reader.readAsDataURL(file);
      });
    }
    const wpClear = body.querySelector('#set-wp-clear');
    if (wpClear) {
      wpClear.addEventListener('click', () => {
        state.customWallpaperUrl = '';
        if (dom.desktop) { dom.desktop.style.backgroundImage = ''; }
        applyDesktopAppearance();
        renderSettingsBody(body);
      });
    }
    body.querySelectorAll('[data-wtheme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.winTheme = btn.dataset.wtheme;
        applyDesktopAppearance();
        saveWin10State();
        renderSettingsBody(body);
      });
    });
    body.querySelectorAll('[data-accent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.accentColor = btn.dataset.accent;
        applyDesktopAppearance();
        saveWin10State();
        renderSettingsBody(body);
      });
    });
    body.querySelectorAll('[data-open-app]').forEach((btn) => {
      btn.addEventListener('click', () => openApp(btn.dataset.openApp));
    });

    const soundFxEl = body.querySelector('#set-soundfx');
    if (soundFxEl) soundFxEl.addEventListener('change', (e) => { state.soundEnabled = e.target.checked; renderSettingsBody(body); });
    const clearNotifEl = body.querySelector('#set-clear-notif');
    if (clearNotifEl) clearNotifEl.addEventListener('click', () => { state.notifications = []; renderSettingsBody(body); toast('Notifications cleared', 'info'); });
    const showIconsEl = body.querySelector('#set-show-icons');
    if (showIconsEl) showIconsEl.addEventListener('change', (e) => {
      state.iconsVisible = e.target.checked;
      if (dom.iconsLayer) dom.iconsLayer.hidden = !state.iconsVisible;
      renderSettingsBody(body);
    });
    const sortIconsEl = body.querySelector('#set-sort-icons');
    if (sortIconsEl) sortIconsEl.addEventListener('change', (e) => {
      state.iconsSorted = e.target.checked;
      renderDesktopIcons();
      renderSettingsBody(body);
    });
    const lockNowBtn = body.querySelector('#set-lock-now');
    if (lockNowBtn) lockNowBtn.addEventListener('click', () => {
      state.locked = true;
      if (dom.lockScreen) dom.lockScreen.hidden = false;
    });
    const resetWinBtn = body.querySelector('#set-reset-win');
    if (resetWinBtn) resetWinBtn.addEventListener('click', () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      toast('Saved Win 10 state cleared — reload to apply defaults', 'info');
    });
    const quickScanBtn = body.querySelector('#set-quick-scan');
    if (quickScanBtn) quickScanBtn.addEventListener('click', () => {
      quickScanBtn.disabled = true;
      quickScanBtn.textContent = 'Scanning...';
      setTimeout(() => {
        quickScanBtn.disabled = false;
        quickScanBtn.textContent = 'Quick scan';
        toast('Windows Defender: 0 threats found', 'success');
      }, 650);
    });
    const copyAboutBtn = body.querySelector('#set-copy-about');
    if (copyAboutBtn) copyAboutBtn.addEventListener('click', () => {
      const txt = 'Device: DESKTOP-CODEREK | Edition: Windows 10 Pro 22H2 (Build 19045.4651) | RAM: 16.0 GB';
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
      toast('Specifications copied to clipboard', 'success');
    });
    const testPrintBtn = body.querySelector('#set-test-print');
    if (testPrintBtn) testPrintBtn.addEventListener('click', () => toast('Test page sent to Microsoft Print to PDF', 'success'));
    const snapToggle = body.querySelector('#set-snap-toggle');
    if (snapToggle) snapToggle.addEventListener('change', (e) => { state.snapEnabled = e.target.checked; renderSettingsBody(body); });
    const openTvBtn = body.querySelector('#set-open-taskview');
    if (openTvBtn) openTvBtn.addEventListener('click', () => { if (typeof toggleTaskView === 'function') toggleTaskView(true); });
    const openAtBtn = body.querySelector('#set-open-alttab');
    if (openAtBtn) openAtBtn.addEventListener('click', () => {
      if (dom.altTab && state.windows.length > 0) {
        state.altTabOpen = true;
        dom.altTab.hidden = false;
        if (typeof renderAltTab === 'function') renderAltTab();
      } else {
        toast('Open at least one window to use Alt+Tab', 'info');
      }
    });
    const acEl = body.querySelector('#set-autocorrect');
    if (acEl) acEl.addEventListener('change', (e) => { state.autocorrect = e.target.checked; renderSettingsBody(body); });
    const apEl = body.querySelector('#set-autoplay');
    if (apEl) apEl.addEventListener('change', (e) => { state.autoplay = e.target.checked; renderSettingsBody(body); });
    const vpnBtn = body.querySelector('#set-vpn-toggle');
    if (vpnBtn) vpnBtn.addEventListener('click', () => {
      state.vpnOn = !state.vpnOn;
      renderSettingsBody(body);
      toast(state.vpnOn ? 'CodeRek WireGuard VPN connected' : 'VPN disconnected', 'info');
    });
    const bindStartup = (id, key) => {
      const el = body.querySelector(id);
      if (el) el.addEventListener('change', (e) => { state.startupApps[key] = e.target.checked; renderSettingsBody(body); });
    };
    bindStartup('#set-su-defender', 'defender');
    bindStartup('#set-su-audio', 'audio');
    bindStartup('#set-su-coderek', 'coderek');
    const speakText = (msg) => {
      try {
        if (typeof window !== 'undefined' && window.speechSynthesis) {
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(new SpeechSynthesisUtterance(msg));
        }
      } catch (_) {}
    };
    const testSpeechBtn = body.querySelector('#set-test-speech');
    if (testSpeechBtn) testSpeechBtn.addEventListener('click', () => {
      speakText('Windows 10 speech synthesis is working.');
      toast('Playing voice test', 'info');
    });
    const narrEl = body.querySelector('#set-narrator');
    if (narrEl) narrEl.addEventListener('change', (e) => {
      state.narratorOn = e.target.checked;
      if (state.narratorOn) speakText('Narrator is now on.');
      renderSettingsBody(body);
    });
    const contrastEl = body.querySelector('#set-contrast');
    if (contrastEl) contrastEl.addEventListener('change', (e) => {
      state.highContrast = e.target.checked;
      if (dom.desktop) dom.desktop.style.filter = state.highContrast ? 'contrast(1.35) saturate(1.15)' : `brightness(${state.brightness}%)`;
      renderSettingsBody(body);
    });
    const appsFilterEl = body.querySelector('#set-apps-filter');
    if (appsFilterEl) {
      appsFilterEl.addEventListener('input', (e) => {
        state.appsFilter = e.target.value;
        renderSettingsBody(body);
        const again = body.querySelector('#set-apps-filter');
        if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
      });
    }
    bindSelect('#set-timezone', 'timeZone');
    const syncTimeBtn = body.querySelector('#set-sync-time');
    if (syncTimeBtn) syncTimeBtn.addEventListener('click', () => {
      renderSettingsBody(body);
      toast(`Clock synced (${state.timeZone})`, 'success');
    });
    const pauseUpdBtn = body.querySelector('#set-pause-upd');
    if (pauseUpdBtn) pauseUpdBtn.addEventListener('click', () => {
      state.updatesPaused = !state.updatesPaused;
      renderSettingsBody(body);
      toast(state.updatesPaused ? 'Windows Updates paused for 7 days' : 'Windows Updates resumed', 'info');
    });
    bindSelect('#set-diag-level', 'diagLevel');
  }

  function renderTaskMgrBody(body) {
    const totalCpu = Math.min(98, state.windows.reduce((acc, _, i) => acc + 1.4 + i * 0.8, 3.2)).toFixed(1);
    const totalMem = state.windows.reduce((acc, _, i) => acc + 32 + i * 18, 1840);
    body.innerHTML = `
      <div class="win10-tm-shell">
        <div style="display:flex;gap:12px;padding:8px 10px;background:rgba(56,189,248,0.08);border-bottom:1px solid rgba(255,255,255,0.1);font-size:12px;">
          <div><strong>CPU:</strong> <span style="color:#38bdf8">${totalCpu}%</span></div>
          <div><strong>Memory:</strong> <span style="color:#4ade80">${(totalMem / 1024).toFixed(1)} / 16.0 GB</span></div>
          <div><strong>Processes:</strong> ${state.windows.length}</div>
        </div>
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
      { icon: WIN10_ICONS.taskmgr, title: 'System and Security', sub: 'View system info & Task Manager', app: 'taskmgr' },
      { icon: WIN10_ICONS.edge, title: 'Network and Internet', sub: 'View network status & IP', app: 'settings', cat: 'network', subPage: 'wifi' },
      { icon: WIN10_ICONS.mediaplayer, title: 'Hardware and Sound', sub: 'Adjust volume & display', app: 'settings', cat: 'system', subPage: 'sound' },
      { icon: WIN10_ICONS.paint, title: 'Appearance and Personalization', sub: 'Change wallpaper & theme', app: 'settings', cat: 'personalization', subPage: 'background' },
      { icon: WIN10_ICONS.settings, title: 'User Accounts', sub: 'Manage Hama account', app: 'settings', cat: 'accounts', subPage: 'info' },
      { icon: WIN10_ICONS.control, title: 'Clock and Region', sub: 'Date, time & region', app: 'settings', cat: 'time', subPage: 'datetime' }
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
      { id: 'minesweeper', icon: WIN10_ICONS.minesweeper, name: 'Microsoft Minesweeper', cat: 'Classic Puzzle Game', rating: '4.9 ★' },
      { id: 'snake', icon: WIN10_ICONS.snake, name: 'Retro Snake', cat: 'Arcade Game', rating: '4.8 ★' },
      { id: 'wordpad', icon: WIN10_ICONS.wordpad, name: 'WordPad Studio', cat: 'Productivity', rating: '4.7 ★' },
      { id: 'security', icon: WIN10_ICONS.security, name: 'Windows Security', cat: 'System Protection', rating: '4.9 ★' }
    ];
    body.innerHTML = `
      <div class="win10-store-shell">
        <div class="win10-store-banner">
          <div>
            <h3>${WIN10_ICONS.store} Microsoft Store</h3>
            <p>Install or launch apps directly on your Windows 10 desktop</p>
          </div>
        </div>
        <div class="win10-store-grid">
          ${items.map((it) => {
            const installed = state.installedStoreApps.includes(it.id);
            return `
            <div class="win10-store-card">
              <div class="win10-store-ico">${it.icon}</div>
              <div class="win10-store-info">
                <div class="win10-store-name">${escapeHtml(it.name)}</div>
                <div class="win10-store-cat">${escapeHtml(it.cat)} • ${it.rating}</div>
              </div>
              <div style="display:flex;gap:6px;">
                ${installed
                  ? `<button type="button" class="win10-btn accent" data-store-open="${it.id}">Open</button><button type="button" class="win10-btn" data-store-uninst="${it.id}">Uninstall</button>`
                  : `<button type="button" class="win10-btn accent" data-store-inst="${it.id}">Install</button>`}
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>
    `;
    body.querySelectorAll('[data-store-open]').forEach((btn) => {
      btn.addEventListener('click', () => openApp(btn.dataset.storeOpen));
    });
    body.querySelectorAll('[data-store-inst]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.storeInst;
        if (!state.installedStoreApps.includes(id)) state.installedStoreApps.push(id);
        renderDesktopIcons();
        renderStoreBody(body);
        toast(`Installed ${APPS[id]?.title || id}`, 'success');
      });
    });
    body.querySelectorAll('[data-store-uninst]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.storeUninst;
        state.installedStoreApps = state.installedStoreApps.filter((x) => x !== id);
        renderDesktopIcons();
        renderStoreBody(body);
        toast(`Uninstalled ${APPS[id]?.title || id}`, 'info');
      });
    });
  }

  function renderSecurityBody(body) {
    let status = 'Ready to scan your virtual drives';
    let scannedCount = 0;

    function paint() {
      const totalFiles = Object.values(state.fs).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0);
      body.innerHTML = `
        <div style="display:flex;flex-direction:column;height:100%;padding:16px;gap:14px;box-sizing:border-box;">
          <div style="display:flex;align-items:center;gap:12px;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:12px;">
            <span style="width:32px;height:32px;display:inline-flex;">${WIN10_ICONS.security}</span>
            <div>
              <div style="font-size:15px;font-weight:600;">Windows Security — Virus &amp; Threat Protection</div>
              <div style="font-size:12px;color:#4ade80;">${escapeHtml(status)}</div>
            </div>
          </div>
          <div class="win10-ms-card-panel">
            <div class="win10-ms-kv-list">
              <div><span>Files in system</span><strong>${totalFiles} items</strong></div>
              <div><span>Last scanned</span><strong>${scannedCount ? `${scannedCount} items • 0 threats` : 'Not run this session'}</strong></div>
              <div><span>Real-time protection</span><strong style="color:#4ade80">On</strong></div>
            </div>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="win10-btn accent" id="sec-quick-scan">Quick scan</button>
            <button type="button" class="win10-btn" id="sec-full-scan">Full scan</button>
          </div>
        </div>
      `;
      const runScan = (label) => {
        status = `Running ${label}...`;
        paint();
        setTimeout(() => {
          scannedCount = totalFiles;
          status = `0 threats found (${scannedCount} items scanned)`;
          paint();
          toast('Windows Security: Device is protected', 'success');
        }, 600);
      };
      body.querySelector('#sec-quick-scan').addEventListener('click', () => runScan('Quick scan'));
      body.querySelector('#sec-full-scan').addEventListener('click', () => runScan('Full scan'));
    }
    paint();
  }

  function renderWordPadBody(body) {
    body.innerHTML = `
      <div style="display:flex;flex-direction:column;height:100%;">
        <div style="display:flex;gap:6px;align-items:center;padding:6px 10px;background:rgba(15,23,42,0.7);border-bottom:1px solid rgba(255,255,255,0.1);flex-wrap:wrap;">
          <button type="button" class="win10-btn" data-wp-cmd="bold"><strong>B</strong></button>
          <button type="button" class="win10-btn" data-wp-cmd="italic"><em>I</em></button>
          <button type="button" class="win10-btn" data-wp-cmd="underline"><u>U</u></button>
          <input type="color" id="wp-color" value="#e2e8f0" title="Text color" style="width:28px;height:24px;border:0;background:transparent;cursor:pointer;" />
          <span style="flex:1;"></span>
          <button type="button" class="win10-btn accent" id="wp-save">Save to Documents</button>
        </div>
        <div id="wp-editor" contenteditable="true" style="flex:1;padding:14px;outline:none;overflow:auto;background:rgba(15,23,42,0.35);font-size:14px;line-height:1.6;">
          <h3 style="margin-top:0;">Windows 10 WordPad</h3>
          <p>Start typing your rich-text document here...</p>
        </div>
      </div>
    `;
    const editor = body.querySelector('#wp-editor');
    body.querySelectorAll('[data-wp-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editor.focus();
        try { document.execCommand(btn.dataset.wpCmd, false, null); } catch (_) {}
      });
    });
    const colEl = body.querySelector('#wp-color');
    if (colEl) colEl.addEventListener('input', (e) => {
      editor.focus();
      try { document.execCommand('foreColor', false, e.target.value); } catch (_) {}
    });
    body.querySelector('#wp-save').addEventListener('click', () => {
      const fname = `Document-${Date.now().toString().slice(-4)}.txt`;
      if (!Array.isArray(state.fs.Documents)) state.fs.Documents = [];
      state.fs.Documents.push({ name: fname, type: 'file', size: '2 KB', content: editor.innerText || '' });
      saveWin10State();
      refreshOpenExplorers();
      toast(`Saved ${fname} to Documents`, 'success');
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

  function renderWinSetupBody(body) {
    let mode = 'media';
    let step = 'choose';

    function paint() {
      body.innerHTML = `
        <div style="display:flex;flex-direction:column;height:100%;padding:16px;gap:14px;box-sizing:border-box;">
          <div style="display:flex;align-items:center;gap:12px;border-bottom:1px solid rgba(255,255,255,0.12);padding-bottom:12px;">
            <div style="font-size:30px;line-height:1;">💿</div>
            <div style="flex:1;min-width:0;">
              <div style="font-size:15px;font-weight:600;">Windows 10 Setup — Media Creation Tool (22H2)</div>
              <div style="font-size:12px;opacity:0.78;">MediaCreationTool_22H2.exe • Original Microsoft Package (18.6 MB)</div>
            </div>
            <a href="assets/win/MediaCreationTool_22H2.exe" download="MediaCreationTool_22H2.exe" class="win10-btn accent" style="text-decoration:none;white-space:nowrap;">⬇️ Download .exe</a>
          </div>
          ${step === 'choose' ? `
            <div style="font-size:13px;font-weight:600;">What do you want to do?</div>
            <label style="display:flex;gap:10px;align-items:flex-start;padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,0.14);cursor:pointer;">
              <input type="radio" name="winsetup-mode" value="upgrade" ${mode === 'upgrade' ? 'checked' : ''} style="margin-top:3px;">
              <div>
                <div style="font-size:13px;font-weight:600;">Upgrade this PC now</div>
                <div style="font-size:12px;opacity:0.75;">Simulate upgrading this virtual Windows 10 environment to 22H2.</div>
              </div>
            </label>
            <label style="display:flex;gap:10px;align-items:flex-start;padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,0.14);cursor:pointer;">
              <input type="radio" name="winsetup-mode" value="media" ${mode === 'media' ? 'checked' : ''} style="margin-top:3px;">
              <div>
                <div style="font-size:13px;font-weight:600;">Create installation media (USB flash drive, DVD, or ISO file)</div>
                <div style="font-size:12px;opacity:0.75;">Use the original <strong>MediaCreationTool_22H2.exe</strong> stored in <code>Downloads</code> / <code>assets/win/</code>.</div>
              </div>
            </label>
            <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);">
              <span style="font-size:11px;opacity:0.7;">File: C:\\Users\\Hama\\Downloads\\MediaCreationTool_22H2.exe</span>
              <button type="button" class="win10-btn accent" id="winsetup-next">Next →</button>
            </div>
          ` : `
            <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:10px;padding:8px 0;">
              <div style="font-size:14px;font-weight:600;">${mode === 'upgrade' ? 'Windows 10 22H2 is ready' : 'Original MediaCreationTool_22H2.exe is ready'}</div>
              <div style="font-size:12px;opacity:0.8;line-height:1.5;">
                Browsers cannot execute native Windows <code>.exe</code> binaries directly, so click the button below to download and run the original <strong>MediaCreationTool_22H2.exe</strong> on your PC.
              </div>
              <div>
                <a href="assets/win/MediaCreationTool_22H2.exe" download="MediaCreationTool_22H2.exe" class="win10-btn accent" style="display:inline-flex;align-items:center;gap:6px;text-decoration:none;">⬇️ Download MediaCreationTool_22H2.exe (18.6 MB)</a>
              </div>
            </div>
            <div style="margin-top:auto;display:flex;justify-content:flex-end;gap:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);">
              <button type="button" class="win10-btn" id="winsetup-back">← Back</button>
            </div>
          `}
        </div>
      `;

      body.querySelectorAll('input[name="winsetup-mode"]').forEach((r) => {
        r.addEventListener('change', () => { mode = r.value; });
      });
      const nextBtn = body.querySelector('#winsetup-next');
      if (nextBtn) nextBtn.addEventListener('click', () => { step = 'ready'; paint(); });
      const backBtn = body.querySelector('#winsetup-back');
      if (backBtn) backBtn.addEventListener('click', () => { step = 'choose'; paint(); });
    }

    paint();
  }

  function renderSnippingBody(body) {
    let lastDataUrl = '';
    body.innerHTML = `
      <div style="display:flex;flex-direction:column;height:100%;padding:12px;gap:10px;box-sizing:border-box;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="win10-btn accent" id="snip-capture">New Snip</button>
          <button type="button" class="win10-btn" id="snip-save" disabled>Save to Pictures</button>
          <a id="snip-download" class="win10-btn" style="text-decoration:none;opacity:0.5;pointer-events:none;" download="snip.png">Download PNG</a>
        </div>
        <div style="flex:1;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.28);border:1px solid rgba(255,255,255,0.12);border-radius:6px;overflow:hidden;padding:8px;">
          <canvas id="snip-canvas" width="400" height="220" style="max-width:100%;max-height:100%;border-radius:4px;"></canvas>
        </div>
      </div>
    `;
    const canvas = body.querySelector('#snip-canvas');
    const ctx = canvas.getContext('2d');
    const drawPlaceholder = () => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Click "New Snip" to capture desktop preview', canvas.width / 2, canvas.height / 2);
    };
    drawPlaceholder();

    const saveBtn = body.querySelector('#snip-save');
    const dlLink = body.querySelector('#snip-download');

    body.querySelector('#snip-capture').addEventListener('click', () => {
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#020817');
      grad.addColorStop(0.55, '#072a5e');
      grad.addColorStop(1, '#020c1f');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(56,189,248,0.28)';
      ctx.fillRect(210, 48, 52, 52);
      ctx.fillRect(268, 42, 66, 58);
      ctx.fillRect(210, 106, 52, 52);
      ctx.fillRect(268, 106, 66, 58);
      ctx.fillStyle = 'rgba(15,23,42,0.88)';
      ctx.fillRect(0, canvas.height - 26, canvas.width, 26);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '11px Segoe UI, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Windows 10 Capture • ${new Date().toLocaleTimeString()} • ${state.windows.length} open window(s)`, 10, canvas.height - 9);

      lastDataUrl = canvas.toDataURL('image/png');
      saveBtn.disabled = false;
      dlLink.href = lastDataUrl;
      dlLink.style.opacity = '1';
      dlLink.style.pointerEvents = 'auto';
      toast('Screen snip captured', 'info');
    });

    saveBtn.addEventListener('click', () => {
      if (!lastDataUrl) return;
      const fname = `Snip-${Date.now().toString().slice(-4)}.png`;
      if (!Array.isArray(state.fs.Pictures)) state.fs.Pictures = [];
      state.fs.Pictures.push({ name: fname, type: 'file', size: '48 KB', dataUrl: lastDataUrl, content: 'Captured with Snipping Tool' });
      saveWin10State();
      refreshOpenExplorers();
      toast(`Saved ${fname} to Pictures`, 'success');
    });
  }

  function renderMediaPlayerBody(body) {
    const tracks = [
      { title: 'Windows 10 Ambient Focus', artist: 'CodeRek Synth', freqs: [261.63, 329.63, 392.0, 523.25] },
      { title: 'Midnight Fluent Groove', artist: 'CodeRek Studio', freqs: [220.0, 277.18, 329.63, 440.0] },
      { title: 'Hero Horizon Chime', artist: 'CodeRek Audio', freqs: [293.66, 369.99, 440.0, 587.33] }
    ];
    let stepTimer = null;

    function playChimeStep(freqs) {
      try {
        if (state.muted || state.volume <= 0) return;
        const Ctx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
        if (!Ctx) return;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        const now = audioCtx.currentTime;
        const note = freqs[Math.floor(Math.random() * freqs.length)];
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note, now);
        const vol = Math.min(0.08, (state.volume / 100) * 0.08);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(vol, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.58);
      } catch (_) {}
    }

    function paint() {
      const idx = state.playerTrack % tracks.length;
      const tr = tracks[idx];
      body.innerHTML = `
        <div style="display:flex;flex-direction:column;height:100%;padding:16px;gap:14px;box-sizing:border-box;">
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at center,rgba(0,120,212,0.28),rgba(15,23,42,0.7));border-radius:8px;border:1px solid rgba(255,255,255,0.1);padding:14px;text-align:center;">
            <div style="font-size:38px;margin-bottom:8px;">${WIN10_ICONS.mediaplayer}</div>
            <div style="font-size:15px;font-weight:600;">${escapeHtml(tr.title)}</div>
            <div style="font-size:12px;opacity:0.75;margin-top:2px;">${escapeHtml(tr.artist)} • ${state.playerPlaying ? 'Playing' : 'Paused'}</div>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;gap:10px;">
            <button type="button" class="win10-btn" id="mp-prev">⏮ Prev</button>
            <button type="button" class="win10-btn accent" id="mp-toggle">${state.playerPlaying ? '⏸ Pause' : '▶ Play'}</button>
            <button type="button" class="win10-btn" id="mp-next">⏭ Next</button>
          </div>
        </div>
      `;
      body.querySelector('#mp-prev').addEventListener('click', () => {
        state.playerTrack = (idx - 1 + tracks.length) % tracks.length;
        paint();
      });
      body.querySelector('#mp-next').addEventListener('click', () => {
        state.playerTrack = (idx + 1) % tracks.length;
        paint();
      });
      body.querySelector('#mp-toggle').addEventListener('click', () => {
        state.playerPlaying = !state.playerPlaying;
        if (stepTimer) { clearInterval(stepTimer); stepTimer = null; }
        if (state.playerPlaying) {
          playChimeStep(tr.freqs);
          stepTimer = setInterval(() => {
            if (!state.playerPlaying || !body.isConnected) {
              clearInterval(stepTimer);
              stepTimer = null;
              return;
            }
            playChimeStep(tracks[state.playerTrack % tracks.length].freqs);
          }, 700);
        }
        paint();
      });
    }
    paint();
  }

  function renderVSCodeBody(body) {
    let activeFile = 'app.js';
    const files = {
      'app.js': `// Welcome to VS Code inside Windows 10!\nconst user = "Hama";\nconsole.log("Hello from " + user + "!");\nconsole.log("2 + 2 =", 2 + 2);`,
      'index.html': `<div style="font-family:Segoe UI;padding:12px;color:#38bdf8">\n  <h3>CodeRek Win10 Preview</h3>\n  <p style="color:#e2e8f0">Edit HTML and click Run!</p>\n</div>`
    };
    let outputHtml = 'Click "▶ Run" to execute JS or preview HTML.';

    function paint() {
      body.innerHTML = `
        <div style="display:flex;height:100%;background:#1e1e1e;color:#d4d4d4;font-family:Consolas,monospace;">
          <aside style="width:140px;background:#252526;border-right:1px solid #333;padding:8px;display:flex;flex-direction:column;gap:4px;font-family:Segoe UI,sans-serif;">
            <div style="font-size:11px;text-transform:uppercase;opacity:0.65;margin-bottom:4px;">Explorer</div>
            ${Object.keys(files).map((f) => `<button type="button" data-vsc-file="${f}" style="text-align:left;padding:5px 8px;border:0;border-radius:4px;cursor:pointer;background:${f === activeFile ? '#37373d' : 'transparent'};color:#e2e8f0;font-size:12px;">${escapeHtml(f)}</button>`).join('')}
          </aside>
          <div style="flex:1;display:flex;flex-direction:column;min-width:0;">
            <div style="display:flex;align-items:center;justify-content:space-between;padding:6px 10px;background:#2d2d2d;border-bottom:1px solid #333;font-family:Segoe UI,sans-serif;">
              <span style="font-size:12px;">${escapeHtml(activeFile)}</span>
              <button type="button" class="win10-btn accent" id="vsc-run" style="padding:3px 10px;font-size:12px;">▶ Run</button>
            </div>
            <textarea id="vsc-editor" spellcheck="false" style="flex:1;background:#1e1e1e;color:#d4d4d4;border:0;outline:none;padding:10px;resize:none;font-family:Consolas,monospace;font-size:13px;line-height:1.5;">${escapeHtml(files[activeFile])}</textarea>
            <div id="vsc-output" style="height:105px;overflow:auto;background:#181818;border-top:1px solid #333;padding:8px 10px;font-size:12px;color:#93c5fd;white-space:pre-wrap;">${outputHtml}</div>
          </div>
        </div>
      `;
      const editor = body.querySelector('#vsc-editor');
      editor.addEventListener('input', () => { files[activeFile] = editor.value; });
      body.querySelectorAll('[data-vsc-file]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeFile = btn.dataset.vscFile;
          paint();
        });
      });
      body.querySelector('#vsc-run').addEventListener('click', () => {
        const code = files[activeFile];
        if (activeFile.endsWith('.html')) {
          outputHtml = code;
        } else {
          const logs = [];
          try {
            const fn = new Function('console', code);
            fn({ log: (...args) => logs.push(args.map((a) => String(a)).join(' ')) });
            outputHtml = escapeHtml(logs.join('\n') || '(Executed with no output)');
          } catch (err) {
            outputHtml = escapeHtml(`Error: ${err.message}`);
          }
        }
        paint();
      });
    }
    paint();
  }

  function renderClockBody(body) {
    let tab = 'clock';
    let swMs = 0;
    let swRunning = false;
    let swTimer = null;

    function fmtSw(ms) {
      const s = Math.floor(ms / 1000);
      const m = Math.floor(s / 60);
      const h = Math.floor(m / 60);
      return `${String(h).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}.${String(Math.floor((ms % 1000) / 100))}`;
    }

    function paint() {
      const now = new Date();
      body.innerHTML = `
        <div style="display:flex;flex-direction:column;height:100%;padding:14px;gap:12px;box-sizing:border-box;">
          <div style="display:flex;gap:6px;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:8px;">
            <button type="button" class="win10-btn ${tab === 'clock' ? 'accent' : ''}" data-clk-tab="clock">World Clock</button>
            <button type="button" class="win10-btn ${tab === 'sw' ? 'accent' : ''}" data-clk-tab="sw">Stopwatch</button>
          </div>
          ${tab === 'clock' ? `
            <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;">
              <div style="font-size:32px;font-weight:700;letter-spacing:1px;">${now.toLocaleTimeString()}</div>
              <div style="font-size:13px;opacity:0.75;">${now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div>
              <div style="font-size:12px;color:#38bdf8;margin-top:4px;">${escapeHtml(state.timeZone)}</div>
            </div>
          ` : `
            <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;">
              <div id="clk-sw-val" style="font-size:34px;font-weight:700;font-family:Consolas,monospace;">${fmtSw(swMs)}</div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="win10-btn accent" id="clk-sw-toggle">${swRunning ? 'Pause' : 'Start'}</button>
                <button type="button" class="win10-btn" id="clk-sw-reset">Reset</button>
              </div>
            </div>
          `}
        </div>
      `;
      body.querySelectorAll('[data-clk-tab]').forEach((b) => {
        b.addEventListener('click', () => { tab = b.dataset.clkTab; paint(); });
      });
      const tg = body.querySelector('#clk-sw-toggle');
      if (tg) tg.addEventListener('click', () => {
        swRunning = !swRunning;
        if (swTimer) { clearInterval(swTimer); swTimer = null; }
        if (swRunning) {
          let last = Date.now();
          swTimer = setInterval(() => {
            if (!body.isConnected || !swRunning) { clearInterval(swTimer); swTimer = null; return; }
            const nowT = Date.now();
            swMs += nowT - last;
            last = nowT;
            const v = body.querySelector('#clk-sw-val');
            if (v) v.textContent = fmtSw(swMs);
          }, 100);
        }
        paint();
      });
      const rs = body.querySelector('#clk-sw-reset');
      if (rs) rs.addEventListener('click', () => { swRunning = false; swMs = 0; if (swTimer) { clearInterval(swTimer); swTimer = null; } paint(); });
    }
    paint();
  }

  function renderRdpBody(body) {
    let url = 'http://localhost:6080/vnc.html';
    let connected = false;

    function paint() {
      body.innerHTML = `
        <div style="display:flex;flex-direction:column;height:100%;">
          <div style="display:flex;gap:8px;align-items:center;padding:8px 10px;background:rgba(15,23,42,0.85);border-bottom:1px solid rgba(255,255,255,0.1);">
            <span style="width:18px;height:18px;display:inline-flex;">${WIN10_ICONS.rdp}</span>
            <input type="url" id="rdp-url" value="${escapeHtml(url)}" placeholder="http://localhost:6080/vnc.html" style="flex:1;padding:5px 8px;border-radius:4px;border:1px solid rgba(148,163,184,0.3);background:rgba(2,6,23,0.7);color:#f8fafc;font-size:12px;" />
            <button type="button" class="win10-btn ${connected ? 'danger' : 'accent'}" id="rdp-toggle">${connected ? 'Disconnect' : 'Connect'}</button>
          </div>
          ${connected
            ? `<iframe src="${escapeHtml(url)}" title="Remote Desktop noVNC" style="flex:1;width:100%;border:0;background:#020617;"></iframe>`
            : `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px;text-align:center;">
                <div style="font-size:36px;">${WIN10_ICONS.rdp}</div>
                <div style="font-size:14px;font-weight:600;">Remote Desktop Connection (noVNC)</div>
                <div style="font-size:12px;opacity:0.75;max-width:400px;line-height:1.5;">Enter your noVNC or Apache Guacamole URL above (for example <code>http://localhost:6080/vnc.html</code>) and click <strong>Connect</strong> to stream a real Windows 10 VM inside this window.</div>
              </div>`}
        </div>
      `;
      const inp = body.querySelector('#rdp-url');
      if (inp) inp.addEventListener('input', () => { url = inp.value.trim(); });
      const btn = body.querySelector('#rdp-toggle');
      if (btn) btn.addEventListener('click', () => {
        if (!url) { toast('Enter a valid noVNC URL first', 'error'); return; }
        connected = !connected;
        paint();
      });
    }
    paint();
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
    else if (win.appId === 'winsetup') renderWinSetupBody(body);
    else if (win.appId === 'vscode') renderVSCodeBody(body);
    else if (win.appId === 'snipping') renderSnippingBody(body);
    else if (win.appId === 'mediaplayer') renderMediaPlayerBody(body);
    else if (win.appId === 'clock') renderClockBody(body);
    else if (win.appId === 'security') renderSecurityBody(body);
    else if (win.appId === 'wordpad') renderWordPadBody(body);
    else if (win.appId === 'rdp') renderRdpBody(body);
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

  function runPowerAction(action) {
    togglePowerMenu(false);
    toggleStartMenu(false);
    if (action === 'lock') {
      setLocked(true);
      return;
    }
    if (!dom.powerOverlay || !dom.powerMsg) return;
    if (action === 'sleep') {
      dom.powerOverlay.className = 'win10-power-overlay is-sleep';
      dom.powerMsg.textContent = 'Sleeping — Click or press any key to wake';
      dom.powerOverlay.hidden = false;
      const wake = () => {
        dom.powerOverlay.hidden = true;
        setLocked(true);
        dom.powerOverlay.removeEventListener('click', wake);
      };
      dom.powerOverlay.addEventListener('click', wake);
      return;
    }
    if (action === 'restart') {
      dom.powerOverlay.className = 'win10-power-overlay is-restart';
      dom.powerMsg.textContent = 'Restarting...';
      dom.powerOverlay.hidden = false;
      setTimeout(() => {
        dom.powerOverlay.hidden = true;
        setLocked(true);
      }, 1400);
    }
  }

  function bindEvents() {
    if (dom.startBtn) {
      dom.startBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleStartMenu();
      });
    }
    if (dom.taskViewBtn) {
      dom.taskViewBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleTaskView();
      });
    }
    if (dom.actionBtn) {
      dom.actionBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleActionCenter();
      });
    }
    if (dom.trayWifi) {
      dom.trayWifi.addEventListener('click', (e) => {
        e.stopPropagation();
        openTrayFlyout('wifi');
      });
    }
    if (dom.trayVol) {
      dom.trayVol.addEventListener('click', (e) => {
        e.stopPropagation();
        openTrayFlyout('vol');
      });
    }
    if (dom.trayClock) {
      dom.trayClock.addEventListener('click', (e) => {
        e.stopPropagation();
        openTrayFlyout('clock');
      });
    }
    const uiLangBtn = document.getElementById('btn-ui-lang');
    if (uiLangBtn) {
      uiLangBtn.addEventListener('click', () => {
        setTimeout(() => {
          renderDesktopIcons();
          renderStartMenu();
          renderTaskbar();
        }, 40);
      });
    }
    const fsBtn = document.getElementById('win10-fullscreen-btn');
    if (fsBtn && dom.desktop) {
      fsBtn.addEventListener('click', () => {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
          dom.desktop.classList.remove('is-fullscreen');
        } else if (dom.desktop.requestFullscreen) {
          dom.desktop.requestFullscreen().catch(() => {
            dom.desktop.classList.toggle('is-fullscreen');
          });
        } else {
          dom.desktop.classList.toggle('is-fullscreen');
        }
      });
    }
    if (dom.showDesktop) {
      dom.showDesktop.addEventListener('click', () => {
        const anyVisible = state.windows.some((w) => !w.minimized);
        if (anyVisible) {
          state.showDesktopSaved = state.windows.filter((w) => !w.minimized).map((w) => w.id);
          state.windows.forEach((w) => { w.minimized = true; });
          state.activeWinId = null;
        } else if (Array.isArray(state.showDesktopSaved) && state.showDesktopSaved.length) {
          state.windows.forEach((w) => {
            if (state.showDesktopSaved.includes(w.id)) w.minimized = false;
          });
          state.activeWinId = state.showDesktopSaved[state.showDesktopSaved.length - 1];
          state.showDesktopSaved = null;
        }
        renderWindows();
        renderTaskbar();
      });
    }
    if (dom.powerBtn) {
      dom.powerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePowerMenu();
      });
    }
    if (dom.powerMenu) {
      dom.powerMenu.querySelectorAll('[data-power]').forEach((btn) => {
        btn.addEventListener('click', () => runPowerAction(btn.dataset.power));
      });
    }
    if (dom.startMenu) {
      dom.startMenu.querySelectorAll('[data-rail-app]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const appId = btn.dataset.railApp;
          openApp(appId, appId === 'explorer' ? { path: 'Documents' } : {});
          toggleStartMenu(false);
        });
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
        if (!e.target.closest('#win10-tray-flyout') && !e.target.closest('#win10-tray-wifi') && !e.target.closest('#win10-tray-vol') && !e.target.closest('#win10-tray-clock')) {
          if (state.trayFlyout) closeTrayFlyout();
        }
        if (!e.target.closest('#win10-context-menu')) {
          hideContextMenu();
        }
        if (!e.target.closest('.win10-desktop-icon') && !e.target.closest('.win10-window') && dom.iconsLayer) {
          dom.iconsLayer.querySelectorAll('.win10-desktop-icon').forEach((el) => el.classList.remove('selected'));
        }
      });

      // Desktop selection marquee (rubber-band box)
      let mqActive = false;
      let mqStartX = 0;
      let mqStartY = 0;
      dom.desktop.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        if (e.target.closest('.win10-window, .win10-desktop-icon, .win10-taskbar, .win10-start-menu, .win10-action-center, .win10-tray-flyout, .win10-context-menu, .win10-lock-screen, .win10-taskview')) return;
        if (!dom.desktop.getBoundingClientRect || !dom.marquee) return;
        const rect = dom.desktop.getBoundingClientRect();
        mqActive = true;
        mqStartX = e.clientX - rect.left;
        mqStartY = e.clientY - rect.top;
        dom.marquee.hidden = false;
        dom.marquee.style.left = `${mqStartX}px`;
        dom.marquee.style.top = `${mqStartY}px`;
        dom.marquee.style.width = '0px';
        dom.marquee.style.height = '0px';
      });
      if (typeof document !== 'undefined') {
        document.addEventListener('mousemove', (e) => {
          if (!mqActive || !dom.desktop || !dom.desktop.getBoundingClientRect || !dom.marquee) return;
          const rect = dom.desktop.getBoundingClientRect();
          const curX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
          const curY = Math.max(0, Math.min(rect.height - 42, e.clientY - rect.top));
          const left = Math.min(mqStartX, curX);
          const top = Math.min(mqStartY, curY);
          const w = Math.abs(curX - mqStartX);
          const h = Math.abs(curY - mqStartY);
          dom.marquee.style.left = `${left}px`;
          dom.marquee.style.top = `${top}px`;
          dom.marquee.style.width = `${w}px`;
          dom.marquee.style.height = `${h}px`;

          if (dom.iconsLayer) {
            const mRight = rect.left + left + w;
            const mBottom = rect.top + top + h;
            const mLeft = rect.left + left;
            const mTop = rect.top + top;
            dom.iconsLayer.querySelectorAll('.win10-desktop-icon').forEach((icon) => {
              if (!icon.getBoundingClientRect) return;
              const ir = icon.getBoundingClientRect();
              const hit = !(ir.right < mLeft || ir.left > mRight || ir.bottom < mTop || ir.top > mBottom);
              icon.classList.toggle('selected', hit);
            });
          }
        });
        document.addEventListener('mouseup', () => {
          if (!mqActive) return;
          mqActive = false;
          if (dom.marquee) dom.marquee.hidden = true;
        });
      }

      dom.desktop.addEventListener('contextmenu', (e) => {
        if (e.target.closest('.win10-window') || e.target.closest('.win10-taskbar')) return;
        e.preventDefault();
        toggleStartMenu(false);
        toggleActionCenter(false);
        closeTrayFlyout();
        const rect = dom.desktop.getBoundingClientRect ? dom.desktop.getBoundingClientRect() : { left: 0, top: 0, width: 800, height: 560 };
        const menuH = 355;
        const x = Math.min((e.clientX || 120) - rect.left, Math.max(8, rect.width - 225));
        const y = Math.min((e.clientY || 120) - rect.top, Math.max(8, rect.height - 46 - menuH));
        showContextMenu(x, y);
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
            if (dom.iconsLayer && dom.iconsLayer.classList) {
              dom.iconsLayer.classList.add('is-refreshing');
              setTimeout(() => dom.iconsLayer.classList.remove('is-refreshing'), 180);
            }
          } else if (act === 'sort') {
            state.iconsSorted = !state.iconsSorted;
            renderDesktopIcons();
            toast(state.iconsSorted ? 'Sorted icons by name' : 'Restored default icon order', 'info');
          } else if (act === 'toggle-icons') {
            state.iconsVisible = !state.iconsVisible;
            applyDesktopAppearance();
          } else if (act === 'paste') {
            pasteToDesktop();
          } else if (act === 'new-folder') {
            state.fs.Desktop.push({ name: `New Folder ${state.fs.Desktop.length + 1}`, type: 'folder', size: '--' });
            saveWin10State();
            refreshOpenExplorers();
            toast('New folder created on Desktop', 'info');
          } else if (act === 'new-txt') {
            const name = `New Text Document ${state.fs.Desktop.length + 1}.txt`;
            state.fs.Desktop.push({ name, type: 'file', size: '0 KB', content: '' });
            saveWin10State();
            refreshOpenExplorers();
            openApp('notepad', { fileName: name, folder: 'Desktop' });
          } else if (act === 'cmd') {
            openApp('cmd');
          } else if (act === 'powershell') {
            openApp('powershell');
          } else if (act === 'display') {
            state.settingsPage = 'system';
            state.settingsSub = 'display';
            openApp('settings');
          } else if (act === 'personalize') {
            state.settingsPage = 'personalization';
            openApp('settings');
          }
        });
      });
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', (e) => {
        if (!state.visible || state.locked) return;
        const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

        if (e.key === 'Escape') {
          toggleStartMenu(false);
          toggleActionCenter(false);
          toggleTaskView(false);
          closeTrayFlyout();
          hideContextMenu();
          if (dom.propsModal) dom.propsModal.hidden = true;
          return;
        }
        if (state.selectedDesktopItem && state.selectedDesktopItem.kind === 'item') {
          const itemName = state.selectedDesktopItem.name;
          if (e.key === 'F2') {
            e.preventDefault();
            startInlineRename(itemName);
          } else if (e.key === 'Delete') {
            e.preventDefault();
            deleteDesktopItem(itemName);
          } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
            e.preventDefault();
            copyOrCutDesktopItem(itemName, 'copy');
          } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'x') {
            e.preventDefault();
            copyOrCutDesktopItem(itemName, 'cut');
          }
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v' && state.clipboard) {
          e.preventDefault();
          pasteToDesktop();
        }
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
    renderTaskbar();
    updateClock();
    if (!clockTimer && typeof setInterval === 'function') {
      clockTimer = setInterval(() => {
        updateClock();
        if (state.trayFlyout === 'clock') renderTrayFlyout();
      }, 1000);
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
      toggleTaskView(false);
      closeTrayFlyout();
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
