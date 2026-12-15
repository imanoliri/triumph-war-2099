'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../../..');
const { archetypes, flows, elements, setPieces, loops, artGrammar } = require('./patterns.cjs');
const { planetMatrix } = require('./planet-matrix.cjs');
const jsonData = require('./catalogue.json');

// 1. Freshness & v2 schema check: JSON matches source modules
assert.equal(jsonData.schemaVersion, 2, 'catalogue.json schemaVersion must be 2');
assert.equal(jsonData.ticket, 'TRI-124', 'catalogue.json ticket must be TRI-124');
assert.deepEqual(jsonData.archetypes, archetypes, 'catalogue.json archetypes stale; run build.cjs');
assert.deepEqual(jsonData.flows, flows, 'catalogue.json flows stale; run build.cjs');
assert.deepEqual(jsonData.elements, elements, 'catalogue.json elements stale; run build.cjs');
assert.deepEqual(jsonData.setPieces, setPieces, 'catalogue.json setPieces stale; run build.cjs');
assert.deepEqual(jsonData.loops, loops, 'catalogue.json loops stale; run build.cjs');
assert.deepEqual(jsonData.artGrammar, artGrammar, 'catalogue.json artGrammar stale; run build.cjs');
assert.deepEqual(jsonData.planetMatrix, planetMatrix, 'catalogue.json planetMatrix stale; run build.cjs');

// 2. Counts and exact IDs across all 5 layers (+ Layer 1b directional flows)
const expectedArch = [
  'arch-compound-breach', 'arch-quadrant-vault', 'arch-cavern-to-sanctum',
  'arch-pier-grid', 'arch-tiered-bastion', 'arch-archipelago-bridges',
  'arch-concentric-citadel', 'arch-warren-atrium', 'arch-derelict-hulls', 'arch-canyon-outpost'
];
const expectedFlows = [
  'flow-center-siege', 'flow-split-pincer', 'flow-south-north',
  'flow-diagonal-sw-ne', 'flow-diagonal-nw-se', 'flow-uturn-escape',
  'flow-north-cqb-south', 'flow-east-west-counter'
];
const expectedElem = [
  'elem-door-unlocked', 'elem-door-locked', 'elem-breakable-wall',
  'elem-barrel-canister', 'elem-barrel-drum', 'elem-plasma-cannon',
  'elem-growplant', 'elem-crystal', 'elem-ceiling-vent', 'elem-tactical-pickups',
  'elem-laser-gate', 'elem-telepad', 'elem-floor-hazard',
  'elem-energy-bridge', 'elem-power-turret', 'elem-alarm-reversal', 'elem-breach-chain'
];
const expectedSetPieces = [
  'setpiece-barrel-killbox', 'setpiece-turret-overwatch', 'setpiece-breach-flank',
  'setpiece-locked-armory', 'setpiece-growplant-race', 'setpiece-telepad-pincer',
  'setpiece-laser-lock-gauntlet', 'setpiece-vent-drop-hall', 'setpiece-hazard-crossroads',
  'setpiece-sniper-gallery-vs-elbow', 'setpiece-fortified-boss-sanctum', 'setpiece-escort-gatehouse'
];
const expectedLoops = [
  'loop-compound-infiltration', 'loop-vault-heist', 'loop-perimeter-hold-relief',
  'loop-outbreak-purge', 'loop-convoy-escort', 'loop-survivor-extraction',
  'loop-two-stage-boss-siege', 'loop-split-front-assault', 'loop-boss-fortress-defense'
];

assert.deepEqual(archetypes.map(a => a.id), expectedArch, 'Layer 1 archetype IDs exact');
assert.deepEqual(flows.map(f => f.id), expectedFlows, 'Layer 1b flow IDs exact');
assert.deepEqual(elements.map(e => e.id), expectedElem, 'Layer 2 element IDs exact');
assert.equal(elements.length, 17, 'Layer 2 must have exactly 17 elements');
assert.deepEqual(setPieces.map(s => s.id), expectedSetPieces, 'Layer 3 set-piece IDs exact');
assert.deepEqual(loops.map(l => l.id), expectedLoops, 'Layer 4 loop IDs exact');
assert(artGrammar.rules.length >= 5, 'Layer 5 art grammar has >=5 rules');

