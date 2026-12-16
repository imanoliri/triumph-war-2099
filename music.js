'use strict';
// Original MIDI performances & Royalty-Free Soundtrack Matrix, synthesized locally without downloads or network access.
(() => {
 let context,masterGain,trackGain,timer,track,origin=0,cursor=0,enabled=true,unlocked=false,paused=false,currentHandle=0,missionHandle=0,override="auto";
 const voices=new Set(),buffers=new Map();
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

 function resolveTrack(handle) {
  if (handle === undefined || handle === null) return window.ORIGINAL_MUSIC?.[0] || window.ROYALTY_FREE_MUSIC?.['title'];
  if (String(handle).trim() === '13') {
   return window.ORIGINAL_MUSIC?.[13] || window.ORIGINAL_MUSIC?.[14] || window.ORIGINAL_MUSIC?.[0];
  }
  if (typeof handle === 'number' && handle >= 14 && handle < 14 + THEME_KEYS.length) {
   const key = THEME_KEYS[handle - 14];
   return window.ROYALTY_FREE_MUSIC?.[key] || window.ORIGINAL_MUSIC?.[0];
  }
  if (window.ORIGINAL_MUSIC?.[handle]) return window.ORIGINAL_MUSIC[handle];
  if (window.ROYALTY_FREE_MUSIC?.[handle]) return window.ROYALTY_FREE_MUSIC[handle];
  const normalized = String(handle).trim().toLowerCase();
  const suffixMatch = normalized.match(/^(.+?)-(m2|boss)$/);
  const baseLookup = suffixMatch ? suffixMatch[1] : normalized;
  const baseKey = THEME_MAP[baseLookup] || (BASE_THEME_KEYS.includes(baseLookup) ? baseLookup : null);
  const themeKey = suffixMatch && baseKey && baseKey !== 'title' ? `${baseKey}-${suffixMatch[2]}` : baseKey;
  if (themeKey && window.ROYALTY_FREE_MUSIC?.[themeKey]) return window.ROYALTY_FREE_MUSIC[themeKey];
  return window.ORIGINAL_MUSIC?.[0] || window.ROYALTY_FREE_MUSIC?.['title'];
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
  const [start,duration,pitch,velocity,channel,program]=n,drum=channel===9;
  const regions=bank.instruments[(drum?'drum:':'melodic:')+program]||bank.instruments[(drum?'drum:':'melodic:')+'0'];
  const region=regions?.find(r=>pitch>=r.low&&pitch<=r.high&&velocity*127>=r.vlow&&velocity*127<=r.vhigh);if(!region)return false;
  const wave=bank.waves[region.wave],sample=region.sample||wave.sample;if(!sample)return false;
  if(!buffers.has(region.wave)){const bytes=atob(wave.pcm),buffer=context.createBuffer(1,wave.frames,wave.rate),pcm=buffer.getChannelData(0);for(let i=0;i<pcm.length;i++){let v=bytes.charCodeAt(i*2)|(bytes.charCodeAt(i*2+1)<<8);if(v&32768)v-=65536;pcm[i]=v/32768;}buffers.set(region.wave,buffer);}
  const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffers.get(region.wave);
  const rate=2**((pitch-sample.root+sample.fine/100)/12);source.playbackRate.setValueAtTime(rate,when);
  const loop=sample.loops[0];if(!drum&&loop){source.loop=true;source.loopStart=loop[0]/wave.rate;source.loopEnd=(loop[0]+loop[1])/wave.rate;}
  const release=drum?.03:program<8?.35:.18,length=drum?wave.frames/wave.rate/rate:duration,level=Math.max(.0001,velocity*sample.gain*.42);
  gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(level,when+.006);gain.gain.setValueAtTime(level,when+Math.max(.007,length));gain.gain.exponentialRampToValueAtTime(.0001,when+length+release);
  source.connect(gain);gain.connect(trackGain||masterGain||context.destination);voices.add(source);source.onended=()=>{voices.delete(source);source.disconnect();gain.disconnect();};source.start(when);source.stop(when+length+release+.02);return true;
 }
 function stop(){if(timer)clearInterval(timer);timer=null;for(const v of voices){try{v.stop();}catch{}}voices.clear();if(trackGain){try{trackGain.gain?.setValueAtTime?.(0,context?.currentTime||0);trackGain.disconnect?.();}catch{}trackGain=null;}}
 function note(n,when){const [start,duration,pitch,velocity,channel,program]=n;
  if(voices.size>192)return;if(sampled(n,when))return;const g=context.createGain(),o=context.createOscillator();
  const drum=channel===9,family=program>>3;
  o.type=drum?'triangle':[0,1,2,6,9,11,12].includes(family)?'sine':[3,4,5,10].includes(family)?'triangle':family===7?'square':'sawtooth';
  const frequency=440*2**((pitch-69)/12),length=drum?Math.min(duration,.18):Math.min(duration,20),level=velocity*(drum?.085:.052);
  o.frequency.setValueAtTime(drum?pitch<40?105:210+pitch*5:frequency,when);
  if(drum)o.frequency.exponentialRampToValueAtTime(pitch<40?40:90,when+length);
  g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(level,when+.008);
  g.gain.exponentialRampToValueAtTime(Math.max(.0001,level*(family<3?.25:.65)),when+Math.max(.012,length));
  g.gain.exponentialRampToValueAtTime(.0001,when+length+.08);
  o.connect(g);g.connect(trackGain||masterGain||context.destination);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect();};o.start(when);o.stop(when+length+.09);
 }
 function schedule(){if(!track||!context||context.state!=='running')return;const horizon=context.currentTime+.25;
  while(origin+track.duration<context.currentTime){origin+=track.duration;cursor=0;}
  while(cursor<track.notes.length&&origin+track.notes[cursor][0]<horizon){const n=track.notes[cursor++],when=origin+n[0];if(when>=context.currentTime-.03)note(n,Math.max(context.currentTime,when));}
  if(cursor===track.notes.length&&origin+track.duration<horizon){origin+=track.duration;cursor=0;}
 }
 function start(){stop();if(!enabled||!track||!unlocked)return;ensureContext();if(context.createGain){trackGain=context.createGain();trackGain.connect(masterGain||context.destination);}paused=false;context.resume().catch(()=>{});origin=context.currentTime+.05;cursor=0;schedule();timer=setInterval(schedule,75);}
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
