if (require.main === module) process.chdir(require('node:path').resolve(__dirname, '..'));
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
let scheduled=0,interval,stopped=0;
class Context{
 constructor(){this.currentTime=0;this.state='running';this.destination={};}
 resume(){this.state='running';return Promise.resolve();}
 suspend(){this.state='suspended';return Promise.resolve();}
 createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};}
 createOscillator(){return {frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){},start(){scheduled++},stop(){stopped++}};}
}
const musicDataSource=fs.readFileSync('assets/audio/music-data.js','utf8');
const line1=musicDataSource.split(/\r?\n/)[0];
assert.equal(crypto.createHash('sha256').update(line1,'utf8').digest('hex'),'ae55655ab6f14a3fa1c7cb286c84a9af3574ea9be60f9fc48c9e6dae55a93f5c','Line-1 ORIGINAL_MUSIC SHA256 must stay byte-identical');
const sandbox={window:{AudioContext:Context},setInterval:fn=>(interval=fn,1),clearInterval:()=>{interval=null},console};vm.createContext(sandbox);
for(const f of ['assets/audio/music-data.js','assets/original-rules.js','music.js'])vm.runInContext(fs.readFileSync(f,'utf8'),sandbox);
const tracks=sandbox.window.ORIGINAL_MUSIC;assert.equal(Object.keys(tracks).length,14);
for(const t of Object.values(tracks)){assert(t.duration>0);assert(t.notes.length>0);for(let i=0;i<t.notes.length;i++){const n=t.notes[i];assert(n.every(Number.isFinite));assert(n[1]>0);assert(n[2]>=0&&n[2]<=127);if(i)assert(n[0]>=t.notes[i-1][0]);}}
for(const rule of Object.values(sandbox.window.ORIGINAL_RULES.maps))assert(tracks[rule.music],'Every mission must use an original MIDI track');
const music=sandbox.window.TriumphMusic;music.select(0);assert.equal(scheduled,0,'Music must wait for user gesture');music.unlock();interval();assert(scheduled>0,'Original notes must reach audio scheduler');music.pause(true);music.pause(false);music.select(9);assert(stopped>0);music.stop();assert.equal(interval,null);
console.log('Passed all 14 decoded MIDI tracks, nine source mission assignments, gesture start, synthesis scheduling, pause/resume and track switching. Audible timbre remains unverified.');
if(fs.existsSync('assets/audio/gm-bank.js')){
 let samples=0;
 sandbox.atob=value=>Buffer.from(value,'base64').toString('latin1');
 Context.prototype.createBuffer=function(channels,length,rate){assert.equal(channels,1);assert(rate>0);return {getChannelData:()=>new Float32Array(length)};};
 Context.prototype.createBufferSource=function(){return {playbackRate:{setValueAtTime(value){assert(Number.isFinite(value)&&value>0);}},connect(){},disconnect(){},start(){samples++;},stop(){}};};
 vm.runInContext(fs.readFileSync('assets/audio/gm-bank.js','utf8'),sandbox);
 const bank=sandbox.window.WINDOWS_MIDI_BANK;assert.equal(bank.waves.length,495);
 for(let i=0;i<128;i++)assert(bank.instruments['melodic:'+i]);
 for(const regions of Object.values(bank.instruments))for(const region of regions){const wave=bank.waves[region.wave];assert(wave);assert(region.sample);assert.equal(Buffer.from(wave.pcm,'base64').length,wave.frames*2);for(const loop of region.sample.loops)assert(loop[0]+loop[1]<=wave.frames);}
 music.select(0);interval();assert(samples>0,'Music should use Windows PCM samples when available');music.stop();
 console.log('Passed Windows MIDI sample integrity, 128 melodic programs, loop bounds and sample-based note scheduling.');
}
const themes=['title','snow','maritime','capital','desert','jungle','volcanic','undercity','industrial','mercenary','toxic-marsh','airless-moon','floating-habitats','abandoned','orbital-scrapyard'];
const matrix=sandbox.window.ROYALTY_FREE_MUSIC;
assert.deepEqual(Object.keys(matrix),themes);
for(const [key,t] of Object.entries(matrix)){
 assert(t.duration>0&&t.notes.length>0,key);
 for(let i=0;i<t.notes.length;i++){const n=t.notes[i];assert.equal(n.length,6);assert(n.every(Number.isFinite));assert(n[0]>=0&&n[0]+n[1]<=t.duration);assert(n[1]>0);assert(n[2]>=0&&n[2]<=127);assert(n[3]>0&&n[3]<=1);if(i)assert(n[0]>=t.notes[i-1][0]);}
 assert.equal(music.getThemeTrack(key),t);
}
for(const [alias,key] of [
 ['Arctic/Snow','snow'],['Cryon','snow'],
 ['harbor','maritime'],['Pelagos','maritime'],
 ['urban','capital'],['Aurelia','capital'],
 ['briefing','title'],['unknown','title'],
 ['Khora Prime','desert'],['khora-prime','desert'],
 ['Verdantia','jungle'],['Ignis','volcanic'],['Umbra','undercity'],
 ['Ferrum','industrial'],['Industrial','industrial'],
 ['Vanguard','mercenary'],['Mercenary','mercenary'],['Mercenary Frontier','mercenary'],
 ['Vex-Mire','toxic-marsh'],['Toxic Marsh','toxic-marsh'],
 ['Luna-IX','airless-moon'],['Airless Moon','airless-moon'],
 ['Aetheris','floating-habitats'],['Floating Habitats','floating-habitats'],
 ['Ashen','abandoned'],['Abandoned','abandoned'],['Abandoned World','abandoned'],
 ['Station-Sigma','orbital-scrapyard'],['Orbital','orbital-scrapyard'],['Orbital Scrapyard','orbital-scrapyard']
]){
 assert.equal(music.getThemeTrackKey(alias),key,'Alias key '+alias);
 assert.equal(music.getThemeTrack(alias),matrix[key],'Alias track '+alias);
}
let changed;const element={value:'',addEventListener(name,fn){assert.equal(name,'change');changed=fn;}};
music.bindSelector(element);assert.equal(element.value,'auto');
for(const key of themes){const before=scheduled;element.value=key;changed();assert.equal(music.currentTrack(),key);assert.equal(music.override(),key);assert(scheduled>before,'Every theme schedules oscillator notes: '+key);music.select(9);assert.equal(music.currentTrack(),key,'Manual override persists on mission transition/restart');}
element.value='auto';changed();assert.equal(music.currentTrack(),9,'Auto restores latest mission assignment');
music.select(0);assert.equal(music.currentTrack(),0);element.value='13';changed();assert.equal(music.currentTrack(),'13','Numeric string selector preserves original track handles');
music.setOverride('auto');for(let i=0;i<14;i++){music.select(i);assert.equal(music.currentTrack(),i);}
for(let i=0;i<themes.length;i++){music.select(14+i);assert.equal(music.currentTrack(),14+i);assert.equal(music.getThemeTrack(themes[i]),matrix[themes[i]]);}
music.enabled(false);const count=scheduled;music.select('snow');assert.equal(scheduled,count);music.enabled(true);assert(scheduled>count);music.stop();assert.equal(interval,null);
const html=fs.readFileSync('index.html','utf8');assert.equal((html.match(/id="music-track"/g)||[]).length,1);for(const key of ['auto',...themes])assert(html.includes('value="'+key+'"'),'index.html #music-track missing '+key);
for(const file of ['music.js','tools/compose-soundtrack.cjs'])assert(!/\b(?:fetch|XMLHttpRequest|WebSocket)\b/.test(fs.readFileSync(file,'utf8')),'No network runtime or composition source');
const {compose}=require('./compose-soundtrack.cjs');assert.equal(JSON.stringify(compose()),JSON.stringify(matrix),'Shipped composition matches deterministic source without writing assets');