// Unique IDs globally across all layers
const allLayerItems = [...archetypes, ...flows, ...elements, ...setPieces, ...loops, ...artGrammar.rules];
const allIds = new Set(allLayerItems.map(x => x.id));
assert.equal(allIds.size, allLayerItems.length, 'All 5-layer item IDs must be globally unique');

const archIds = new Set(archetypes.map(a => a.id));
const flowIds = new Set(flows.map(f => f.id));
const elemIds = new Set(elements.map(e => e.id));
const setPieceIds = new Set(setPieces.map(s => s.id));
const loopIds = new Set(loops.map(l => l.id));

// Verify Layer 1b flow schema
for (const flow of flows) {
  assert.equal(flow.layer, 'layer-1b-flow', `${flow.id} must have layer-1b-flow`);
  assert(typeof flow.summary === 'string' && flow.summary.length > 20, `${flow.id} needs summary`);
  assert(typeof flow.tacticalImpact === 'string' && flow.tacticalImpact.length > 20, `${flow.id} needs tacticalImpact`);
  assert(typeof flow.antiRepetitionRule === 'string' && flow.antiRepetitionRule.length > 20, `${flow.id} needs antiRepetitionRule`);
}

// Verify Layer 5 pixel terrain engine v2 invariants
const banTubeRule = artGrammar.rules.find(r => r.id === 'grammar-ban-tube-circle-extrusion');
const canvasMaskRule = artGrammar.rules.find(r => r.id === 'grammar-canvas-hud-mask-invariants');
assert(banTubeRule.rule.includes('512x384') && banTubeRule.rule.includes('tools/pixel_terrain_engine.py') && banTubeRule.rule.includes('schemaVersion: 2'),
  'grammar-ban-tube-circle-extrusion must codify 512x384->1024x768 tools/pixel_terrain_engine.py schemaVersion: 2');
assert(canvasMaskRule.rule.includes('512x384') && canvasMaskRule.rule.includes('1024x768') && canvasMaskRule.rule.includes('tools/pixel_terrain_engine.py') && canvasMaskRule.rule.includes('schemaVersion: 2'),
  'grammar-canvas-hud-mask-invariants must codify 512x384->1024x768 tools/pixel_terrain_engine.py schemaVersion: 2');

// Verify Layer 1 & Layer 3 inline 240x160 SVGs
for (const item of [...archetypes, ...setPieces]) {
  assert(typeof item.svg === 'string' && item.svg.includes('<svg viewBox="0 0 240 160"') && item.svg.endsWith('</svg>'),
    `Missing or malformed 240x160 SVG on ${item.id}`);
}

// Verify Layer 2 statuses & required recovered object IDs
const allElemObjectIds = new Set(elements.flatMap(e => [...e.objectIds, ...(e.additionalObjectIds || [])]));
for (const objId of [244, 272, 319, 427, 255, 301, 256, 70, 71, 341, 108, 547, 386, 443, 53, 54, 55, 56, 63, 64, 65, 99]) {
  assert(allElemObjectIds.has(objId), `Expected recovered object ID ${objId} in Layer 2`);
}
for (const id of ['elem-laser-gate', 'elem-telepad', 'elem-floor-hazard']) {
  assert.equal(elements.find(e => e.id === id).status, 'implemented-engine', `${id} must be implemented-engine`);
}
for (const id of ['elem-energy-bridge', 'elem-power-turret', 'elem-alarm-reversal', 'elem-breach-chain']) {
  assert.equal(elements.find(e => e.id === id).status, 'implemented-tri-124', `${id} must be implemented-tri-124`);
}

// Verify Layer 3 & Layer 4 cross-references
for (const sp of setPieces) {
  assert(sp.requiredElements.length >= 1, `${sp.id} needs requiredElements`);
  for (const eid of sp.requiredElements) assert(elemIds.has(eid), `${sp.id} -> invalid element ${eid}`);
}
for (const l of loops) {
  assert(l.pacingBeats.length >= 3, `${l.id} needs pacingBeats`);
  for (const aid of l.recommendedArchetypes) assert(archIds.has(aid), `${l.id} -> invalid archetype ${aid}`);
}

