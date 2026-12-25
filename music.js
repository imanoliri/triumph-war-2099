'use strict';
// Original MIDI performances & Royalty-Free Soundtrack Matrix, synthesized locally without downloads or network access.
(() => {
 let context,masterGain,trackGain,trackMix,reverbNode,reverbGain,timer,track,origin=0,cursor=0,enabled=true,unlocked=false,paused=false,currentHandle=0,missionHandle=0,override="auto",noiseBuffer=null,noiseContext=null;
 const voices=new Set(),buffers=new Map(),chokeGroups=new Map();
 const STORAGE_KEY = 'triumph-audio-settings';
 const DEFAULT_SETTINGS = Object.freeze({ masterVolume: 0.9, musicVolume: 0.95, sfxVolume: 0.55, musicMuted: false, sfxMuted: false });
 let boundControls = null;

 function clamp01(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
 }

 function loadAudioSettings() {
  try {
   if (typeof localStorage === 'undefined') return { ...DEFAULT_SETTINGS };
   const raw = localStorage.getItem(STORAGE_KEY);
   if (!raw) return { ...DEFAULT_SETTINGS };
   const parsed = JSON.parse(raw);
   if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_SETTINGS };
   return {
    masterVolume: parsed.masterVolume === undefined ? DEFAULT_SETTINGS.masterVolume : clamp01(parsed.masterVolume),
    musicVolume: parsed.musicVolume === undefined ? DEFAULT_SETTINGS.musicVolume : clamp01(parsed.musicVolume),
    sfxVolume: parsed.sfxVolume === undefined ? DEFAULT_SETTINGS.sfxVolume : clamp01(parsed.sfxVolume),
    musicMuted: Boolean(parsed.musicMuted),
    sfxMuted: Boolean(parsed.sfxMuted)
   };
  } catch {
   return { ...DEFAULT_SETTINGS };
  }
 }

 function saveAudioSettings() {
  try {
   if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, JSON.stringify(audioSettings));
  } catch {}
 }

 let audioSettings = loadAudioSettings();

 function effectiveMusicGain() {
  return (!enabled || audioSettings.musicMuted) ? 0 : audioSettings.masterVolume * audioSettings.musicVolume;
 }

 function effectiveSfxGain() {
  return audioSettings.sfxMuted ? 0 : audioSettings.masterVolume * audioSettings.sfxVolume;
 }

 function syncGain() {
  if (masterGain && context) {
   try {
    masterGain.gain.setValueAtTime(effectiveMusicGain(), context.currentTime || 0);
   } catch {}
  }
 }

 function syncBoundControls() {
  if (!boundControls) return;
  const pct = v => `${Math.round(clamp01(v) * 100)}%`;
  if (boundControls.master) boundControls.master.value = String(Math.round(audioSettings.masterVolume * 100));
  if (boundControls.music) boundControls.music.value = String(Math.round(audioSettings.musicVolume * 100));
  if (boundControls.sfx) boundControls.sfx.value = String(Math.round(audioSettings.sfxVolume * 100));
  if (boundControls.masterVal) boundControls.masterVal.textContent = pct(audioSettings.masterVolume);
  if (boundControls.musicVal) boundControls.musicVal.textContent = pct(audioSettings.musicVolume);
  if (boundControls.sfxVal) boundControls.sfxVal.textContent = pct(audioSettings.sfxVolume);
  if (boundControls.muteMusic) boundControls.muteMusic.checked = Boolean(audioSettings.musicMuted);
  if (boundControls.muteSfx) boundControls.muteSfx.checked = Boolean(audioSettings.sfxMuted);
 }

 function ensureContext() {
  context ??= new (window.AudioContext || window.webkitAudioContext)();
  if (!masterGain && context.createGain) {
   masterGain = context.createGain();
   masterGain.connect(context.destination);
  }
  syncGain();
  return context;
 }
 const BASE_THEME_KEYS = [
  'title', 'snow', 'maritime', 'capital', 'desert', 'jungle', 'volcanic', 'undercity',
  'industrial', 'mercenary', 'toxic-marsh', 'airless-moon', 'floating-habitats', 'abandoned', 'orbital-scrapyard'
 ];
 const STAGE_PLANET_KEYS = BASE_THEME_KEYS.filter(k => k !== 'title');
 const THEME_KEYS = [
  ...BASE_THEME_KEYS,
  ...STAGE_PLANET_KEYS.flatMap(k => [`${k}-m2`, `${k}-boss`])
 ];
 const THEME_MAP = {
  'title': 'title', 'briefing': 'title', 'title/briefing': 'title',
  'snow': 'snow', 'arctic': 'snow', 'arctic/snow': 'snow', 'cryon': 'snow',
  'maritime': 'maritime', 'harbor': 'maritime', 'maritime/harbor': 'maritime', 'pelagos': 'maritime',
  'capital': 'capital', 'urban': 'capital', 'capital/urban': 'capital', 'aurelia': 'capital',
  'desert': 'desert', 'khora-prime': 'desert', 'khora prime': 'desert',
  'jungle': 'jungle', 'verdantia': 'jungle',
  'volcanic': 'volcanic', 'ignis': 'volcanic',
  'undercity': 'undercity', 'umbra': 'undercity',
  'industrial': 'industrial', 'ferrum': 'industrial',
  'mercenary': 'mercenary', 'vanguard': 'mercenary', 'mercenary frontier': 'mercenary',
  'toxic-marsh': 'toxic-marsh', 'toxic marsh': 'toxic-marsh', 'vex-mire': 'toxic-marsh',
  'airless-moon': 'airless-moon', 'airless moon': 'airless-moon', 'luna-ix': 'airless-moon',
  'floating-habitats': 'floating-habitats', 'floating habitats': 'floating-habitats', 'aetheris': 'floating-habitats',
  'abandoned': 'abandoned', 'abandoned world': 'abandoned', 'ashen': 'abandoned',
  'orbital-scrapyard': 'orbital-scrapyard', 'orbital scrapyard': 'orbital-scrapyard', 'orbital': 'orbital-scrapyard', 'station-sigma': 'orbital-scrapyard'
 };

 function getOriginalTrackData(handle) {
  return window.ORIGINAL_MIDI_RICH?.[handle] || window.ORIGINAL_MUSIC?.[handle];
 }

 function resolveTrack(handle) {
  if (handle === undefined || handle === null) return getOriginalTrackData(0) || window.ROYALTY_FREE_MUSIC?.['title'];
  if (String(handle).trim() === '13') {
   return getOriginalTrackData(13) || getOriginalTrackData(14) || getOriginalTrackData(0);
  }
  if (typeof handle === 'number' && handle >= 14 && handle < 14 + THEME_KEYS.length) {
   if (handle === 14 && getOriginalTrackData(14) && String(override).trim() === 'auto') {
    return getOriginalTrackData(14);
   }
   const key = THEME_KEYS[handle - 14];
   return window.ROYALTY_FREE_MUSIC?.[key] || getOriginalTrackData(0);
  }
  const orig = getOriginalTrackData(handle);
  if (orig) return orig;
  if (window.ROYALTY_FREE_MUSIC?.[handle]) return window.ROYALTY_FREE_MUSIC[handle];
  const normalized = String(handle).trim().toLowerCase();
  const suffixMatch = normalized.match(/^(.+?)-(m2|boss)$/);
  const baseLookup = suffixMatch ? suffixMatch[1] : normalized;
  const baseKey = THEME_MAP[baseLookup] || (BASE_THEME_KEYS.includes(baseLookup) ? baseLookup : null);
  const themeKey = suffixMatch && baseKey && baseKey !== 'title' ? `${baseKey}-${suffixMatch[2]}` : baseKey;
  if (themeKey && window.ROYALTY_FREE_MUSIC?.[themeKey]) return window.ROYALTY_FREE_MUSIC[themeKey];
  return getOriginalTrackData(0) || window.ROYALTY_FREE_MUSIC?.['title'];
 }

 function getOriginalBriefingTrack() {
  return getOriginalTrackData(14) ? 14 : 0;
 }

 function resolveThemeKey(theme, stage = null) {
  if (theme === undefined || theme === null) return 'title';
  const norm = String(theme).trim().toLowerCase();
  const suffixMatch = norm.match(/^(.+?)-(m2|boss)$/);
  const rawBase = suffixMatch ? suffixMatch[1] : norm;
  const base = THEME_MAP[rawBase] || (BASE_THEME_KEYS.includes(rawBase) ? rawBase : 'title');
  const targetStage = (stage && stage !== 'base' && stage !== 'm1') ? String(stage).trim().toLowerCase() : suffixMatch?.[2] || '';
  if ((targetStage === 'm2' || targetStage === 'boss') && base !== 'title') {
   return `${base}-${targetStage}`;
  }
  return base;
 }

 function getMissionTrackKey(mission) {
  if (!mission || typeof mission !== 'object') return resolveThemeKey(mission);
  const rawId = mission.id !== undefined && mission.id !== null ? String(mission.id).trim() : '';
  const isOrigIndex = /^(?:[0-8])$/.test(rawId);
  if (mission.kind === 'original' || isOrigIndex) {
   if (mission.stage === 'briefing') return getOriginalBriefingTrack();
   if (typeof mission.music === 'number') return mission.music;
   const mapIndex = mission.baseMapIndex ?? (isOrigIndex ? window.ORIGINAL?.maps?.[Number(rawId)]?.index : undefined);
   const origHandle = mapIndex !== undefined ? window.ORIGINAL_RULES?.maps?.[mapIndex]?.music : undefined;
   if (typeof origHandle === 'number') return origHandle;
  }
  const env = mission.environment || (mission.planetId === 'khora-prime' ? 'desert' : mission.planetId);
  const base = resolveThemeKey(env);
  if (base === 'title') return 'title';
  if (mission.role === 'boss' || Boolean(mission.boss) || /-m3$/i.test(rawId)) return `${base}-boss`;
  if (/-m2$/i.test(rawId)) return `${base}-m2`;
  return base;
 }

 function sampled(n,when){const bank=window.WINDOWS_MIDI_BANK;if(!bank||!context.createBufferSource)return false;
  const [start,duration,pitch,velocity,channel,program,midiPan=0,bendSemis=0,swells=null]=n,drum=channel===9;
  const instKey=(drum?'drum:':'melodic:')+program,fallbackKey=(drum?'drum:':'melodic:')+'0';
  const regions=bank.instruments[instKey]||bank.instruments[fallbackKey];
  const region=regions?.find(r=>pitch>=r.low&&pitch<=r.high&&velocity*127>=r.vlow&&velocity*127<=r.vhigh);if(!region)return false;
  const wave=bank.waves[region.wave],sample=region.sample||wave.sample;if(!sample)return false;
  if(!buffers.has(region.wave)){const bytes=atob(wave.pcm),buffer=context.createBuffer(1,wave.frames,wave.rate),pcm=buffer.getChannelData(0);for(let i=0;i<pcm.length;i++){let v=bytes.charCodeAt(i*2)|(bytes.charCodeAt(i*2+1)<<8);if(v&32768)v-=65536;pcm[i]=v/32768;}buffers.set(region.wave,buffer);}
  const art=region.art||bank.instrumentArt?.[instKey]||null;
  const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffers.get(region.wave);
  const rate=2**((pitch+bendSemis-sample.root+sample.fine/100)/12);source.playbackRate.setValueAtTime(rate,when);
  if(!drum&&art?.eg2Pitch&&art?.eg2Dec&&source.playbackRate.exponentialRampToValueAtTime){
   const startRate=2**((pitch+bendSemis+art.eg2Pitch-sample.root+sample.fine/100)/12);
   source.playbackRate.setValueAtTime(startRate,when);
   source.playbackRate.exponentialRampToValueAtTime(Math.max(0.05,rate),when+Math.max(.02,Math.min(1.5,art.eg2Dec)));
  }
  const loop=sample.loops?.[0];
  const natLen=wave.frames/wave.rate/rate;
  const hasLoop=!drum&&Boolean(loop&&loop[1]>0);
  if(hasLoop){source.loop=true;source.loopStart=loop[0]/wave.rate;source.loopEnd=(loop[0]+loop[1])/wave.rate;}
  const atk=Math.max(.003,Math.min(.25,art?.atk||.005));
  const sus=art?.sus!==undefined?Math.max(0,Math.min(1,art.sus)):1;
  let dec=art?.dec||0;
  // DLS 1.0 CONN_SRC_KEYNUMBER scales normalized key (pitch / 128), not (pitch - 60).
  if(dec>0&&art?.keyDec)dec=Math.max(.05,dec*(2**(art.keyDec*(pitch/128))));
  const rel=Math.max(.025,Math.min(drum?.25:1.6,art?.rel||(drum?.05:program<8?.35:.2)));
  // Unlooped melodic percussion (Taiko, Synth Drum, Woodblock, Orchestra Hit, Pizzicato) and drums ring to natural sample decay.
  const holdLen=hasLoop?Math.min(Math.max(.02,duration),20):Math.min(natLen,Math.max(duration,drum?natLen:Math.min(natLen,duration+rel*.8)));
  // Concave GM/DLS velocity-to-amplitude curve keeps accompaniment balanced under brass/lead melodies.
  const velGain=Math.pow(Math.max(0,Math.min(1,velocity)),1.65);
  const level=Math.max(.0001,velGain*(sample.gain??1)*(drum?.48:.34));
  const peakAt=when+Math.min(atk,Math.max(.002,holdLen*.6));
  const releaseAt=when+Math.max(.007,holdLen);
  const stopAt=releaseAt+rel;
  gain.gain.setValueAtTime(0,when);
  gain.gain.linearRampToValueAtTime(level,peakAt);
  if(hasLoop&&dec>0&&sus<.95&&releaseAt>peakAt+.01){
   const susLevel=Math.max(.0001,level*Math.max(.04,sus));
   const decFull=peakAt+dec;
   if(releaseAt<decFull){
    // Interpolate exact exponential decay value at releaseAt instead of collapsing to susLevel.
    const frac=Math.max(0,Math.min(1,(releaseAt-peakAt)/dec));
    const levelAtRelease=Math.max(.0001,level*Math.pow(susLevel/level,frac));
    gain.gain.exponentialRampToValueAtTime(levelAtRelease,releaseAt);
   }else{
    gain.gain.exponentialRampToValueAtTime(susLevel,decFull);
    gain.gain.setValueAtTime(susLevel,releaseAt);
   }
  }else if(Array.isArray(swells)&&swells.length){
   for(const [off,ratio] of swells){
    const tSw=when+off;
    if(tSw>peakAt+.005&&tSw<releaseAt-.005)gain.gain.linearRampToValueAtTime(Math.max(.0001,level*ratio),tSw);
   }
  }else{
   gain.gain.setValueAtTime(level,releaseAt);
  }
  gain.gain.exponentialRampToValueAtTime(.0001,stopAt);
  const chokeId=drum?(region.keyGroup||([42,44,46].includes(pitch)?1:0)):0;
  if(chokeId){
   const prev=chokeGroups.get(chokeId);
   if(prev&&prev.gain&&prev.source){
    try{
     prev.gain.gain.cancelScheduledValues?.(when);
     prev.gain.gain.setValueAtTime(Math.max(.0001,prev.level*.5),when);
     prev.gain.gain.exponentialRampToValueAtTime(.0001,when+.018);
     prev.source.stop(when+.022);
    }catch{}
   }
   chokeGroups.set(chokeId,{source,gain,level});
  }
  const panVal=Math.max(-1,Math.min(1,(midiPan||0)+(art?.pan||0)));
  const dest=trackMix||trackGain||masterGain||context.destination;
  const panner=(Math.abs(panVal)>.03&&typeof context.createStereoPanner==='function')?context.createStereoPanner():null;
  if(panner){panner.pan.setValueAtTime(panVal,when);source.connect(gain);gain.connect(panner);panner.connect(dest);}
  else{source.connect(gain);gain.connect(dest);}
  const entry={source,gain,panner,stop(){try{source.stop();}catch{}}};
  voices.add(entry);
  source.onended=()=>{voices.delete(entry);source.disconnect();gain.disconnect();panner?.disconnect?.();};
  source.start(when);source.stop(stopAt+.02);return true;
 }
 function stop(){if(timer)clearInterval(timer);timer=null;chokeGroups.clear();for(const v of voices){try{v.stop();}catch{}}voices.clear();if(reverbNode){try{reverbNode.disconnect?.();}catch{}reverbNode=null;}if(reverbGain){try{reverbGain.disconnect?.();}catch{}reverbGain=null;}if(trackMix){try{trackMix.disconnect?.();}catch{}trackMix=null;}if(trackGain){try{trackGain.gain?.setValueAtTime?.(0,context?.currentTime||0);trackGain.disconnect?.();}catch{}trackGain=null;}}
 function getNoiseBuffer(){
  if(!context||typeof context.createBuffer!=='function'||typeof context.createBufferSource!=='function')return null;
  if(noiseBuffer&&noiseContext===context)return noiseBuffer;
  const rate=context.sampleRate||44100,frames=Math.max(1,Math.floor(rate*.5));
  const buffer=context.createBuffer(1,frames,rate),data=buffer.getChannelData(0);
  for(let i=0;i<frames;i++)data[i]=Math.random()*2-1;
  noiseBuffer=buffer;noiseContext=context;return noiseBuffer;
 }
 function attachFilter(dest,spec,when,peakTime,endTime){
  if(!spec||typeof context.createBiquadFilter!=='function')return null;
  const filter=context.createBiquadFilter();
  filter.type=spec.type||'lowpass';
  if(filter.frequency?.setValueAtTime){
   filter.frequency.setValueAtTime(Math.max(20,spec.startFreq),when);
   if(spec.peakFreq&&filter.frequency.linearRampToValueAtTime)filter.frequency.linearRampToValueAtTime(Math.max(20,spec.peakFreq),peakTime);
   if(spec.endFreq&&filter.frequency.exponentialRampToValueAtTime)filter.frequency.exponentialRampToValueAtTime(Math.max(20,spec.endFreq),Math.max(peakTime+.005,endTime));
  }
  if(spec.q!==undefined&&filter.Q?.setValueAtTime)filter.Q.setValueAtTime(spec.q,when);
  filter.connect(dest);return filter;
 }
 function trackVoice(src,nodes,when,stopAt){
  voices.add(src);
  src.onended=()=>{voices.delete(src);for(const node of nodes){try{node.disconnect?.();}catch{}}};
  src.start(when);src.stop(stopAt);
 }
 function playTone(dest,type,startFreq,endFreq,when,dur,level,filterSpec,attack=.004,rampTime=null,sustain=.0001,release=.02){
  const o=context.createOscillator(),g=context.createGain();
  o.type=type;
  o.frequency.setValueAtTime(Math.max(20,startFreq),when);
  if(endFreq&&endFreq!==startFreq)o.frequency.exponentialRampToValueAtTime(Math.max(20,endFreq),when+Math.max(.008,rampTime??dur));
  const peakTime=when+Math.min(attack,Math.max(.002,dur*.6)),sustainTime=Math.max(peakTime+.006,when+dur),endTime=sustainTime+release;
  g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(Math.max(.0001,level),peakTime);
  g.gain.exponentialRampToValueAtTime(Math.max(.0001,level*sustain),sustainTime);
  g.gain.exponentialRampToValueAtTime(.0001,endTime);
  const filter=attachFilter(g,filterSpec,when,peakTime,endTime);
  o.connect(filter||g);g.connect(dest);
  trackVoice(o,filter?[o,filter,g]:[o,g],when,endTime+.015);
 }
 function playNoiseBurst(dest,when,dur,level,filterSpec,fallbackFreq=4200,fallbackEndFreq=1800,fallbackType='triangle'){
  const nbuf=getNoiseBuffer();
  if(!nbuf){playTone(dest,fallbackType,fallbackFreq,fallbackEndFreq,when,dur,level*.6,filterSpec,.002,dur,.0001,.02);return;}
  const src=context.createBufferSource(),g=context.createGain();
  src.buffer=nbuf;
  const endTime=when+Math.max(.01,dur);
  g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(Math.max(.0001,level),when+.003);
  g.gain.exponentialRampToValueAtTime(.0001,endTime);
  const filter=attachFilter(g,filterSpec,when,when+.006,endTime);
  src.connect(filter||g);g.connect(dest);
  trackVoice(src,filter?[src,filter,g]:[src,g],when,endTime+.02);
 }
 const TOM_BASE={41:82,43:98,45:116,47:138,48:164,50:196};
 function playDrum(pitch,duration,velocity,when,dest){
  const vel=Math.max(.05,Math.min(1,velocity)),hasNoise=Boolean(getNoiseBuffer());
  if(pitch===35||pitch===36){
   playTone(dest,'sine',pitch===35?115:135,pitch===35?36:42,when,.22,vel*.22,{type:'lowpass',startFreq:260,q:.9},.004,.09);
   if(hasNoise)playNoiseBurst(dest,when,.018,vel*.06,{type:'bandpass',startFreq:1600,q:1});
   return;
  }
  if(pitch===38||pitch===40){
   playTone(dest,'triangle',pitch===40?205:185,108,when,.13,vel*.11,{type:'lowpass',startFreq:1200,q:.8},.003,.08);
   if(hasNoise)playNoiseBurst(dest,when,.17,vel*.13,{type:'highpass',startFreq:pitch===40?1700:1400,q:.8});
   return;
  }
  if(pitch===42||pitch===44){
   playNoiseBurst(dest,when,pitch===44?.075:.048,vel*.065,{type:'highpass',startFreq:7200,q:1},6400,4200,'square');
   return;
  }
  if(pitch===46){
   playNoiseBurst(dest,when,Math.min(.42,Math.max(.26,duration)),vel*.075,{type:'highpass',startFreq:6400,q:.9},5800,3600,'square');
   return;
  }
  if(pitch===51||pitch===53||pitch===59){
   playNoiseBurst(dest,when,.36,vel*.065,{type:'highpass',startFreq:5000,q:1.1},4800,3200,'triangle');
   if(pitch===53)playTone(dest,'triangle',1240,1180,when,.16,vel*.04,{type:'bandpass',startFreq:1400,q:2},.002,.14);
   return;
  }
  if(pitch===49||pitch===52||pitch===55||pitch===57){
   const isSplash=pitch===55;
   playNoiseBurst(dest,when,isSplash?.26:.55,vel*.085,{type:'highpass',startFreq:isSplash?5200:3600,q:.8},4400,2200,'sawtooth');
   return;
  }
  if(TOM_BASE[pitch]){
   const base=TOM_BASE[pitch];
   playTone(dest,'triangle',base*1.45,base*.72,when,.22,vel*.15,{type:'lowpass',startFreq:base*5,q:.9},.004,.15);
   return;
  }
  if(pitch===39){
   playNoiseBurst(dest,when,.14,vel*.11,{type:'bandpass',startFreq:1500,q:1.4},1400,820,'triangle');
   return;
  }
  if(pitch===37){
   playTone(dest,'triangle',740,340,when,.045,vel*.11,{type:'bandpass',startFreq:1200,q:1.2},.002,.04);
   if(hasNoise)playNoiseBurst(dest,when,.03,vel*.05,{type:'highpass',startFreq:2200,q:1});
   return;
  }
  if(pitch===56){
   playTone(dest,'square',562,540,when,.14,vel*.065,{type:'bandpass',startFreq:840,q:2},.002,.12);
   return;
  }
  if(pitch===54||pitch===69||pitch===70||pitch===73||pitch===74||pitch===82){
   playNoiseBurst(dest,when,.085,vel*.06,{type:'highpass',startFreq:5200,q:1},5000,3800,'triangle');
   return;
  }
  if(pitch===80||pitch===81){
   playTone(dest,'sine',2100,2080,when,pitch===80?.07:.24,vel*.06,{type:'highpass',startFreq:1600,q:1},.002,.12);
   return;
  }
  const percFreq=120+(pitch%24)*26;
  playTone(dest,'triangle',percFreq*1.25,percFreq*.78,when,.11,vel*.11,{type:'lowpass',startFreq:percFreq*4,q:1},.003,.09);
 }
 const GM_FAMILIES=[
  {type:'triangle',mult:3.6,endMult:1.5,minCut:450,maxCut:4800,q:.8,attack:.005,sustain:.25,release:.22,gain:.068},
  {type:'sine',mult:4,endMult:2.2,minCut:600,maxCut:6000,q:.7,attack:.004,sustain:.15,release:.18,gain:.065},
  {type:'square',mult:2.6,endMult:2.4,minCut:400,maxCut:3400,q:.8,attack:.012,sustain:.82,release:.08,gain:.044},
  {type:'sawtooth',mult:3.4,endMult:1.5,minCut:420,maxCut:4200,q:1.1,attack:.006,sustain:.36,release:.14,gain:.050},
  {type:'sawtooth',mult:3.2,endMult:2,minCut:240,maxCut:650,q:1,attack:.005,sustain:.52,release:.10,gain:.080},
  {type:'sawtooth',mult:3,endMult:2.4,minCut:420,maxCut:3200,q:.7,attack:.055,sustain:.78,release:.24,gain:.048},
  {type:'sawtooth',mult:3.2,endMult:2.5,minCut:450,maxCut:3400,q:.7,attack:.075,sustain:.80,release:.28,gain:.046},
  {type:'sawtooth',mult:2.0,peakMult:5.4,endMult:3.2,minCut:420,maxCut:5800,q:1.8,attack:.022,sustain:.78,release:.14,gain:.058},
  {type:'square',mult:2.8,endMult:2.2,minCut:420,maxCut:3600,q:1.2,attack:.022,sustain:.70,release:.10,gain:.044},
  {type:'triangle',mult:3,endMult:2.4,minCut:500,maxCut:4200,q:.8,attack:.030,sustain:.76,release:.12,gain:.056},
  {type:'sawtooth',mult:4.2,endMult:2.6,minCut:500,maxCut:5200,q:1.6,attack:.010,sustain:.72,release:.11,gain:.046},
  {type:'sawtooth',mult:2.6,endMult:1.9,minCut:360,maxCut:2400,q:.8,attack:.110,sustain:.82,release:.32,gain:.044},
  {type:'sawtooth',mult:4,endMult:1.8,minCut:420,maxCut:4800,q:1.8,attack:.020,sustain:.55,release:.22,gain:.048},
  {type:'triangle',mult:3.4,endMult:1.7,minCut:450,maxCut:4000,q:1.1,attack:.008,sustain:.35,release:.16,gain:.054},
  {type:'triangle',mult:3,endMult:1.2,minCut:300,maxCut:2600,q:1,attack:.004,sustain:.20,release:.12,gain:.066},
  {type:'triangle',mult:3,endMult:1.8,minCut:350,maxCut:3600,q:1.2,attack:.012,sustain:.45,release:.18,gain:.048}
 ];
 function note(n,when){const [start,duration,pitch,velocity,channel,program]=n;
  if(voices.size>256)return;if(sampled(n,when))return;
  const dest=trackMix||trackGain||masterGain||context.destination;
  if(channel===9){playDrum(pitch,duration,velocity,when,dest);return;}
  const prog=(Number.isFinite(program)?program:0)&127,family=(prog>>3)&15,baseSpec=GM_FAMILIES[family];
  let type=baseSpec.type,attack=baseSpec.attack,sustain=baseSpec.sustain,release=baseSpec.release,maxCut=baseSpec.maxCut,q=baseSpec.q;
  if(prog===45||prog===47||prog===55){attack=.005;sustain=prog===45?.16:prog===55?.38:.26;if(prog===47)type='triangle';if(prog===55)maxCut=5600;}
  else if(prog===7){type='sawtooth';attack=.003;sustain=.28;maxCut=4600;q=2.0;}
  else if(prog===36||prog===37){type='sawtooth';attack=.003;sustain=.35;maxCut=1400;q=1.8;}
  else if(prog===29||prog===30){maxCut=5400;q=1.6;}
  else if(prog===80){type='square';}
  const freq=440*2**((pitch-69)/12),length=Math.min(Math.max(.02,duration),20),level=Math.max(.0001,velocity*baseSpec.gain);
  const clampCut=f=>Math.min(maxCut,Math.max(baseSpec.minCut,f));
  const filterSpec={type:'lowpass',startFreq:clampCut(freq*baseSpec.mult),peakFreq:baseSpec.peakMult?clampCut(freq*baseSpec.peakMult):null,endFreq:clampCut(freq*baseSpec.endMult),q};
  const o=context.createOscillator(),g=context.createGain();
  o.type=type;o.frequency.setValueAtTime(freq,when);
  const peakTime=when+Math.min(attack,Math.max(.003,length*.6)),sustainTime=Math.max(peakTime+.008,when+length),endTime=sustainTime+release;
  g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(level,peakTime);
  g.gain.exponentialRampToValueAtTime(Math.max(.0001,level*sustain),sustainTime);
  g.gain.exponentialRampToValueAtTime(.0001,endTime);
  const filter=attachFilter(g,filterSpec,when,peakTime,endTime);
  o.connect(filter||g);g.connect(dest);
  trackVoice(o,filter?[o,filter,g]:[o,g],when,endTime+.015);
  // Subtle detuned chorus/ensemble second voice for Brass (56-63), Strings (48-51), and Orchestra Hit (55).
  if(voices.size<220&&((prog>=48&&prog<=51)||(prog>=55&&prog<=63))){
   const o2=context.createOscillator(),g2=context.createGain();
   o2.type=prog===55?'square':'sawtooth';
   o2.frequency.setValueAtTime(freq*(prog===55?.5:1.0035),when);
   g2.gain.setValueAtTime(0,when);g2.gain.linearRampToValueAtTime(level*.42,peakTime);
   g2.gain.exponentialRampToValueAtTime(Math.max(.0001,level*sustain*.35),sustainTime);
   g2.gain.exponentialRampToValueAtTime(.0001,endTime);
   o2.connect(g2);g2.connect(dest);
   trackVoice(o2,[o2,g2],when,endTime+.015);
  }
 }
 function schedule(){if(!track||!context||context.state!=='running')return;const horizon=context.currentTime+.25;
  while(origin+track.duration<context.currentTime){origin+=track.duration;cursor=0;}
  while(cursor<track.notes.length&&origin+track.notes[cursor][0]<horizon){const n=track.notes[cursor++],when=origin+n[0];if(when>=context.currentTime-.03)note(n,Math.max(context.currentTime,when));}
  if(cursor===track.notes.length&&origin+track.duration<horizon){origin+=track.duration;cursor=0;}
 }
 function createRoomImpulse(){
  if(!context||typeof context.createConvolver!=='function'||typeof context.createBuffer!=='function')return null;
  try{
   const sr=context.sampleRate||44100,len=Math.max(1,Math.floor(sr*.42));
   const buf=context.createBuffer(1,len,sr),data=buf.getChannelData(0);
   let seed=0x2099cafe;
   for(let i=0;i<len;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const white=(seed/0xffffffff)*2-1;
    data[i]=white*Math.pow(1-i/len,3.2)*.5;
   }
   const conv=context.createConvolver();
   conv.buffer=buf;
   return conv;
  }catch{return null;}
 }
 function start(){stop();if(!enabled||!track||!unlocked)return;ensureContext();if(context.createGain){trackGain=context.createGain();trackGain.connect(masterGain||context.destination);if(typeof context.createDynamicsCompressor==='function'){trackMix=context.createDynamicsCompressor();trackMix.threshold?.setValueAtTime?.(-14,context.currentTime||0);trackMix.knee?.setValueAtTime?.(12,context.currentTime||0);trackMix.ratio?.setValueAtTime?.(4,context.currentTime||0);trackMix.attack?.setValueAtTime?.(.004,context.currentTime||0);trackMix.release?.setValueAtTime?.(.14,context.currentTime||0);trackMix.connect(trackGain);}else{trackMix=trackGain;}const conv=createRoomImpulse();if(conv){reverbNode=conv;reverbGain=context.createGain();reverbGain.gain?.setValueAtTime?.(.12,context.currentTime||0);trackMix.connect(reverbNode);reverbNode.connect(reverbGain);reverbGain.connect(trackGain);}}paused=false;context.resume().catch(()=>{});origin=context.currentTime+.05;cursor=0;schedule();timer=setInterval(schedule,75);}
 function applySelection(restart=false){currentHandle=override==="auto"?missionHandle:override;const next=resolveTrack(currentHandle);if(next===track&&!restart)return;track=next;start();}
 function setMasterVolume(v){audioSettings.masterVolume=clamp01(v);saveAudioSettings();syncGain();syncBoundControls();return audioSettings.masterVolume;}
 function setMusicVolume(v){audioSettings.musicVolume=clamp01(v);saveAudioSettings();syncGain();syncBoundControls();return audioSettings.musicVolume;}
 function setSfxVolume(v){audioSettings.sfxVolume=clamp01(v);saveAudioSettings();syncBoundControls();return audioSettings.sfxVolume;}
 function setMusicMuted(b){audioSettings.musicMuted=Boolean(b);saveAudioSettings();syncGain();syncBoundControls();return audioSettings.musicMuted;}
 function setSfxMuted(b){audioSettings.sfxMuted=Boolean(b);saveAudioSettings();syncBoundControls();return audioSettings.sfxMuted;}
 function resetAudioSettings(){audioSettings={...DEFAULT_SETTINGS};saveAudioSettings();syncGain();syncBoundControls();return {...audioSettings};}
 function bindAudioControls(els){
  boundControls=els&&typeof els==='object'?{...els}:null;
  syncBoundControls();
  if(!boundControls)return;
  const wireRange=(el,setter)=>{if(!el||!el.addEventListener)return;const handler=()=>setter(Number(el.value)/100);el.addEventListener('input',handler);el.addEventListener('change',handler);};
  wireRange(boundControls.master,setMasterVolume);
  wireRange(boundControls.music,setMusicVolume);
  wireRange(boundControls.sfx,setSfxVolume);
  if(boundControls.muteMusic?.addEventListener)boundControls.muteMusic.addEventListener('change',()=>setMusicMuted(Boolean(boundControls.muteMusic.checked)));
  if(boundControls.muteSfx?.addEventListener)boundControls.muteSfx.addEventListener('change',()=>setSfxMuted(Boolean(boundControls.muteSfx.checked)));
  if(boundControls.reset?.addEventListener)boundControls.reset.addEventListener('click',()=>resetAudioSettings());
 }
 window.TriumphMusic={
  unlock(){if(unlocked)return;unlocked=true;start();},
  select(handle, opts){missionHandle=handle;applySelection(Boolean(opts?.restart));},
  setOverride(handle){override=handle==="auto"?"auto":handle;applySelection();},
  override(){return override;},
  bindSelector(element){if(!element)return;element.value=String(override);element.addEventListener("change",()=>{window.TriumphMusic.unlock();window.TriumphMusic.setOverride(element.value);});},
  getThemeTrack(theme, stage = null){const key=resolveThemeKey(theme, stage);return window.ROYALTY_FREE_MUSIC?.[key]||resolveTrack(theme);},
  getThemeTrackKey(theme, stage = null){return resolveThemeKey(theme, stage);},
  getMissionTrackKey(mission){return getMissionTrackKey(mission);},
  getOriginalBriefingTrack(){return getOriginalBriefingTrack();},
  currentTrack(){return currentHandle;},
  enabled(value){enabled=value;syncGain();start();},
  pause(value){if(!context||value===paused)return;paused=value;if(value)context.suspend().catch(()=>{});else context.resume().catch(()=>{});},
  getAudioSettings(){return {...audioSettings};},
  setMasterVolume,
  setMusicVolume,
  setSfxVolume,
  setMusicMuted,
  setSfxMuted,
  resetAudioSettings,
  effectiveMusicGain,
  effectiveSfxGain,
  bindAudioControls,
  stop
 };
})();