// End-to-end VM integration via check-recreation.cjs fixture: per-planet auto-selection, original Missions 1-9 preservation & manual override persistence.
const fixturePrefix=fs.readFileSync('tools/check-recreation.cjs','utf8').split('const api=sandbox.window.triumph')[0];
const gameBox=new Function('require','module','__dirname',fixturePrefix+'\nreturn sandbox;')(require,{},__dirname);
let gameInterval=null;
gameBox.window.AudioContext=Context;
gameBox.setInterval=fn=>(gameInterval=fn,1);
gameBox.clearInterval=()=>{gameInterval=null;};
vm.runInContext(musicDataSource,gameBox);
vm.runInContext(fs.readFileSync('music.js','utf8'),gameBox);
const gameMusic=gameBox.window.TriumphMusic,gameApi=gameBox.window.triumph;
gameMusic.unlock();
for(let level=1;level<=9;level++){
 gameApi.loadMission(level);
 const expectedHandle=gameBox.window.__fixture().state.rules.music;
 assert.equal(gameMusic.currentTrack(),expectedHandle,'Original mission '+level+' preserves rules.music MIDI track');
}
for(const [missionId,expectedTheme] of [
 ['custom-desert-beneath-dunes','desert'],
 ['custom-snow-whiteout-signal','snow'],
 ['custom-maritime-harbor-watch','maritime'],
 ['custom-capital-district-twelve','capital'],
 ['custom-jungle-canopy-recon','jungle'],
 ['custom-volcanic-forge-strike','volcanic'],
 ['custom-undercity-tunnels-breach','undercity'],
 ['custom-industrial-assembly-plant','industrial'],
 ['custom-mercenary-outpost-strike','mercenary'],
 ['custom-toxic-marsh-containment-strike','toxic-marsh'],
 ['custom-airless-moon-outpost-strike','airless-moon'],
 ['custom-floating-habitats-station-strike','floating-habitats'],
 ['custom-abandoned-ruin-terraces','abandoned'],
 ['custom-orbital-derelict-relay-strike','orbital-scrapyard']
]){
 gameApi.loadCustomMission(missionId);
 assert.equal(gameMusic.currentTrack(),expectedTheme,'Custom mission '+missionId+' auto-selects '+expectedTheme);
}
gameMusic.setOverride('industrial');
gameApi.loadCustomMission('custom-snow-whiteout-signal');
assert.equal(gameMusic.currentTrack(),'industrial','Manual override persists across custom planet load');
gameApi.loadMission(1);
assert.equal(gameMusic.currentTrack(),'industrial','Manual override persists across original mission load');
gameMusic.setOverride('auto');
assert.equal(gameMusic.currentTrack(),gameBox.window.__fixture().state.rules.music,'Auto restores current mission track');