// 3. Validate planet-matrix.cjs against src/custom-missions.js
const missionsSandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'src/custom-missions.js'), 'utf8'), missionsSandbox);
const customList = missionsSandbox.window.TriumphCustomMissions.list;
const customById = new Map(customList.map(m => [m.id, m]));

const expectedExpeditionPlanets = [
  'snow', 'volcanic', 'jungle', 'capital', 'maritime', 'undercity',
  'industrial', 'mercenary', 'toxic-marsh', 'airless-moon', 'floating-habitats',
  'abandoned', 'orbital-scrapyard'
];
const expectedBespokeIds = new Set([
  'custom-snow-whiteout-signal',
  'custom-maritime-harbor-watch',
  'custom-capital-district-twelve',
  'custom-abandoned-ruin-terraces',
  'custom-orbital-derelict-relay-strike',
  'custom-desert-beneath-dunes'
]);

assert.equal(planetMatrix.length, 40, 'Matrix must contain 39 expedition missions + 1 Desert Beneath the Dunes');
const seenMissions = new Set();
const byPlanet = new Map();
const usedArch = new Set();
const usedFlows = new Set();
const usedElem = new Set();
const usedSetPieces = new Set();
const usedLoops = new Set();

for (const row of planetMatrix) {
  assert(!seenMissions.has(row.missionId), `Duplicate missionId in matrix: ${row.missionId}`);
  seenMissions.add(row.missionId);

  const mission = customById.get(row.missionId);
  assert(mission, `Mission ${row.missionId} not found in src/custom-missions.js`);
  assert.equal(row.terrainId, mission.terrainId, `Terrain mismatch for ${row.missionId}: expected ${mission.terrainId}`);

  const expectedMode = expectedBespokeIds.has(row.missionId) ? 'enrich-bespoke' : 'full-rebuild';
  assert.equal(row.reworkMode, expectedMode, `reworkMode mismatch for ${row.missionId}`);

  assert(archIds.has(row.archetypeId), `Invalid archetypeId ${row.archetypeId} on ${row.missionId}`);
  assert(flowIds.has(row.flowId), `Invalid flowId ${row.flowId} on ${row.missionId}`);
  assert(loopIds.has(row.loopId), `Invalid loopId ${row.loopId} on ${row.missionId}`);
  assert(Array.isArray(row.interactiveElements) && row.interactiveElements.length >= 2,
    `${row.missionId} needs >=2 interactiveElements`);
  assert(new Set(row.interactiveElements).size === row.interactiveElements.length,
    `Duplicate interactiveElements on ${row.missionId}`);
  for (const eid of row.interactiveElements) {
    assert(elemIds.has(eid), `Invalid element ${eid} on ${row.missionId}`);
    usedElem.add(eid);
  }

  assert(Array.isArray(row.setPieces) && row.setPieces.length >= 2,
    `${row.missionId} needs >=2 setPieces`);
  assert(new Set(row.setPieces).size === row.setPieces.length,
    `Duplicate setPieces on ${row.missionId}`);
  for (const spid of row.setPieces) {
    assert(setPieceIds.has(spid), `Invalid setPiece ${spid} on ${row.missionId}`);
    usedSetPieces.add(spid);
  }

  usedArch.add(row.archetypeId);
  usedFlows.add(row.flowId);
  usedLoops.add(row.loopId);

  if (!byPlanet.has(row.planetId)) byPlanet.set(row.planetId, []);
  byPlanet.get(row.planetId).push(row);
}

// Check all 13 expedition planets have M1/M2/M3 with zero duplicate archetypeId, flowId, or loopId
for (const pid of expectedExpeditionPlanets) {
  const rows = byPlanet.get(pid);
  assert(rows && rows.length === 3, `Planet ${pid} must have exactly 3 missions`);
  assert.deepEqual(rows.map(r => r.slot), ['M1', 'M2', 'M3'], `Planet ${pid} slots must be M1, M2, M3`);
  assert.equal(new Set(rows.map(r => r.archetypeId)).size, 3, `Duplicate archetypeId inside ${pid} trilogy`);
  assert.equal(new Set(rows.map(r => r.flowId)).size, 3, `Duplicate flowId inside ${pid} trilogy`);
  assert.equal(new Set(rows.map(r => r.loopId)).size, 3, `Duplicate loopId inside ${pid} trilogy`);
}
assert(seenMissions.has('custom-desert-beneath-dunes'), 'Desert Beneath the Dunes must be included');

