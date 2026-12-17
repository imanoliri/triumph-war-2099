'use strict';
// Concept A Orbital Sector Star-Map Landing Page, Planet Hubs & Per-Mission Main Menus.
window.TriumphCampaignMenu = (() => {
  const STORAGE_KEY = 'triumph_completed_missions_v1';
  let activeSyncMissionSelect = null;
  let activeMenuController = null;
  const CUSTOM_ENEMY_NAMES = Object.freeze({
    'brace-beetle': 'Brace Beetle (Frontal Shield)',
    'signal-moth': 'Signal Moth (Pack Coordinator)',
    'siege-spitter': 'Siege Spitter (Artillery Glob)',
    'tether-hunter': 'Tether Hunter (Snare Lash)',
    'brood-courier': 'Brood Courier (Pad Runner)',
    'echo-decoy': 'Echo Decoy (Hologram Split)'
  });

  function loadCompleted() {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr.map(String) : []);
    } catch {
      return new Set();
    }
  }

  function saveCompleted(set) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
      }
    } catch {
      // Ignore storage failures under restrictive privacy settings.
    }
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'className') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k === 'html') node.innerHTML = v;
      else if (k === 'style') node.style.cssText = v;
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
      else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : String(v));
    }
    for (const child of children) {
      if (child !== null && child !== undefined) node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    }
    return node;
  }

  function threatMeter(level) {
    const boxes = [];
    for (let i = 1; i <= 5; i++) {
      boxes.push(el('span', { className: i <= level ? 'cm-pip cm-pip-on' : 'cm-pip' }));
    }
    return el('div', { className: 'cm-threat', 'aria-label': `Threat ${level} of 5` }, boxes);
  }

  function formatUnitName(type) {
    return String(type).replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  function buildDemoWrap(unitId, titleText = null) {
    const demos = window.TriumphUnitDemos;
    if (!demos?.hasDemo?.(unitId)) return null;
    const canvas = el('canvas', {
      className: 'cm-demo-canvas',
      width: '288',
      height: '128',
      'data-demo-unit': unitId,
      'aria-label': `${titleText || unitId} combat demo`
    });
    const wrap = el('div', { className: 'cm-demo-wrap' }, [
      el('div', { className: 'cm-demo-head' }, [
        el('span', {
          className: 'cm-demo-label',
          text: titleText ? `${titleText} · LIVE COMBAT DEMO · CLICK TO PAUSE` : 'LIVE COMBAT DEMO · CLICK TO PAUSE'
        })
      ]),
      canvas
    ]);
    demos.mount(canvas, unitId);
    return wrap;
  }

  function buildTrooperCard(trooper, badgeText, isVeteranActive = false) {
    return el('article', {
      className: `cm-trooper-card ${isVeteranActive ? 'cm-trooper-card-vet' : ''}`,
      'data-trooper-id': trooper.id
    }, [
      el('div', { className: 'cm-trooper-art-wrap' }, [
        el('img', {
          className: 'cm-trooper-art',
          src: trooper.image,
          alt: `${trooper.name} portrait`,
          loading: 'lazy'
        }),
        el('span', { className: 'cm-new-badge', text: badgeText }),
        trooper.mk2 ? el('span', { className: 'cm-mk2-badge', text: isVeteranActive ? 'MK-II (Q) READY' : 'MK-II (Q)' }) : null
      ]),
      el('div', { className: 'cm-trooper-body' }, [
        el('div', { className: 'cm-trooper-head' }, [
          el('h4', { text: trooper.name }),
          el('span', { className: 'cm-trooper-role', text: trooper.role })
        ]),
        el('div', { className: 'cm-stat-row' }, [
          el('span', { className: 'cm-stat-pill', text: `HP ${trooper.hp}` }),
          el('span', { className: 'cm-stat-pill', text: `RNG ${trooper.range}` }),
          el('span', { className: 'cm-stat-pill', text: `DMG ${trooper.damage}` }),
          el('span', { className: 'cm-stat-pill', text: `RATE ${trooper.cadence}` })
        ]),
        el('p', { className: 'cm-trooper-summary', text: trooper.summary }),
        buildDemoWrap(trooper.id),
        trooper.mk2 ? el('div', { className: 'cm-trooper-mk2', text: trooper.mk2 }) : null
      ])
    ]);
  }

  function buildEnemyCard(enemy) {
    return el('article', {
      className: 'cm-trooper-card cm-enemy-card',
      'data-enemy-id': enemy.id
    }, [
      el('div', { className: 'cm-trooper-art-wrap' }, [
        el('img', {
          className: 'cm-trooper-art',
          src: enemy.image,
          alt: `${enemy.name} portrait`,
          loading: 'lazy'
        }),
        el('span', { className: 'cm-enemy-badge', text: `THREAT · ${enemy.threat}` })
      ]),
      el('div', { className: 'cm-trooper-body' }, [
        el('div', { className: 'cm-trooper-head' }, [
          el('h4', { text: enemy.name }),
          el('span', { className: 'cm-trooper-role cm-enemy-role', text: enemy.role })
        ]),
        el('div', { className: 'cm-stat-row' }, [
          el('span', { className: 'cm-stat-pill', text: `HP ${enemy.hp}` }),
          el('span', { className: 'cm-stat-pill', text: `RNG ${enemy.range}` }),
          el('span', { className: 'cm-stat-pill', text: `DMG ${enemy.damage}` }),
          el('span', { className: 'cm-stat-pill', text: `RATE ${enemy.cadence}` })
        ]),
        el('p', { className: 'cm-trooper-summary', text: enemy.summary }),
        buildDemoWrap(enemy.id),
        el('div', { className: 'cm-counterplay cm-enemy-counterplay', text: `COUNTERPLAY: ${enemy.counterplay}` })
      ])
    ]);
  }

  function buildStripPreviewController() {
    let activeId = null;
    const buttons = [];
    const preview = el('div', { className: 'cm-strip-preview' });
    preview.hidden = true;
    function toggle(unitId, label, btn) {
      const same = activeId === unitId && !preview.hidden;
      window.TriumphUnitDemos?.unmountAll?.(preview);
      preview.innerHTML = '';
      for (const b of buttons) {
        b.setAttribute?.('aria-pressed', 'false');
        b.className = b.className.replace(/\s*cm-mini-active\b/g, '');
      }
      if (same) {
        activeId = null;
        preview.hidden = true;
        return;
      }
      activeId = unitId;
      btn.setAttribute?.('aria-pressed', 'true');
      btn.className = `${btn.className} cm-mini-active`.trim();
      const panel = buildDemoWrap(unitId, label);
      if (panel) {
        preview.appendChild(panel);
        preview.hidden = false;
      }
    }
    return { buttons, preview, toggle };
  }

  function buildCoreStrip(coreTroopers, labelText = 'SHARED FORCES') {
    if (!coreTroopers?.length) return null;
    const ctrl = buildStripPreviewController();
    const strip = el('div', { className: 'cm-core-strip' }, coreTroopers.map(t => {
      const btn = el('button', {
        type: 'button',
        className: 'cm-core-mini',
        'data-trooper-id': t.id,
        'aria-pressed': 'false',
        title: `Preview ${t.name} combat demo`,
        onClick: () => ctrl.toggle(t.id, t.name.toUpperCase(), btn)
      }, [
        el('img', { className: 'cm-core-art', src: t.image, alt: `${t.name} portrait`, loading: 'lazy' }),
        el('div', { className: 'cm-core-info' }, [
          el('strong', { text: t.name }),
          el('small', { text: `${t.role} · ${t.hp} · ▶` })
        ])
      ]);
      ctrl.buttons.push(btn);
      return btn;
    }));
    return el('div', { className: 'cm-core-section' }, [
      el('span', { className: 'cm-kv-label', text: `${labelText} (CLICK TO PREVIEW DEMO)` }),
      strip,
      ctrl.preview
    ]);
  }

  function triggerControl(node) {
    if (!node) return;
    if (typeof node.click === 'function') node.click();
    else if (typeof node.onclick === 'function') node.onclick();
  }

  function renderRadarCanvas(canvas, theme) {
    if (!canvas || typeof canvas.getContext !== 'function') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = 256;
    const H = 192;
    ctx.fillStyle = '#09100b';
    ctx.fillRect(0, 0, W, H);

    let maskB64 = null;
    let custom = null;
    const origMaps = window.ORIGINAL?.maps || [];
    if (theme.kind === 'custom') {
      custom = window.TriumphCustomMissions?.get(theme.id) || null;
      if (custom?.terrainId && window.TriumphTerrains?.[custom.terrainId]?.mask) {
        maskB64 = window.TriumphTerrains[custom.terrainId].mask;
      } else if (typeof custom?.baseMapIndex === 'number') {
        const mapped = origMaps.find(m => m && m.index === custom.baseMapIndex);
        if (mapped?.mask) maskB64 = mapped.mask;
      }
    } else {
      const m = origMaps[theme.level];
      if (m?.mask) maskB64 = m.mask;
    }

    if (maskB64 && typeof atob === 'function') {
      try {
        const raw = atob(maskB64);
        const step = 4;
        ctx.fillStyle = theme.accentSoft || 'rgba(118,214,102,0.22)';
        for (let py = 32; py < 768; py += step) {
          for (let px = 0; px < 1024; px += step) {
            const idx = py * 1024 + px;
            const blocked = (raw.charCodeAt(idx >> 3) >> (idx & 7)) & 1;
            if (!blocked) {
              ctx.fillRect(Math.floor(px / 4), Math.floor(py / 4), 1, 1);
            }
          }
        }
      } catch {
        // Fallback grid below if decode fails.
      }
    }

    ctx.strokeStyle = 'rgba(130, 175, 115, 0.16)';
    ctx.lineWidth = 1;
    for (let x = 32; x < W; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 24; y < H; y += 24) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    const plot = (pt, color, r = 3) => {
      if (!pt) return;
      const x = Array.isArray(pt) ? pt[0] : pt.x;
      const y = Array.isArray(pt) ? pt[1] : pt.y;
      if (typeof x !== 'number' || typeof y !== 'number') return;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x / 4, y / 4, r, 0, Math.PI * 2);
      ctx.fill();
    };

    if (custom) {
      for (const n of custom.nests || []) plot(n, '#f5a641', 2.8);
      for (const t of custom.terminals || []) plot(t, '#59e5ff', 3);
      for (const h of custom.commanders || []) plot(h, '#7ef569', 2.4);
      if (custom.objective?.rescueCrawlers) plot(custom.objective.rescueCrawlers, '#59e5ff', 4);
      if (custom.objective?.rescueSoldiers?.extraction) plot(custom.objective.rescueSoldiers.extraction, '#59e5ff', 4);
      if (custom.objective?.extractLivingGroundHumans) plot(custom.objective.extractLivingGroundHumans, '#59e5ff', 4);
      if (custom.boss) plot(custom.boss, '#ff4d4d', 4.5);
    } else if (origMaps[theme.level]?.instances) {
      for (const inst of origMaps[theme.level].instances) {
        if (!(inst.x > 10 && inst.x < 1015 && inst.y > 35 && inst.y < 756)) continue;
        if (inst.object === 74) plot(inst, '#f5a641', 2.6);
        else if ([257, 253, 436, 543, 544, 549, 550].includes(inst.object)) plot(inst, '#59e5ff', 2.8);
        else if (inst.object === 99) plot(inst, '#cf7dff', 4);
        else if ([51, 91, 100, 101, 52, 460, 532].includes(inst.object)) plot(inst, '#7ef569', 2.2);
      }
    }

    ctx.strokeStyle = theme.accent || '#75d24c';
    ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
  }

  function init(options = {}) {
    const data = window.TriumphCampaignMenuData;
    const shell = document.querySelector('#campaign-shell');
    if (!data || !shell) return null;

    const missionSelect = document.querySelector('#mission');
    const difficultySelect = document.querySelector('#difficulty');
    const startBtn = document.querySelector('#start');
    const resetBtn = document.querySelector('#reset');
    const unitsBtn = document.querySelector('#units');
    const optionsBtn = document.querySelector('#options');
    const openMenuBtn = document.querySelector('#open-menu');
    const gameCanvas = document.querySelector('#game');
    const victoryModalEl = document.querySelector('#victory-modal');

    const completed = loadCompleted();
    const state = {
      view: 'starmap',
      selectedPlanetId: 'khora-prime',
      selectedMissionId: '0',
      hasDeployed: false
    };
    let activeMissionId = String(missionSelect?.value && missionSelect.value !== '__switch_planet__' ? missionSelect.value : '0');
    let shownVictoryToken = null;
    let dismissedVictoryToken = null;

    function syncMissionSelect(missionId) {
      const id = String(missionId ?? activeMissionId ?? state.selectedMissionId ?? '0');
      if (id === '__switch_planet__') return null;
      const planet = data.getPlanetForMission(id);
      activeMissionId = id;
      if (openMenuBtn) {
        openMenuBtn.title = `Exit mission to Planetary Star-Map & Planets (${planet.name})`;
      }
      if (missionSelect && typeof missionSelect.appendChild === 'function' && typeof document?.createElement === 'function') {
        missionSelect.innerHTML = '';
        const planetGroup = el('optgroup', {
          label: `${planet.name} · ${planet.biomeLabel}`
        }, planet.missions.map(mid => {
          const theme = buildThemeForMission(mid);
          const tag = theme.boss ? ' [Boss]' : theme.veterans?.length ? ' [Mk-II]' : '';
          return el('option', {
            value: String(mid),
            text: `${theme.code}. ${theme.title}${tag}`,
            selected: String(mid) === id
          });
        }));
        const switchGroup = el('optgroup', { label: 'Switch planet' }, [
          el('option', { value: '__switch_planet__', text: 'Change planet (Star-Map)…' })
        ]);
        missionSelect.appendChild(planetGroup);
        missionSelect.appendChild(switchGroup);
        missionSelect.value = id;
      }
      return planet;
    }
    activeSyncMissionSelect = syncMissionSelect;

    function markVictory(missionId) {
      if (!missionId && missionId !== 0) return;
      completed.add(String(missionId));
      saveCompleted(completed);
    }

    function currentDiffValue() {
      return difficultySelect?.value || 'normal';
    }

    function setDiffValue(val) {
      if (!difficultySelect || difficultySelect.value === val) return;
      difficultySelect.value = val;
      difficultySelect.onchange?.({ target: difficultySelect });
    }

    function getOriginalBrief(level) {
      const m = window.ORIGINAL?.maps?.[level];
      if (!m?.briefing) return window.triumph?.missions?.[level]?.brief || '';
      return m.briefing.filter(t => !t.startsWith('GOOD')).join(' ');
    }

    function planetCompletedCount(planet) {
      return planet.missions.filter(id => completed.has(String(id))).length;
    }

    function buildHeader(subtitleText, rightControls = []) {
      const diffSelect = el('select', { className: 'cm-select', 'aria-label': 'Campaign difficulty' }, [
        ['veryeasy', 'Very easy'],
        ['easy', 'Easy'],
        ['normal', 'Normal'],
        ['hard', 'Hard'],
        ['veryhard', 'Very hard']
      ].map(([v, label]) => el('option', { value: v, text: label, selected: currentDiffValue() === v })));
      diffSelect.addEventListener('change', () => {
        setDiffValue(diffSelect.value);
        render();
      });

      const controls = [
        el('label', { className: 'cm-inline-label' }, [
          el('span', { text: 'DIFFICULTY' }),
          diffSelect
        ]),
        el('button', { type: 'button', className: 'cm-btn', text: 'UNITS', onClick: () => triggerControl(unitsBtn) }),
        el('button', { type: 'button', className: 'cm-btn', text: 'CONTROLS / AUDIO', onClick: () => triggerControl(optionsBtn) }),
        ...rightControls
      ];

      if (state.hasDeployed) {
        controls.push(el('button', {
          type: 'button',
          className: 'cm-btn cm-btn-ghost',
          text: 'RETURN TO BATTLE',
          onClick: () => close()
        }));
      }

      return el('header', { className: 'cm-topbar' }, [
        el('div', { className: 'cm-brand' }, [
          el('h1', { className: 'cm-title', text: 'TRIUMPH! WAR 2099' }),
          el('p', { className: 'cm-subtitle', text: subtitleText })
        ]),
        el('div', { className: 'cm-top-actions' }, controls)
      ]);
    }

    function buildPrimaryActionBar({ contextLabel, selectionTitle, actionId, actionText, accent, onAction, secondaryActions = [] }) {
      const primaryCta = el('button', {
        type: 'button',
        className: 'cm-btn cm-btn-primary cm-primary-cta',
        'data-action': actionId,
        text: actionText,
        onClick: onAction
      });
      return el('div', {
        className: 'cm-primary-bar',
        style: accent ? `--mission-accent:${accent}` : ''
      }, [
        el('div', { className: 'cm-primary-bar-info' }, [
          el('span', { className: 'cm-eyebrow', text: contextLabel }),
          el('strong', { className: 'cm-primary-title', text: selectionTitle })
        ]),
        el('div', { className: 'cm-primary-bar-actions' }, [
          ...secondaryActions,
          primaryCta
        ])
      ]);
    }

    function orbCoordinates(planet) {
      if (planet.orbitRing === 'center') return { x: 50, y: 50, size: 76 };
      const rad = (planet.angleDeg * Math.PI) / 180;
      const rx = planet.orbitRing === 'inner' ? 23.5 : 39.5;
      const ry = planet.orbitRing === 'inner' ? 23.5 : 37.5;
      return {
        x: 50 + Math.cos(rad) * rx,
        y: 50 + Math.sin(rad) * ry,
        size: planet.orbitRing === 'inner' ? 46 : 42
      };
    }

    function renderStarMap() {
      const planet = data.getPlanet(state.selectedPlanetId);
      const done = planetCompletedCount(planet);
      const header = buildHeader('PLANETARY COMMAND ATLAS · SELECT THEATER OF OPERATIONS');

      const mapBox = el('div', { className: 'cm-starmap-canvas' });
      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('class', 'cm-orbit-svg');
      svg.setAttribute('aria-hidden', 'true');

      for (const [rx, ry] of [[23.5, 23.5], [39.5, 37.5]]) {
        const ring = document.createElementNS(svgNS, 'ellipse');
        ring.setAttribute('cx', '50');
        ring.setAttribute('cy', '50');
        ring.setAttribute('rx', String(rx));
        ring.setAttribute('ry', String(ry));
        ring.setAttribute('class', 'cm-orbit-ring');
        svg.appendChild(ring);
      }

      for (const p of data.PLANETS) {
        if (p.id === 'khora-prime') continue;
        const pt = orbCoordinates(p);
        const line = document.createElementNS(svgNS, 'line');
        line.setAttribute('x1', '50');
        line.setAttribute('y1', '50');
        line.setAttribute('x2', String(pt.x));
        line.setAttribute('y2', String(pt.y));
        line.setAttribute('class', p.id === planet.id ? 'cm-lane cm-lane-active' : 'cm-lane');
        svg.appendChild(line);
      }
      mapBox.appendChild(svg);

      for (const p of data.PLANETS) {
        const pt = orbCoordinates(p);
        const active = p.id === planet.id;
        const pDone = planetCompletedCount(p);
        const btn = el('button', {
          type: 'button',
          className: `cm-orb ${p.orbitRing === 'center' ? 'cm-orb-center' : ''} ${active ? 'cm-orb-selected' : ''}`,
          style: `left:${pt.x}%;top:${pt.y}%;--orb-accent:${p.accent};--orb-size:${pt.size}px`,
          'data-planet-id': p.id,
          title: `${p.name} · ${p.biomeLabel}`,
          onClick: () => {
            if (state.selectedPlanetId === p.id && p.orbitRing !== 'center') {
              openPlanet(p.id);
              return;
            }
            state.selectedPlanetId = p.id;
            render();
          },
          onDblClick: () => openPlanet(p.id)
        }, [
          el('span', {
            className: 'cm-orb-sphere',
            style: `background-image:url('${p.art}')`
          }),
          el('span', { className: 'cm-orb-label' }, [
            el('strong', { text: p.name.toUpperCase() }),
            el('small', { text: p.id === 'khora-prime' ? `ORIGINAL · 9 + 2 (${pDone}/${p.missions.length})` : `${p.biomeLabel} (${pDone}/${p.missions.length})` })
          ])
        ]);
        mapBox.appendChild(btn);
      }

      const quickStrip = el('div', { className: 'cm-quick-strip', role: 'list' }, data.PLANETS.map(p =>
        el('button', {
          type: 'button',
          className: p.id === planet.id ? 'cm-chip cm-chip-active' : 'cm-chip',
          style: `--chip-accent:${p.accent}`,
          onClick: () => {
            state.selectedPlanetId = p.id;
            render();
          }
        }, [el('span', { text: p.name })])
      ));

      const planetTroopers = data.getPlanetTroopers(planet.id);
      const starmapSpecialists = el('div', { className: 'cm-starmap-specialists' }, planetTroopers.specialists.map(sp =>
        el('div', { className: 'cm-thumb-card', 'data-trooper-id': sp.id }, [
          el('img', { className: 'cm-thumb-art', src: sp.image, alt: `${sp.name} portrait`, loading: 'lazy' }),
          el('div', { className: 'cm-thumb-meta' }, [
            el('div', { className: 'cm-thumb-top' }, [
              el('strong', { text: sp.name }),
              el('span', { className: 'cm-new-badge', text: planet.id === 'khora-prime' ? 'NEW · DESERT' : 'NEW' })
            ]),
            el('span', { className: 'cm-thumb-role', text: sp.role })
          ])
        ])
      ));

      const planetEnemies = data.getPlanetEnemies(planet.id);
      const starmapEnemies = el('div', { className: 'cm-starmap-enemies' }, planetEnemies.map(en =>
        el('div', { className: 'cm-thumb-card cm-thumb-card-enemy', 'data-enemy-id': en.id }, [
          el('img', { className: 'cm-thumb-art', src: en.image, alt: `${en.name} portrait`, loading: 'lazy' }),
          el('div', { className: 'cm-thumb-meta' }, [
            el('div', { className: 'cm-thumb-top' }, [
              el('strong', { text: en.name }),
              el('span', { className: 'cm-enemy-thumb-badge', text: en.threat })
            ]),
            el('span', { className: 'cm-thumb-role cm-enemy-role', text: en.role })
          ])
        ])
      ));

      const intelPanel = el('aside', {
        className: 'cm-intel-panel',
        style: `--mission-accent:${planet.accent}`
      }, [
        el('div', { className: 'cm-intel-head' }, [
          el('div', {}, [
            el('span', { className: 'cm-eyebrow', text: planet.classification }),
            el('h2', { text: planet.name.toUpperCase() }),
            el('p', { className: 'cm-muted', text: `${planet.biomeLabel} · ${planet.subtitle}` })
          ]),
          el('span', { className: 'cm-badge', text: `${done}/${planet.missions.length} CLEAR` })
        ]),
        el('div', { className: 'cm-hero-frame' }, [
          el('img', { src: planet.art, alt: `${planet.name} key art` })
        ]),
        el('p', { className: 'cm-desc', text: planet.description }),
        el('div', { className: 'cm-kv' }, [
          el('span', { text: 'THREAT RATING' }),
          threatMeter(planet.threat)
        ]),
        el('div', { className: 'cm-kv-col' }, [
          el('span', { className: 'cm-kv-label', text: 'NEW ON THIS PLANET' }),
          starmapSpecialists
        ]),
        planetEnemies.length ? el('div', { className: 'cm-kv-col' }, [
          el('span', { className: 'cm-kv-label', text: 'HOSTILE BUGS ON THIS PLANET' }),
          starmapEnemies
        ]) : null,
        el('div', { className: 'cm-kv-col' }, [
          el('span', { className: 'cm-kv-label', text: 'STANDARD FORCES' }),
          el('div', { className: 'cm-pill-row' }, planetTroopers.core.map(c => el('span', { className: 'cm-pill', text: c.name })))
        ])
      ]);

      const primaryBar = buildPrimaryActionBar({
        contextLabel: `SELECTED PLANET · ${planet.missions.length} MISSIONS`,
        selectionTitle: `${planet.name.toUpperCase()} · ${planet.biomeLabel}`,
        actionId: 'enter-planet',
        actionText: 'Continue to Planet →',
        accent: planet.accent,
        onAction: () => openPlanet(planet.id)
      });

      return el('div', { className: 'cm-frame' }, [
        header,
        primaryBar,
        quickStrip,
        el('div', { className: 'cm-starmap-grid' }, [
          el('div', { className: 'cm-starmap-left' }, [mapBox]),
          intelPanel
        ])
      ]);
    }

    function buildThemeForMission(id) {
      const mNum = Number(id);
      const isOrig = Number.isInteger(mNum) && String(mNum) === String(id);
      return data.getMissionTheme(id, isOrig
        ? { originalBrief: getOriginalBrief(mNum), baseMapIndex: window.ORIGINAL?.maps?.[mNum]?.index }
        : {});
    }

    function buildDossierOverview({ scope, planet, troopers, coreTroopers, veterans, enemies, hasMissionSpecificEnemies, isCoreFallback }) {
      const summaryBar = el('div', { className: 'cm-dossier-summary' }, [
        el('span', {
          className: 'cm-kv-label',
          text: scope === 'planet' ? `${planet.name.toUpperCase()} FORCE & THREAT DOSSIER` : 'MISSION FORCE & THREAT DOSSIER'
        }),
        el('div', { className: 'cm-pill-row' }, [
          el('span', { className: 'cm-pill cm-pill-accent', text: `ALLIED TROOPERS (${troopers.length})` }),
          el('span', { className: 'cm-pill cm-pill-warn', text: `HOSTILE BUGS (${enemies.length})` })
        ])
      ]);

      const alliedCards = troopers.map(t => {
        const isVet = Boolean(scope === 'mission' && veterans?.has?.(t.id));
        const badge = scope === 'planet'
          ? (planet.id === 'khora-prime' ? 'SPECIALIST' : `NEW ON ${planet.name.toUpperCase()}`)
          : isCoreFallback
            ? 'CORE SQUAD'
            : (planet.id === 'khora-prime' && !isVet ? 'NEW · DESERT' : `NEW · ${planet.name.toUpperCase()}`);
        return buildTrooperCard(t, badge, isVet);
      });

      const alliedSection = el('section', {
        className: 'cm-dossier-section cm-allied-dossiers',
        style: `--mission-accent:${planet.accent}`
      }, [
        el('div', { className: 'cm-section-head' }, [
          el('span', {
            className: 'cm-kv-label',
            text: scope === 'planet' ? 'ALLIED TROOPERS · PLANET SPECIALIST DOSSIERS' : 'ALLIED TROOPERS · MISSION SQUAD DOSSIERS'
          }),
          el('span', {
            className: 'cm-muted',
            text: scope === 'planet'
              ? `${troopers.length} specialist${troopers.length === 1 ? '' : 's'} deployed`
              : (isCoreFallback ? 'Standard colonial strike squad' : 'Active theater specialists & Mk-II loadout')
          })
        ]),
        el('div', { className: 'cm-trooper-grid' }, alliedCards),
        !isCoreFallback && coreTroopers?.length
          ? buildCoreStrip(coreTroopers, scope === 'planet' ? 'SHARED FORCES' : 'SHARED FORCES IN MISSION')
          : null
      ]);

      const enemySection = enemies?.length
        ? el('section', {
          className: 'cm-dossier-section cm-enemy-dossiers',
          style: `--mission-accent:${planet.accent}`
        }, [
          el('div', { className: 'cm-section-head' }, [
            el('span', {
              className: 'cm-kv-label',
              text: scope === 'planet'
                ? 'HOSTILE BUGS ON THIS PLANET · FIELD DOSSIER'
                : (hasMissionSpecificEnemies ? 'HOSTILE BUGS · NEW ENEMY TYPES' : 'HOSTILE BUGS · REGIONAL ENEMY TYPES')
            }),
            el('span', {
              className: 'cm-muted',
              text: scope === 'planet'
                ? `${enemies.length} hostile bug type${enemies.length === 1 ? '' : 's'} tracked`
                : `${enemies.length} ${hasMissionSpecificEnemies ? 'active' : 'regional'} hostile bug signature${enemies.length === 1 ? '' : 's'}`
            })
          ]),
          el('div', { className: 'cm-trooper-grid cm-enemy-grid' }, enemies.map(e => buildEnemyCard(e)))
        ])
        : null;

      return el('div', { className: 'cm-dossier-overview', style: `--mission-accent:${planet.accent}` }, [
        summaryBar,
        alliedSection,
        enemySection
      ]);
    }

    function renderPlanetHub() {
      const planet = data.getPlanet(state.selectedPlanetId);
      if (!planet.missions.includes(state.selectedMissionId)) {
        state.selectedMissionId = planet.missions[0];
      }
      const done = planetCompletedCount(planet);
      const header = buildHeader(`${planet.name.toUpperCase()} // ${planet.biomeLabel.toUpperCase()} CAMPAIGN HUB`, [
        el('button', {
          type: 'button',
          className: 'cm-btn',
          text: '← STAR-MAP',
          onClick: () => openStarMap()
        })
      ]);

      const planetTroopers = data.getPlanetTroopers(planet.id);
      const leftCol = el('div', { className: 'cm-hub-hero', style: `--mission-accent:${planet.accent}` }, [
        el('div', { className: 'cm-hero-frame cm-hero-tall' }, [
          el('img', { src: planet.art, alt: `${planet.name} key art` }),
          el('div', { className: 'cm-hero-caption' }, [
            el('span', { className: 'cm-eyebrow', text: planet.classification }),
            el('h2', { text: planet.name.toUpperCase() }),
            el('span', { className: 'cm-badge', text: `${planet.missions.length} OPERATIONS · ${done} CLEARED` })
          ])
        ]),
        el('p', { className: 'cm-desc', text: planet.description })
      ]);

      const missionCards = planet.missions.map(mid => {
        const theme = buildThemeForMission(mid);
        const isSel = String(mid) === String(state.selectedMissionId);
        const isClear = completed.has(String(mid));
        return el('button', {
          type: 'button',
          className: `cm-mission-row ${isSel ? 'cm-mission-row-active' : ''} ${theme.boss ? 'cm-mission-row-boss' : ''}`.trim(),
          style: `--mission-accent:${theme.accent}`,
          'data-mission-id': String(mid),
          onClick: () => {
            state.selectedMissionId = String(mid);
            render();
          },
          onDblClick: () => openMissionMenu(String(mid))
        }, [
          el('span', { className: 'cm-mission-code', text: theme.code }),
          theme.boss
            ? el('img', {
              className: 'cm-mission-boss-thumb',
              src: theme.boss.image,
              alt: `${theme.boss.name} preview`
            })
            : null,
          el('span', { className: 'cm-mission-main' }, [
            el('strong', { text: theme.title }),
            el('small', { text: theme.stageLabel })
          ]),
          el('span', { className: isClear ? 'cm-status cm-status-done' : 'cm-status', text: isClear ? 'COMPLETED ✓' : theme.boss ? 'BOSS ☠' : 'READY' })
        ]);
      });

      const rightCol = el('div', { className: 'cm-hub-track' }, [
        el('div', { className: 'cm-track-list' }, missionCards)
      ]);

      const selectedTheme = buildThemeForMission(state.selectedMissionId);
      const primaryBar = buildPrimaryActionBar({
        contextLabel: `${planet.name.toUpperCase()} · SELECTED MISSION`,
        selectionTitle: `${selectedTheme.code}. ${selectedTheme.title}`,
        actionId: 'open-briefing',
        actionText: 'Continue to Briefing →',
        accent: selectedTheme.accent || planet.accent,
        secondaryActions: [
          el('button', {
            type: 'button',
            className: 'cm-btn',
            text: '← BACK TO PLANETS',
            onClick: () => openStarMap()
          })
        ],
        onAction: () => openMissionMenu(state.selectedMissionId)
      });

      const planetEnemies = data.getPlanetEnemies(planet.id);
      const dossierOverview = buildDossierOverview({
        scope: 'planet',
        planet,
        troopers: planetTroopers.specialists,
        coreTroopers: planetTroopers.core,
        veterans: null,
        enemies: planetEnemies,
        hasMissionSpecificEnemies: false,
        isCoreFallback: false
      });

      return el('div', { className: 'cm-frame' }, [
        header,
        primaryBar,
        el('div', { className: 'cm-hub-grid' }, [rightCol, leftCol]),
        dossierOverview
      ]);
    }

    function renderMissionMenu() {
      const theme = buildThemeForMission(state.selectedMissionId);
      const planet = theme.planet;
      const diff = currentDiffValue();
      const customResolved = theme.kind === 'custom' ? window.TriumphCustomMissions?.resolve(theme.id, diff) : null;
      const briefText = customResolved?.brief || theme.brief;

      const header = buildHeader(`${planet.name.toUpperCase()} // ${theme.stageLabel}`, [
        el('button', {
          type: 'button',
          className: 'cm-btn',
          text: `← ${planet.name.toUpperCase()}`,
          onClick: () => openPlanet(planet.id)
        })
      ]);

      const banner = el('div', { className: 'cm-mission-banner', style: `--mission-accent:${theme.accent}` }, [
        el('div', {}, [
          el('span', { className: 'cm-eyebrow', text: `${theme.sector} · MISSION ${theme.code}` }),
          el('h2', { text: theme.title }),
          el('div', { className: 'cm-pill-row' }, theme.badges.map(b => el('span', { className: 'cm-pill cm-pill-accent', text: b })))
        ]),
        el('div', { className: 'cm-banner-meta' }, [
          el('span', { className: 'cm-stage-pill', text: theme.stageLabel }),
          threatMeter(theme.threat)
        ])
      ]);

      const visualCard = theme.boss
        ? el('div', { className: 'cm-dossier cm-dossier-boss' }, [
          el('div', { className: 'cm-dossier-tag', text: `⚠ BOSS WARNING · THREAT: ${theme.boss.threat}` }),
          el('div', { className: 'cm-hero-frame' }, [
            el('img', { src: theme.boss.image, alt: `${theme.boss.name} boss portrait` })
          ]),
          el('h3', { text: theme.boss.name.toUpperCase() }),
          el('p', { className: 'cm-muted', text: theme.boss.traits }),
          el('p', { className: 'cm-counterplay', text: `COUNTERPLAY: ${theme.boss.counterplay}` })
        ])
        : el('div', { className: 'cm-dossier' }, [
          el('div', { className: 'cm-dossier-tag', text: `THEATER VISUAL // ${planet.biomeLabel.toUpperCase()}` }),
          el('div', { className: 'cm-hero-frame' }, [
            el('img', { src: theme.art, alt: `${theme.title} backdrop` })
          ]),
          el('h3', { text: `${planet.name.toUpperCase()} · ${theme.stageLabel}` }),
          el('p', { className: 'cm-muted', text: theme.tips })
        ]);

      const radarCanvas = el('canvas', {
        className: 'cm-radar-canvas',
        width: '256',
        height: '192',
        'aria-label': 'Mission tactical radar preview'
      });
      renderRadarCanvas(radarCanvas, theme);

      const intelCard = el('div', { className: 'cm-dossier' }, [
        el('div', { className: 'cm-dossier-tag', text: 'LIVE TERRAIN RADAR · OBJECTIVES' }),
        radarCanvas,
        el('div', { className: 'cm-radar-legend' }, [
          el('span', { className: 'cm-leg-human', text: '● SQUAD' }),
          el('span', { className: 'cm-leg-term', text: '● RELAY/EXIT' }),
          el('span', { className: 'cm-leg-nest', text: '● NEST' }),
          theme.boss ? el('span', { className: 'cm-leg-boss', text: '● BOSS' }) : null
        ]),
        theme.veterans.length
          ? el('div', { className: 'cm-kv-col' }, [
            el('span', { className: 'cm-kv-label', text: 'MK-II VETERAN ABILITIES (KEY Q / SPECIAL)' }),
            el('div', { className: 'cm-pill-row' }, theme.veterans.map(v => el('span', { className: 'cm-pill cm-pill-gold', text: v.label })))
          ])
          : el('div', { className: 'cm-kv-col' }, [
            el('span', { className: 'cm-kv-label', text: 'COMMAND BRIEFING' }),
            el('p', { className: 'cm-desc', text: briefText })
          ])
      ]);

      const fullBriefBox = el('div', { className: 'cm-brief-strip' }, [
        el('p', { text: briefText }),
        theme.veterans.length && theme.boss ? el('p', { className: 'cm-muted', text: `Tactical Tip: ${theme.boss.counterplay}` }) : null
      ]);

      const missionEnemies = data.getMissionEnemies(theme.id, { customMission: customResolved });
      const displayEnemies = missionEnemies.length ? missionEnemies : data.getPlanetEnemies(planet.id);
      const missionTroopers = data.getMissionTroopers(theme.id, {
        customMission: customResolved,
        difficulty: diff
      });
      const isCoreFallback = !missionTroopers.specialists.length;
      const dossierOverview = buildDossierOverview({
        scope: 'mission',
        planet,
        troopers: isCoreFallback ? missionTroopers.core : missionTroopers.specialists,
        coreTroopers: missionTroopers.core,
        veterans: missionTroopers.veterans,
        enemies: displayEnemies,
        hasMissionSpecificEnemies: missionEnemies.length > 0,
        isCoreFallback
      });

      const primaryBar = buildPrimaryActionBar({
        contextLabel: `${planet.name.toUpperCase()} · MISSION ${theme.code}`,
        selectionTitle: theme.title,
        actionId: 'deploy-mission',
        actionText: 'Play Mission ▶',
        accent: theme.accent,
        secondaryActions: [
          el('button', {
            type: 'button',
            className: 'cm-btn',
            text: `← ${planet.name.toUpperCase()} MISSIONS`,
            onClick: () => openPlanet(planet.id)
          }),
          el('button', {
            type: 'button',
            className: 'cm-btn',
            text: 'STAR-MAP',
            onClick: () => openStarMap()
          })
        ],
        onAction: () => deploySelected()
      });

      return el('div', { className: 'cm-frame', style: `--mission-accent:${theme.accent};--mission-soft:${theme.accentSoft}` }, [
        header,
        primaryBar,
        banner,
        el('div', { className: 'cm-mission-grid' }, [visualCard, intelCard]),
        fullBriefBox,
        dossierOverview
      ]);
    }

    function render() {
      window.TriumphUnitDemos?.unmountAll?.(shell);
      shell.innerHTML = '';
      if (state.view === 'starmap') shell.appendChild(renderStarMap());
      else if (state.view === 'planet') shell.appendChild(renderPlanetHub());
      else shell.appendChild(renderMissionMenu());
    }

    function openStarMap() {
      closeVictoryModal();
      state.view = 'starmap';
      shell.hidden = false;
      shell.scrollTop = 0;
      if (!state.hasDeployed) window.TriumphMusic?.select?.('title');
      render();
    }

    function openPlanet(planetId) {
      closeVictoryModal();
      const planet = data.getPlanet(planetId);
      state.selectedPlanetId = planet.id;
      if (!planet.missions.includes(state.selectedMissionId)) {
        state.selectedMissionId = planet.missions[0];
      }
      state.view = 'planet';
      shell.hidden = false;
      shell.scrollTop = 0;
      window.TriumphMusic?.unlock?.();
      window.TriumphMusic?.select?.(planet.id === 'khora-prime' ? 'title' : planet.id);
      render();
    }

    function openMissionMenu(missionId) {
      closeVictoryModal();
      const id = String(missionId ?? state.selectedMissionId);
      const planet = data.getPlanetForMission(id);
      state.selectedPlanetId = planet.id;
      state.selectedMissionId = id;
      state.view = 'mission';
      shell.hidden = false;
      shell.scrollTop = 0;
      const theme = buildThemeForMission(id);
      const missionTrack = theme.kind === 'custom'
        ? (window.TriumphMusic?.getMissionTrackKey?.({
          id: theme.id,
          environment: theme.planet.id === 'khora-prime' ? 'desert' : theme.planet.id,
          role: theme.boss ? 'boss' : null,
          boss: theme.boss
        }) || (theme.planet.id === 'khora-prime' ? 'desert' : theme.planet.id))
        : (window.TriumphMusic?.getMissionTrackKey?.({
          id: theme.id,
          kind: 'original',
          stage: 'briefing',
          baseMapIndex: theme.baseMapIndex ?? window.ORIGINAL?.maps?.[Number(id)]?.index
        }) ?? 'title');
      window.TriumphMusic?.select?.(missionTrack);
      render();
    }

    function loadAndDeployMission(missionId) {
      window.TriumphUnitDemos?.unmountAll?.(shell);
      shownVictoryToken = null;
      dismissedVictoryToken = null;
      const id = String(missionId);
      const planet = data.getPlanetForMission(id);
      state.selectedPlanetId = planet.id;
      state.selectedMissionId = id;
      syncMissionSelect(id);
      if (missionSelect) missionSelect.value = id;
      if (window.TriumphCustomMissions?.get(id)) {
        window.triumph?.loadCustomMission(id);
      } else {
        window.triumph?.loadMission(Number(id) + 1);
      }
      state.hasDeployed = true;
      close();
      if (window.triumph?.state?.().mode === 'briefing') {
        triggerControl(startBtn);
      }
      gameCanvas?.focus?.();
    }

    function deploySelected() {
      loadAndDeployMission(state.selectedMissionId);
    }

    function replayMission(missionId) {
      closeVictoryModal();
      shownVictoryToken = null;
      dismissedVictoryToken = null;
      const id = String(missionId ?? activeMissionId ?? state.selectedMissionId ?? '0');
      window.TriumphUnitDemos?.unmountAll?.(shell);
      if (typeof window.triumph?.restartMission === 'function') {
        window.triumph.restartMission();
      } else if (window.TriumphCustomMissions?.get(id)) {
        window.triumph?.loadCustomMission(id);
      } else {
        window.triumph?.loadMission(Number(id) + 1);
      }
      state.hasDeployed = true;
      close();
      if (window.triumph?.state?.().mode === 'briefing') {
        triggerControl(startBtn);
      }
      gameCanvas?.focus?.();
    }

    function closeVictoryModal() {
      if (!victoryModalEl) return;
      if (typeof victoryModalEl.close === 'function' && victoryModalEl.open) {
        victoryModalEl.close();
      }
      victoryModalEl.open = false;
    }

    function isVictoryOpen() {
      return Boolean(victoryModalEl?.open);
    }

    function showVictoryModal(payload = {}) {
      const st = window.triumph?.state?.();
      const missionId = String(
        payload.missionId ??
        st?.customId ??
        (typeof st?.mission === 'number' ? st.mission - 1 : activeMissionId ?? state.selectedMissionId ?? '0')
      );
      markVictory(missionId);
      if (!victoryModalEl) return false;
      const theme = buildThemeForMission(missionId);
      const nextId = data.getNextMissionId(missionId);
      const nextTheme = nextId ? buildThemeForMission(nextId) : null;
      const merits = payload.merits ?? st?.merits ?? 0;
      const kills = payload.kills ?? st?.kills ?? 0;
      const army = payload.army ?? st?.army ?? 0;

      const primaryBtn = nextId
        ? el('button', {
          type: 'button',
          className: 'cm-btn cm-btn-primary',
          'data-action': 'victory-next',
          text: 'Next Mission',
          onClick: () => {
            closeVictoryModal();
            shownVictoryToken = null;
            dismissedVictoryToken = null;
            loadAndDeployMission(nextId);
          }
        })
        : el('button', {
          type: 'button',
          className: 'cm-btn cm-btn-primary',
          'data-action': 'victory-starmap',
          text: 'Return to Star Map',
          onClick: () => {
            dismissedVictoryToken = shownVictoryToken;
            closeVictoryModal();
            openStarMap();
          }
        });

      const replayBtn = el('button', {
        type: 'button',
        className: 'cm-btn',
        'data-action': 'victory-replay',
        text: 'Replay Current Mission',
        onClick: () => replayMission(missionId)
      });

      victoryModalEl.innerHTML = '';
      victoryModalEl.appendChild(el('div', {
        className: 'cm-victory-card',
        style: `--mission-accent:${theme.accent}`
      }, [
        el('span', {
          className: 'cm-eyebrow',
          text: `${theme.planet.name.toUpperCase()} · MISSION ${theme.code}`
        }),
        el('h2', {
          id: 'victory-modal-title',
          text: nextId ? 'MISSION COMPLETE' : 'CAMPAIGN FINALE COMPLETE'
        }),
        el('p', { className: 'cm-victory-mission', text: theme.title }),
        el('div', { className: 'cm-pill-row cm-victory-stats' }, [
          el('span', { className: 'cm-pill cm-pill-gold', text: `MERITS ${merits}` }),
          el('span', { className: 'cm-pill cm-pill-accent', text: `KILLS ${kills}` }),
          el('span', { className: 'cm-pill', text: `SURVIVORS ${army}` })
        ]),
        nextTheme
          ? el('p', { className: 'cm-muted cm-victory-next-hint', text: `Up next: ${nextTheme.code}. ${nextTheme.title}` })
          : el('p', { className: 'cm-muted cm-victory-next-hint', text: `${theme.planet.name} campaign operations complete.` }),
        el('div', { className: 'cm-victory-actions' }, [primaryBtn, replayBtn])
      ]));

      if (typeof victoryModalEl.showModal === 'function') {
        if (!victoryModalEl.open) victoryModalEl.showModal();
      } else {
        victoryModalEl.open = true;
      }
      return true;
    }

    function onMissionVictory(payload = {}) {
      const st = window.triumph?.state?.();
      const missionId = String(
        payload.missionId ??
        st?.customId ??
        (typeof st?.mission === 'number' ? st.mission - 1 : activeMissionId ?? state.selectedMissionId ?? '0')
      );
      const token = `${missionId}:${st?.time ?? ''}:${payload.merits ?? st?.merits ?? ''}`;
      if (dismissedVictoryToken === token) return false;
      if (shownVictoryToken === token && isVictoryOpen()) return false;
      shownVictoryToken = token;
      return showVictoryModal({ ...payload, missionId });
    }

    function restoreActiveBattleMusic() {
      if (!state.hasDeployed) return;
      const st = window.triumph?.state?.();
      if (!st) return;
      if (st.customId) {
        const custom = window.TriumphCustomMissions?.get?.(st.customId);
        const target = window.TriumphMusic?.getMissionTrackKey?.(
          custom || { id: st.customId, environment: st.customMission?.environment }
        );
        if (target !== undefined && window.TriumphMusic?.currentTrack?.() !== target) {
          window.TriumphMusic?.select?.(target);
        }
        return;
      }
      if (typeof st.mission === 'number' && st.mission >= 1 && st.mission <= 9) {
        const idx = st.mission - 1;
        const origTrack = window.TriumphMusic?.getMissionTrackKey?.({
          id: String(idx),
          kind: 'original',
          stage: st.mode === 'briefing' ? 'briefing' : 'playing',
          baseMapIndex: window.ORIGINAL?.maps?.[idx]?.index
        });
        if (origTrack !== undefined && window.TriumphMusic?.currentTrack?.() !== origTrack) {
          window.TriumphMusic?.select?.(origTrack);
        }
      }
    }

    function close() {
      const wasOpen = !shell.hidden;
      window.TriumphUnitDemos?.unmountAll?.(shell);
      shell.hidden = true;
      if (wasOpen) restoreActiveBattleMusic();
    }

    openMenuBtn?.addEventListener?.('click', () => {
      if (shell.hidden) {
        if (shownVictoryToken) dismissedVictoryToken = shownVictoryToken;
        openStarMap();
      } else if (state.hasDeployed) {
        close();
      }
    });

    resetBtn?.addEventListener?.('click', () => {
      shownVictoryToken = null;
      dismissedVictoryToken = null;
    });

    if (typeof startBtn?.addEventListener === 'function') {
      startBtn.addEventListener('click', () => {
        state.hasDeployed = true;
        close();
      });
    } else if (startBtn && typeof startBtn.onclick === 'function') {
      const prevStart = startBtn.onclick;
      startBtn.onclick = (...args) => {
        state.hasDeployed = true;
        close();
        return prevStart.apply(startBtn, args);
      };
    }

    function anyDialogOpen() {
      return ['#controls', '#unit-guide', '#reinforcement-menu', '#victory-modal'].some(sel => Boolean(document.querySelector(sel)?.open));
    }

    function onMenuKey(e) {
      if (shell.hidden || anyDialogOpen()) return;
      e.stopImmediatePropagation?.();
      e.stopPropagation?.();
      if (e.type === 'keydown' && e.code === 'Escape') {
        e.preventDefault?.();
        if (state.view === 'mission') {
          openPlanet(state.selectedPlanetId);
        } else if (state.view === 'planet') {
          openStarMap();
        } else if (state.hasDeployed) {
          close();
        }
      }
    }

    window.addEventListener?.('keydown', onMenuKey, true);
    window.addEventListener?.('keyup', onMenuKey, true);

    if (typeof window.setInterval === 'function' && !options.disablePolling) {
      window.setInterval(() => {
        const st = window.triumph?.state?.();
        if (!st) return;
        if (st.mode === 'victory') {
          if (shell.hidden) {
            const activeId = st.customId || (typeof st.mission === 'number' ? String(st.mission - 1) : null);
            if (activeId) {
              onMissionVictory({ missionId: activeId, merits: st.merits, kills: st.kills, army: st.army });
            }
          }
        } else {
          shownVictoryToken = null;
          dismissedVictoryToken = null;
          if (isVictoryOpen() && st.mode === 'defeat') closeVictoryModal();
        }
      }, 600);
    }

    missionSelect?.addEventListener?.('change', () => {
      if (missionSelect.value === '__switch_planet__') {
        missionSelect.value = activeMissionId;
        openStarMap();
        return;
      }
      syncMissionSelect(missionSelect.value);
    });

    syncMissionSelect(activeMissionId);

    if (!options.startHidden) {
      openStarMap();
    }

    const controller = {
      openStarMap,
      openPlanet,
      openMissionMenu,
      deploySelected,
      replayMission,
      onMissionVictory,
      closeVictoryModal,
      isVictoryOpen,
      syncMissionSelect,
      close,
      markVictory,
      getState: () => ({ ...state, completed: [...completed], hidden: shell.hidden, victoryOpen: isVictoryOpen() })
    };
    activeMenuController = controller;
    return controller;
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined' && !window.__TRIUMPH_NO_AUTO_MENU) {
    if (document.readyState === 'loading') {
      window.addEventListener?.('DOMContentLoaded', () => init());
    } else {
      init();
    }
  }

  return Object.freeze({
    init,
    renderRadarCanvas,
    syncMissionSelect: missionId => activeSyncMissionSelect?.(missionId),
    onMissionVictory: payload => activeMenuController?.onMissionVictory?.(payload),
    closeVictoryModal: () => activeMenuController?.closeVictoryModal?.(),
    isVictoryOpen: () => Boolean(activeMenuController?.isVictoryOpen?.())
  });
})();
