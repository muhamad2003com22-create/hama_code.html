(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CodeRekPT = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* =========================================================================
   * IPV4 & SUBNET UTILITIES
   * ========================================================================= */

  function isValidIp(ip) {
    if (typeof ip !== 'string') return false;
    const parts = ip.trim().split('.');
    if (parts.length !== 4) return false;
    return parts.every((p) => /^\d+$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
  }

  function ipToInt(ip) {
    const parts = ip.trim().split('.').map(Number);
    return (((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0);
  }

  function intToIp(num) {
    const u = num >>> 0;
    return [(u >>> 24) & 255, (u >>> 16) & 255, (u >>> 8) & 255, u & 255].join('.');
  }

  function isValidMask(mask) {
    if (!isValidIp(mask)) return false;
    const m = ipToInt(mask);
    if (m === 0) return true;
    const inv = (~m) >>> 0;
    return ((inv & (inv + 1)) >>> 0) === 0;
  }

  function maskToPrefix(mask) {
    if (!isValidMask(mask)) return 24;
    let m = ipToInt(mask);
    let count = 0;
    while (m !== 0) {
      count += m & 1;
      m >>>= 1;
    }
    return count;
  }

  function netAddress(ip, mask) {
    return intToIp((ipToInt(ip) & ipToInt(mask)) >>> 0);
  }

  function sameSubnet(ipA, maskA, ipB) {
    if (!isValidIp(ipA) || !isValidMask(maskA) || !isValidIp(ipB)) return false;
    const m = ipToInt(maskA);
    return ((ipToInt(ipA) & m) >>> 0) === ((ipToInt(ipB) & m) >>> 0);
  }

  /* =========================================================================
   * DEVICE CATALOG & INTERFACE TEMPLATES
   * ========================================================================= */

  const DEVICE_CATALOG = {
    'router-1941': {
      category: 'network',
      type: 'router',
      label: '1941 Router',
      shortLabel: 'Router',
      prefix: 'Router',
      interfaces: ['GigabitEthernet0/0', 'GigabitEthernet0/1', 'Serial0/0/0', 'Serial0/0/1']
    },
    'router-2911': {
      category: 'network',
      type: 'router',
      label: '2911 Router',
      shortLabel: '2911',
      prefix: 'Router',
      interfaces: ['GigabitEthernet0/0', 'GigabitEthernet0/1', 'GigabitEthernet0/2', 'Serial0/0/0']
    },
    'switch-2960': {
      category: 'network',
      type: 'switch',
      label: '2960-24TT',
      shortLabel: 'Switch 2960',
      prefix: 'Switch',
      interfaces: [
        ...Array.from({ length: 24 }, (_, i) => `FastEthernet0/${i + 1}`),
        'GigabitEthernet0/1',
        'GigabitEthernet0/2'
      ]
    },
    'switch-3560': {
      category: 'network',
      type: 'l3switch',
      label: '3560-24PS',
      shortLabel: 'L3 Switch',
      prefix: 'MSwitch',
      interfaces: [
        ...Array.from({ length: 24 }, (_, i) => `FastEthernet0/${i + 1}`),
        'GigabitEthernet0/1',
        'GigabitEthernet0/2'
      ]
    },
    'ap-pt': {
      category: 'network',
      type: 'hub',
      label: 'Access Point',
      shortLabel: 'AP / Hub',
      prefix: 'AP',
      interfaces: ['Port0', 'Port1', 'Port2', 'Port3', 'Port4', 'Port5']
    },
    pc: {
      category: 'end',
      type: 'pc',
      label: 'PC-PT',
      shortLabel: 'PC',
      prefix: 'PC',
      interfaces: ['FastEthernet0']
    },
    laptop: {
      category: 'end',
      type: 'laptop',
      label: 'Laptop-PT',
      shortLabel: 'Laptop',
      prefix: 'Laptop',
      interfaces: ['FastEthernet0']
    },
    server: {
      category: 'end',
      type: 'server',
      label: 'Server-PT',
      shortLabel: 'Server',
      prefix: 'Server',
      interfaces: ['FastEthernet0']
    },
    printer: {
      category: 'end',
      type: 'printer',
      label: 'Printer-PT',
      shortLabel: 'Printer',
      prefix: 'Printer',
      interfaces: ['FastEthernet0']
    }
  };

  const CABLE_TYPES = [
    { id: 'auto', label: 'Auto Choose', short: 'Auto', color: '#f59e0b', dashed: false },
    { id: 'straight', label: 'Copper Straight-Through', short: 'Straight', color: '#22c55e', dashed: false },
    { id: 'crossover', label: 'Copper Cross-Over', short: 'Cross-Over', color: '#38bdf8', dashed: true },
    { id: 'serial', label: 'Serial DCE', short: 'Serial', color: '#ef4444', dashed: false },
    { id: 'fiber', label: 'Fiber', short: 'Fiber', color: '#f97316', dashed: false },
    { id: 'console', label: 'Console', short: 'Console', color: '#38bdf8', dashed: false }
  ];

  function genMac(seed) {
    const hex = (seed * 7919 + 4096).toString(16).padStart(8, '0').slice(-8);
    return `0001.${hex.slice(0, 4)}.${hex.slice(4, 8)}`.toUpperCase();
  }

  function isEndDeviceType(type) {
    return type === 'pc' || type === 'laptop' || type === 'server' || type === 'printer';
  }

  function isSwitchType(type) {
    return type === 'switch' || type === 'l3switch';
  }

  function shortenIfName(name) {
    return String(name || '')
      .replace(/^GigabitEthernet/i, 'Gi')
      .replace(/^FastEthernet/i, 'Fa')
      .replace(/^Serial/i, 'Se')
      .replace(/^Ethernet/i, 'Eth');
  }

  /* =========================================================================
   * TOPOLOGY NETWORK MODEL
   * ========================================================================= */

  function createNetwork() {
    return {
      devices: [],
      links: [],
      pduHistory: [],
      nextDeviceNum: 1,
      nextLinkNum: 1,
      nextPduNum: 1
    };
  }

  function addDevice(net, modelId, x = 220, y = 180, customName) {
    const spec = DEVICE_CATALOG[modelId] || DEVICE_CATALOG.pc;
    const seq = net.nextDeviceNum++;
    const existingNames = new Set(net.devices.map((d) => d.name));
    let name = customName || `${spec.prefix}0`;
    if (!customName) {
      let idx = 0;
      while (existingNames.has(`${spec.prefix}${idx}`)) idx++;
      name = `${spec.prefix}${idx}`;
    }

    const interfaces = {};
    spec.interfaces.forEach((ifName, idx) => {
      const isRouter = spec.type === 'router';
      interfaces[ifName] = {
        name: ifName,
        ip: '',
        mask: '',
        gateway: '',
        dns: '',
        dhcpClient: false,
        adminUp: !isRouter,
        mac: genMac(seq * 31 + idx),
        mode: isSwitchType(spec.type) ? 'access' : 'routed',
        accessVlan: 1,
        allowedVlans: 'all',
        routedPort: spec.type === 'router',
        description: ''
      };
    });

    if (isSwitchType(spec.type)) {
      interfaces.Vlan1 = {
        name: 'Vlan1',
        ip: '',
        mask: '',
        adminUp: false,
        mac: genMac(seq * 31 + 99),
        mode: 'svi',
        routedPort: true,
        virtual: true,
        description: ''
      };
    }

    const device = {
      id: `dev_${seq}`,
      modelId,
      type: spec.type,
      label: spec.label,
      name,
      hostname: name,
      x: Math.round(x),
      y: Math.round(y),
      interfaces,
      vlans: { 1: 'default' },
      staticRoutes: [],
      ipRouting: spec.type === 'router',
      rip: { enabled: false, version: 2, networks: [] },
      dhcpPools: {},
      excludedIps: [],
      arpTable: {},
      macTable: {},
      services: {
        dhcp: {
          enabled: false,
          poolName: 'serverPool',
          gateway: '',
          dns: '',
          startIp: '',
          mask: '255.255.255.0',
          maxUsers: 50,
          leases: {}
        },
        http: { enabled: true, title: 'CodeRek Web Server' },
        dns: { enabled: false, records: {} }
      },
      cli: {
        mode: 'user',
        ifTargets: [],
        vlanTarget: null,
        poolTarget: null,
        history: [],
        startupConfig: ''
      }
    };

    net.devices.push(device);
    return device;
  }

  function getDevice(net, idOrName) {
    return net.devices.find((d) => d.id === idOrName || d.name === idOrName || d.hostname === idOrName) || null;
  }

  function isInterfaceUsed(net, devId, ifName) {
    return net.links.some(
      (l) => (l.fromId === devId && l.fromIf === ifName) || (l.toId === devId && l.toIf === ifName)
    );
  }

  function pickDefaultCable(devA, devB, ifA, ifB) {
    if ((ifA && ifA.startsWith('Serial')) || (ifB && ifB.startsWith('Serial'))) return 'serial';
    if (devA.type === devB.type) return 'crossover';
    if ((devA.type === 'router' && isEndDeviceType(devB.type)) || (devB.type === 'router' && isEndDeviceType(devA.type))) {
      return 'crossover';
    }
    return 'straight';
  }

  function pickFreeInterface(net, dev, preferredType) {
    const keys = Object.keys(dev.interfaces).filter((k) => !dev.interfaces[k].virtual);
    if (preferredType === 'serial') {
      const s = keys.find((k) => k.startsWith('Serial') && !isInterfaceUsed(net, dev.id, k));
      if (s) return s;
    }
    return keys.find((k) => !k.startsWith('Serial') && !isInterfaceUsed(net, dev.id, k)) ||
      keys.find((k) => !isInterfaceUsed(net, dev.id, k)) ||
      null;
  }

  function connectDevices(net, idA, idB, cableType = 'auto', explicitIfA, explicitIfB) {
    if (idA === idB) return { error: 'Cannot connect device to itself' };
    const devA = getDevice(net, idA);
    const devB = getDevice(net, idB);
    if (!devA || !devB) return { error: 'Device not found' };

    const wantSerial = cableType === 'serial';
    const ifA = explicitIfA || pickFreeInterface(net, devA, wantSerial ? 'serial' : 'eth');
    const ifB = explicitIfB || pickFreeInterface(net, devB, wantSerial ? 'serial' : 'eth');
    if (!ifA) return { error: `No free port available on ${devA.name}` };
    if (!ifB) return { error: `No free port available on ${devB.name}` };
    if (isInterfaceUsed(net, devA.id, ifA)) return { error: `Port ${ifA} on ${devA.name} is already connected` };
    if (isInterfaceUsed(net, devB.id, ifB)) return { error: `Port ${ifB} on ${devB.name} is already connected` };

    const resolvedCable = cableType === 'auto' ? pickDefaultCable(devA, devB, ifA, ifB) : cableType;
    const link = {
      id: `link_${net.nextLinkNum++}`,
      fromId: devA.id,
      fromIf: ifA,
      toId: devB.id,
      toIf: ifB,
      cable: resolvedCable
    };
    net.links.push(link);
    return { link };
  }

  function removeLink(net, linkId) {
    net.links = net.links.filter((l) => l.id !== linkId);
  }

  function removeDevice(net, devId) {
    net.devices = net.devices.filter((d) => d.id !== devId);
    net.links = net.links.filter((l) => l.fromId !== devId && l.toId !== devId);
  }

  function isLinkPhysicallyUp(net, link) {
    const devA = getDevice(net, link.fromId);
    const devB = getDevice(net, link.toId);
    if (!devA || !devB) return false;
    const iA = devA.interfaces[link.fromIf];
    const iB = devB.interfaces[link.toIf];
    return Boolean(iA && iB && iA.adminUp && iB.adminUp);
  }

  function getDeviceLinks(net, devId) {
    return net.links
      .filter((l) => l.fromId === devId || l.toId === devId)
      .map((l) => {
        const isFrom = l.fromId === devId;
        return {
          link: l,
          localIf: isFrom ? l.fromIf : l.toIf,
          peerId: isFrom ? l.toId : l.fromId,
          peerIf: isFrom ? l.toIf : l.fromIf
        };
      });
  }

  /* =========================================================================
   * ROUTING & L2/L3 SIMULATION ENGINE
   * ========================================================================= */

  function getInterfaceVlanAllowance(iface, vlan) {
    if (!iface || !iface.adminUp) return false;
    if (iface.mode === 'routed' || iface.routedPort) return true;
    if (iface.mode === 'trunk') {
      if (!iface.allowedVlans || iface.allowedVlans === 'all') return true;
      const parts = iface.allowedVlans.split(',').map((s) => Number(s.trim()));
      return parts.includes(vlan);
    }
    return Number(iface.accessVlan || 1) === Number(vlan || 1);
  }

  function getEffectiveRoutes(net, dev) {
    const routes = [];
    // Connected routes (supports physical, SVI virtual, and Router-on-a-Stick dot1Q subinterfaces)
    for (const iface of Object.values(dev.interfaces)) {
      if (!iface.adminUp || !isValidIp(iface.ip) || !isValidMask(iface.mask)) continue;
      if (iface.virtual && !Object.values(dev.interfaces).some((p) => !p.virtual && p.adminUp)) continue;
      const physName = iface.parentIf || iface.name;
      const physIf = dev.interfaces[physName];
      if (!physIf || !physIf.adminUp) continue;
      if (iface.parentIf && !iface.encapVlan) continue;
      const connectedLink = iface.virtual
        ? true
        : net.links.some((l) => isLinkPhysicallyUp(net, l) && ((l.fromId === dev.id && l.fromIf === physName) || (l.toId === dev.id && l.toIf === physName)));
      if (!connectedLink) continue;
      routes.push({
        type: 'C',
        network: netAddress(iface.ip, iface.mask),
        mask: iface.mask,
        prefix: maskToPrefix(iface.mask),
        nextHop: null,
        outIf: iface.name,
        metric: 0
      });
    }

    // Static routes
    for (const sr of dev.staticRoutes) {
      routes.push({
        type: 'S',
        network: netAddress(sr.network, sr.mask),
        mask: sr.mask,
        prefix: maskToPrefix(sr.mask),
        nextHop: isValidIp(sr.nextHopOrIf) ? sr.nextHopOrIf : null,
        outIf: isValidIp(sr.nextHopOrIf) ? null : sr.nextHopOrIf,
        metric: 1
      });
    }

    // RIP dynamic routes from adjacent RIP routers
    if (dev.rip && dev.rip.enabled) {
      const visitedRouters = new Set([dev.id]);
      const queue = [{ router: dev, hops: 0, viaIp: null }];
      while (queue.length > 0) {
        const cur = queue.shift();
        if (cur.hops >= 15) continue;
        for (const edge of getDeviceLinks(net, cur.router.id)) {
          if (!isLinkPhysicallyUp(net, edge.link)) continue;
          const peer = getDevice(net, edge.peerId);
          if (!peer || !peer.rip || !peer.rip.enabled || visitedRouters.has(peer.id)) continue;
          const peerIface = peer.interfaces[edge.peerIf];
          const localIface = cur.router.interfaces[edge.localIf];
          if (!peerIface || !localIface || !isValidIp(peerIface.ip) || !isValidIp(localIface.ip)) continue;
          visitedRouters.add(peer.id);
          const firstHopIp = cur.router.id === dev.id ? peerIface.ip : cur.viaIp;
          for (const pIf of Object.values(peer.interfaces)) {
            if (!pIf.adminUp || !isValidIp(pIf.ip) || !isValidMask(pIf.mask)) continue;
            const pNet = netAddress(pIf.ip, pIf.mask);
            const hasOwned = routes.some((r) => r.network === pNet && r.mask === pIf.mask && r.type === 'C');
            const announced = peer.rip.networks.length === 0 || peer.rip.networks.some((rn) => sameSubnet(pIf.ip, '255.0.0.0', rn) || pNet === rn || sameSubnet(rn, pIf.mask, pIf.ip));
            if (!hasOwned && announced) {
              routes.push({
                type: 'R',
                network: pNet,
                mask: pIf.mask,
                prefix: maskToPrefix(pIf.mask),
                nextHop: firstHopIp,
                outIf: null,
                metric: cur.hops + 1
              });
            }
          }
          queue.push({ router: peer, hops: cur.hops + 1, viaIp: firstHopIp });
        }
      }
    }

    routes.sort((a, b) => b.prefix - a.prefix);
    return routes;
  }

  function matchRoute(routes, dstIp) {
    if (!isValidIp(dstIp)) return null;
    for (const r of routes) {
      if (r.network === '0.0.0.0' && r.mask === '0.0.0.0') return r;
      if (sameSubnet(dstIp, r.mask, r.network)) return r;
    }
    return null;
  }

  function findDeviceOwningIp(net, ip) {
    for (const dev of net.devices) {
      for (const iface of Object.values(dev.interfaces)) {
        if (iface.ip === ip) return { dev, iface };
      }
    }
    return null;
  }

  /**
   * BFS across L2 domain (Switches/Hubs) from startDev searching for device owning targetIp,
   * tracking VLAN tags accurately along access/trunk ports and populating Switch MAC tables.
   */
  function findL2ReachableDevice(net, startDev, targetIp, srcMac, startIfName = null, outDiagnostics = null) {
    const visited = new Set();
    const queue = [];

    const startSubIf = startIfName ? startDev.interfaces[startIfName] : null;
    const matchStartIf = startSubIf && startSubIf.parentIf ? startSubIf.parentIf : startIfName;

    for (const edge of getDeviceLinks(net, startDev.id)) {
      if (matchStartIf && edge.localIf !== matchStartIf) continue;
      const localIf = startDev.interfaces[edge.localIf];
      if (!localIf) continue;
      if (!localIf.adminUp) {
        if (outDiagnostics) outDiagnostics.push(`Port ${edge.localIf} on ${startDev.name} is shutdown`);
        continue;
      }
      const peer = getDevice(net, edge.peerId);
      const peerIf = peer && peer.interfaces[edge.peerIf];
      if (!peer || !peerIf) continue;
      if (!peerIf.adminUp) {
        if (outDiagnostics) outDiagnostics.push(`Port ${edge.peerIf} on ${peer.name} is shutdown`);
        continue;
      }

      let initVlan = 1;
      if (startSubIf && startSubIf.encapVlan) {
        initVlan = Number(startSubIf.encapVlan);
      } else if (isSwitchType(startDev.type)) {
        initVlan = localIf.mode === 'access' ? Number(localIf.accessVlan || 1) : 1;
      } else if (isSwitchType(peer.type) && peerIf.mode === 'access') {
        initVlan = Number(peerIf.accessVlan || 1);
      }

      queue.push({
        dev: peer,
        inIf: edge.peerIf,
        vlan: initVlan,
        path: [{
          fromId: startDev.id,
          fromIf: edge.localIf,
          toId: peer.id,
          toIf: edge.peerIf,
          linkId: edge.link.id,
          vlan: initVlan
        }]
      });
    }

    while (queue.length > 0) {
      const node = queue.shift();
      const visitKey = `${node.dev.id}:${node.vlan}`;
      if (visited.has(visitKey)) continue;
      visited.add(visitKey);

      const inIface = node.dev.interfaces[node.inIf];
      if (!inIface || !inIface.adminUp) continue;

      let effectiveVlan = node.vlan;
      if (isSwitchType(node.dev.type)) {
        if (inIface.mode === 'access') {
          effectiveVlan = Number(inIface.accessVlan || 1);
        } else if (inIface.mode === 'trunk' && !getInterfaceVlanAllowance(inIface, effectiveVlan)) {
          if (outDiagnostics) outDiagnostics.push(`VLAN ${effectiveVlan} blocked on trunk ${node.dev.name} ${node.inIf}`);
          continue;
        }
        if (srcMac) {
          node.dev.macTable[`${effectiveVlan}:${srcMac}`] = {
            vlan: effectiveVlan,
            mac: srcMac,
            port: node.inIf,
            type: 'DYNAMIC'
          };
        }

        // Check if target IP lives on this switch's SVI (e.g. Vlan1 / Vlan10)
        const matchingSvi = Object.values(node.dev.interfaces).find(
          (i) => i.virtual && i.adminUp && i.ip === targetIp && Number(i.name.replace(/\D+/g, '') || 1) === effectiveVlan
        );
        if (matchingSvi) {
          return { dev: node.dev, iface: matchingSvi, vlan: effectiveVlan, path: node.path };
        }
      }

      // Check if node.dev owns targetIp on its receiving interface, a matching dot1Q subinterface, or any End Device port
      const ownedDirect = Object.values(node.dev.interfaces).find((i) => {
        if (!i.adminUp || i.virtual || i.ip !== targetIp) return false;
        if (isEndDeviceType(node.dev.type)) return true;
        if (i.parentIf === node.inIf) {
          const parentIf = node.dev.interfaces[i.parentIf];
          return Boolean(parentIf && parentIf.adminUp && Number(i.encapVlan) === Number(effectiveVlan));
        }
        return i.name === node.inIf;
      });
      if (ownedDirect) {
        return { dev: node.dev, iface: ownedDirect, vlan: effectiveVlan, path: node.path };
      }

      // Only L2 bridges (switches/hubs) forward L2 frames onward
      if (!isSwitchType(node.dev.type) && node.dev.type !== 'hub') continue;

      for (const edge of getDeviceLinks(net, node.dev.id)) {
        if (edge.localIf === node.inIf) continue;
        const outIf = node.dev.interfaces[edge.localIf];
        if (!outIf || !outIf.adminUp) {
          if (outDiagnostics) outDiagnostics.push(`Port ${edge.localIf} on ${node.dev.name} is down`);
          continue;
        }
        if (isSwitchType(node.dev.type) && !getInterfaceVlanAllowance(outIf, effectiveVlan)) {
          if (outDiagnostics) outDiagnostics.push(`VLAN ${effectiveVlan} mismatch on ${node.dev.name} ${edge.localIf} (VLAN ${outIf.accessVlan})`);
          continue;
        }
        const nextPeer = getDevice(net, edge.peerId);
        const nextInIf = nextPeer && nextPeer.interfaces[edge.peerIf];
        if (!nextPeer || !nextInIf || !nextInIf.adminUp) {
          if (outDiagnostics && nextPeer) outDiagnostics.push(`Port ${edge.peerIf} on ${nextPeer.name} is shutdown`);
          continue;
        }
        queue.push({
          dev: nextPeer,
          inIf: edge.peerIf,
          vlan: effectiveVlan,
          path: [
            ...node.path,
            {
              fromId: node.dev.id,
              fromIf: edge.localIf,
              toId: nextPeer.id,
              toIf: edge.peerIf,
              linkId: edge.link.id,
              vlan: effectiveVlan
            }
          ]
        });
      }
    }
    return null;
  }

  function traceOneWay(net, srcDev, dstIp, protocol = 'ICMP') {
    const hops = [];
    let current = srcDev;
    let ttl = 0;

    // Select source interface
    let srcIf = Object.values(srcDev.interfaces).find((i) => i.adminUp && isValidIp(i.ip));
    if (!srcIf) {
      return { ok: false, hops, error: `${srcDev.name} has no active IP interface configured` };
    }
    if (isValidIp(dstIp)) {
      const sameSubIf = Object.values(srcDev.interfaces).find((i) => i.adminUp && sameSubnet(i.ip, i.mask, dstIp));
      if (sameSubIf) srcIf = sameSubIf;
    }
    const srcIp = srcIf.ip;

    // Self-ping check
    if (Object.values(srcDev.interfaces).some((i) => i.adminUp && i.ip === dstIp)) {
      hops.push({
        fromId: srcDev.id,
        toId: srcDev.id,
        linkId: null,
        type: protocol,
        status: 'ok',
        srcIp,
        dstIp,
        detail: `${srcDev.name} loopback/self-interface reached ${dstIp}`
      });
      return { ok: true, targetDev: srcDev, hops };
    }

    while (ttl++ < 16) {
      let nextHopIp = null;
      let forcedOutIf = null;

      if (isEndDeviceType(current.type) || (isSwitchType(current.type) && !current.ipRouting)) {
        const curIf = Object.values(current.interfaces).find((i) => i.adminUp && isValidIp(i.ip));
        if (!curIf) {
          return { ok: false, hops, error: `${current.name} interface is down or missing IP` };
        }
        if (sameSubnet(curIf.ip, curIf.mask, dstIp)) {
          nextHopIp = dstIp;
        } else {
          if (!isValidIp(curIf.gateway)) {
            return {
              ok: false,
              hops,
              error: `${current.name} needs a Default Gateway to reach off-subnet ${dstIp}`
            };
          }
          nextHopIp = curIf.gateway;
        }
      } else {
        // Router or L3 Switch routing lookup
        const routes = getEffectiveRoutes(net, current);
        const route = matchRoute(routes, dstIp);
        if (!route) {
          return {
            ok: false,
            hops,
            error: `Router ${current.name} has no route to ${dstIp}`
          };
        }
        nextHopIp = route.nextHop || dstIp;
        forcedOutIf = route.nextHop ? null : route.outIf;
        if (!route.nextHop && !forcedOutIf && route.outIf) forcedOutIf = route.outIf;
      }

      const diagNotes = [];
      const found = findL2ReachableDevice(net, current, nextHopIp, srcIf.mac, forcedOutIf, diagNotes);
      if (!found) {
        const hint = diagNotes.length ? ` (${diagNotes[0]})` : '';
        return {
          ok: false,
          hops,
          error: `Unreachable from ${current.name} to next hop ${nextHopIp}${hint}`
        };
      }

      // Populate ARP table entry
      current.arpTable[nextHopIp] = found.iface.mac;
      found.dev.arpTable[srcIp] = found.dev.arpTable[srcIp] || srcIf.mac;

      for (const seg of found.path) {
        const fromDev = getDevice(net, seg.fromId);
        const toDev = getDevice(net, seg.toId);
        hops.push({
          fromId: seg.fromId,
          toId: seg.toId,
          linkId: seg.linkId,
          type: protocol,
          status: 'ok',
          srcIp,
          dstIp,
          vlan: seg.vlan,
          detail: `${fromDev.name} (${shortenIfName(seg.fromIf)}) ➔ ${toDev.name} (${shortenIfName(seg.toIf)})`
        });
      }

      current = found.dev;
      if (Object.values(current.interfaces).some((i) => i.adminUp && i.ip === dstIp)) {
        return { ok: true, targetDev: current, hops };
      }
    }

    return { ok: false, hops, error: 'TTL expired in transit (possible routing loop)' };
  }

  function resolveTargetIp(net, srcDev, target) {
    const clean = String(target || '').trim();
    if (isValidIp(clean)) return { ip: clean };

    const targetDev = getDevice(net, clean);
    if (targetDev) {
      const activeIf = Object.values(targetDev.interfaces).find((i) => i.adminUp && isValidIp(i.ip));
      if (!activeIf) return { error: `${targetDev.name} has no active IP address` };
      return { ip: activeIf.ip };
    }

    // DNS lookup via configured DNS Server
    const srcIf = Object.values(srcDev.interfaces).find((i) => i.adminUp && isValidIp(i.ip));
    if (srcIf && isValidIp(srcIf.dns)) {
      const dnsOwner = findDeviceOwningIp(net, srcIf.dns);
      if (dnsOwner && dnsOwner.dev.services && dnsOwner.dev.services.dns.enabled) {
        const recIp = dnsOwner.dev.services.dns.records[clean.toLowerCase()];
        if (recIp) return { ip: recIp };
      }
    }
    return { error: `Unknown host or invalid IP address: ${clean}` };
  }

  function simulatePing(net, srcId, target) {
    const srcDev = getDevice(net, srcId);
    if (!srcDev) return { ok: false, status: 'Failed', error: 'Source device not found', hops: [] };

    const resolved = resolveTargetIp(net, srcDev, target);
    if (resolved.error) {
      return { ok: false, status: 'Failed', error: resolved.error, hops: [] };
    }

    const dstIp = resolved.ip;
    const forward = traceOneWay(net, srcDev, dstIp, 'ICMP Request');
    if (!forward.ok) {
      const pdu = {
        id: net.nextPduNum++,
        source: srcDev.name,
        destination: target,
        dstIp,
        type: 'ICMP',
        status: 'Failed',
        error: forward.error,
        hops: forward.hops
      };
      net.pduHistory.unshift(pdu);
      return { ok: false, status: 'Failed', error: forward.error, hops: forward.hops, dstIp, pdu };
    }

    const srcIf = Object.values(srcDev.interfaces).find((i) => i.adminUp && sameSubnet(i.ip, i.mask, dstIp)) ||
      Object.values(srcDev.interfaces).find((i) => i.adminUp && isValidIp(i.ip));
    const reply = traceOneWay(net, forward.targetDev, srcIf.ip, 'ICMP Reply');
    const allHops = [...forward.hops, ...reply.hops];

    if (!reply.ok) {
      const errMsg = `Forward reached ${forward.targetDev.name}, but return failed: ${reply.error}`;
      const pdu = {
        id: net.nextPduNum++,
        source: srcDev.name,
        destination: target,
        dstIp,
        type: 'ICMP',
        status: 'Failed',
        error: errMsg,
        hops: allHops
      };
      net.pduHistory.unshift(pdu);
      return { ok: false, status: 'Failed', error: errMsg, hops: allHops, dstIp, pdu };
    }

    const pdu = {
      id: net.nextPduNum++,
      source: srcDev.name,
      destination: forward.targetDev.name,
      dstIp,
      type: 'ICMP',
      status: 'Successful',
      error: null,
      hops: allHops
    };
    net.pduHistory.unshift(pdu);
    return {
      ok: true,
      status: 'Successful',
      dstIp,
      targetDev: forward.targetDev,
      hops: allHops,
      pdu
    };
  }

  function requestDhcpLease(net, clientDev) {
    const iface = clientDev.interfaces.FastEthernet0;
    if (!iface || !iface.adminUp) {
      return { ok: false, error: 'FastEthernet0 is down' };
    }

    // BFS across local L2 VLAN for DHCP Server or Router with DHCP Pool
    const visited = new Set();
    const queue = [{ dev: clientDev, inIf: null, vlan: 1, hops: [{ fromId: clientDev.id, toId: clientDev.id }] }];

    while (queue.length > 0) {
      const node = queue.shift();
      const key = `${node.dev.id}:${node.vlan}`;
      if (visited.has(key)) continue;
      visited.add(key);

      // 1. Dedicated Server-PT DHCP Service
      if (node.dev.type === 'server' && node.dev.services.dhcp.enabled) {
        const pool = node.dev.services.dhcp;
        if (isValidIp(pool.startIp) && isValidMask(pool.mask)) {
          const base = ipToInt(pool.startIp);
          const used = new Set(net.devices.flatMap((d) => Object.values(d.interfaces).map((i) => i.ip).filter(Boolean)));
          for (let offset = 0; offset < (pool.maxUsers || 50); offset++) {
            const candidate = intToIp(base + offset);
            if (candidate === pool.gateway || used.has(candidate)) continue;
            iface.ip = candidate;
            iface.mask = pool.mask;
            iface.gateway = pool.gateway || '';
            iface.dns = pool.dns || '';
            iface.dhcpClient = true;
            return {
              ok: true,
              serverName: node.dev.name,
              ip: iface.ip,
              mask: iface.mask,
              gateway: iface.gateway,
              dns: iface.dns
            };
          }
        }
      }

      // 2. Cisco IOS Router DHCP Pool
      if (node.dev.type === 'router' && Object.keys(node.dev.dhcpPools).length > 0 && node.inIf) {
        const rIf = node.dev.interfaces[node.inIf];
        if (rIf && rIf.adminUp && isValidIp(rIf.ip)) {
          const matchedPool = Object.values(node.dev.dhcpPools).find(
            (p) => isValidIp(p.network) && isValidMask(p.mask) && sameSubnet(rIf.ip, p.mask, p.network)
          );
          if (matchedPool) {
            const netBase = ipToInt(netAddress(matchedPool.network, matchedPool.mask));
            const used = new Set([
              ...net.devices.flatMap((d) => Object.values(d.interfaces).map((i) => i.ip).filter(Boolean)),
              ...(node.dev.excludedIps || [])
            ]);
            for (let host = 2; host < 254; host++) {
              const candidate = intToIp(netBase + host);
              if (used.has(candidate)) continue;
              iface.ip = candidate;
              iface.mask = matchedPool.mask;
              iface.gateway = matchedPool.defaultRouter || rIf.ip;
              iface.dns = matchedPool.dnsServer || '';
              iface.dhcpClient = true;
              return {
                ok: true,
                serverName: node.dev.name,
                ip: iface.ip,
                mask: iface.mask,
                gateway: iface.gateway,
                dns: iface.dns
              };
            }
          }
        }
      }

      if (node.dev.id !== clientDev.id && !isSwitchType(node.dev.type) && node.dev.type !== 'hub') continue;

      for (const edge of getDeviceLinks(net, node.dev.id)) {
        if (edge.localIf === node.inIf) continue;
        const outIf = node.dev.interfaces[edge.localIf];
        const peer = getDevice(net, edge.peerId);
        const peerIf = peer && peer.interfaces[edge.peerIf];
        if (!outIf || !outIf.adminUp || !peer || !peerIf || !peerIf.adminUp) continue;
        let nextVlan = node.vlan;
        if (isSwitchType(node.dev.type)) {
          if (outIf.mode === 'access') nextVlan = Number(outIf.accessVlan || 1);
          if (node.dev.id !== clientDev.id && outIf.mode === 'access' && nextVlan !== node.vlan) continue;
        }
        queue.push({ dev: peer, inIf: edge.peerIf, vlan: nextVlan });
      }
    }

    return { ok: false, error: 'DHCP failed. APIPA is being used.' };
  }

  /* =========================================================================
   * END-DEVICE COMMAND PROMPT (PC> / Laptop> / Server>)
   * ========================================================================= */

  function execEndDeviceCommand(net, devId, rawInput) {
    const dev = getDevice(net, devId);
    if (!dev) return { output: 'Device not found.' };
    const line = String(rawInput || '').trim();
    if (!line) return { output: '' };
    const tokens = line.split(/\s+/);
    const cmd = tokens[0].toLowerCase();
    const iface = dev.interfaces.FastEthernet0;

    if (cmd === '?' || cmd === 'help') {
      return {
        output: [
          'Available Commands:',
          '  ipconfig [/all]      Display IP configuration',
          '  ipconfig /renew      Request IP address from DHCP server',
          '  ping <ip|host>       Send ICMP echo requests',
          '  tracert <ip|host>    Trace route hop-by-hop',
          '  arp -a               Display ARP table',
          '  cls                  Clear terminal output'
        ].join('\n')
      };
    }

    if (cmd === 'cls' || cmd === 'clear') {
      return { output: '', clear: true };
    }

    if (cmd === 'ipconfig') {
      const sub = (tokens[1] || '').toLowerCase();
      if (sub === '/renew') {
        const lease = requestDhcpLease(net, dev);
        if (!lease.ok) return { output: lease.error };
        return {
          output: [
            `IPv4 Address................: ${lease.ip}`,
            `Subnet Mask.................: ${lease.mask}`,
            `Default Gateway.............: ${lease.gateway || '0.0.0.0'}`,
            `DNS Server..................: ${lease.dns || '0.0.0.0'}`
          ].join('\n')
        };
      }
      if (sub === '/release') {
        iface.ip = '';
        iface.mask = '';
        iface.gateway = '';
        iface.dns = '';
        return { output: 'IP address released.' };
      }
      const lines = [
        `FastEthernet0 Connection:(default port)`,
        ``,
        `   Connection-specific DNS Suffix..: `,
        ...(sub === '/all' ? [`   Physical Address................: ${iface.mac}`] : []),
        `   IPv4 Address....................: ${iface.ip || '0.0.0.0'}`,
        `   Subnet Mask.....................: ${iface.mask || '0.0.0.0'}`,
        `   Default Gateway.................: ${iface.gateway || '0.0.0.0'}`,
        ...(sub === '/all' ? [
          `   DHCP Enabled....................: ${iface.dhcpClient ? 'Yes' : 'No'}`,
          `   DNS Servers.....................: ${iface.dns || '0.0.0.0'}`
        ] : [])
      ];
      return { output: lines.join('\n') };
    }

    if (cmd === 'arp') {
      const entries = Object.entries(dev.arpTable);
      if (entries.length === 0) return { output: 'No ARP Entries Found.' };
      return {
        output: [
          '  Internet Address      Physical Address      Type',
          ...entries.map(([ip, mac]) => `  ${ip.padEnd(21)} ${mac.padEnd(21)} dynamic`)
        ].join('\n')
      };
    }

    if (cmd === 'ping') {
      const target = tokens[1];
      if (!target) return { output: 'Usage: ping <ip_address | hostname>' };
      const sim = simulatePing(net, dev.id, target);
      if (!sim.ok) {
        return {
          simulation: sim,
          output: [
            `Pinging ${sim.dstIp || target} with 32 bytes of data:`,
            '',
            'Request timed out.',
            'Request timed out.',
            `[${sim.error}]`,
            '',
            `Ping statistics for ${sim.dstIp || target}:`,
            '    Packets: Sent = 2, Received = 0, Lost = 2 (100% loss)'
          ].join('\n')
        };
      }
      return {
        simulation: sim,
        output: [
          `Pinging ${sim.dstIp} with 32 bytes of data:`,
          '',
          `Reply from ${sim.dstIp}: bytes=32 time<1ms TTL=128`,
          `Reply from ${sim.dstIp}: bytes=32 time<1ms TTL=128`,
          `Reply from ${sim.dstIp}: bytes=32 time<1ms TTL=128`,
          `Reply from ${sim.dstIp}: bytes=32 time<1ms TTL=128`,
          '',
          `Ping statistics for ${sim.dstIp}:`,
          '    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)'
        ].join('\n')
      };
    }

    if (cmd === 'tracert') {
      const target = tokens[1];
      if (!target) return { output: 'Usage: tracert <ip_address | hostname>' };
      const sim = simulatePing(net, dev.id, target);
      const l3Hops = [];
      let hopNo = 1;
      for (const h of sim.hops.filter((x) => x.type === 'ICMP Request')) {
        const toDev = getDevice(net, h.toId);
        if (toDev && (toDev.type === 'router' || toDev.id === (sim.targetDev && sim.targetDev.id))) {
          const hopIp = Object.values(toDev.interfaces).find((i) => i.adminUp && isValidIp(i.ip));
          if (hopIp && !l3Hops.some((x) => x.includes(hopIp.ip))) {
            l3Hops.push(`  ${String(hopNo++).padStart(2)}    <1 ms    <1 ms    <1 ms  ${hopIp.ip}  [${toDev.name}]`);
          }
        }
      }
      if (!sim.ok) l3Hops.push(`  ${String(hopNo).padStart(2)}     *        *        *     ${sim.error}`);
      else l3Hops.push('', 'Trace complete.');
      return {
        simulation: sim,
        output: [`Tracing route to ${sim.dstIp || target} over a maximum of 30 hops:`, '', ...l3Hops].join('\n')
      };
    }

    return { output: `Invalid command '${tokens[0]}'. Type 'help' or '?' for commands.` };
  }

  /* =========================================================================
   * CISCO IOS CLI PARSER & INTERPRETER (Router & Switch)
   * ========================================================================= */

  function getCliPrompt(dev) {
    const h = dev.hostname || dev.name;
    switch (dev.cli.mode) {
      case 'user': return `${h}>`;
      case 'priv': return `${h}#`;
      case 'config': return `${h}(config)#`;
      case 'config-if': return `${h}(config-if)#`;
      case 'config-vlan': return `${h}(config-vlan)#`;
      case 'config-router': return `${h}(config-router)#`;
      case 'config-dhcp': return `${h}(dhcp-config)#`;
      default: return `${h}>`;
    }
  }

  function resolveInterfaceNames(dev, spec) {
    const clean = String(spec || '').trim().toLowerCase().replace(/\s+/g, '');
    const matchOne = (token) => {
      const m = /^(g|gi|gig|gigabitethernet|f|fa|fastethernet|fe|s|se|serial|e|eth|p|port|vlan)([0-9/]+)$/.exec(token);
      if (!m) return null;
      const prefix = m[1];
      const num = m[2];
      let targetPrefix = '';
      if (prefix.startsWith('g')) targetPrefix = 'GigabitEthernet';
      else if (prefix.startsWith('f')) targetPrefix = 'FastEthernet';
      else if (prefix.startsWith('s')) targetPrefix = 'Serial';
      else if (prefix === 'vlan') targetPrefix = 'Vlan';
      else targetPrefix = 'Port';
      const candidate = `${targetPrefix}${num}`;
      return Object.keys(dev.interfaces).find((k) => k.toLowerCase() === candidate.toLowerCase()) || null;
    };

    // Range like fa0/1-5 or fa0/1-fa0/5
    const rangeM = /^(g|gi|gig|gigabitethernet|f|fa|fastethernet|s|se|serial)([0-9/]+)-(?:[a-z]*0\/)?([0-9]+)$/.exec(clean);
    if (rangeM) {
      const baseParts = rangeM[2].split('/');
      const lastStart = Number(baseParts.pop());
      const endNum = Number(rangeM[3]);
      const prefixBase = baseParts.length ? `${baseParts.join('/')}/` : '';
      const out = [];
      for (let idx = lastStart; idx <= endNum; idx++) {
        const hit = matchOne(`${rangeM[1]}${prefixBase}${idx}`);
        if (hit) out.push(hit);
      }
      return out;
    }

    // Dot1Q Subinterface like g0/0.10 or fa0/0.20 on Router
    const subM = /^([a-z]+[0-9/]+)\.(\d+)$/.exec(clean);
    if (subM && dev.type === 'router') {
      const parentList = resolveInterfaceNames(dev, subM[1]);
      if (parentList.length === 1) {
        const parentName = parentList[0];
        const subName = `${parentName}.${subM[2]}`;
        dev.interfaces[subName] = dev.interfaces[subName] || {
          name: subName,
          parentIf: parentName,
          encapVlan: null,
          ip: '',
          mask: '',
          adminUp: true,
          mac: dev.interfaces[parentName].mac,
          mode: 'routed',
          routedPort: true,
          description: ''
        };
        return [subName];
      }
    }

    const single = matchOne(clean);
    if (single) return [single];

    // Auto-create SVI `Vlan<n>` on L3 Switch or Switch
    const vlanM = /^vlan([0-9]+)$/.exec(clean);
    if (vlanM && isSwitchType(dev.type)) {
      const sviName = `Vlan${vlanM[1]}`;
      dev.interfaces[sviName] = dev.interfaces[sviName] || {
        name: sviName,
        ip: '',
        mask: '',
        adminUp: false,
        mac: genMac(Number(vlanM[1]) + 200),
        mode: 'svi',
        routedPort: true,
        virtual: true,
        description: ''
      };
      return [sviName];
    }
    return [];
  }

  function formatRunningConfig(net, dev) {
    const lines = [
      'Building configuration...',
      '',
      'Current configuration:',
      '!',
      `hostname ${dev.hostname}`,
      '!'
    ];
    if (isSwitchType(dev.type) && dev.ipRouting) {
      lines.push('ip routing', '!');
    }
    for (const [id, name] of Object.entries(dev.vlans)) {
      if (Number(id) === 1) continue;
      lines.push(`vlan ${id}`, ` name ${name}`);
    }
    if (dev.excludedIps.length > 0) {
      lines.push(`ip dhcp excluded-address ${dev.excludedIps.join(' ')}`);
    }
    for (const pool of Object.values(dev.dhcpPools)) {
      lines.push(`ip dhcp pool ${pool.name}`);
      if (pool.network && pool.mask) lines.push(` network ${pool.network} ${pool.mask}`);
      if (pool.defaultRouter) lines.push(` default-router ${pool.defaultRouter}`);
      if (pool.dnsServer) lines.push(` dns-server ${pool.dnsServer}`);
      lines.push('!');
    }
    for (const iface of Object.values(dev.interfaces)) {
      const hasConfig = iface.ip || !iface.adminUp || iface.mode === 'trunk' || (iface.accessVlan && iface.accessVlan !== 1) || iface.description;
      if (!hasConfig && isSwitchType(dev.type) && iface.virtual) continue;
      lines.push(`interface ${iface.name}`);
      if (iface.description) lines.push(` description ${iface.description}`);
      if (iface.parentIf && iface.encapVlan) {
        lines.push(` encapsulation dot1Q ${iface.encapVlan}`);
      }
      if (isSwitchType(dev.type) && !iface.virtual) {
        if (iface.routedPort) lines.push(' no switchport');
        else if (iface.mode === 'trunk') lines.push(' switchport mode trunk');
        else if (iface.accessVlan !== 1) lines.push(' switchport mode access', ` switchport access vlan ${iface.accessVlan}`);
      }
      if (iface.ip && iface.mask) {
        lines.push(` ip address ${iface.ip} ${iface.mask}`);
      } else {
        lines.push(' no ip address');
      }
      lines.push(iface.adminUp ? ' no shutdown' : ' shutdown');
      lines.push('!');
    }
    if (dev.rip && dev.rip.enabled) {
      lines.push('router rip', ` version ${dev.rip.version || 2}`, ' no auto-summary');
      for (const n of dev.rip.networks) lines.push(` network ${n}`);
      lines.push('!');
    }
    for (const sr of dev.staticRoutes) {
      lines.push(`ip route ${sr.network} ${sr.mask} ${sr.nextHopOrIf}`);
    }
    lines.push('end');
    return lines.join('\n');
  }

  function formatShowCommands(net, dev, args) {
    const sub = args.join(' ').toLowerCase();
    if (/^ip\s+int(erface)?(\s+br(ief)?)?/.test(sub)) {
      const rows = ['Interface              IP-Address      OK? Method Status                Protocol'];
      for (const iface of Object.values(dev.interfaces)) {
        if (iface.virtual && !iface.ip && !iface.adminUp) continue;
        const connected = iface.virtual
          ? iface.adminUp
          : iface.adminUp && net.links.some((l) => isLinkPhysicallyUp(net, l) && ((l.fromId === dev.id && l.fromIf === iface.name) || (l.toId === dev.id && l.toIf === iface.name)));
        const statusText = !iface.adminUp ? 'administratively down' : (connected ? 'up' : 'down');
        const protoText = connected ? 'up' : 'down';
        rows.push(
          `${iface.name.padEnd(22)} ${(iface.ip || 'unassigned').padEnd(15)} YES manual ${statusText.padEnd(21)} ${protoText}`
        );
      }
      return rows.join('\n');
    }

    if (/^run(ning-config)?/.test(sub) || /^start(up-config)?/.test(sub)) {
      return formatRunningConfig(net, dev);
    }

    if (/^vlan(\s+br(ief)?)?/.test(sub)) {
      const rows = [
        'VLAN Name                             Status    Ports',
        '---- -------------------------------- --------- -------------------------------'
      ];
      for (const [vid, vname] of Object.entries(dev.vlans)) {
        const ports = Object.values(dev.interfaces)
          .filter((i) => !i.virtual && i.mode === 'access' && Number(i.accessVlan) === Number(vid))
          .map((i) => shortenIfName(i.name))
          .join(', ');
        rows.push(`${String(vid).padEnd(4)} ${String(vname).padEnd(32)} active    ${ports}`);
      }
      return rows.join('\n');
    }

    if (/^ip\s+route/.test(sub)) {
      const routes = getEffectiveRoutes(net, dev);
      if (routes.length === 0) return 'Codes: C - connected, S - static, R - RIP\n\nGateway of last resort is not set';
      const rows = ['Codes: C - connected, S - static, R - RIP', ''];
      for (const r of routes) {
        if (r.type === 'C') rows.push(`C    ${r.network}/${r.prefix} is directly connected, ${r.outIf}`);
        else if (r.type === 'S') rows.push(`S    ${r.network}/${r.prefix} [1/0] ${r.nextHop ? `via ${r.nextHop}` : `is directly connected, ${r.outIf}`}`);
        else if (r.type === 'R') rows.push(`R    ${r.network}/${r.prefix} [120/${r.metric}] via ${r.nextHop}`);
      }
      return rows.join('\n');
    }

    if (/^mac(-|\s+)address-table/.test(sub)) {
      const entries = Object.values(dev.macTable);
      const rows = ['          Mac Address Table', '-------------------------------------------', 'Vlan    Mac Address       Type        Ports', '----    -----------       --------    -----'];
      for (const e of entries) {
        rows.push(`${String(e.vlan).padEnd(7)} ${e.mac.padEnd(17)} ${e.type.padEnd(11)} ${shortenIfName(e.port)}`);
      }
      return rows.join('\n');
    }

    if (/^arp/.test(sub)) {
      const entries = Object.entries(dev.arpTable);
      if (entries.length === 0) return 'Protocol  Address          Age (min)  Hardware Addr   Type   Interface';
      return [
        'Protocol  Address          Age (min)  Hardware Addr   Type',
        ...entries.map(([ip, mac]) => `Internet  ${ip.padEnd(16)} 0          ${mac.padEnd(15)} ARPA`)
      ].join('\n');
    }

    if (/^ver(sion)?/.test(sub)) {
      return `CodeRek IOS Simulator (${dev.label}), Version 15.6\nHostname: ${dev.hostname}, Interfaces: ${Object.keys(dev.interfaces).length}`;
    }

    if (/^int(erfaces)?\s+tr(unk)?/.test(sub)) {
      const trunks = Object.values(dev.interfaces).filter((i) => !i.virtual && i.mode === 'trunk');
      if (trunks.length === 0) return 'No active trunk ports configured.';
      const rows = ['Port        Mode         Encapsulation  Status        Native vlan', '----------- ------------ -------------- ------------- -----------'];
      for (const t of trunks) {
        rows.push(`${shortenIfName(t.name).padEnd(11)} on           802.1q         trunking      1`);
      }
      return rows.join('\n');
    }

    if (/^cdp\s+nei(ghbors)?/.test(sub)) {
      const links = getDeviceLinks(net, dev.id);
      if (links.length === 0) return 'No CDP neighbors found.';
      const rows = ['Device ID        Local Intrfce     Platform      Port ID'];
      for (const edge of links) {
        const peer = getDevice(net, edge.peerId);
        if (!peer) continue;
        rows.push(`${peer.name.padEnd(16)} ${shortenIfName(edge.localIf).padEnd(17)} ${peer.label.slice(0, 12).padEnd(13)} ${shortenIfName(edge.peerIf)}`);
      }
      return rows.join('\n');
    }

    return '% Invalid show parameter. Try: sh ip int br | sh run | sh vlan br | sh ip route | sh int trunk | sh cdp nei | sh arp';
  }

  function execIOSCommand(net, devId, rawInput) {
    const dev = getDevice(net, devId);
    if (!dev) return { output: 'Device not found.', prompt: 'Router>' };

    const trimmed = String(rawInput || '').trim();
    if (!trimmed) return { output: '', prompt: getCliPrompt(dev) };
    if (trimmed === '?') {
      const helpByMode = {
        user: '  enable      Turn on privileged commands\n  ping        Send echo messages\n  show        Show running system information\n  exit        Exit EXEC',
        priv: '  configure   Enter configuration mode (configure terminal)\n  ping        Send echo messages\n  show        Show running system information (ip int br / run / route / vlan br)\n  write       Save running configuration\n  disable     Exit privileged mode',
        config: '  hostname    Set system network name\n  interface   Select an interface or range to configure\n  ip          Global IP commands (ip route / ip routing / ip dhcp pool)\n  router      Enable a routing process (router rip)\n  vlan        Configure VLAN parameters\n  do          Run privileged show/ping command here\n  end         Exit to privileged mode',
        'config-if': '  ip address       Set IP address and subnet mask\n  no shutdown      Enable the interface\n  shutdown         Shutdown the interface\n  switchport       Set switching mode / access vlan / trunk\n  description      Interface description\n  exit / end       Return up one level',
        'config-vlan': '  name <name>      Ascii name of the VLAN\n  exit / end       Return up one level',
        'config-router': '  version 2        Set RIPv2\n  network <net>    Enable routing on IP network\n  no auto-summary  Disable automatic summarization\n  exit / end       Return up one level',
        'config-dhcp': '  network <net> <mask>   Subnet & mask for DHCP pool\n  default-router <ip>    Default gateway\n  dns-server <ip>        DNS server IP\n  exit / end             Return up one level'
      };
      return { output: helpByMode[dev.cli.mode] || '', prompt: getCliPrompt(dev) };
    }

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const rest = parts.slice(1);
    const restStr = rest.join(' ');

    // Prefix matching helper cleanly matching Cisco IOS unambiguous abbreviations
    const isKw = (word, full) => full.startsWith(word) && word.length >= Math.min(2, full.length);

    // Handle `do <cmd>` inside any config mode
    if (cmd === 'do' && dev.cli.mode.startsWith('config')) {
      const savedMode = dev.cli.mode;
      dev.cli.mode = 'priv';
      const inner = execIOSCommand(net, devId, restStr);
      dev.cli.mode = savedMode;
      return { ...inner, prompt: getCliPrompt(dev) };
    }

    if (cmd === 'end' && dev.cli.mode.startsWith('config')) {
      dev.cli.mode = 'priv';
      return { output: '%SYS-5-CONFIG_I: Configured from console by console', prompt: getCliPrompt(dev) };
    }

    if (cmd === 'exit' || cmd === 'quit') {
      if (dev.cli.mode === 'priv') dev.cli.mode = 'user';
      else if (['config-if', 'config-vlan', 'config-router', 'config-dhcp'].includes(dev.cli.mode)) dev.cli.mode = 'config';
      else if (dev.cli.mode === 'config') dev.cli.mode = 'priv';
      return { output: '', prompt: getCliPrompt(dev) };
    }

    // Mode: User EXEC (`>`)
    if (dev.cli.mode === 'user') {
      if (isKw(cmd, 'enable')) {
        dev.cli.mode = 'priv';
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (isKw(cmd, 'show')) {
        return { output: formatShowCommands(net, dev, rest), prompt: getCliPrompt(dev) };
      }
      if (cmd === 'ping' && rest[0]) {
        const sim = simulatePing(net, dev.id, rest[0]);
        return {
          simulation: sim,
          output: sim.ok
            ? `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${sim.dstIp}, timeout is 2 seconds:\n!!!!!\nSuccess rate is 100 percent (5/5)`
            : `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${sim.dstIp || rest[0]}, timeout is 2 seconds:\n.....\nSuccess rate is 0 percent (0/5) [${sim.error}]`,
          prompt: getCliPrompt(dev)
        };
      }
      return { output: '% Invalid input detected at \'^\' marker. (Try: enable, show, ping)', prompt: getCliPrompt(dev) };
    }

    // Mode: Privileged EXEC (`#`)
    if (dev.cli.mode === 'priv') {
      if (isKw(cmd, 'disable')) {
        dev.cli.mode = 'user';
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (isKw(cmd, 'configure')) {
        dev.cli.mode = 'config';
        return { output: 'Enter configuration commands, one per line.  End with CNTL/Z.', prompt: getCliPrompt(dev) };
      }
      if (isKw(cmd, 'show')) {
        return { output: formatShowCommands(net, dev, rest), prompt: getCliPrompt(dev) };
      }
      if (isKw(cmd, 'write') || (isKw(cmd, 'copy') && /^run/i.test(rest[0] || ''))) {
        dev.cli.startupConfig = formatRunningConfig(net, dev);
        return { output: 'Building configuration...\n[OK]', prompt: getCliPrompt(dev) };
      }
      if (cmd === 'erase' && /^start/i.test(rest[0] || '')) {
        dev.cli.startupConfig = '';
        return { output: 'Erasing the nvram filesystem will remove all configuration files! [OK]', prompt: getCliPrompt(dev) };
      }
      if (cmd === 'ping' && rest[0]) {
        const sim = simulatePing(net, dev.id, rest[0]);
        return {
          simulation: sim,
          output: sim.ok
            ? `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${sim.dstIp}, timeout is 2 seconds:\n!!!!!\nSuccess rate is 100 percent (5/5)`
            : `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${sim.dstIp || rest[0]}, timeout is 2 seconds:\n.....\nSuccess rate is 0 percent (0/5) [${sim.error}]`,
          prompt: getCliPrompt(dev)
        };
      }
      return { output: '% Invalid input detected at \'^\' marker.', prompt: getCliPrompt(dev) };
    }

    // Mode: Global Config (`(config)#`)
    if (dev.cli.mode === 'config') {
      if (isKw(cmd, 'hostname') && rest[0]) {
        dev.hostname = rest[0];
        dev.name = rest[0];
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (isKw(cmd, 'interface')) {
        const targetSpec = (rest[0] || '').toLowerCase().startsWith('r') && rest[1] ? rest.slice(1).join('') : rest.join('');
        const resolved = resolveInterfaceNames(dev, targetSpec);
        if (resolved.length === 0) {
          return { output: `% Invalid interface type and number: ${restStr}`, prompt: getCliPrompt(dev) };
        }
        dev.cli.ifTargets = resolved;
        dev.cli.mode = 'config-if';
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (cmd === 'vlan' && /^\d+$/.test(rest[0] || '')) {
        const vid = Number(rest[0]);
        dev.vlans[vid] = dev.vlans[vid] || `VLAN${String(vid).padStart(4, '0')}`;
        dev.cli.vlanTarget = vid;
        dev.cli.mode = 'config-vlan';
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (cmd === 'router' && (rest[0] || '').toLowerCase() === 'rip') {
        dev.rip.enabled = true;
        dev.cli.mode = 'config-router';
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (cmd === 'ip' && (rest[0] || '').toLowerCase() === 'routing') {
        dev.ipRouting = true;
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (cmd === 'ip' && (rest[0] || '').toLowerCase() === 'route') {
        const [, rNet, rMask, rHop] = rest;
        if (!isValidIp(rNet) || !isValidMask(rMask) || !rHop) {
          return { output: '% Invalid ip route syntax. Use: ip route <network> <mask> <next-hop>', prompt: getCliPrompt(dev) };
        }
        dev.staticRoutes = dev.staticRoutes.filter((s) => !(s.network === rNet && s.mask === rMask && s.nextHopOrIf === rHop));
        dev.staticRoutes.push({ network: rNet, mask: rMask, nextHopOrIf: rHop });
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (cmd === 'ip' && (rest[0] || '').toLowerCase() === 'dhcp') {
        const sub = (rest[1] || '').toLowerCase();
        if (sub === 'pool' && rest[2]) {
          const pName = rest[2];
          dev.dhcpPools[pName] = dev.dhcpPools[pName] || { name: pName, network: '', mask: '', defaultRouter: '', dnsServer: '' };
          dev.cli.poolTarget = pName;
          dev.cli.mode = 'config-dhcp';
          return { output: '', prompt: getCliPrompt(dev) };
        }
        if (sub === 'excluded-address' && isValidIp(rest[2])) {
          const startIp = ipToInt(rest[2]);
          const endIp = isValidIp(rest[3]) ? ipToInt(rest[3]) : startIp;
          for (let cur = startIp; cur <= endIp && cur - startIp < 256; cur++) {
            const s = intToIp(cur);
            if (!dev.excludedIps.includes(s)) dev.excludedIps.push(s);
          }
          return { output: '', prompt: getCliPrompt(dev) };
        }
      }
      if (cmd === 'no' && (rest[0] || '').toLowerCase() === 'ip' && (rest[1] || '').toLowerCase() === 'route') {
        const [, , rNet, rMask] = rest;
        dev.staticRoutes = dev.staticRoutes.filter((s) => !(s.network === rNet && (!rMask || s.mask === rMask)));
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (cmd === 'no' && (rest[0] || '').toLowerCase() === 'ip' && (rest[1] || '').toLowerCase() === 'routing') {
        dev.ipRouting = false;
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (['enable', 'banner', 'service', 'line'].includes(cmd) || (cmd === 'no' && /^ip$/.test(rest[0] || ''))) {
        return { output: '', prompt: getCliPrompt(dev) };
      }
      return { output: '% Invalid input detected at \'^\' marker.', prompt: getCliPrompt(dev) };
    }

    // Mode: Interface Config (`(config-if)#`)
    if (dev.cli.mode === 'config-if') {
      const targets = dev.cli.ifTargets.map((n) => dev.interfaces[n]).filter(Boolean);
      if (cmd === 'ip' && isKw(rest[0] || '', 'address')) {
        const ip = rest[1];
        const mask = rest[2];
        if (!isValidIp(ip) || !isValidMask(mask)) {
          return { output: '% Bad IP address or subnet mask.', prompt: getCliPrompt(dev) };
        }
        for (const t of targets) {
          t.ip = ip;
          t.mask = mask;
        }
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (cmd === 'no' && (rest[0] || '').toLowerCase() === 'ip' && isKw(rest[1] || '', 'address')) {
        for (const t of targets) { t.ip = ''; t.mask = ''; }
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (cmd === 'no' && isKw(rest[0] || '', 'shutdown')) {
        for (const t of targets) t.adminUp = true;
        return {
          output: targets.map((t) => `%LINK-5-CHANGED: Interface ${t.name}, changed state to up`).join('\n'),
          prompt: getCliPrompt(dev)
        };
      }
      if (isKw(cmd, 'shutdown')) {
        for (const t of targets) t.adminUp = false;
        return {
          output: targets.map((t) => `%LINK-5-CHANGED: Interface ${t.name}, changed state to administratively down`).join('\n'),
          prompt: getCliPrompt(dev)
        };
      }
      if (cmd === 'no' && isKw(rest[0] || '', 'switchport')) {
        for (const t of targets) { t.routedPort = true; t.mode = 'routed'; }
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (isKw(cmd, 'switchport')) {
        const sub = (rest[0] || '').toLowerCase();
        if (sub === 'mode' && (rest[1] === 'access' || rest[1] === 'trunk')) {
          for (const t of targets) { t.mode = rest[1]; t.routedPort = false; }
          return { output: '', prompt: getCliPrompt(dev) };
        }
        if (sub === 'access' && rest[1] === 'vlan' && /^\d+$/.test(rest[2] || '')) {
          const vid = Number(rest[2]);
          dev.vlans[vid] = dev.vlans[vid] || `VLAN${String(vid).padStart(4, '0')}`;
          for (const t of targets) {
            t.mode = 'access';
            t.accessVlan = vid;
          }
          return { output: '', prompt: getCliPrompt(dev) };
        }
        if (sub === 'trunk' && rest[1] === 'allowed' && rest[2] === 'vlan' && rest[3]) {
          for (const t of targets) {
            t.mode = 'trunk';
            t.allowedVlans = rest[3];
          }
          return { output: '', prompt: getCliPrompt(dev) };
        }
        if (rest.length === 0) {
          for (const t of targets) { t.routedPort = false; t.mode = 'access'; }
          return { output: '', prompt: getCliPrompt(dev) };
        }
      }
      if (isKw(cmd, 'encapsulation') && /^dot1q$/i.test(rest[0] || '') && /^\d+$/.test(rest[1] || '')) {
        const vid = Number(rest[1]);
        for (const t of targets) {
          t.encapVlan = vid;
          t.routedPort = true;
        }
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (isKw(cmd, 'description')) {
        for (const t of targets) t.description = restStr;
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (['clock', 'bandwidth', 'duplex', 'speed', 'spanning-tree'].includes(cmd)) {
        return { output: '', prompt: getCliPrompt(dev) };
      }
      return { output: '% Invalid input detected at \'^\' marker.', prompt: getCliPrompt(dev) };
    }

    // Mode: VLAN Config (`(config-vlan)#`)
    if (dev.cli.mode === 'config-vlan') {
      if (cmd === 'name' && rest[0] && dev.cli.vlanTarget != null) {
        dev.vlans[dev.cli.vlanTarget] = rest[0];
        return { output: '', prompt: getCliPrompt(dev) };
      }
      return { output: '% Invalid input detected at \'^\' marker.', prompt: getCliPrompt(dev) };
    }

    // Mode: Router RIP Config (`(config-router)#`)
    if (dev.cli.mode === 'config-router') {
      if (cmd === 'version' && (rest[0] === '1' || rest[0] === '2')) {
        dev.rip.version = Number(rest[0]);
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (isKw(cmd, 'network') && isValidIp(rest[0])) {
        if (!dev.rip.networks.includes(rest[0])) dev.rip.networks.push(rest[0]);
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (cmd === 'no' && (rest[0] || '').toLowerCase() === 'auto-summary') {
        return { output: '', prompt: getCliPrompt(dev) };
      }
      return { output: '% Invalid input detected at \'^\' marker.', prompt: getCliPrompt(dev) };
    }

    // Mode: DHCP Pool Config (`(dhcp-config)#`)
    if (dev.cli.mode === 'config-dhcp') {
      const pool = dev.dhcpPools[dev.cli.poolTarget];
      if (!pool) return { output: '% Missing DHCP pool', prompt: getCliPrompt(dev) };
      if (isKw(cmd, 'network') && isValidIp(rest[0]) && isValidMask(rest[1])) {
        pool.network = rest[0];
        pool.mask = rest[1];
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (isKw(cmd, 'default-router') && isValidIp(rest[0])) {
        pool.defaultRouter = rest[0];
        return { output: '', prompt: getCliPrompt(dev) };
      }
      if (isKw(cmd, 'dns-server') && isValidIp(rest[0])) {
        pool.dnsServer = rest[0];
        return { output: '', prompt: getCliPrompt(dev) };
      }
      return { output: '% Invalid input detected at \'^\' marker.', prompt: getCliPrompt(dev) };
    }

    return { output: '% Invalid input detected at \'^\' marker.', prompt: getCliPrompt(dev) };
  }

  /* =========================================================================
   * STUDENT PRACTICE PRESET LABS
   * ========================================================================= */

  function loadPresetLab(labId = 'lan') {
    const net = createNetwork();

    if (labId === 'lan') {
      const sw = addDevice(net, 'switch-2960', 300, 125, 'Switch0');
      const pc0 = addDevice(net, 'pc', 140, 260, 'PC0');
      const pc1 = addDevice(net, 'pc', 460, 260, 'PC1');
      pc0.interfaces.FastEthernet0.ip = '192.168.1.10';
      pc0.interfaces.FastEthernet0.mask = '255.255.255.0';
      pc1.interfaces.FastEthernet0.ip = '192.168.1.20';
      pc1.interfaces.FastEthernet0.mask = '255.255.255.0';
      connectDevices(net, pc0.id, sw.id, 'straight', 'FastEthernet0', 'FastEthernet0/1');
      connectDevices(net, pc1.id, sw.id, 'straight', 'FastEthernet0', 'FastEthernet0/2');
    } else if (labId === 'routing') {
      const r0 = addDevice(net, 'router-1941', 300, 95, 'Router0');
      const sw0 = addDevice(net, 'switch-2960', 155, 195, 'Switch0');
      const sw1 = addDevice(net, 'switch-2960', 445, 195, 'Switch1');
      const pc0 = addDevice(net, 'pc', 155, 315, 'PC0');
      const pc1 = addDevice(net, 'laptop', 445, 315, 'Laptop0');

      r0.interfaces['GigabitEthernet0/0'].ip = '192.168.10.1';
      r0.interfaces['GigabitEthernet0/0'].mask = '255.255.255.0';
      r0.interfaces['GigabitEthernet0/0'].adminUp = true;

      r0.interfaces['GigabitEthernet0/1'].ip = '192.168.20.1';
      r0.interfaces['GigabitEthernet0/1'].mask = '255.255.255.0';
      r0.interfaces['GigabitEthernet0/1'].adminUp = true;

      pc0.interfaces.FastEthernet0.ip = '192.168.10.10';
      pc0.interfaces.FastEthernet0.mask = '255.255.255.0';
      pc0.interfaces.FastEthernet0.gateway = '192.168.10.1';

      pc1.interfaces.FastEthernet0.ip = '192.168.20.10';
      pc1.interfaces.FastEthernet0.mask = '255.255.255.0';
      pc1.interfaces.FastEthernet0.gateway = '192.168.20.1';

      connectDevices(net, r0.id, sw0.id, 'straight', 'GigabitEthernet0/0', 'GigabitEthernet0/1');
      connectDevices(net, r0.id, sw1.id, 'straight', 'GigabitEthernet0/1', 'GigabitEthernet0/1');
      connectDevices(net, pc0.id, sw0.id, 'straight', 'FastEthernet0', 'FastEthernet0/1');
      connectDevices(net, pc1.id, sw1.id, 'straight', 'FastEthernet0', 'FastEthernet0/1');
    } else if (labId === 'vlan') {
      const sw = addDevice(net, 'switch-2960', 300, 120, 'Switch0');
      sw.vlans = { 1: 'default', 10: 'Students', 20: 'Teachers' };
      const pc0 = addDevice(net, 'pc', 110, 275, 'PC0 (V10)');
      const pc1 = addDevice(net, 'pc', 295, 275, 'PC1 (V10)');
      const pc2 = addDevice(net, 'laptop', 490, 275, 'PC2 (V20)');

      pc0.interfaces.FastEthernet0.ip = '10.0.0.1';
      pc0.interfaces.FastEthernet0.mask = '255.255.255.0';
      pc1.interfaces.FastEthernet0.ip = '10.0.0.2';
      pc1.interfaces.FastEthernet0.mask = '255.255.255.0';
      pc2.interfaces.FastEthernet0.ip = '10.0.0.3';
      pc2.interfaces.FastEthernet0.mask = '255.255.255.0';

      sw.interfaces['FastEthernet0/1'].accessVlan = 10;
      sw.interfaces['FastEthernet0/2'].accessVlan = 10;
      sw.interfaces['FastEthernet0/3'].accessVlan = 20;

      connectDevices(net, pc0.id, sw.id, 'straight', 'FastEthernet0', 'FastEthernet0/1');
      connectDevices(net, pc1.id, sw.id, 'straight', 'FastEthernet0', 'FastEthernet0/2');
      connectDevices(net, pc2.id, sw.id, 'straight', 'FastEthernet0', 'FastEthernet0/3');
    } else if (labId === 'dhcp') {
      const sw = addDevice(net, 'switch-2960', 300, 145, 'Switch0');
      const srv = addDevice(net, 'server', 300, 50, 'DHCP-Server');
      const pc0 = addDevice(net, 'pc', 145, 285, 'PC0');
      const lap0 = addDevice(net, 'laptop', 455, 285, 'Laptop0');

      srv.interfaces.FastEthernet0.ip = '192.168.50.2';
      srv.interfaces.FastEthernet0.mask = '255.255.255.0';
      srv.interfaces.FastEthernet0.gateway = '192.168.50.1';
      srv.services.dhcp = {
        enabled: true,
        poolName: 'KurdNet',
        gateway: '192.168.50.1',
        dns: '8.8.8.8',
        startIp: '192.168.50.10',
        mask: '255.255.255.0',
        maxUsers: 40,
        leases: {}
      };
      connectDevices(net, srv.id, sw.id, 'straight', 'FastEthernet0', 'GigabitEthernet0/1');
      connectDevices(net, pc0.id, sw.id, 'straight', 'FastEthernet0', 'FastEthernet0/1');
      connectDevices(net, lap0.id, sw.id, 'straight', 'FastEthernet0', 'FastEthernet0/2');
    } else if (labId === 'troubleshoot') {
      // Practice challenge: Router port Gi0/1 is shutdown & Laptop0 lacks Gateway!
      const r0 = addDevice(net, 'router-1941', 300, 95, 'Router0');
      const sw0 = addDevice(net, 'switch-2960', 155, 195, 'Switch0');
      const sw1 = addDevice(net, 'switch-2960', 445, 195, 'Switch1');
      const pc0 = addDevice(net, 'pc', 155, 315, 'PC0');
      const pc1 = addDevice(net, 'laptop', 445, 315, 'Laptop0');

      r0.interfaces['GigabitEthernet0/0'].ip = '192.168.1.1';
      r0.interfaces['GigabitEthernet0/0'].mask = '255.255.255.0';
      r0.interfaces['GigabitEthernet0/0'].adminUp = true;

      r0.interfaces['GigabitEthernet0/1'].ip = '192.168.2.1';
      r0.interfaces['GigabitEthernet0/1'].mask = '255.255.255.0';
      r0.interfaces['GigabitEthernet0/1'].adminUp = false; // Bug 1: shutdown!

      pc0.interfaces.FastEthernet0.ip = '192.168.1.10';
      pc0.interfaces.FastEthernet0.mask = '255.255.255.0';
      pc0.interfaces.FastEthernet0.gateway = '192.168.1.1';

      pc1.interfaces.FastEthernet0.ip = '192.168.2.10';
      pc1.interfaces.FastEthernet0.mask = '255.255.255.0';
      pc1.interfaces.FastEthernet0.gateway = ''; // Bug 2: missing default gateway!

      connectDevices(net, r0.id, sw0.id, 'straight', 'GigabitEthernet0/0', 'GigabitEthernet0/1');
      connectDevices(net, r0.id, sw1.id, 'straight', 'GigabitEthernet0/1', 'GigabitEthernet0/1');
      connectDevices(net, pc0.id, sw0.id, 'straight', 'FastEthernet0', 'FastEthernet0/1');
      connectDevices(net, pc1.id, sw1.id, 'straight', 'FastEthernet0', 'FastEthernet0/1');
    } else if (labId === 'roas') {
      // Lab 6: Router-on-a-Stick Inter-VLAN Routing (Dot1Q Trunk + Subinterfaces)
      const r0 = addDevice(net, 'router-1941', 300, 75, 'Router0');
      const sw0 = addDevice(net, 'switch-2960', 300, 185, 'Switch0');
      sw0.vlans = { 1: 'default', 10: 'Students', 20: 'Teachers' };
      const pc0 = addDevice(net, 'pc', 145, 310, 'PC0 (V10)');
      const pc1 = addDevice(net, 'laptop', 455, 310, 'Laptop0 (V20)');

      r0.interfaces['GigabitEthernet0/0'].adminUp = true;
      r0.interfaces['GigabitEthernet0/0.10'] = {
        name: 'GigabitEthernet0/0.10',
        parentIf: 'GigabitEthernet0/0',
        encapVlan: 10,
        ip: '192.168.10.1',
        mask: '255.255.255.0',
        adminUp: true,
        mac: r0.interfaces['GigabitEthernet0/0'].mac,
        mode: 'routed',
        routedPort: true,
        description: 'VLAN 10 Gateway'
      };
      r0.interfaces['GigabitEthernet0/0.20'] = {
        name: 'GigabitEthernet0/0.20',
        parentIf: 'GigabitEthernet0/0',
        encapVlan: 20,
        ip: '192.168.20.1',
        mask: '255.255.255.0',
        adminUp: true,
        mac: r0.interfaces['GigabitEthernet0/0'].mac,
        mode: 'routed',
        routedPort: true,
        description: 'VLAN 20 Gateway'
      };

      sw0.interfaces['GigabitEthernet0/1'].mode = 'trunk';
      sw0.interfaces['FastEthernet0/1'].accessVlan = 10;
      sw0.interfaces['FastEthernet0/2'].accessVlan = 20;

      pc0.interfaces.FastEthernet0.ip = '192.168.10.10';
      pc0.interfaces.FastEthernet0.mask = '255.255.255.0';
      pc0.interfaces.FastEthernet0.gateway = '192.168.10.1';

      pc1.interfaces.FastEthernet0.ip = '192.168.20.10';
      pc1.interfaces.FastEthernet0.mask = '255.255.255.0';
      pc1.interfaces.FastEthernet0.gateway = '192.168.20.1';

      connectDevices(net, r0.id, sw0.id, 'straight', 'GigabitEthernet0/0', 'GigabitEthernet0/1');
      connectDevices(net, pc0.id, sw0.id, 'straight', 'FastEthernet0', 'FastEthernet0/1');
      connectDevices(net, pc1.id, sw0.id, 'straight', 'FastEthernet0', 'FastEthernet0/2');
    }

    return net;
  }

  /* =========================================================================
   * SMART NETWORK TUTOR / DOCTOR, AUTO-IP & IOS TAB-COMPLETION
   * ========================================================================= */

  function collectUsedIps(net) {
    const used = new Set();
    for (const d of net.devices) {
      for (const i of Object.values(d.interfaces)) {
        if (isValidIp(i.ip)) used.add(i.ip);
      }
    }
    return used;
  }

  function autoSuggestIpForDevice(net, devId) {
    const dev = getDevice(net, devId);
    if (!dev) return { ok: false, note: 'Device not found' };

    const visited = new Set();
    const queue = [];
    for (const edge of getDeviceLinks(net, dev.id)) {
      const peer = getDevice(net, edge.peerId);
      const peerIf = peer && peer.interfaces[edge.peerIf];
      if (!peer || !peerIf) continue;
      const initVlan = isSwitchType(peer.type) && peerIf.mode === 'access' ? Number(peerIf.accessVlan || 1) : 1;
      queue.push({ dev: peer, inIf: edge.peerIf, vlan: initVlan });
    }

    let gatewayCandidate = null;
    let peerCandidate = null;
    let discoveredVlan = 1;

    while (queue.length > 0) {
      const node = queue.shift();
      const key = `${node.dev.id}:${node.vlan}`;
      if (visited.has(key)) continue;
      visited.add(key);

      const inIface = node.dev.interfaces[node.inIf];
      if (!inIface) continue;
      const curVlan = isSwitchType(node.dev.type) && inIface.mode === 'access'
        ? Number(inIface.accessVlan || 1)
        : node.vlan;
      if (node.dev.id !== dev.id) discoveredVlan = curVlan;

      // Router physical port or dot1Q subinterface matching VLAN
      if (node.dev.type === 'router') {
        const sub = Object.values(node.dev.interfaces).find(
          (i) => i.parentIf === node.inIf && Number(i.encapVlan) === curVlan && isValidIp(i.ip) && isValidMask(i.mask)
        );
        const matchIf = sub || (isValidIp(inIface.ip) && isValidMask(inIface.mask) ? inIface : null);
        if (matchIf && !gatewayCandidate) {
          gatewayCandidate = { ip: matchIf.ip, mask: matchIf.mask, gateway: matchIf.ip, sourceName: `${node.dev.name} (${shortenIfName(matchIf.name)})` };
          break;
        }
      }

      // L3 Switch SVI matching VLAN
      if (node.dev.type === 'l3switch') {
        const svi = Object.values(node.dev.interfaces).find(
          (i) => i.virtual && Number(i.name.replace(/\D+/g, '') || 1) === curVlan && isValidIp(i.ip) && isValidMask(i.mask)
        );
        if (svi && !gatewayCandidate) {
          gatewayCandidate = { ip: svi.ip, mask: svi.mask, gateway: svi.ip, sourceName: `${node.dev.name} (${svi.name})` };
          break;
        }
      }

      // End device in same L2/VLAN segment
      if (isEndDeviceType(node.dev.type) && node.dev.id !== dev.id) {
        const peerFe = node.dev.interfaces.FastEthernet0;
        if (peerFe && isValidIp(peerFe.ip) && isValidMask(peerFe.mask) && !peerCandidate) {
          peerCandidate = { ip: peerFe.ip, mask: peerFe.mask, gateway: peerFe.gateway || '', dns: peerFe.dns || '', sourceName: node.dev.name };
        }
      }

      if (!isSwitchType(node.dev.type) && node.dev.type !== 'hub') continue;

      for (const edge of getDeviceLinks(net, node.dev.id)) {
        if (edge.localIf === node.inIf) continue;
        const outIf = node.dev.interfaces[edge.localIf];
        if (!outIf || !getInterfaceVlanAllowance(outIf, curVlan)) continue;
        const nextPeer = getDevice(net, edge.peerId);
        if (nextPeer) queue.push({ dev: nextPeer, inIf: edge.peerIf, vlan: curVlan });
      }
    }

    const ref = gatewayCandidate || peerCandidate;
    const used = collectUsedIps(net);
    const refMask = ref ? ref.mask : '255.255.255.0';
    const baseNet = ref ? ipToInt(netAddress(ref.ip, refMask)) : ipToInt('192.168.1.0');
    const hostBits = 32 - maskToPrefix(refMask);
    const maxHost = Math.min(254, Math.max(2, Math.pow(2, hostBits) - 2));

    let chosenIp = '';
    for (let h = 10; h <= maxHost; h++) {
      const cand = intToIp(baseNet + h);
      if (!used.has(cand)) { chosenIp = cand; break; }
    }
    if (!chosenIp) {
      for (let h = 2; h <= maxHost; h++) {
        const cand = intToIp(baseNet + h);
        if (!used.has(cand)) { chosenIp = cand; break; }
      }
    }

    return {
      ok: Boolean(chosenIp),
      ip: chosenIp,
      mask: refMask,
      gateway: ref ? (ref.gateway || '') : '',
      dns: ref && ref.dns ? ref.dns : (gatewayCandidate ? '8.8.8.8' : ''),
      vlan: discoveredVlan,
      sourceName: ref ? ref.sourceName : 'Default 192.168.1.0/24'
    };
  }

  function diagnoseNetwork(net) {
    const issues = [];
    const ipOwners = new Map();
    const hasRouters = net.devices.some((d) => d.type === 'router' || (d.type === 'l3switch' && d.ipRouting));

    // 1. Check connected links that have shutdown ports + Switch trunk hints
    for (const link of net.links) {
      const a = getDevice(net, link.fromId);
      const b = getDevice(net, link.toId);
      if (!a || !b) continue;
      const ifA = a.interfaces[link.fromIf];
      const ifB = b.interfaces[link.toIf];
      if (ifA && !ifA.adminUp) {
        issues.push({
          level: 'error',
          deviceId: a.id,
          ifaceName: ifA.name,
          title: `${a.name} (${shortenIfName(ifA.name)}) is shutdown`,
          detail: `Port ${ifA.name} connecting to ${b.name} is administratively down.`,
          cliFix: `int ${shortenIfName(ifA.name)} -> no shutdown`
        });
      }
      if (ifB && !ifB.adminUp) {
        issues.push({
          level: 'error',
          deviceId: b.id,
          ifaceName: ifB.name,
          title: `${b.name} (${shortenIfName(ifB.name)}) is shutdown`,
          detail: `Port ${ifB.name} connecting to ${a.name} is administratively down.`,
          cliFix: `int ${shortenIfName(ifB.name)} -> no shutdown`
        });
      }

      if (a.type === 'router' && !ifA.ip && !Object.values(a.interfaces).some((s) => s.parentIf === ifA.name && s.ip)) {
        issues.push({
          level: 'warn',
          deviceId: a.id,
          ifaceName: ifA.name,
          title: `${a.name} (${shortenIfName(ifA.name)}) has no IP`,
          detail: `Connected router interface needs an IP address or dot1Q subinterfaces.`,
          cliFix: `int ${shortenIfName(ifA.name)} -> ip add <ip> <mask>`
        });
      }
      if (b.type === 'router' && !ifB.ip && !Object.values(b.interfaces).some((s) => s.parentIf === ifB.name && s.ip)) {
        issues.push({
          level: 'warn',
          deviceId: b.id,
          ifaceName: ifB.name,
          title: `${b.name} (${shortenIfName(ifB.name)}) has no IP`,
          detail: `Connected router interface needs an IP address or dot1Q subinterfaces.`,
          cliFix: `int ${shortenIfName(ifB.name)} -> ip add <ip> <mask>`
        });
      }

      // Check Switch-to-Router trunk requirement when subinterfaces exist
      if (isSwitchType(a.type) && b.type === 'router' && Object.values(b.interfaces).some((s) => s.parentIf === ifB.name && s.encapVlan) && ifA.mode !== 'trunk') {
        issues.push({
          level: 'error',
          deviceId: a.id,
          ifaceName: ifA.name,
          title: `${a.name} (${shortenIfName(ifA.name)}) needs Trunk mode`,
          detail: `${b.name} uses dot1Q subinterfaces on ${shortenIfName(ifB.name)}, so switch port must be Trunk.`,
          cliFix: `int ${shortenIfName(ifA.name)} -> switchport mode trunk`
        });
      }
      if (isSwitchType(b.type) && a.type === 'router' && Object.values(a.interfaces).some((s) => s.parentIf === ifA.name && s.encapVlan) && ifB.mode !== 'trunk') {
        issues.push({
          level: 'error',
          deviceId: b.id,
          ifaceName: ifB.name,
          title: `${b.name} (${shortenIfName(ifB.name)}) needs Trunk mode`,
          detail: `${a.name} uses dot1Q subinterfaces on ${shortenIfName(ifA.name)}, so switch port must be Trunk.`,
          cliFix: `int ${shortenIfName(ifB.name)} -> switchport mode trunk`
        });
      }
    }

    // 2. Check Duplicate IPs, Missing End-Device IPs & Subnet vs Gateway Mismatches
    for (const dev of net.devices) {
      const links = getDeviceLinks(net, dev.id);
      if (links.length === 0 && net.devices.length > 1) {
        issues.push({
          level: 'warn',
          deviceId: dev.id,
          title: `${dev.name} is disconnected`,
          detail: `Connect ${dev.name} with a cable so it can communicate.`,
          cliFix: 'Use Connect tool'
        });
      }

      for (const iface of Object.values(dev.interfaces)) {
        if (isValidIp(iface.ip)) {
          if (ipOwners.has(iface.ip)) {
            const first = ipOwners.get(iface.ip);
            issues.push({
              level: 'error',
              deviceId: dev.id,
              title: `Duplicate IP Conflict: ${iface.ip}`,
              detail: `${dev.name} and ${first} share the exact same IP ${iface.ip}.`,
              cliFix: 'Assign unique host IP'
            });
          } else {
            ipOwners.set(iface.ip, dev.name);
          }
        }
      }

      if (isEndDeviceType(dev.type) && links.length > 0) {
        const fe = dev.interfaces.FastEthernet0;
        if (!fe || !isValidIp(fe.ip)) {
          issues.push({
            level: 'error',
            deviceId: dev.id,
            title: `${dev.name} has no IP address`,
            detail: `Open ${dev.name} -> IP Config or click Auto-Suggest IP.`,
            cliFix: 'Desktop -> IP Config -> Auto'
          });
        } else {
          if (fe.gateway && !sameSubnet(fe.ip, fe.mask || '255.255.255.0', fe.gateway)) {
            issues.push({
              level: 'error',
              deviceId: dev.id,
              title: `${dev.name} Gateway subnet mismatch`,
              detail: `IP ${fe.ip}/${maskToPrefix(fe.mask)} is not in Default Gateway ${fe.gateway}'s subnet.`,
              cliFix: `Fix IP/Gateway in ${dev.name}`
            });
          } else if (hasRouters && !fe.gateway) {
            issues.push({
              level: 'error',
              deviceId: dev.id,
              title: `${dev.name} is missing Default Gateway`,
              detail: `Without a Default Gateway, ${dev.name} cannot reach other subnets/routers.`,
              cliFix: 'Set Gateway in IP Config'
            });
          }
        }
      }
    }

    // 3. Check Multi-Router missing remote subnet routes
    const routers = net.devices.filter((d) => d.type === 'router' || (d.type === 'l3switch' && d.ipRouting));
    if (routers.length >= 2) {
      const endSubnets = new Map();
      for (const dev of net.devices) {
        if (!isEndDeviceType(dev.type)) continue;
        const fe = dev.interfaces.FastEthernet0;
        if (fe && isValidIp(fe.ip) && isValidMask(fe.mask)) {
          endSubnets.set(`${netAddress(fe.ip, fe.mask)}/${maskToPrefix(fe.mask)}`, { sampleIp: fe.ip, net: netAddress(fe.ip, fe.mask), mask: fe.mask });
        }
      }
      for (const r of routers) {
        const table = getEffectiveRoutes(net, r);
        for (const [cidr, info] of endSubnets.entries()) {
          if (!matchRoute(table, info.sampleIp)) {
            issues.push({
              level: 'warn',
              deviceId: r.id,
              title: `${r.name} has no route to ${cidr}`,
              detail: `Router ${r.name} cannot forward packets to ${cidr}. Add a static route or enable RIP.`,
              cliFix: `ip route ${info.net} ${info.mask} <next-hop>`
            });
          }
        }
      }
    }

    return issues;
  }

  function pingAllPairs(net) {
    const endHosts = net.devices.filter(
      (d) => isEndDeviceType(d.type) && d.interfaces.FastEthernet0 && isValidIp(d.interfaces.FastEthernet0.ip)
    );
    let total = 0;
    let passed = 0;
    const failures = [];
    for (let i = 0; i < endHosts.length; i++) {
      for (let j = i + 1; j < endHosts.length; j++) {
        total++;
        const a = endHosts[i];
        const b = endHosts[j];
        const res = simulatePing(net, a.id, b.id);
        if (res.ok) passed++;
        else failures.push({ source: a.name, target: b.name, error: res.error });
      }
    }
    return { total, passed, failed: total - passed, failures };
  }

  function getIosCompletions(net, devId, partialInput) {
    const dev = getDevice(net, devId);
    if (!dev) return [];
    const trimmedLeft = String(partialInput || '').replace(/^\s+/, '');
    const endsWithSpace = /\s$/.test(trimmedLeft);
    const parts = trimmedLeft ? trimmedLeft.trim().split(/\s+/) : [];
    const mode = dev.cli.mode;

    const modeCommands = {
      user: ['enable', 'show ip interface brief', 'show version', 'show arp', 'show cdp neighbors', 'ping ', 'exit'],
      priv: ['configure terminal', 'show running-config', 'show ip interface brief', 'show vlan brief', 'show ip route', 'show interfaces trunk', 'show mac address-table', 'show arp', 'show cdp neighbors', 'write memory', 'ping ', 'disable'],
      config: ['hostname ', 'interface ', 'interface range ', 'vlan ', 'ip route ', 'ip routing', 'ip dhcp pool ', 'ip dhcp excluded-address ', 'router rip', 'do show ip interface brief', 'end', 'exit'],
      'config-if': ['ip address ', 'no shutdown', 'shutdown', 'encapsulation dot1Q ', 'switchport mode access', 'switchport mode trunk', 'switchport access vlan ', 'switchport trunk allowed vlan ', 'no switchport', 'description ', 'exit', 'end'],
      'config-vlan': ['name ', 'exit', 'end'],
      'config-router': ['version 2', 'network ', 'no auto-summary', 'exit', 'end'],
      'config-dhcp': ['network ', 'default-router ', 'dns-server ', 'exit', 'end']
    };

    // Context-aware interface completion (`int g` -> `interface GigabitEthernet0/0`)
    if (mode === 'config' && parts.length >= 1 && 'interface'.startsWith(parts[0].toLowerCase()) && (parts.length >= 2 || endsWithSpace)) {
      const q = (parts[1] || '').toLowerCase();
      return Object.keys(dev.interfaces)
        .filter((n) => !n.toLowerCase().includes('undefined') && (!q || n.toLowerCase().startsWith(q) || shortenIfName(n).toLowerCase().startsWith(q)))
        .slice(0, 6)
        .map((n) => `interface ${n}`);
    }

    const pool = modeCommands[mode] || modeCommands.user;
    if (!trimmedLeft) return pool.slice(0, 6);
    const qLower = trimmedLeft.toLowerCase();
    return pool.filter((cmd) => cmd.toLowerCase().startsWith(qLower)).slice(0, 6);
  }

  return {
    DEVICE_CATALOG,
    CABLE_TYPES,
    isValidIp,
    isValidMask,
    ipToInt,
    intToIp,
    shortenIfName,
    isLinkPhysicallyUp,
    createNetwork,
    addDevice,
    getDevice,
    connectDevices,
    removeLink,
    removeDevice,
    getEffectiveRoutes,
    simulatePing,
    requestDhcpLease,
    diagnoseNetwork,
    autoSuggestIpForDevice,
    pingAllPairs,
    getIosCompletions,
    execEndDeviceCommand,
    execIOSCommand,
    getCliPrompt,
    loadPresetLab
  };
});
