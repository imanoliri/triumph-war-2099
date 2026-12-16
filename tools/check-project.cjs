'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');process.chdir(root);
const html=fs.readFileSync('index.html','utf8');
for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g)){const file=match[1];if(file==='assets/audio/gm-bank.js')continue;if(/^(https?:|#)/.test(file))continue;assert(fs.existsSync(file),'Missing runtime reference: '+file);}
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);for(const file of ['src/breeding.js','src/balance.js','src/custom-missions.js','src/missions.js','src/rally.js','src/vent-bugs.js','src/desert-worm.js','src/desert-riders.js','src/map-elements.js','src/projectiles.js','src/enemy-pixel-art.js','src/trooper-pixel-art.js','src/custom-enemies.js','src/planet-bosses.js','src/campaign-soldiers.js','src/combat.js','src/orders.js','src/input.js','src/gamepad.js','src/input-dom.js','src/support-lifecycle.js','src/world-animations.js','src/rendering.js','src/unit-demos.js'])assert(scripts.indexOf(file)>=0&&scripts.indexOf(file)<scripts.indexOf('game.js'),'Module must precede game.js');
assert(scripts.indexOf('src/trooper-pixel-art.js')<scripts.indexOf('src/rendering.js'),'src/trooper-pixel-art.js must precede src/rendering.js');
for(const consumer of ['src/combat.js','src/orders.js','src/rendering.js'])assert(scripts.indexOf('src/map-elements.js')<scripts.indexOf(consumer),'src/map-elements.js must precede '+consumer);
assert(scripts.indexOf('src/rendering.js')<scripts.indexOf('src/unit-demos.js'),'src/rendering.js must precede src/unit-demos.js');
assert(scripts.indexOf('src/enemy-pixel-art.js')<scripts.indexOf('src/custom-enemies.js'),'src/enemy-pixel-art.js must precede src/custom-enemies.js');
for(const file of ['src/custom-enemies.js','src/planet-bosses.js','src/campaign-soldiers.js']){assert(scripts.indexOf(file)<scripts.indexOf('src/combat.js'),file+' must precede src/combat.js');assert(scripts.indexOf(file)<scripts.indexOf('src/rendering.js'),file+' must precede src/rendering.js');}
assert(scripts.indexOf('src/world-animations.js')<scripts.indexOf('src/rendering.js'),'src/world-animations.js must precede src/rendering.js');
for(const file of ['AGENTS.md','docs/WORKFLOW.md','docs/SETUP.md','docs/DESIGN.md','docs/ARCHITECTURE.md','docs/STATUS.md','docs/BACKLOG.md','docs/PLAYTEST.md','docs/templates/TASK.md','docs/templates/SESSION.md'])assert(fs.existsSync(file),'Missing project handoff: '+file);
assert.equal(JSON.parse(fs.readFileSync('package.json','utf8')).private,true);
assert.equal(fs.readdirSync('assets/images').filter(f=>f.endsWith('.png')).length,995);assert.equal(fs.readdirSync('assets/maps').filter(f=>f.endsWith('.png')).length,9);
const catalog=JSON.parse(fs.readFileSync('assets/audio/catalog.json','utf8'));assert.equal(catalog.filter(a=>a.kind==='sound').length,62);assert.equal(catalog.filter(a=>a.kind==='music').length,14);for(const entry of catalog){assert(fs.existsSync('assets/audio/'+entry.file));if(entry.pcm)assert(fs.existsSync('assets/audio/'+entry.pcm));}
console.log('Passed runtime references/load order, portable project docs, private package and complete shipped asset counts.');