// Check every pattern across L1-L4 (including L1b flows) is actively used in the matrix
assert.equal(usedArch.size, archetypes.length, 'Every L1 archetype should be assigned in planet-matrix.cjs');
assert.equal(usedFlows.size, flows.length, 'Every L1b flow should be assigned in planet-matrix.cjs');
assert.equal(usedElem.size, elements.length, 'Every L2 element should be assigned in planet-matrix.cjs');
assert.equal(usedSetPieces.size, setPieces.length, 'Every L3 set-piece should be assigned in planet-matrix.cjs');
assert.equal(usedLoops.size, loops.length, 'Every L4 loop should be assigned in planet-matrix.cjs');

// 4. Disposable Node VM DOM execution of catalogue.html
class MockElement {
  constructor(attrs = {}) {
    this.value = '';
    this.textContent = '';
    this.attrs = attrs;
    this.hidden = false;
    this.classes = new Set();
    this.classList = {
      toggle: (cls, force) => {
        if (force === undefined) {
          if (this.classes.has(cls)) this.classes.delete(cls);
          else this.classes.add(cls);
        } else if (force) {
          this.classes.add(cls);
        } else {
          this.classes.delete(cls);
        }
      }
    };
  }
  getAttribute(k) { return this.attrs[k] ?? null; }
  set innerHTML(v) { this.html = v; }
  get innerHTML() { return this.html || ''; }
}

const byId = Object.fromEntries([
  'summary-bar', 'archetype-cards', 'flow-cards', 'element-cards', 'setpiece-cards',
  'loop-cards', 'grammar-cards', 'matrix-rows', 'search'
].map(id => [id, new MockElement({ id })]));

const filterBtns = [
  'all', 'layer-1-archetype', 'layer-1b-flow', 'layer-2-element', 'layer-3-setpiece',
  'layer-4-loop', 'layer-5-art-grammar', 'planet-matrix'
].map(l => new MockElement({ 'data-layer': l }));

const mockSections = [
  'layer-1-archetype', 'layer-1b-flow', 'layer-2-element', 'layer-3-setpiece',
  'layer-4-loop', 'layer-5-art-grammar', 'planet-matrix'
].map(l => new MockElement({ 'data-section-layer': l }));

let mockCards = [];
let mockRows = [];

const html = fs.readFileSync(path.join(__dirname, 'catalogue.html'), 'utf8');
const scriptMatch = html.match(/<script>([\s\S]*)<\/script>/);
assert(scriptMatch, 'catalogue.html must contain inline <script>');

vm.runInNewContext(scriptMatch[1], {
  document: {
    getElementById: id => {
      assert(byId[id], `Unknown getElementById: ${id}`);
      return byId[id];
    },
    querySelectorAll: sel => {
      if (sel === '.filter-btn') return filterBtns;
      if (sel === 'section[data-section-layer]') return mockSections;
      if (sel === 'article[data-layer]') return mockCards;
      if (sel === '#matrix-rows tr') return mockRows;
      return [];
    }
  }
});

// Assert every layer item rendered with id="..."
const renderedCardsHtml = [
  byId['archetype-cards'].innerHTML,
  byId['flow-cards'].innerHTML,
  byId['element-cards'].innerHTML,
  byId['setpiece-cards'].innerHTML,
  byId['loop-cards'].innerHTML,
  byId['grammar-cards'].innerHTML
].join('\n');

for (const item of allLayerItems) {
  assert(renderedCardsHtml.includes(`id="${item.id}"`), `Missing rendered card for ${item.id}`);
}
assert.equal((byId['flow-cards'].innerHTML.match(/<article /g) || []).length, 8, '#flow-cards must render all 8 flows');
assert.equal((byId['matrix-rows'].innerHTML.match(/<tr /g) || []).length, 40, 'Matrix must render all 40 rows');

// Assert all #anchor links in rendered HTML point to valid IDs
const allRendered = renderedCardsHtml + '\n' + byId['matrix-rows'].innerHTML;
for (const [, targetId] of allRendered.matchAll(/href="#([^"]+)"/g)) {
  assert(allIds.has(targetId), `Broken internal anchor #${targetId}`);
}