// Campaign menu Star-Map, Planet Hub & Mission Briefing music preview checks.
const makeMenuNode=()=>({style:{cssText:''},hidden:false,innerHTML:'',children:[],setAttribute(){},getAttribute(){return null;},appendChild(c){this.children.push(c);return c;},addEventListener(){},getContext(){return null;}});
const menuShell=makeMenuNode(),openMenuBtn=makeMenuNode(),prevQS=gameBox.document.querySelector,prevCE=gameBox.document.createElement;
gameBox.document.querySelector=id=>id==='#campaign-shell'?menuShell:id==='#open-menu'?openMenuBtn:prevQS(id);
gameBox.document.createElement=tag=>tag==='canvas'?prevCE(tag):makeMenuNode();
gameBox.document.createElementNS=()=>makeMenuNode();
gameBox.document.createTextNode=txt=>({nodeType:3,textContent:String(txt)});
gameBox.document.readyState='complete';
gameBox.window.__TRIUMPH_NO_AUTO_MENU=true;
for(const f of ['src/campaign-menu-data.js','src/campaign-menu.js'])vm.runInContext(fs.readFileSync(f,'utf8'),gameBox);
const menuCtrl=gameBox.window.TriumphCampaignMenu.init({disablePolling:true});
assert.equal(gameMusic.currentTrack(),'title','Star-Map before first deploy selects title');
menuCtrl.openPlanet('industrial');
assert.equal(gameMusic.currentTrack(),'industrial','Planet Hub previews planet track');
menuCtrl.openPlanet('khora-prime');
assert.equal(gameMusic.currentTrack(),'title','Khora Prime hub previews title');
menuCtrl.openMissionMenu('custom-desert-beneath-dunes');
assert.equal(gameMusic.currentTrack(),'desert','Custom Khora Prime mission briefing previews desert');
menuCtrl.openMissionMenu('0');
assert.equal(gameMusic.currentTrack(),'title','Original mission briefing previews title before deploy');
menuCtrl.openMissionMenu('custom-orbital-derelict-relay-strike');
assert.equal(gameMusic.currentTrack(),'orbital-scrapyard','Orbital Scrapyard briefing previews orbital-scrapyard');
menuCtrl.deploySelected();
assert.equal(gameMusic.currentTrack(),'orbital-scrapyard','Deploying custom mission retains planet track');

gameMusic.stop();
assert.equal(gameInterval,null);
console.log('Passed 15 compositions (title + 14 planets), theme/planet aliases, local deterministic provenance, selector wiring, per-planet mission auto-selection, campaign-menu previews, original Mission 1-9 preservation, persistent manual override, Auto restoration and scheduler/mute switching. Live audio is separate.');
