if (require.main === module) process.chdir(require('node:path').resolve(__dirname, '..'));
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
let scheduled=0,interval,stopped=0;
const gainHistory=[],connections=[];
class Context{
 constructor(){this.currentTime=0;this.state='running';this.destination={isDestination:true};}
 resume(){this.state='running';return Promise.resolve();}
 suspend(){this.state='suspended';return Promise.resolve();}
 createGain(){
  const node={
   values:[],
   connectedTo:[],
   gain:{
    setValueAtTime(v,t){node.values.push(v);},
    linearRampToValueAtTime(){},
    exponentialRampToValueAtTime(){}
   },
   connect(dest){node.connectedTo.push(dest);connections.push([node,dest]);},
   disconnect(){}
  };
  gainHistory.push(node);
  return node;
 }
 createOscillator(){return {frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){},start(){scheduled++},stop(){stopped++}};}
}
const musicDataSource=fs.readFileSync('assets/audio/music-data.js','utf8');
const line1=musicDataSource.split(/\r?\n/)[0];
assert.equal(crypto.createHash('sha256').update(line1,'utf8').digest('hex'),'ae55655ab6f14a3fa1c7cb286c84a9af3574ea9be60f9fc48c9e6dae55a93f5c','Line-1 ORIGINAL_MUSIC SHA256 must stay byte-identical');
const storage=new Map();
const sandbox={window:{AudioContext:Context},localStorage:{getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>storage.set(k,String(v))},setInterval:fn=>(interval=fn,1),clearInterval:()=>{interval=null},console};vm.createContext(sandbox);
for(const f of ['assets/audio/music-data.js','assets/audio/original-midi-rich.js','assets/original-rules.js','music.js'])vm.runInContext(fs.readFileSync(f,'utf8'),sandbox);
const tracks=sandbox.window.ORIGINAL_MUSIC;assert.equal(Object.keys(tracks).length,14);
const richTracks=sandbox.window.ORIGINAL_MIDI_RICH;assert.equal(Object.keys(richTracks).length,14);
for(const [id,t] of Object.entries(richTracks)){assert(t.duration>0&&t.notes.length===tracks[id].notes.length,'Rich MIDI track '+id+' preserves exact note count');}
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

 // #56 regression checks: DLS keyDec (pitch/128), interpolated levelAtRelease on short notes of long-decay instruments, drum:25 kit, and ConvolverNode reverb.
 {
  const envLogs=[];
  let reverbCreated=0;
  class EnvContext{
   constructor(){this.currentTime=0;this.state='running';this.sampleRate=44100;this.destination={isDest:true};}
   resume(){return Promise.resolve();}
   suspend(){return Promise.resolve();}
   createGain(){
    const log=[];
    const n={log,gain:{setValueAtTime(v,t){log.push(['set',v,t]);},linearRampToValueAtTime(v,t){log.push(['lin',v,t]);},exponentialRampToValueAtTime(v,t){log.push(['exp',v,t]);},cancelScheduledValues(){}},connect(){},disconnect(){}};
    envLogs.push(log);return n;
   }
   createBuffer(ch,len,rate){return {getChannelData:()=>new Float32Array(len)};}
   createBufferSource(){return {buffer:null,loop:false,loopStart:0,loopEnd:0,playbackRate:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){},start(){},stop(){}};}
   createConvolver(){reverbCreated++;return {buffer:null,connect(){},disconnect(){}};}
  }
  const eBox={
   window:{
    AudioContext:EnvContext,
    WINDOWS_MIDI_BANK:bank,
    ORIGINAL_MIDI_RICH:{
     0:{duration:2,notes:[
      // Short 0.25s high note (pitch 72) on long-decay Orchestra Hit (melodic:55, sus=0, dec~15.27s, keyDec=-4)
      [0,0.25,72,0.8,0,55],
      // TR-808 drum kit note (channel 9, program 25, pitch 36)
      [0.05,0.2,36,0.9,9,25],
      // Sustained Strings note with mid-note CC11 swell
      [0.1,1.0,60,0.5,1,48,0,0,[[0.5,1.6]]]
     ]}
    },
    ROYALTY_FREE_MUSIC:{}
   },
   atob:value=>Buffer.from(value,'base64').toString('latin1'),
   setInterval:fn=>(envInt=fn,1),clearInterval:()=>{envInt=null;},console
  };
  let envInt=null;
  vm.createContext(eBox);
  vm.runInContext(fs.readFileSync('music.js','utf8'),eBox);
  eBox.window.TriumphMusic.select(0);
  eBox.window.TriumphMusic.unlock();
  envInt();
  eBox.window.TriumphMusic.stop();
  assert.equal(reverbCreated,1,'#56: ConvolverNode room reverb send created when supported');
  // Find the Orchestra Hit gain log (first note after masterGain/trackGain/reverbGain)
  const hitLog=envLogs.find(l=>l.some(e=>e[0]==='lin')&&l.some(e=>e[0]==='exp'&&e[2]>0.2&&e[2]<0.6));
  assert(hitLog,'#56: Orchestra Hit scheduled with gain envelope');
  const peakEntry=hitLog.find(e=>e[0]==='lin');
  const relEntry=hitLog.find(e=>e[0]==='exp'&&e[2]>peakEntry[2]&&e[2]<1.0);
  assert(peakEntry&&relEntry,'#56: Peak and release exponential ramp recorded');
  // With fixed keyDec (pitch/128) & interpolated levelAtRelease, a 0.25s note on a ~15s-decay instrument keeps >55% gain at release instead of collapsing to 4%!
  assert(relEntry[1]>peakEntry[1]*0.55,`#56: Short note on long-decay melodic:55 interpolates release level (${relEntry[1]} vs peak ${peakEntry[1]})`);
  assert(bank.instruments['drum:25'],'#56: GM bank includes TR-808 drum:25 kit for music-0.mid');
  // Verify music-0.mid preserves TR-808 drum program 25
  const m0Drums=richTracks[0].notes.filter(n=>n[4]===9);
  assert(m0Drums.length>0&&m0Drums.every(n=>n[5]===25),'#56: music-0.mid routes drums to TR-808 drum:25');
 }

 delete sandbox.window.WINDOWS_MIDI_BANK;
 console.log('Passed Windows MIDI sample integrity, 128 melodic programs, loop bounds, DLS keyDec/envelope interpolation, drum:25 kit, reverb send and sample-based note scheduling.');
}
const baseThemes=['title','snow','maritime','capital','desert','jungle','volcanic','undercity','industrial','mercenary','toxic-marsh','airless-moon','floating-habitats','abandoned','orbital-scrapyard'];
const stagePlanets=baseThemes.filter(k=>k!=='title');
const themes=[...baseThemes,...stagePlanets.flatMap(k=>[`${k}-m2`,`${k}-boss`])];
const matrix=sandbox.window.ROYALTY_FREE_MUSIC;
assert.deepEqual(Object.keys(matrix),themes);
for(const key of stagePlanets){
 const baseT=matrix[key],m2T=matrix[`${key}-m2`],bossT=matrix[`${key}-boss`];
 assert(baseT.duration>m2T.duration&&m2T.duration>bossT.duration,`Tempo must escalate for ${key}: base > m2 > boss`);
 assert(baseT.notes.length<m2T.notes.length&&m2T.notes.length<bossT.notes.length,`Note intensity must escalate for ${key}: base < m2 < boss`);
 const baseLead=baseT.notes.find(n=>n[4]===1)?.[5];
 assert.equal(m2T.notes.find(n=>n[4]===1)?.[5],baseLead,`${key}-m2 preserves base lead program`);
 assert.equal(bossT.notes.find(n=>n[4]===1)?.[5],baseLead,`${key}-boss preserves base lead program`);
 assert(bossT.notes.some(n=>n[4]===3),`${key}-boss includes channel-3 boss accent counter-layer`);
 assert(!m2T.notes.some(n=>n[4]===3),`${key}-m2 reserves channel-3 counter-layer for boss stage`);
 assert.equal(music.getThemeTrackKey(key,'m2'),`${key}-m2`);
 assert.equal(music.getThemeTrackKey(key,'boss'),`${key}-boss`);
}
assert(matrix['airless-moon-m2'].notes.filter(n=>n[4]===1).length<matrix['industrial-m2'].notes.filter(n=>n[4]===1).length,'#42: Sparse airless-moon-m2 preserves sparser motif phrasing than dense industrial-m2');
assert(matrix['abandoned-m2'].notes.filter(n=>n[4]===1).length<matrix['mercenary-m2'].notes.filter(n=>n[4]===1).length,'#42: Sparse abandoned-m2 preserves sparser motif phrasing than dense mercenary-m2');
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
interval();const stopsBeforeTrack0=stopped;music.setOverride('auto');music.select(0);assert(stopped>stopsBeforeTrack0,'Original track 14 selector ("13") resolves to ORIGINAL_MUSIC[14] rather than track 0');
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
vm.runInContext(fs.readFileSync('assets/audio/original-midi-rich.js','utf8'),gameBox);
vm.runInContext(fs.readFileSync('music.js','utf8'),gameBox);
const gameMusic=gameBox.window.TriumphMusic,gameApi=gameBox.window.triumph;
gameMusic.unlock();
for(let level=1;level<=9;level++){
 gameApi.loadMission(level);
 assert.equal(gameMusic.currentTrack(),14,'Original mission '+level+' briefing plays THEWAIT (3) handle 14');
 gameBox.document.querySelector('#start').onclick();
 const expectedHandle=gameBox.window.__fixture().state.rules.music;
 assert.equal(gameMusic.currentTrack(),expectedHandle,'Original mission '+level+' battle entry plays rules.music MIDI track '+expectedHandle);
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
assert.equal(gameMusic.currentTrack(),14,'Auto restores current briefing track 14');
gameBox.document.querySelector('#start').onclick();
assert.equal(gameMusic.currentTrack(),gameBox.window.__fixture().state.rules.music,'Auto deploys to current mission battle track');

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
assert.equal(gameMusic.currentTrack(),14,'Original mission briefing previews THEWAIT (3) MIDI track 14 before deploy');
menuCtrl.openMissionMenu('custom-orbital-derelict-relay-strike');
assert.equal(gameMusic.currentTrack(),'orbital-scrapyard','Orbital Scrapyard briefing previews orbital-scrapyard');
menuCtrl.deploySelected();
assert.equal(gameMusic.currentTrack(),'orbital-scrapyard','Deploying custom mission retains planet track');

// #42: Three-stage progression & replay transitions per planet (Slow Base -> Faster M2 -> Intense Boss -> Replay -> Return).
menuCtrl.openPlanet('volcanic');
assert.equal(gameMusic.currentTrack(),'volcanic','Ignis Planet Hub plays slow base track');
menuCtrl.openMissionMenu('custom-volcanic-forge-strike');
assert.equal(gameMusic.currentTrack(),'volcanic','Ignis M1 keeps slow base track');
menuCtrl.openMissionMenu('custom-volcanic-fissure-bridges-m2');
assert.equal(gameMusic.currentTrack(),'volcanic-m2','Ignis M2 escalates to faster -m2 arrangement');
menuCtrl.deploySelected();
assert.equal(gameMusic.currentTrack(),'volcanic-m2','Deploying Ignis M2 keeps -m2 arrangement');
menuCtrl.openMissionMenu('custom-volcanic-quarry-trident-m3');
assert.equal(gameMusic.currentTrack(),'volcanic-boss','Ignis M3 Boss briefing escalates to intense -boss arrangement');
menuCtrl.deploySelected();
assert.equal(gameMusic.currentTrack(),'volcanic-boss','Deploying Ignis M3 Boss plays -boss arrangement');
const bossStopsBeforeReplay=stopped;
gameApi.restartMission();
assert(stopped>bossStopsBeforeReplay,'Replaying boss mission stops prior voices with zero overlap');
assert.equal(gameMusic.currentTrack(),'volcanic-boss','Replaying boss mission preserves -boss track');
menuCtrl.openPlanet('volcanic');
assert.equal(gameMusic.currentTrack(),'volcanic','Returning to Planet Hub restores slow base track');

for(const planet of stagePlanets){
 const planetMissions=gameBox.window.TriumphCampaignMenuData.getPlanet(planet==='desert'?'khora-prime':planet).missions;
 for(const mid of planetMissions){
  if(/^\d+$/.test(String(mid)))continue;
  menuCtrl.openMissionMenu(mid);
  const expected=String(mid).endsWith('-m3')?`${planet}-boss`:String(mid).endsWith('-m2')?`${planet}-m2`:planet;
  assert.equal(gameMusic.currentTrack(),expected,`${mid} selects ${expected}`);
  menuCtrl.deploySelected();
  assert.equal(gameMusic.currentTrack(),expected,`${mid} deploy retains ${expected}`);
 }
}

// #55/#56: Full original legacy mission soundtrack preservation across briefing (14), battle entry, replay, M1..M9 progression, menu browse/close, and dropdown switches.
const expectedOrigHandles=[0,9,3,8,4,6,5,10,11];
assert.equal(gameMusic.getMissionTrackKey({id:'1',kind:'original',baseMapIndex:7}),9,'Original mission metadata resolves battle MIDI handle directly');
assert.equal(gameMusic.getMissionTrackKey({id:'1',kind:'original',stage:'briefing',baseMapIndex:7}),14,'Original mission briefing resolves THEWAIT (3) handle 14');
assert.equal(gameMusic.getMissionTrackKey({id:'0',environment:'Desert',role:'boss'}),0,'Original mission index never routes to -boss variant');
for(let idx=0;idx<9;idx++){
 menuCtrl.openMissionMenu(String(idx));
 assert.equal(gameMusic.currentTrack(),14,`Original M${idx+1} briefing plays THEWAIT (3) handle 14`);
 menuCtrl.deploySelected();
 assert.equal(gameMusic.currentTrack(),expectedOrigHandles[idx],`Original M${idx+1} deploy plays MIDI handle ${expectedOrigHandles[idx]}`);
 menuCtrl.replayMission(String(idx));
 assert.equal(gameMusic.currentTrack(),expectedOrigHandles[idx],`Original M${idx+1} replay preserves MIDI handle ${expectedOrigHandles[idx]}`);
}
gameApi.loadMission(1);
assert.equal(gameMusic.currentTrack(),14,'loadMission(1) briefing starts on THEWAIT (3) handle 14');
gameBox.document.querySelector('#start').onclick();
assert.equal(gameMusic.currentTrack(),0,'Progression battle 1 starts on M1 MIDI 0');
for(let idx=0;idx<8;idx++){
 gameBox.window.__fixture().state.mode='victory';
 gameBox.document.querySelector('#start').onclick();
 assert.equal(gameMusic.currentTrack(),14,`Advancing from M${idx+1} to M${idx+2} briefing plays handle 14`);
 gameBox.document.querySelector('#start').onclick();
 assert.equal(gameMusic.currentTrack(),expectedOrigHandles[idx+1],`Entering M${idx+2} battle selects MIDI handle ${expectedOrigHandles[idx+1]}`);
}
gameApi.loadMission(2);
gameBox.document.querySelector('#start').onclick();
assert.equal(gameMusic.currentTrack(),9,'M2 battle active on MIDI 9');
menuCtrl.openPlanet('snow');
assert.equal(gameMusic.currentTrack(),'snow','Browsing Cryon previews snow');
menuCtrl.openMissionMenu('custom-volcanic-quarry-trident-m3');
assert.equal(gameMusic.currentTrack(),'volcanic-boss','Previewing Ignis Boss plays volcanic-boss');
menuCtrl.close();
assert.equal(gameMusic.currentTrack(),9,'#55/#56: Closing campaign overlay restores active original M2 MIDI handle 9');

gameApi.loadCustomMission('custom-volcanic-quarry-trident-m3');
assert.equal(gameMusic.currentTrack(),'volcanic-boss');
const missionSelectEl=gameBox.document.querySelector('#mission');
missionSelectEl.value='0';
missionSelectEl.onchange({target:missionSelectEl});
assert.equal(gameMusic.currentTrack(),14,'Switching dropdown from boss back to original M1 briefing plays handle 14');
gameBox.document.querySelector('#start').onclick();
assert.equal(gameMusic.currentTrack(),0,'Deploying M1 from briefing switches to MIDI handle 0');

for(const [legacyId,legacyTrack] of [
 ['custom-desert-beneath-dunes','desert'],
 ['custom-desert-beneath-dunes-variant-b','desert'],
 ['custom-rocks-relay','capital'],
 ['custom-rocks-relay-basin','capital'],
 ['custom-rocks-switchback-mesa','capital'],
 ['custom-base-last-convoy','capital'],
 ['custom-flash-silent-return','capital']
]){
 gameApi.loadCustomMission(legacyId);
 assert.equal(gameMusic.currentTrack(),legacyTrack,`#55: Legacy scenario ${legacyId} retains baseline track ${legacyTrack}`);
}

gameMusic.stop();
assert.equal(gameInterval,null);

// Part B: Louder default music mix, masterGain routing, audio settings & controls, and game.js SFX scaling/mute gating.
const defSettings=music.getAudioSettings();
assert.equal(defSettings.masterVolume,0.9);
assert.equal(defSettings.musicVolume,0.95);
assert.equal(defSettings.sfxVolume,0.55);
assert(defSettings.musicVolume>defSettings.sfxVolume,'Default music volume must exceed SFX volume');
assert.equal(defSettings.musicMuted,false);
assert.equal(defSettings.sfxMuted,false);
assert(Math.abs(music.effectiveMusicGain()-0.9*0.95)<1e-9);
assert(Math.abs(music.effectiveSfxGain()-0.9*0.55)<1e-9);

// Verify masterGain wiring and live gain updates without stopping playback.
const masterNode=gainHistory.find(g=>g.connectedTo.some(d=>d&&d.isDestination));
assert(masterNode,'TriumphMusic must route through a masterGain node connected to destination');
const voiceStart=gainHistory.length;
music.unlock();music.select(0);interval();
assert(gainHistory.slice(voiceStart).some(g=>g!==masterNode&&g.connectedTo.includes(masterNode)),'Voice gain nodes must connect into masterGain');
const stoppedBeforeVol=stopped;
music.setMasterVolume(0.5);
assert.equal(stopped,stoppedBeforeVol,'Changing master volume must not stop/restart playback');
assert(Math.abs(masterNode.values[masterNode.values.length-1]-0.5*0.95)<1e-9,'masterGain tracks effectiveMusicGain immediately');
music.setMusicVolume(0.8);
assert(Math.abs(masterNode.values[masterNode.values.length-1]-0.5*0.8)<1e-9);
music.setMusicMuted(true);
assert.equal(music.effectiveMusicGain(),0);
assert.equal(masterNode.values[masterNode.values.length-1],0);
music.setMusicMuted(false);
music.setSfxVolume(0.4);
assert(Math.abs(music.effectiveSfxGain()-0.5*0.4)<1e-9);
music.setSfxMuted(true);
assert.equal(music.effectiveSfxGain(),0);
music.setSfxMuted(false);
assert(storage.has('triumph-audio-settings'),'Audio settings persist to localStorage');
music.resetAudioSettings();
assert.deepEqual(music.getAudioSettings(),defSettings,'resetAudioSettings restores defaults');
music.stop();

// Verify bindAudioControls slider/checkbox/reset wiring.
const mkCtrl=(init={})=>{const ls={};return {...init,addEventListener(t,fn){(ls[t]??=[]).push(fn);},trigger(t){for(const fn of ls[t]||[])fn();}};};
const ctrls={
 master:mkCtrl({value:''}),music:mkCtrl({value:''}),sfx:mkCtrl({value:''}),
 muteMusic:mkCtrl({checked:false}),muteSfx:mkCtrl({checked:false}),reset:mkCtrl({}),
 masterVal:{textContent:''},musicVal:{textContent:''},sfxVal:{textContent:''}
};
music.bindAudioControls(ctrls);
assert.equal(ctrls.master.value,'90');assert.equal(ctrls.music.value,'95');assert.equal(ctrls.sfx.value,'55');
assert.equal(ctrls.masterVal.textContent,'90%');assert.equal(ctrls.musicVal.textContent,'95%');assert.equal(ctrls.sfxVal.textContent,'55%');
ctrls.master.value='60';ctrls.master.trigger('input');
assert.equal(music.getAudioSettings().masterVolume,0.6);assert.equal(ctrls.masterVal.textContent,'60%');
ctrls.music.value='70';ctrls.music.trigger('change');
assert.equal(music.getAudioSettings().musicVolume,0.7);assert.equal(ctrls.musicVal.textContent,'70%');
ctrls.sfx.value='25';ctrls.sfx.trigger('input');
assert.equal(music.getAudioSettings().sfxVolume,0.25);assert.equal(ctrls.sfxVal.textContent,'25%');
ctrls.muteMusic.checked=true;ctrls.muteMusic.trigger('change');
assert.equal(music.getAudioSettings().musicMuted,true);
ctrls.muteSfx.checked=true;ctrls.muteSfx.trigger('change');
assert.equal(music.getAudioSettings().sfxMuted,true);
ctrls.reset.trigger('click');
assert.deepEqual(music.getAudioSettings(),defSettings);
assert.equal(ctrls.masterVal.textContent,'90%');assert.equal(ctrls.muteMusic.checked,false);assert.equal(ctrls.muteSfx.checked,false);
// Partial/empty bindAudioControls must not throw.
music.bindAudioControls({});music.bindAudioControls(null);

// Verify game.js sound() and tone() scale by effectiveSfxGain() and mute cleanly.
const sfxVolumes=[];
gameBox.Audio=class{cloneNode(){return this;}set volume(v){this._v=v;}get volume(){return this._v;}play(){sfxVolumes.push(this._v);return Promise.resolve();}};
gameBox.window.ORIGINAL_AUDIO=[{kind:'sound',handle:1,pcm:'1.wav'},{kind:'sound',handle:2,pcm:'2.wav'},{kind:'sound',handle:3,pcm:'3.wav'},{kind:'sound',handle:4,pcm:'4.wav'}];
const gameFixture=gameBox.window.__fixture();
gameMusic.resetAudioSettings();
gameMusic.setMasterVolume(1);gameMusic.setSfxVolume(0.5);
const oscBefore=scheduled;
gameFixture.state.mode='briefing';
gameBox.document.querySelector('#start').onclick(); // calls tone(400, .15)
assert(scheduled>oscBefore,'tone() creates oscillator when unmuted');
const sfxCountBefore=sfxVolumes.length;
const cmd=gameFixture.state.humans.find(h=>h.type==='commander');
gameFixture.giveOrder(cmd,2); // calls sound(..., 0.55)
assert.equal(sfxVolumes.length,sfxCountBefore+1,'sound() plays when unmuted');
assert(Math.abs(sfxVolumes[sfxVolumes.length-1]-0.55*0.5)<1e-6,'sound() volume scales by effectiveSfxGain');
gameMusic.setSfxMuted(true);
const oscMuted=scheduled,sfxMutedCount=sfxVolumes.length;
gameFixture.giveOrder(cmd,1);
gameBox.document.querySelector('#start').onclick();
assert.equal(sfxVolumes.length,sfxMutedCount,'Muted SFX skips sound() playback');
assert.equal(scheduled,oscMuted,'Muted SFX skips tone() oscillator');
gameMusic.resetAudioSettings();

for(const id of ['audio-master','audio-music','audio-sfx','audio-mute-music','audio-mute-sfx','audio-reset','unit-inspector']){
 assert(html.includes('id="'+id+'"'),'index.html missing #'+id);
}

// #56: Pure Node gm.dls bank builder (when gm.dls exists) & upgraded WebAudio fallback GM synth tests.
const gmDlsPath=require('node:path').join(process.env.WINDIR||'C:\\Windows','System32','drivers','gm.dls');
if(process.platform==='win32'&&fs.existsSync(gmDlsPath)){
 const os=require('node:os'),path=require('node:path');
 const {buildWindowsMidiBank,ensureWindowsMidiBank}=require('./build-windows-midi-bank.cjs');
 const tmpDir=fs.mkdtempSync(path.join(os.tmpdir(),'triumph-gm-'));
 const tmpBank=path.join(tmpDir,'gm-bank.js');
 try{
  const first=ensureWindowsMidiBank({root:tmpDir,sourcePath:gmDlsPath,targetPath:tmpBank,silent:true});
  assert.equal(first.created,true);
  assert.equal(first.wavesCount,495,'build-windows-midi-bank.cjs extracts 495 PCM waves');
  const second=ensureWindowsMidiBank({root:tmpDir,sourcePath:gmDlsPath,targetPath:tmpBank,silent:true});
  assert.equal(second.created,false,'ensureWindowsMidiBank does not rebuild existing bank');
  const builtBox={window:{}};vm.createContext(builtBox);
  vm.runInContext(fs.readFileSync(tmpBank,'utf8'),builtBox);
  const builtBank=builtBox.window.WINDOWS_MIDI_BANK;
  assert.equal(builtBank.waves.length,495);
  for(let i=0;i<128;i++)assert(builtBank.instruments['melodic:'+i],'Missing melodic:'+i);
  assert(builtBank.instrumentArt?.['melodic:56']?.sus!==undefined,'gm-bank captures Trumpet DLS art1 envelope');
  assert(builtBank.instrumentArt?.['melodic:118']?.eg2Pitch,'gm-bank captures Synth Drum pitch envelope');
  assert(Object.keys(builtBank.instruments).some(k=>k.startsWith('drum:')),'Missing drum bank');
  const rebuilt=buildWindowsMidiBank({root:tmpDir,sourcePath:gmDlsPath,targetPath:tmpBank});
  assert.equal(rebuilt.wavesCount,495);
 }finally{
  fs.rmSync(tmpDir,{recursive:true,force:true});
 }
}

{
 const synthNotes=[];
 for(let fam=0;fam<16;fam++)synthNotes.push([0,.15,60,.8,0,fam*8]);
 for(const prog of [29,45,47,55,80])synthNotes.push([0,.15,64,.8,0,prog]);
 for(const dp of [35,36,37,38,39,40,41,42,44,45,46,49,50,51,53,54,55,56,60,80])synthNotes.push([0,.15,dp,.8,9,0]);

 function runSynthCheck(withFilterAndNoise){
  let oscCount=0,bufSrcCount=0,bufCreated=0,synthInterval=null;
  const filterTypes=[],bassCutoffs=[],brassSweeps=[],gainNodes=[];
  class SynthContext{
   constructor(){this.currentTime=0;this.state='running';this.sampleRate=44100;this.destination={isDest:true};}
   resume(){return Promise.resolve();}
   suspend(){return Promise.resolve();}
   createGain(){
    const n={connectedTo:[],gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(d){n.connectedTo.push(d);},disconnect(){}};
    gainNodes.push(n);return n;
   }
   createOscillator(){
    const n={type:'sine',frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){},start(){oscCount++;},stop(){}};
    return n;
   }
  }
  if(withFilterAndNoise){
   SynthContext.prototype.createBiquadFilter=function(){
    const f={
     frequency:{
      setValueAtTime(v){if(f.type==='lowpass'&&v<=650)bassCutoffs.push(v);},
      linearRampToValueAtTime(v){brassSweeps.push(v);},
      exponentialRampToValueAtTime(){}
     },
     Q:{setValueAtTime(){}},
     connect(){},
     disconnect(){}
    };
    let _t='lowpass';
    Object.defineProperty(f,'type',{get(){return _t;},set(v){_t=v;filterTypes.push(v);}});
    return f;
   };
   SynthContext.prototype.createBuffer=function(ch,len,rate){
    assert.equal(ch,1);assert(len>0);assert(rate>0);bufCreated++;
    return {getChannelData:()=>new Float32Array(len)};
   };
   SynthContext.prototype.createBufferSource=function(){
    return {buffer:null,playbackRate:{setValueAtTime(){}},connect(){},disconnect(){},start(){bufSrcCount++;},stop(){}};
   };
  }
  const sBox={window:{AudioContext:SynthContext,ORIGINAL_MUSIC:{0:{duration:2,notes:synthNotes}},ROYALTY_FREE_MUSIC:{}},setInterval:fn=>(synthInterval=fn,1),clearInterval:()=>{synthInterval=null;},console};
  vm.createContext(sBox);
  vm.runInContext(fs.readFileSync('music.js','utf8'),sBox);
  sBox.window.TriumphMusic.select(0);
  sBox.window.TriumphMusic.unlock();
  synthInterval();
  sBox.window.TriumphMusic.stop();
  return {oscCount,bufSrcCount,bufCreated,filterTypes,bassCutoffs,brassSweeps,gainNodes};
 }

 const rich=runSynthCheck(true);
 assert.equal(rich.bufCreated,1,'Shared white-noise AudioBuffer is lazily created once');
 assert(rich.bufSrcCount>0,'Upgraded drum synth schedules BufferSource noise bursts');
 assert(rich.oscCount>0,'Upgraded synth schedules oscillators');
 assert(rich.filterTypes.includes('lowpass')&&rich.filterTypes.includes('highpass')&&rich.filterTypes.includes('bandpass'),'Upgraded synth uses lowpass/highpass/bandpass BiquadFilters');
 assert(rich.bassCutoffs.length>0,'Bass family uses warm lowpass <=650Hz');
 assert(rich.brassSweeps.length>0,'Brass family uses filter sweep');
 assert(rich.gainNodes.some(g=>g.connectedTo.some(d=>d&&!d.isDest)),'Voice gains route through trackGain/masterGain');

 const minimal=runSynthCheck(false);
 assert.equal(minimal.bufCreated,0);
 assert.equal(minimal.bufSrcCount,0);
 assert(minimal.oscCount>=synthNotes.length,'Minimal AudioContext without filter/noise degrades cleanly to oscillators for every note');
}
console.log('Passed 15 compositions (title + 14 planets), theme/planet aliases, local deterministic provenance, selector wiring, per-planet mission auto-selection, campaign-menu previews, original Mission 1-9 preservation, persistent manual override, Auto restoration, audio mixer settings/controls/SFX scaling, GM bank builder, upgraded fallback GM synth and scheduler/mute switching. Live audio is separate.');