// Exercise search & layer filter behavior in VM
const cardMatches = renderedCardsHtml.match(/<article id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g) || [];
assert.equal(cardMatches.length, allLayerItems.length, 'Rendered article count mismatch');
mockCards = cardMatches.map(m => {
  const id = m.match(/id="([^"]+)"/)[1];
  const dataIds = m.match(/data-ids="([^"]*)"/)?.[1] || '';
  const el = new MockElement({ id, 'data-ids': dataIds });
  el.id = id;
  el.textContent = m.replace(/<[^>]+>/g, ' ');
  return el;
});
mockRows = (byId['matrix-rows'].innerHTML.match(/<tr [\s\S]*?<\/tr>/g) || []).map(tr => {
  const dataIds = tr.match(/data-ids="([^"]*)"/)?.[1] || '';
  const el = new MockElement({ 'data-ids': dataIds });
  el.textContent = tr.replace(/<[^>]+>/g, ' ');
  return el;
});

byId.search.value = 'elem-telepad';
byId.search.oninput();
const visibleTelepadCards = mockCards.filter(c => !c.classes.has('hidden')).map(c => c.id);
assert(visibleTelepadCards.includes('elem-telepad'), 'Search must match elem-telepad');
assert(visibleTelepadCards.includes('setpiece-telepad-pincer'), 'Search must match setpiece-telepad-pincer');
const visibleTelepadRows = mockRows.filter(r => !r.classes.has('hidden'));
assert(visibleTelepadRows.length >= 6, 'Search for elem-telepad must filter matrix rows cleanly');

byId.search.value = 'flow-uturn-escape';
byId.search.oninput();
const visibleFlowCards = mockCards.filter(c => !c.classes.has('hidden')).map(c => c.id);
assert(visibleFlowCards.includes('flow-uturn-escape'), 'Search must match #flow-cards item flow-uturn-escape');
assert(visibleFlowCards.includes('elem-alarm-reversal'), 'Search for flow-uturn-escape must also match cross-linked elem-alarm-reversal');
assert(mockRows.filter(r => !r.classes.has('hidden')).length >= 4, 'Search for flow-uturn-escape must filter matrix rows');

byId.search.value = 'elem-energy-bridge';
byId.search.oninput();
assert(mockCards.filter(c => !c.classes.has('hidden')).map(c => c.id).includes('elem-energy-bridge'), 'Search must match elem-energy-bridge');
assert(mockRows.filter(r => !r.classes.has('hidden')).length >= 4, 'Search for elem-energy-bridge must filter matrix rows');

byId.search.value = 'nonexistent-xyz-token';
byId.search.oninput();
assert.equal(mockCards.filter(c => !c.classes.has('hidden')).length, 0, 'Unmatched search hides all cards');
assert.equal(mockRows.filter(r => !r.classes.has('hidden')).length, 0, 'Unmatched search hides all matrix rows');

byId.search.value = '';
filterBtns.find(b => b.getAttribute('data-layer') === 'layer-1b-flow').onclick();
assert.equal(mockSections.filter(s => !s.classes.has('hidden')).length, 1, 'L1b filter shows only L1b flow section');
assert(!mockSections.find(s => s.getAttribute('data-section-layer') === 'layer-1b-flow').classes.has('hidden'));

filterBtns.find(b => b.getAttribute('data-layer') === 'planet-matrix').onclick();
assert.equal(mockSections.filter(s => !s.classes.has('hidden')).length, 1, 'Layer filter shows only selected section');
assert(!mockSections.find(s => s.getAttribute('data-section-layer') === 'planet-matrix').classes.has('hidden'));

console.log(
  `Level Design Pattern Catalogue v2 checks pass: ` +
  `${archetypes.length} L1 archetypes, ${flows.length} L1b flows, ${elements.length} L2 elements, ` +
  `${setPieces.length} L3 set-pieces, ${loops.length} L4 loops, ` +
  `${artGrammar.rules.length} L5 art grammar rules, ${planetMatrix.length} matrix missions ` +
  `(0 intra-planet trilogy duplicates across arch/flow/loop, all IDs verified against src/custom-missions.js, VM DOM & #flow-cards filters verified).`
);
