(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.CodeRekPTUI = factory(root);
  }
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const VIEW_W = 600;
  const VIEW_H = 380;

  let PT = root.CodeRekPT;
  let initialized = false;
  let net = null;

  const uiState = {
    tool: 'select',       // select | connect | pdu | delete
    simMode: 'realtime',  // realtime | simulation
    cat: 'network',       // network | end | cables
    cableType: 'auto',
    selectedId: null,
    connectSrcId: null,
    pduSrcId: null,
    modalDevId: null,
    modalTab: 'cli',
    simHops: [],
    simIndex: -1,
    simTimer: null,
    cliLogs: {},
    cmdLogs: {},
    notify: null
  };

  let el = {};

  function getLang() {
    const l = document.documentElement && document.documentElement.getAttribute('lang');
    return l === 'en' ? 'en' : 'ckb';
  }

  function msg(ckbText, enText) {
    return getLang() === 'en' ? enText : ckbText;
  }

  function showMsg(ckbText, enText, kind = 'info') {
    const text = msg(ckbText, enText);
    if (el.statusHint) el.statusHint.textContent = text;
    if (typeof uiState.notify === 'function') uiState.notify(text, kind);
  }

  /* =========================================================================
   * CISCO-INSPIRED SVG DEVICE ICONS
   * ========================================================================= */

  function iconSvg(type) {
    if (type === 'router') {
      return `<svg viewBox="0 0 64 48" fill="none">
        <ellipse cx="32" cy="34" rx="24" ry="10" fill="#0369a1" stroke="#0c4a6e" stroke-width="2"/>
        <rect x="8" y="16" width="48" height="18" fill="#0284c7"/>
        <ellipse cx="32" cy="16" rx="24" ry="10" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2"/>
        <path d="M22 14l5-4m0 0h-4m4 0v3M42 18l-5 4m0 0h4m-4 0v-3M22 20l5-3M37 13l5 3" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    }
    if (type === 'switch' || type === 'l3switch') {
      const topFill = type === 'l3switch' ? '#0ea5e9' : '#38bdf8';
      const bodyFill = type === 'l3switch' ? '#1d4ed8' : '#0284c7';
      return `<svg viewBox="0 0 64 48" fill="none">
        <rect x="6" y="18" width="52" height="18" rx="3" fill="${bodyFill}" stroke="#0f172a" stroke-width="2"/>
        <polygon points="6,18 16,8 58,8 48,18" fill="${topFill}" stroke="#0f172a" stroke-width="1.6"/>
        <path d="M18 13h14M28 11l4 2-4 2M44 13H30M34 11l-4 2 4 2" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        ${type === 'l3switch' ? '<circle cx="32" cy="27" r="5" stroke="#fde047" stroke-width="2" fill="none"/>' : '<rect x="12" y="25" width="40" height="4" rx="1" fill="#0f172a" fill-opacity="0.45"/>'}
      </svg>`;
    }
    if (type === 'hub') {
      return `<svg viewBox="0 0 64 48" fill="none">
        <rect x="10" y="26" width="44" height="14" rx="4" fill="#0284c7" stroke="#0f172a" stroke-width="2"/>
        <path d="M24 26V14M40 26V14M18 14c4-4 10-4 14 0M32 14c4-4 10-4 14 0" stroke="#0ea5e9" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="24" cy="33" r="2.2" fill="#22c55e"/><circle cx="32" cy="33" r="2.2" fill="#22c55e"/>
      </svg>`;
    }
    if (type === 'laptop') {
      return `<svg viewBox="0 0 64 48" fill="none">
        <rect x="14" y="8" width="36" height="24" rx="3" fill="#0f172a" stroke="#334155" stroke-width="2"/>
        <rect x="17" y="11" width="30" height="18" rx="1" fill="#38bdf8"/>
        <polygon points="8,34 56,34 60,42 4,42" fill="#64748b" stroke="#0f172a" stroke-width="1.5"/>
      </svg>`;
    }
    if (type === 'server') {
      return `<svg viewBox="0 0 64 48" fill="none">
        <rect x="18" y="4" width="28" height="40" rx="4" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
        <rect x="22" y="9" width="20" height="6" rx="1.5" fill="#0284c7"/>
        <rect x="22" y="18" width="20" height="6" rx="1.5" fill="#334155"/>
        <circle cx="25" cy="34" r="2.5" fill="#22c55e"/>
        <circle cx="32" cy="34" r="2.5" fill="#38bdf8"/>
      </svg>`;
    }
    if (type === 'printer') {
      return `<svg viewBox="0 0 64 48" fill="none">
        <rect x="18" y="6" width="28" height="10" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.8"/>
        <rect x="10" y="16" width="44" height="20" rx="4" fill="#0284c7" stroke="#0f172a" stroke-width="2"/>
        <rect x="18" y="28" width="28" height="12" fill="#f8fafc" stroke="#0f172a" stroke-width="1.6"/>
      </svg>`;
    }
    // PC
    return `<svg viewBox="0 0 64 48" fill="none">
      <rect x="8" y="8" width="34" height="24" rx="3" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <rect x="11" y="11" width="28" height="18" rx="1" fill="#38bdf8"/>
      <path d="M25 32v6M18 38h14" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
      <rect x="44" y="10" width="12" height="30" rx="2" fill="#1e293b" stroke="#0f172a" stroke-width="1.8"/>
      <circle cx="50" cy="33" r="2" fill="#22c55e"/>
    </svg>`;
  }

  function cableIconSvg(c) {
    return `<svg viewBox="0 0 40 24" fill="none"><path d="M4 18 L18 6 L22 14 L36 6" stroke="${c.color}" stroke-width="2.6" stroke-linecap="round" ${c.dashed ? 'stroke-dasharray="4 3"' : ''}/></svg>`;
  }

  /* =========================================================================
   * PALETTE & TOOLBAR RENDERING
   * ========================================================================= */

  function renderPalette() {
    if (!el.paletteItems || !PT) return;
    el.paletteItems.innerHTML = '';

    if (uiState.cat === 'cables') {
      for (const cable of PT.CABLE_TYPES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `pt-palette-card${uiState.tool === 'connect' && uiState.cableType === cable.id ? ' active' : ''}`;
        btn.innerHTML = `${cableIconSvg(cable)}<span>${cable.short}</span>`;
        btn.addEventListener('click', () => {
          uiState.cableType = cable.id;
          setTool('connect');
          renderPalette();
          showMsg(`کێبڵی ${cable.short} چالاککرا — ئێستا لەسەر دوو ئامێر کلیک بکە`, `${cable.label} selected — tap 2 devices to connect`);
        });
        el.paletteItems.appendChild(btn);
      }
      return;
    }

    const entries = Object.entries(PT.DEVICE_CATALOG).filter(([, spec]) => spec.category === uiState.cat);
    for (const [modelId, spec] of entries) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pt-palette-card';
      btn.innerHTML = `${iconSvg(spec.type)}<span>${spec.shortLabel}</span>`;
      btn.addEventListener('click', () => {
        const count = net.devices.length;
        const x = 130 + ((count * 95) % 360);
        const y = 90 + Math.floor((count * 95) / 360) * 105;
        const dev = PT.addDevice(net, modelId, x, Math.min(325, y));
        uiState.selectedId = dev.id;
        setTool('select');
        renderTopology();
        showMsg(`${dev.name} زیادکرا بۆ نەخشەکە`, `Added ${dev.name} to canvas`, 'success');
      });
      el.paletteItems.appendChild(btn);
    }
  }

  function setTool(tool) {
    uiState.tool = tool;
    uiState.connectSrcId = null;
    uiState.pduSrcId = null;
    if (el.toolsWrap) {
      el.toolsWrap.querySelectorAll('.pt-tool-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.tool === tool);
      });
    }
    if (tool === 'connect') {
      showMsg('لەسەر ئامێری یەکەم کلیک بکە بۆ بەستنی کێبڵ', 'Tap source device to start cable connection');
    } else if (tool === 'pdu') {
      showMsg('ئامێری ناردنی پینگ (Source) هەڵبژێرە', 'Tap Source device for Ping PDU');
    } else if (tool === 'delete') {
      showMsg('لەسەر ئامێر یان کێبڵێک کلیک بکە بۆ سڕینەوە', 'Tap any device or cable to delete');
    }
    renderTopology();
  }

  function primaryIpOf(dev) {
    const found = Object.values(dev.interfaces).find((i) => i.ip);
    return found ? found.ip : '';
  }

  /* =========================================================================
   * TOPOLOGY SVG LINKS + DRAGGABLE DEVICE NODES
   * ========================================================================= */

  function renderTopology() {
    if (!net || !el.svg || !el.nodesLayer) return;

    // 1. Update selected banner CTA button
    const selDev = uiState.selectedId ? PT.getDevice(net, uiState.selectedId) : null;
    if (el.btnOpenSelected) {
      el.btnOpenSelected.hidden = !selDev;
      if (selDev) {
        el.btnOpenSelected.textContent = msg(`کردنەوەی ${selDev.name}`, `Open ${selDev.name}`);
      }
    }

    // 2. Render SVG links + Cisco green/red link indicators
    const svgNs = 'http://www.w3.org/2000/svg';
    el.svg.innerHTML = '';

    for (const link of net.links) {
      const a = PT.getDevice(net, link.fromId);
      const b = PT.getDevice(net, link.toId);
      if (!a || !b) continue;

      const cableMeta = PT.CABLE_TYPES.find((c) => c.id === link.cable) || PT.CABLE_TYPES[1];
      const upA = a.interfaces[link.fromIf] && a.interfaces[link.fromIf].adminUp;
      const upB = b.interfaces[link.toIf] && b.interfaces[link.toIf].adminUp;
      const bothUp = upA && upB;

      // Wide invisible hit target for easy touch deletion
      const hitLine = document.createElementNS(svgNs, 'line');
      hitLine.setAttribute('x1', a.x);
      hitLine.setAttribute('y1', a.y);
      hitLine.setAttribute('x2', b.x);
      hitLine.setAttribute('y2', b.y);
      hitLine.setAttribute('stroke', 'transparent');
      hitLine.setAttribute('stroke-width', '16');
      hitLine.style.cursor = uiState.tool === 'delete' ? 'pointer' : 'default';
      hitLine.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (uiState.tool === 'delete') {
          PT.removeLink(net, link.id);
          renderTopology();
          showMsg('کێبڵەکە سڕایەوە', 'Link deleted');
        }
      });

      const line = document.createElementNS(svgNs, 'line');
      line.setAttribute('x1', a.x);
      line.setAttribute('y1', a.y);
      line.setAttribute('x2', b.x);
      line.setAttribute('y2', b.y);
      line.setAttribute('stroke', link.cable === 'serial' ? '#ef4444' : '#0f172a');
      line.setAttribute('stroke-width', '2.5');
      if (cableMeta.dashed) line.setAttribute('stroke-dasharray', '6 4');
      line.setAttribute('pointer-events', 'none');

      // Link status dots along vector
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const offset = Math.min(34, len * 0.28);

      const dotA = document.createElementNS(svgNs, 'circle');
      dotA.setAttribute('cx', a.x + ux * offset);
      dotA.setAttribute('cy', a.y + uy * offset);
      dotA.setAttribute('r', '4.2');
      dotA.setAttribute('fill', bothUp ? '#22c55e' : (upA ? '#f59e0b' : '#ef4444'));
      dotA.setAttribute('stroke', '#ffffff');
      dotA.setAttribute('stroke-width', '1');
      dotA.setAttribute('pointer-events', 'none');

      const dotB = document.createElementNS(svgNs, 'circle');
      dotB.setAttribute('cx', b.x - ux * offset);
      dotB.setAttribute('cy', b.y - uy * offset);
      dotB.setAttribute('r', '4.2');
      dotB.setAttribute('fill', bothUp ? '#22c55e' : (upB ? '#f59e0b' : '#ef4444'));
      dotB.setAttribute('stroke', '#ffffff');
      dotB.setAttribute('stroke-width', '1');
      dotB.setAttribute('pointer-events', 'none');

      el.svg.append(line, hitLine, dotA, dotB);
    }

    // 3. Render device nodes on HTML overlay
    el.nodesLayer.innerHTML = '';
    for (const dev of net.devices) {
      const node = document.createElement('div');
      node.className = 'pt-node';
      if (uiState.selectedId === dev.id) node.classList.add('selected');
      if (uiState.connectSrcId === dev.id || uiState.pduSrcId === dev.id) node.classList.add('connect-src');
      node.style.left = `${(dev.x / VIEW_W) * 100}%`;
      node.style.top = `${(dev.y / VIEW_H) * 100}%`;

      const iconWrap = document.createElement('div');
      iconWrap.className = 'pt-node-icon';
      iconWrap.innerHTML = iconSvg(dev.type);

      const nameEl = document.createElement('span');
      nameEl.className = 'pt-node-name';
      nameEl.textContent = dev.name;

      node.append(iconWrap, nameEl);

      const ipStr = primaryIpOf(dev);
      if (ipStr) {
        const ipEl = document.createElement('span');
        ipEl.className = 'pt-node-ip';
        ipEl.textContent = ipStr;
        node.appendChild(ipEl);
      }

      bindNodePointer(node, dev);
      el.nodesLayer.appendChild(node);
    }
  }

  function bindNodePointer(node, dev) {
    let startX = 0;
    let startY = 0;
    let origX = dev.x;
    let origY = dev.y;
    let dragged = false;

    const onDown = (e) => {
      e.stopPropagation();
      startX = e.clientX;
      startY = e.clientY;
      origX = dev.x;
      origY = dev.y;
      dragged = false;

      const rect = el.canvas.getBoundingClientRect ? el.canvas.getBoundingClientRect() : { width: VIEW_W, height: VIEW_H };

      const onMove = (mv) => {
        if (uiState.tool !== 'select') return;
        const dxPx = mv.clientX - startX;
        const dyPx = mv.clientY - startY;
        if (Math.hypot(dxPx, dyPx) > 5) dragged = true;
        if (!dragged) return;
        const scaleX = VIEW_W / (rect.width || VIEW_W);
        const scaleY = VIEW_H / (rect.height || VIEW_H);
        dev.x = Math.max(42, Math.min(VIEW_W - 42, Math.round(origX + dxPx * scaleX)));
        dev.y = Math.max(36, Math.min(VIEW_H - 36, Math.round(origY + dyPx * scaleY)));
        renderTopology();
      };

      const onUp = () => {
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
        if (!dragged) handleDeviceTap(dev);
      };

      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
    };

    node.addEventListener('pointerdown', onDown);
    node.addEventListener('dblclick', (ev) => {
      ev.stopPropagation();
      openDeviceModal(dev.id);
    });
  }

  function handleDeviceTap(dev) {
    if (uiState.tool === 'delete') {
      PT.removeDevice(net, dev.id);
      if (uiState.selectedId === dev.id) uiState.selectedId = null;
      renderTopology();
      showMsg(`${dev.name} سڕایەوە`, `${dev.name} removed`);
      return;
    }

    if (uiState.tool === 'connect') {
      if (!uiState.connectSrcId) {
        uiState.connectSrcId = dev.id;
        renderTopology();
        showMsg(`ئامێری دووەم هەڵبژێرە بۆ بەستن بە ${dev.name}`, `Select destination device to connect with ${dev.name}`);
      } else {
        const res = PT.connectDevices(net, uiState.connectSrcId, dev.id, uiState.cableType);
        uiState.connectSrcId = null;
        renderTopology();
        if (res.error) showMsg(`بەستن سەرکەوتوو نەبوو: ${res.error}`, res.error, 'error');
        else showMsg(`کێبڵ بەسترا: ${PT.shortenIfName(res.link.fromIf)} ↔ ${PT.shortenIfName(res.link.toIf)}`, `Connected ${PT.shortenIfName(res.link.fromIf)} ↔ ${PT.shortenIfName(res.link.toIf)}`, 'success');
      }
      return;
    }

    if (uiState.tool === 'pdu') {
      if (!uiState.pduSrcId) {
        uiState.pduSrcId = dev.id;
        renderTopology();
        showMsg(`ئێستا ئامێری مەبەست (Destination) هەڵبژێرە لە ${dev.name}`, `Now select Destination device from ${dev.name}`);
      } else {
        const srcId = uiState.pduSrcId;
        uiState.pduSrcId = null;
        runPduSimulation(srcId, dev.id);
      }
      return;
    }

    // Select mode: second tap opens modal, first tap selects + offers instant open button
    if (uiState.selectedId === dev.id) {
      openDeviceModal(dev.id);
    } else {
      uiState.selectedId = dev.id;
      renderTopology();
      showMsg(`${dev.name} دیاریکرا — دووبارە کلیک بکە یان "کردنەوەی ${dev.name}" دابگرە`, `${dev.name} selected — tap again to open CLI/Config`);
    }
  }

  /* =========================================================================
   * PACKET ANIMATION, REALTIME & SIMULATION STEPPER
   * ========================================================================= */

  function stopSimTimer() {
    if (uiState.simTimer) {
      clearInterval(uiState.simTimer);
      uiState.simTimer = null;
    }
  }

  function showPacketAt(x, y, label, kindClass) {
    if (!el.packetActor) return;
    el.packetActor.hidden = false;
    el.packetActor.style.left = `${(x / VIEW_W) * 100}%`;
    el.packetActor.style.top = `${(y / VIEW_H) * 100}%`;
    el.packetActor.className = `pt-packet-actor${kindClass ? ` ${kindClass}` : ''}`;
    if (el.packetLabel) el.packetLabel.textContent = label || 'ICMP';
  }

  function renderPduStrip() {
    if (!el.pduList) return;
    el.pduList.innerHTML = '';
    for (const pdu of net.pduHistory.slice(0, 8)) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `pt-pdu-pill ${pdu.status === 'Successful' ? 'ok' : 'fail'}`;
      pill.textContent = `${pdu.status === 'Successful' ? '✔' : '✕'} ${pdu.source} → ${pdu.destination} (${pdu.status})`;
      pill.title = pdu.error || pdu.status;
      pill.addEventListener('click', () => {
        uiState.simHops = pdu.hops || [];
        uiState.simIndex = -1;
        if (pdu.error) {
          showMsg(`هۆکاری شکست: ${pdu.error}`, pdu.error, 'error');
        } else {
          playRealtimeHops(pdu.hops, true);
        }
      });
      el.pduList.appendChild(pill);
    }
  }

  function stepSimulation() {
    if (!uiState.simHops || uiState.simHops.length === 0) return;
    uiState.simIndex++;
    if (uiState.simIndex >= uiState.simHops.length) {
      stopSimTimer();
      if (el.packetActor) el.packetActor.hidden = true;
      uiState.simIndex = -1;
      if (el.simDetail) el.simDetail.textContent = msg('تەواوبوو!', 'Simulation finished.');
      return;
    }

    const hop = uiState.simHops[uiState.simIndex];
    const fromDev = PT.getDevice(net, hop.fromId);
    const toDev = PT.getDevice(net, hop.toId);
    const cls = hop.status === 'fail' ? 'is-fail' : (hop.type === 'ICMP Reply' ? 'is-reply' : '');
    if (fromDev && toDev) {
      showPacketAt(fromDev.x, fromDev.y, hop.type === 'ICMP Reply' ? 'REPLY' : 'ICMP', cls);
      setTimeout(() => showPacketAt(toDev.x, toDev.y, hop.type === 'ICMP Reply' ? 'REPLY' : 'ICMP', cls), 40);
    }
    if (el.simDetail) {
      el.simDetail.textContent = `[${uiState.simIndex + 1}/${uiState.simHops.length}] ${hop.detail}`;
    }
  }

  function playRealtimeHops(hops, keepText = false) {
    stopSimTimer();
    uiState.simHops = hops || [];
    uiState.simIndex = -1;
    if (!hops || hops.length === 0) return;
    stepSimulation();
    uiState.simTimer = setInterval(() => {
      if (uiState.simIndex + 1 >= uiState.simHops.length) {
        stopSimTimer();
        setTimeout(() => {
          if (el.packetActor) el.packetActor.hidden = true;
          if (!keepText && el.simDetail) el.simDetail.textContent = '';
        }, 550);
      } else {
        stepSimulation();
      }
    }, 520);
  }

  function runPduSimulation(srcId, dstId) {
    const res = PT.simulatePing(net, srcId, dstId);
    renderTopology();
    renderPduStrip();

    const hops = [...(res.hops || [])];
    if (!res.ok) {
      const last = hops.length ? PT.getDevice(net, hops[hops.length - 1].toId) : PT.getDevice(net, srcId);
      if (last) {
        hops.push({
          fromId: last.id,
          toId: last.id,
          type: 'ERROR',
          status: 'fail',
          detail: `✕ ${res.error}`
        });
      }
      showMsg(`پینگ سەرکەوتوو نەبوو: ${res.error}`, `Failed: ${res.error}`, 'error');
    } else {
      showMsg(`پینگ سەرکەوتوو بوو (${res.pdu.source} → ${res.pdu.destination})`, `Successful (${res.pdu.source} → ${res.pdu.destination})`, 'success');
    }

    if (uiState.simMode === 'simulation') {
      stopSimTimer();
      uiState.simHops = hops;
      uiState.simIndex = -1;
      if (el.simDetail) {
        el.simDetail.textContent = msg('کلیک لە Step بکە بۆ بینینی هەنگاو بە هەنگاو', 'Tap Step or Auto to watch packet hops');
      }
      stepSimulation();
    } else {
      playRealtimeHops(hops);
    }
  }

  /* =========================================================================
   * DEVICE INSPECTOR MODAL (CLI / CONFIG / DESKTOP IP / CMD / SERVICES)
   * ========================================================================= */

  function isEndDevice(dev) {
    return dev.type === 'pc' || dev.type === 'laptop' || dev.type === 'server' || dev.type === 'printer';
  }

  function appendCliLog(dev, text) {
    uiState.cliLogs[dev.id] = `${uiState.cliLogs[dev.id] || ''}${text}\n`;
    if (el.cliLog) {
      el.cliLog.textContent = uiState.cliLogs[dev.id];
      el.cliLog.scrollTop = el.cliLog.scrollHeight;
    }
  }

  function appendCmdLog(dev, text) {
    uiState.cmdLogs[dev.id] = `${uiState.cmdLogs[dev.id] || ''}${text}\n`;
    if (el.cmdLog) {
      el.cmdLog.textContent = uiState.cmdLogs[dev.id];
      el.cmdLog.scrollTop = el.cmdLog.scrollHeight;
    }
  }

  function renderCliChips(dev) {
    if (!el.cliChips) return;
    el.cliChips.innerHTML = '';
    const mode = dev.cli.mode;
    let chips = [];
    if (mode === 'user') chips = ['enable', 'show ip int br', 'show version', 'ping '];
    else if (mode === 'priv') chips = ['conf t', 'sh ip int br', 'sh run', 'sh vlan br', 'sh ip route', 'sh mac-address-table', 'wr'];
    else if (mode === 'config') chips = ['int g0/0', 'int fa0/1', 'vlan 10', 'ip route ', 'router rip', 'hostname ', 'end'];
    else if (mode === 'config-if') chips = ['ip address ', 'no shutdown', 'shutdown', 'switchport mode access', 'switchport access vlan ', 'switchport mode trunk', 'exit'];
    else if (mode === 'config-vlan') chips = ['name Students', 'exit'];
    else if (mode === 'config-router') chips = ['version 2', 'network ', 'no auto-summary', 'end'];
    else chips = ['network ', 'default-router ', 'dns-server ', 'end'];

    for (const c of chips) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pt-chip-btn';
      btn.textContent = c.trim();
      btn.addEventListener('click', () => {
        if (c.endsWith(' ')) {
          el.cliInput.value = c;
          el.cliInput.focus();
        } else {
          runCliCommand(c);
        }
      });
      el.cliChips.appendChild(btn);
    }
  }

  function renderCmdChips() {
    if (!el.cmdChips) return;
    el.cmdChips.innerHTML = '';
    for (const c of ['ipconfig', 'ipconfig /all', 'ipconfig /renew', 'ping ', 'tracert ', 'arp -a', 'help']) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pt-chip-btn';
      btn.textContent = c.trim();
      btn.addEventListener('click', () => {
        if (c.endsWith(' ')) {
          el.cmdInput.value = c;
          el.cmdInput.focus();
        } else {
          runCmdCommand(c);
        }
      });
      el.cmdChips.appendChild(btn);
    }
  }

  function renderConfigGui(dev) {
    if (!el.configFields) return;
    el.configFields.innerHTML = '';

    const hostField = document.createElement('label');
    hostField.className = 'pt-field';
    hostField.innerHTML = `<span>Hostname</span>`;
    const hostIn = document.createElement('input');
    hostIn.value = dev.hostname || dev.name;
    hostIn.addEventListener('change', () => {
      dev.hostname = hostIn.value.trim() || dev.name;
      dev.name = dev.hostname;
      if (el.modalTitle) el.modalTitle.textContent = dev.name;
      renderTopology();
    });
    hostField.appendChild(hostIn);
    el.configFields.appendChild(hostField);

    const ifaces = Object.values(dev.interfaces).slice(0, 12);
    for (const iface of ifaces) {
      const card = document.createElement('div');
      card.className = 'pt-iface-card';

      const head = document.createElement('div');
      head.className = 'pt-iface-head';
      const title = document.createElement('span');
      title.textContent = iface.name;
      const toggleWrap = document.createElement('label');
      toggleWrap.style.cssText = 'display:flex;align-items:center;gap:6px;cursor:pointer;font-size:0.74rem;';
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = iface.adminUp;
      chk.addEventListener('change', () => {
        iface.adminUp = chk.checked;
        renderTopology();
      });
      toggleWrap.append(chk, document.createTextNode('Port Up (no shut)'));
      head.append(title, toggleWrap);
      card.appendChild(head);

      const row = document.createElement('div');
      row.className = 'pt-iface-row';

      if (dev.type === 'switch' && !iface.virtual) {
        const modeSel = document.createElement('select');
        modeSel.innerHTML = `<option value="access">Access</option><option value="trunk">Trunk</option>`;
        modeSel.value = iface.mode || 'access';
        modeSel.addEventListener('change', () => { iface.mode = modeSel.value; });

        const vlanIn = document.createElement('input');
        vlanIn.type = 'number';
        vlanIn.min = 1;
        vlanIn.max = 4094;
        vlanIn.placeholder = 'VLAN';
        vlanIn.value = iface.accessVlan || 1;
        vlanIn.addEventListener('change', () => {
          const vid = Math.max(1, Number(vlanIn.value) || 1);
          iface.accessVlan = vid;
          dev.vlans[vid] = dev.vlans[vid] || `VLAN${String(vid).padStart(4, '0')}`;
        });
        row.append(modeSel, vlanIn);
      } else {
        const ipIn = document.createElement('input');
        ipIn.placeholder = 'IP Address';
        ipIn.value = iface.ip || '';
        ipIn.addEventListener('change', () => {
          if (!ipIn.value.trim() || PT.isValidIp(ipIn.value)) {
            iface.ip = ipIn.value.trim();
            if (iface.ip && !iface.mask) iface.mask = '255.255.255.0';
            maskIn.value = iface.mask;
            renderTopology();
          }
        });
        const maskIn = document.createElement('input');
        maskIn.placeholder = 'Subnet Mask';
        maskIn.value = iface.mask || '';
        maskIn.addEventListener('change', () => {
          if (!maskIn.value.trim() || PT.isValidMask(maskIn.value)) {
            iface.mask = maskIn.value.trim();
            renderTopology();
          }
        });
        row.append(ipIn, maskIn);
      }

      card.appendChild(row);
      el.configFields.appendChild(card);
    }
  }

  function populateIpPanel(dev) {
    const iface = dev.interfaces.FastEthernet0;
    if (!iface) return;
    if (el.ipStatic) el.ipStatic.checked = !iface.dhcpClient;
    if (el.ipDhcp) el.ipDhcp.checked = Boolean(iface.dhcpClient);
    if (el.ipAddr) el.ipAddr.value = iface.ip || '';
    if (el.ipMask) el.ipMask.value = iface.mask || '';
    if (el.ipGw) el.ipGw.value = iface.gateway || '';
    if (el.ipDns) el.ipDns.value = iface.dns || '';
    if (el.ipStatus) el.ipStatus.textContent = '';

    if (dev.type === 'server' && dev.services && dev.services.dhcp) {
      if (el.srvDhcpOn) el.srvDhcpOn.checked = Boolean(dev.services.dhcp.enabled);
      if (el.srvGw) el.srvGw.value = dev.services.dhcp.gateway || '';
      if (el.srvDns) el.srvDns.value = dev.services.dhcp.dns || '';
      if (el.srvStart) el.srvStart.value = dev.services.dhcp.startIp || '';
      if (el.srvMask) el.srvMask.value = dev.services.dhcp.mask || '255.255.255.0';
    }
  }

  function switchModalTab(tabId) {
    uiState.modalTab = tabId;
    const dev = uiState.modalDevId ? PT.getDevice(net, uiState.modalDevId) : null;
    if (!dev) return;

    if (el.modalTabs) {
      el.modalTabs.querySelectorAll('.pt-modal-tab').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.ptTab === tabId);
      });
    }

    const panelMap = {
      cli: el.panelCli,
      config: el.panelConfig,
      ip: el.panelIp,
      cmd: el.panelCmd,
      services: el.panelServices
    };
    Object.entries(panelMap).forEach(([k, p]) => {
      if (p) p.hidden = k !== tabId;
    });

    if (tabId === 'config') renderConfigGui(dev);
    if (tabId === 'ip' || tabId === 'services') populateIpPanel(dev);
    if (tabId === 'cli' && el.cliInput) el.cliInput.focus();
    if (tabId === 'cmd' && el.cmdInput) el.cmdInput.focus();
  }

  function openDeviceModal(devId) {
    const dev = PT.getDevice(net, devId);
    if (!dev || !el.modalBackdrop) return;
    uiState.modalDevId = dev.id;
    uiState.selectedId = dev.id;

    if (el.modalTitle) el.modalTitle.textContent = dev.name;
    if (el.modalSub) el.modalSub.textContent = dev.label;

    const endDev = isEndDevice(dev);
    if (el.modalTabs) {
      el.modalTabs.querySelectorAll('.pt-modal-tab').forEach((btn) => {
        const id = btn.dataset.ptTab;
        if (endDev) {
          btn.hidden = id === 'cli' || id === 'config' || (id === 'services' && dev.type !== 'server');
        } else {
          btn.hidden = id === 'ip' || id === 'cmd' || id === 'services';
        }
      });
    }

    if (endDev) {
      if (!uiState.cmdLogs[dev.id]) {
        uiState.cmdLogs[dev.id] = `Cisco Packet Tracer Command Prompt (${dev.name})\nType 'ipconfig' or 'ping <ip>' or 'help'.\n\n`;
      }
      if (el.cmdLog) el.cmdLog.textContent = uiState.cmdLogs[dev.id];
      renderCmdChips();
      populateIpPanel(dev);
      switchModalTab('ip');
    } else {
      if (!uiState.cliLogs[dev.id]) {
        uiState.cliLogs[dev.id] = `CodeRek Cisco IOS (${dev.label})\nPress '?' or tap commands below (enable -> conf t -> int g0/0).\n\n`;
      }
      if (el.cliLog) el.cliLog.textContent = uiState.cliLogs[dev.id];
      if (el.cliPrompt) el.cliPrompt.textContent = PT.getCliPrompt(dev);
      renderCliChips(dev);
      renderConfigGui(dev);
      switchModalTab('cli');
    }

    el.modalBackdrop.hidden = false;
  }

  function closeModal() {
    if (el.modalBackdrop) el.modalBackdrop.hidden = true;
    uiState.modalDevId = null;
  }

  function runCliCommand(raw) {
    const dev = uiState.modalDevId ? PT.getDevice(net, uiState.modalDevId) : null;
    if (!dev) return;
    const promptBefore = PT.getCliPrompt(dev);
    appendCliLog(dev, `${promptBefore} ${raw}`);
    const res = PT.execIOSCommand(net, dev.id, raw);
    if (res.output) appendCliLog(dev, res.output);
    if (el.cliPrompt) el.cliPrompt.textContent = res.prompt;
    if (el.modalTitle) el.modalTitle.textContent = dev.name;
    renderCliChips(dev);
    renderTopology();
    if (res.simulation) renderPduStrip();
  }

  function runCmdCommand(raw) {
    const dev = uiState.modalDevId ? PT.getDevice(net, uiState.modalDevId) : null;
    if (!dev) return;
    appendCmdLog(dev, `C:\\> ${raw}`);
    const res = PT.execEndDeviceCommand(net, dev.id, raw);
    if (res.clear) {
      uiState.cmdLogs[dev.id] = '';
      if (el.cmdLog) el.cmdLog.textContent = '';
    } else if (res.output) {
      appendCmdLog(dev, res.output);
    }
    if (res.simulation) renderPduStrip();
    populateIpPanel(dev);
    renderTopology();
  }

  /* =========================================================================
   * LAB LOADING & BINDING
   * ========================================================================= */

  function loadLab(labId) {
    stopSimTimer();
    PT = PT || root.CodeRekPT;
    if (!PT) return;
    net = PT.loadPresetLab(labId || 'lan');
    uiState.selectedId = null;
    uiState.connectSrcId = null;
    uiState.pduSrcId = null;
    uiState.simHops = [];
    uiState.simIndex = -1;
    uiState.cliLogs = {};
    uiState.cmdLogs = {};
    if (el.packetActor) el.packetActor.hidden = true;
    if (el.simDetail) el.simDetail.textContent = '';
    renderPalette();
    renderTopology();
    renderPduStrip();
    const hints = {
      lan: msg('تاقیگەی ١: سەرەتا کێبڵەکان و IP ئامادەن — ئامرازی پینگ تاقیبکەرەوە!', 'Lab 1: Try Simple PDU Ping from PC0 to PC1'),
      routing: msg('تاقیگەی ٢: لە نێوان دوو تۆڕ بە ڕاوتەر — سەیری CLI و sh ip route بکە', 'Lab 2: Tap Router0 CLI or Ping PC0 to Laptop0 across subnets'),
      vlan: msg('تاقیگەی ٣: PC0/PC1 لە VLAN 10 و PC2 لە VLAN 20 — ping لە ناوخۆدا سەردەکەوێت', 'Lab 3: Same-VLAN pings pass; cross-VLAN fails without router'),
      dhcp: msg('تاقیگەی ٤: PC0 بکەرەوە و DHCP هەڵبژێرە بۆ وەرگرتنی IP خۆکار!', 'Lab 4: Open PC0/Laptop0 and click DHCP (Auto) to get dynamic IP'),
      troubleshoot: msg('تاقیگەی ٥ (تاقیکردنەوە): Router Gi0/1 shutdownـە و Laptop0 گەیتوەی نییە — چاکی بکە!', 'Lab 5 Challenge: Fix Router0 Gi0/1 (no shut) and Laptop0 gateway (192.168.2.1)!')
    };
    showMsg(hints[labId] || hints.lan, hints[labId] || hints.lan);
  }

  function cacheElements() {
    el = {
      workspace: document.getElementById('pt-workspace'),
      toolsWrap: document.getElementById('pt-tools'),
      labSelect: document.getElementById('pt-lab-select'),
      simSwitch: document.getElementById('pt-sim-switch'),
      btnClear: document.getElementById('pt-btn-clear'),
      statusHint: document.getElementById('pt-status-hint'),
      btnOpenSelected: document.getElementById('pt-btn-open-selected'),
      canvas: document.getElementById('pt-canvas'),
      svg: document.getElementById('pt-svg'),
      nodesLayer: document.getElementById('pt-nodes-layer'),
      packetActor: document.getElementById('pt-packet-actor'),
      packetLabel: document.getElementById('pt-packet-label'),
      btnStep: document.getElementById('pt-btn-step'),
      btnPlay: document.getElementById('pt-btn-play'),
      simDetail: document.getElementById('pt-sim-detail'),
      pduList: document.getElementById('pt-pdu-list'),
      catTabs: document.getElementById('pt-cat-tabs'),
      paletteItems: document.getElementById('pt-palette-items'),
      modalBackdrop: document.getElementById('pt-device-modal'),
      modalTitle: document.getElementById('pt-modal-title'),
      modalSub: document.getElementById('pt-modal-sub'),
      modalClose: document.getElementById('pt-modal-close'),
      modalTabs: document.getElementById('pt-modal-tabs'),
      panelCli: document.getElementById('pt-panel-cli'),
      cliLog: document.getElementById('pt-cli-log'),
      cliChips: document.getElementById('pt-cli-chips'),
      cliForm: document.getElementById('pt-cli-form'),
      cliPrompt: document.getElementById('pt-cli-prompt'),
      cliInput: document.getElementById('pt-cli-input'),
      panelConfig: document.getElementById('pt-panel-config'),
      configFields: document.getElementById('pt-config-fields'),
      panelIp: document.getElementById('pt-panel-ip'),
      ipStatic: document.getElementById('pt-ip-static'),
      ipDhcp: document.getElementById('pt-ip-dhcp'),
      ipAddr: document.getElementById('pt-ip-addr'),
      ipMask: document.getElementById('pt-ip-mask'),
      ipGw: document.getElementById('pt-ip-gw'),
      ipDns: document.getElementById('pt-ip-dns'),
      ipApply: document.getElementById('pt-ip-apply'),
      ipStatus: document.getElementById('pt-ip-status'),
      panelCmd: document.getElementById('pt-panel-cmd'),
      cmdLog: document.getElementById('pt-cmd-log'),
      cmdChips: document.getElementById('pt-cmd-chips'),
      cmdForm: document.getElementById('pt-cmd-form'),
      cmdInput: document.getElementById('pt-cmd-input'),
      panelServices: document.getElementById('pt-panel-services'),
      srvDhcpOn: document.getElementById('pt-srv-dhcp-on'),
      srvGw: document.getElementById('pt-srv-gw'),
      srvDns: document.getElementById('pt-srv-dns'),
      srvStart: document.getElementById('pt-srv-start'),
      srvMask: document.getElementById('pt-srv-mask'),
      srvSave: document.getElementById('pt-srv-save')
    };
  }

  function bindEvents() {
    if (el.toolsWrap) {
      el.toolsWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('.pt-tool-btn');
        if (btn) setTool(btn.dataset.tool);
      });
    }

    if (el.labSelect) {
      el.labSelect.addEventListener('change', () => loadLab(el.labSelect.value));
    }

    if (el.simSwitch) {
      el.simSwitch.addEventListener('click', (e) => {
        const btn = e.target.closest('.pt-sim-mode');
        if (!btn) return;
        uiState.simMode = btn.dataset.mode;
        el.simSwitch.querySelectorAll('.pt-sim-mode').forEach((b) => b.classList.toggle('active', b === btn));
        showMsg(
          uiState.simMode === 'simulation' ? 'دۆخی Simulation چالاکە — بە Step پاکەتەکان ببینە' : 'دۆخی Realtime چالاکە',
          uiState.simMode === 'simulation' ? 'Simulation Mode active — watch packets step-by-step' : 'Realtime Mode active'
        );
      });
    }

    if (el.btnClear) {
      el.btnClear.addEventListener('click', () => {
        stopSimTimer();
        net = PT.createNetwork();
        uiState.selectedId = null;
        uiState.connectSrcId = null;
        uiState.pduSrcId = null;
        renderTopology();
        renderPduStrip();
        showMsg('نەخشەکە پاککرایەوە — ئامێر زیاد بکە لە خوارەوە', 'Canvas cleared — tap devices below to add');
      });
    }

    if (el.btnOpenSelected) {
      el.btnOpenSelected.addEventListener('click', () => {
        if (uiState.selectedId) openDeviceModal(uiState.selectedId);
      });
    }

    if (el.canvas) {
      el.canvas.addEventListener('click', () => {
        uiState.selectedId = null;
        renderTopology();
      });
    }

    if (el.catTabs) {
      el.catTabs.addEventListener('click', (e) => {
        const tab = e.target.closest('.pt-cat-tab');
        if (!tab) return;
        uiState.cat = tab.dataset.cat;
        el.catTabs.querySelectorAll('.pt-cat-tab').forEach((t) => t.classList.toggle('active', t === tab));
        renderPalette();
      });
    }

    if (el.btnStep) el.btnStep.addEventListener('click', stepSimulation);
    if (el.btnPlay) {
      el.btnPlay.addEventListener('click', () => {
        if (uiState.simHops.length) playRealtimeHops(uiState.simHops, true);
      });
    }

    if (el.modalClose) el.modalClose.addEventListener('click', closeModal);
    if (el.modalBackdrop) {
      el.modalBackdrop.addEventListener('click', (e) => {
        if (e.target === el.modalBackdrop) closeModal();
      });
    }

    if (el.modalTabs) {
      el.modalTabs.addEventListener('click', (e) => {
        const tab = e.target.closest('.pt-modal-tab');
        if (tab) switchModalTab(tab.dataset.ptTab);
      });
    }

    if (el.cliForm) {
      el.cliForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const cmd = el.cliInput.value.trim();
        el.cliInput.value = '';
        if (cmd) runCliCommand(cmd);
      });
    }

    if (el.cmdForm) {
      el.cmdForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const cmd = el.cmdInput.value.trim();
        el.cmdInput.value = '';
        if (cmd) runCmdCommand(cmd);
      });
    }

    if (el.ipDhcp) {
      el.ipDhcp.addEventListener('change', () => {
        if (!el.ipDhcp.checked || !uiState.modalDevId) return;
        const dev = PT.getDevice(net, uiState.modalDevId);
        if (!dev) return;
        const lease = PT.requestDhcpLease(net, dev);
        if (lease.ok) {
          populateIpPanel(dev);
          if (el.ipStatus) el.ipStatus.textContent = `DHCP request successful (${lease.serverName})`;
          renderTopology();
        } else {
          if (el.ipStatus) el.ipStatus.textContent = lease.error;
        }
      });
    }

    if (el.ipStatic) {
      el.ipStatic.addEventListener('change', () => {
        const dev = uiState.modalDevId ? PT.getDevice(net, uiState.modalDevId) : null;
        if (dev && dev.interfaces.FastEthernet0) dev.interfaces.FastEthernet0.dhcpClient = false;
      });
    }

    if (el.ipApply) {
      el.ipApply.addEventListener('click', () => {
        const dev = uiState.modalDevId ? PT.getDevice(net, uiState.modalDevId) : null;
        if (!dev || !dev.interfaces.FastEthernet0) return;
        const ip = el.ipAddr.value.trim();
        const mask = el.ipMask.value.trim() || '255.255.255.0';
        const gw = el.ipGw.value.trim();
        const dns = el.ipDns.value.trim();

        if (ip && !PT.isValidIp(ip)) {
          if (el.ipStatus) el.ipStatus.textContent = 'Invalid IPv4 address';
          return;
        }
        if (ip && !PT.isValidMask(mask)) {
          if (el.ipStatus) el.ipStatus.textContent = 'Invalid Subnet Mask';
          return;
        }
        if (gw && !PT.isValidIp(gw)) {
          if (el.ipStatus) el.ipStatus.textContent = 'Invalid Default Gateway';
          return;
        }

        const iface = dev.interfaces.FastEthernet0;
        iface.dhcpClient = false;
        iface.ip = ip;
        iface.mask = ip ? mask : '';
        iface.gateway = gw;
        iface.dns = dns;
        if (el.ipMask && iface.mask) el.ipMask.value = iface.mask;
        if (el.ipStatus) el.ipStatus.textContent = msg('تۆمارکرا ✔', 'Saved ✔');
        renderTopology();
      });
    }

    if (el.srvSave) {
      el.srvSave.addEventListener('click', () => {
        const dev = uiState.modalDevId ? PT.getDevice(net, uiState.modalDevId) : null;
        if (!dev || dev.type !== 'server') return;
        dev.services.dhcp.enabled = Boolean(el.srvDhcpOn.checked);
        dev.services.dhcp.gateway = el.srvGw.value.trim();
        dev.services.dhcp.dns = el.srvDns.value.trim();
        dev.services.dhcp.startIp = el.srvStart.value.trim();
        dev.services.dhcp.mask = el.srvMask.value.trim() || '255.255.255.0';
        showMsg('ڕێکخستنی DHCP Server پاشەکەوت کرا', 'DHCP Server configuration saved', 'success');
      });
    }
  }

  function init(options = {}) {
    PT = PT || root.CodeRekPT;
    if (options.notify) uiState.notify = options.notify;
    if (!initialized) {
      cacheElements();
      bindEvents();
      loadLab('lan');
      initialized = true;
    } else {
      renderPalette();
      renderTopology();
    }
  }

  function setVisible(visible) {
    if (visible) init();
    if (el.workspace) el.workspace.hidden = !visible;
    if (!visible) closeModal();
  }

  return {
    init,
    setVisible,
    loadLab,
    getNetwork: () => net
  };
});
