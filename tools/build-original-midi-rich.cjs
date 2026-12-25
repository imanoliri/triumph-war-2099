'use strict';
if (require.main === module) process.chdir(require('node:path').resolve(__dirname, '..'));
// Decode original Standard MIDI Files with CC11 expression, CC10 pan, and 14-bit pitch bend
// into offline browser scheduling data without modifying Line-1 ORIGINAL_MUSIC SHA256.
const fs = require('node:fs');
const vm = require('node:vm');

function decodeRich(b) {
  if (b.toString('ascii', 0, 4) !== 'MThd') throw Error('Invalid MIDI header');
  const division = b.readUInt16BE(12);
  if (division & 32768) throw Error('SMPTE MIDI is unsupported');
  const events = [];
  let p = 8 + b.readUInt32BE(4);
  let ordinal = 0;
  while (p + 8 <= b.length) {
    const kind = b.toString('ascii', p, p + 4);
    const end = p + 8 + b.readUInt32BE(p + 4);
    p += 8;
    if (end > b.length) throw Error('Truncated MIDI track');
    if (kind !== 'MTrk') { p = end; continue; }
    let tick = 0;
    let running = 0;
    const variable = () => {
      let n = 0;
      let v;
      do { v = b[p++]; n = (n << 7) | (v & 127); } while (v & 128);
      return n;
    };
    while (p < end) {
      tick += variable();
      let status = b[p];
      if (status & 128) { p++; if (status < 240) running = status; }
      else status = running;
      if (status === 255) {
        const type = b[p++];
        const len = variable();
        if (type === 81) events.push({ tick, ordinal: ordinal++, tempo: b.readUIntBE(p, 3) });
        p += len;
      } else if (status === 240 || status === 247) {
        const len = variable();
        p += len;
      } else {
        const kind = status >> 4;
        const ch = status & 15;
        const a = b[p++];
        const v = (kind === 12 || kind === 13) ? 0 : b[p++];
        events.push({ tick, ordinal: ordinal++, kind, ch, a, v });
      }
    }
    p = end;
  }
  events.sort((a, b) => a.tick - b.tick || a.ordinal - b.ordinal);

  let tick = 0;
  let time = 0;
  let tempo = 500000;
  const programs = Array(16).fill(0);
  // GM Level-1 default channel volume (CC7) is 100/127, not 127/127.
  const volumes = Array(16).fill(100 / 127);
  const expressions = Array(16).fill(1);
  const pans = Array(16).fill(0);
  const bends = Array(16).fill(0);
  const bendRange = Array(16).fill(2);
  const rpnMsb = Array(16).fill(127);
  const rpnLsb = Array(16).fill(127);
  const sustain = Array(16).fill(false);
  const active = new Map();
  const held = [];
  const notes = [];

  const finish = (n, t) => {
    const dur = Math.max(0.025, t - n[0]);
    n[1] = dur;
    if (n._swells && n._swells.length) {
      const swells = n._swells.filter(([off]) => off > 0.01 && off < dur - 0.01);
      if (swells.length) n[8] = swells;
      delete n._swells;
    } else {
      delete n._swells;
    }
    delete n._startGain;
    delete n._lastGain;
    notes.push(n);
  };

  const recordChannelSwell = ch => {
    const g = volumes[ch] * expressions[ch];
    const update = n => {
      if (n[4] !== ch || n._startGain <= 0) return;
      const ratio = Math.max(0.02, Math.min(2.0, g / n._startGain));
      if (Math.abs(ratio - n._lastGain) < 0.04) return;
      n._lastGain = ratio;
      if (!n._swells) n._swells = [];
      if (n._swells.length < 12) n._swells.push([Math.round((time - n[0]) * 10000) / 10000, Math.round(ratio * 1000) / 1000]);
    };
    for (const n of active.values()) update(n);
    for (const n of held) update(n);
  };

  for (const e of events) {
    time += (e.tick - tick) * tempo / division / 1e6;
    tick = e.tick;
    if (e.tempo) { tempo = e.tempo; continue; }
    const key = e.ch * 128 + e.a;
    if (e.kind === 12) {
      programs[e.ch] = e.a;
    } else if (e.kind === 11) {
      if (e.a === 7) { volumes[e.ch] = e.v / 127; recordChannelSwell(e.ch); }
      else if (e.a === 11) { expressions[e.ch] = e.v / 127; recordChannelSwell(e.ch); }
      else if (e.a === 10) pans[e.ch] = Math.max(-1, Math.min(1, (e.v - 64) / 63));
      else if (e.a === 101) rpnMsb[e.ch] = e.v;
      else if (e.a === 100) rpnLsb[e.ch] = e.v;
      else if (e.a === 6 && rpnMsb[e.ch] === 0 && rpnLsb[e.ch] === 0) {
        bendRange[e.ch] = Math.max(1, Math.min(24, e.v));
      } else if (e.a === 64) {
        sustain[e.ch] = e.v >= 64;
        if (!sustain[e.ch]) {
          for (let i = held.length - 1; i >= 0; i--) {
            if (held[i][4] === e.ch) {
              finish(held[i], time);
              held.splice(i, 1);
            }
          }
        }
      } else if (e.a === 121) {
        expressions[e.ch] = 1;
        bends[e.ch] = 0;
        sustain[e.ch] = false;
      } else if (e.a === 120 || e.a === 123) {
        for (const [k, n] of active) {
          if (n[4] === e.ch) {
            finish(n, time);
            active.delete(k);
          }
        }
      }
    } else if (e.kind === 14) {
      const val14 = ((e.v & 127) << 7) | (e.a & 127);
      bends[e.ch] = ((val14 - 8192) / 8192) * bendRange[e.ch];
    } else if (e.kind === 9 && e.v) {
      if (active.has(key)) finish(active.get(key), time);
      const startGain = Math.max(0.01, volumes[e.ch] * expressions[e.ch]);
      const vel = (e.v / 127) * startGain;
      const noteObj = [time, 0, e.a, Math.max(0.01, vel), e.ch, programs[e.ch], pans[e.ch], bends[e.ch]];
      noteObj._startGain = startGain;
      noteObj._lastGain = 1;
      active.set(key, noteObj);
    } else if (e.kind === 8 || (e.kind === 9 && !e.v)) {
      const n = active.get(key);
      if (n) {
        active.delete(key);
        if (sustain[e.ch] && e.ch !== 9) held.push(n);
        else finish(n, time);
      }
    }
  }

  for (const n of [...active.values(), ...held]) finish(n, time);
  notes.sort((a, b) => a[0] - b[0]);
  return {
    duration: Math.round((Math.max(time, ...notes.map(n => n[0] + n[1])) + 0.15) * 10000) / 10000,
    notes: notes.map(n => n.map((v, idx) => idx === 8 ? v : Math.round(v * 10000) / 10000))
  };
}

if (require.main === module) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync('assets/audio/catalog.js', 'utf8'), ctx);
  const tracks = {};
  for (const r of ctx.window.ORIGINAL_AUDIO.filter(r => r.kind === 'music')) {
    tracks[r.handle] = decodeRich(fs.readFileSync('assets/audio/' + r.file));
  }
  fs.writeFileSync('assets/audio/original-midi-rich.js', 'window.ORIGINAL_MIDI_RICH=' + JSON.stringify(tracks) + ';\n');
  console.log(Object.entries(tracks).map(([id, t]) => `${id}: ${t.notes.length} rich notes, ${t.duration.toFixed(1)}s`).join('\n'));
}

module.exports = { decodeRich };
