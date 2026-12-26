'use strict';
// Top-down retro pixel-art sprites for all 13 Planet Bug Bosses.
// Uses OffscreenCanvas caching in browser and RLE fillRect fallback in headless Node VMs (zero DOM calls).
window.TriumphBossPixelArt = (() => {
  const frameCache = new Map();

  const PALETTES = Object.freeze({
    'cryo-matriarch': Object.freeze({ K: '#0c141c', D: '#223e52', M: '#386480', L: '#5f98b8', H: '#a6d8f0', I: '#52c8e8', C: '#9eeeff', W: '#e6fbff', E: '#33e6ff' }),
    'magma-colossus': Object.freeze({ K: '#140b09', D: '#2b1e1c', M: '#4a3531', L: '#6e524b', H: '#99776d', R: '#b83214', F: '#ff6b2b', Y: '#ffcf66', W: '#fff3b8' }),
    'apex-canopy-weaver': Object.freeze({ K: '#0d140a', D: '#22331b', M: '#3b592d', L: '#648746', O: '#8f7d3b', G: '#45b849', A: '#94f244', Y: '#dcff7a' }),
    'chitin-stalker-queen': Object.freeze({ K: '#140d1a', D: '#2f1c3d', M: '#4f2f66', L: '#784b94', H: '#a876c4', S: '#b77aff', P: '#e2b8ff', E: '#ff8833' }),
    'abyssal-leviathan': Object.freeze({ K: '#09151a', D: '#163e4a', M: '#1f5e6e', L: '#398999', B: '#6e7559', O: '#a89a6a', C: '#3ce8d8', W: '#b8fff8' }),
    'spire-overmind': Object.freeze({ K: '#140b1c', D: '#331c4a', M: '#59337d', L: '#854eb0', P: '#d26eff', W: '#f5c2ff', G: '#ffb833', Y: '#fff088' }),
    'foundry-juggernaut': Object.freeze({ K: '#121012', D: '#332b29', M: '#594842', L: '#827d87', H: '#b8c2d1', R: '#bf3f1f', F: '#ff7a29', Y: '#ffd266' }),
    'dune-dreadnought': Object.freeze({ K: '#17120c', D: '#4a3923', M: '#735b38', L: '#a88a59', H: '#d9be82', G: '#525a63', C: '#66f0e8', E: '#ff9e33' }),
    'mire-hydra': Object.freeze({ K: '#0c140b', D: '#1f331c', M: '#35592f', L: '#538243', H: '#7ba65b', G: '#7de036', Y: '#c8ff66', W: '#eeffb8' }),
    'crater-tyrant': Object.freeze({ K: '#0f1117', D: '#2c323d', M: '#4f5766', L: '#7e8899', H: '#bcc6d9', V: '#7068ff', B: '#5998ff', C: '#70f0ff', W: '#e6fbff' }),
    'sky-sovereign': Object.freeze({ K: '#0b141f', D: '#1f3e59', M: '#32688f', L: '#5c9ac2', H: '#c2d9eb', C: '#47d7ff', W: '#d6fbff', Y: '#ffd666' }),
    'ash-warden': Object.freeze({ K: '#120b09', D: '#291c18', M: '#45312b', L: '#6b5048', H: '#96766c', R: '#cc3814', F: '#ff6e2b', Y: '#ffd366' }),
    'void-hull-behemoth': Object.freeze({ K: '#0f1014', D: '#2b2e38', M: '#4d5566', L: '#808b9e', H: '#b8c4d9', F: '#5e2429', R: '#8f383d', Y: '#ebb434', E: '#ff8826', W: '#ffe699' })
  });

  const BROKEN_PALETTES = Object.freeze({
    'cryo-matriarch': Object.freeze({ I: '#c44a3b', C: '#ff8566', W: '#ffd4b8', L: '#9e5b52' }),
    'chitin-stalker-queen': Object.freeze({ S: '#ff4d2e', P: '#ffb366', L: '#a83a4b' }),
    'abyssal-leviathan': Object.freeze({ C: '#ff9442', W: '#ffe09e', B: '#9e4b36' }),
    'spire-overmind': Object.freeze({ P: '#ff4d6d', W: '#ffc2cc', G: '#ff7a4d' }),
    'foundry-juggernaut': Object.freeze({ L: '#a8422a', H: '#ff8559', M: '#7a3122' }),
    'dune-dreadnought': Object.freeze({ H: '#ff7c52', L: '#b8583b', C: '#ffae66' }),
    'mire-hydra': Object.freeze({ G: '#ff6b3d', Y: '#ffb870', L: '#8a4a3a' }),
    'crater-tyrant': Object.freeze({ L: '#9e5147', H: '#ff9470', V: '#ff4d2e', B: '#ff5e4d' }),
    'sky-sovereign': Object.freeze({ C: '#ff8c42', W: '#ffe0a3', H: '#e09c70' }),
    'ash-warden': Object.freeze({ M: '#7a291a', L: '#bf4b28', F: '#ffad42' }),
    'void-hull-behemoth': Object.freeze({ M: '#7d3632', L: '#bf5b4b', Y: '#ff6b42' })
  });

  const CHILLED_PALETTES = Object.freeze({
    'magma-colossus': Object.freeze({ R: '#1d648a', F: '#42b8f5', Y: '#9ef0ff', W: '#e8fcff' })
  });

  const PHASE2_GLOW = Object.freeze({
    'cryo-matriarch': '#73e5ff',
    'magma-colossus': '#ff7a33',
    'apex-canopy-weaver': '#a7ff52',
    'chitin-stalker-queen': '#d46bff',
    'abyssal-leviathan': '#45f0df',
    'spire-overmind': '#e28aff',
    'foundry-juggernaut': '#ff9933',
    'dune-dreadnought': '#ffbe52',
    'mire-hydra': '#b4ff4d',
    'crater-tyrant': '#70f0ff',
    'sky-sovereign': '#6be8ff',
    'ash-warden': '#ff7033',
    'void-hull-behemoth': '#ffaa44'
  });

  const MATRICES = Object.freeze({
    'cryo-matriarch': Object.freeze({
      hx: 21,
      hy: 21,
      scale: 1.45,
      shadow: Object.freeze([24, 19]),
      frames: Object.freeze({
        walk0: Object.freeze([
          '...KMMMKK.......KKK..............KK.......',
          '...KMCMMMK.....KMMMK...........KKMMK......',
          '....KMMMMMKK...KMCMKK........KKMMMCK......',
          '.....KKMMMMMK...KMMMMK......KMMMMMK.......',
          '.......KKMMMK....KMMMK......KMMMMK........',
          '.........KDDDK....KDDK.....KDDDKK.........',
          '..........KDDDK...KDDK..K..KDDK...........',
          '...........KDDDK..KDDDKKWKKDDDK...........',
          '...........KDDDK..KDDDKWWWKDDK............',
          '............KDDDK..KDDWWWWWDDK............',
          '............KDDDK..KDIICCCCDK.............',
          '.........KKKKDDDDK.KIIICCCCCK.............',
          '.......KKDDDDDDDDDKIIIICCCCK..............',
          '......KDDDMMMMMMDDDDDIICCDDK..............',
          '.....KDDHMMMHMMDWIDDLLLLLLLDKKKKKKKKK.....',
          '....KDDMHMMMHMMMDDDLLLLLLLLLDDDDIIIIIKKK..',
          '...KDDMHHMMHHMMHHDLLLLLLLLLDDMMMIIIIIIIIK.',
          '...KDMMHMLLHLLLHLDLLLLLLLLDMMMMMEWDIIIIIK.',
          '..KDDMHHMLHHLLHHDHHHHHHHHHDMMMMMMMDKKKKKWK',
          '..KDDMHMMLHLLLHLDIIIIICCCDMMMMMMEWMDK...K.',
          '..KDDMHMMLHLLLHLDIIIIICCCDMMMMMMMMCDK.....',
          '..KDDMHMMLHLLLHLDIIIIICCCDMMMMMMMMCDK.....',
          '..KDDMHMMLHLLLHLDIIIIICCCDMMMMMMEWMDKKKKK.',
          '..KDDMMHMLLHLLLHDHHHHHHHHHDMMMMMMMDIIIIIWK',
          '...KDMMHMLLHLLLHLDLLLLLLLLDMMMMMIIIIIIIIK.',
          '...KDDMHMMMHMMMHMDLLLLLLLLLDDMMMIIIIIKKK..',
          '....KDDMHMMMHMMMDDDLLLLLLLLLDDDDKKKKK.....',
          '.....KDDHMMMHMMDWIDDLLLCLLLDKKKK..........',
          '......KDDDMMMMMMDDDDDIICCDDK..............',
          '.......KKDDDDDDDDDKIIIICCCCK..............',
          '.........KKKKDDDDK.KIIICCCCCK.............',
          '............KDDDK..KDIICCCCDK.............',
          '............KDDDK..KDDWWWWWDDK............',
          '...........KDDDK..KDDDKWWWKDDK............',
          '...........KDDDK..KDDDKKKKKDDDK...........',
          '..........KDDDK...KDDK.....KDDK...........',
          '.........KDDDK....KDDK.....KDDDKK.........',
          '.......KKMMMK....KMMMK......KMMMMK........',
          '.....KKMMMMMK...KMMMMK......KMMMMMK.......',
          '....KMMMMMKK...KMCMKK........KKMMMCK......',
          '...KMCMMMK.....KMMMK...........KKMMK......',
          '...KMMMKK.......KKK..............KK.......'
        ]),
        walk1: Object.freeze([
          '...............KMMMKK.....................',
          '................KMMMMK....................',
          '....KKK..........KMMMK....................',
          '...KMMMKKK........KMMK.........KKKK.......',
          '...KMCMMMMKK......KDDK.......KKMMMMK......',
          '....KKMMMMMMK.....KDDK......KMMMMMCK......',
          '......KKKMMMDK....KDDK..K..KDMMMMKK.......',
          '.........KKDDDK...KDDDKKWKKDDDKKK.........',
          '..........KDDDDK...KDDKWWWKDDDK...........',
          '...........KKDDDK..KDDWWWWWDDK............',
          '............KDDDK..KDIICCCCDDK............',
          '.........KKKKDDDDK.KIIICCCCCK.............',
          '.......KKDDDDDDDDDKIIIICCCCK..............',
          '......KDDDMMMMMMDDDDDIICCDDK..............',
          '.....KDDHMMMHMMDWIDDLLLLLLLDKKKKKKK.......',
          '....KDDMHMMMHMMMDDDLLLLLLLLLDDDDIIIKKK....',
          '...KDDMHHMMHHMMHHDLLLLLLLLLDDMMMIIIIIIKK..',
          '...KDMMHMLLHLLLHLDLLLLLLLLDMMMMMEWIIIIIIK.',
          '..KDDMHHMLHHLLHHDHHHHHHHHHDMMMMMMMDKKIIIK.',
          '..KDDMHMMLHLLLHLDIIIIICCCDMMMMMMEWMDKKKKWK',
          '..KDDMHMMLHLLLHLDIIIIICCCDMMMMMMMMCDK...K.',
          '..KDDMHMMLHLLLHLDIIIIICCCDMMMMMMMMCDKKKKK.',
          '..KDDMHMMLHLLLHLDIIIIICCCDMMMMMMEWMDKIIIWK',
          '..KDDMMHMLLHLLLHDHHHHHHHHHDMMMMMMIIIIIIIK.',
          '...KDMMHMLLHLLLHLDLLLLLLLLDMMMMMIIIIIIIK..',
          '...KDDMHMMMHMMMHMDLLLLLLLLLDDMMMIIIKKKK...',
          '....KDDMHMMMHMMMDDDLLLLLLLLLDDDDKKK.......',
          '.....KDDHMMMHMMDWIDDLLLCLLLDKKKK..........',
          '......KDDDMMMMMMDDDDDIICCDDK..............',
          '.......KKDDDDDDDDDKIIIICCCCK..............',
          '.........KKKKDDDDK.KIIICCCCCK.............',
          '............KDDDK..KDIICCCCDDK............',
          '...........KKDDDK..KDDWWWWWDDK............',
          '..........KDDDDK...KDDKWWWKDDDK...........',
          '.........KKDDDK...KDDDKKKKKDDDKKK.........',
          '......KKKMMMDK....KDDK.....KDMMMMKK.......',
          '....KKMMMMMMK.....KDDK......KMMMMMCK......',
          '...KMCMMMMKK......KDDK.......KKMMMMK......',
          '...KMMMKKK........KMMK.........KKKK.......',
          '....KKK..........KMMMK....................',
          '................KMMMMK....................',
          '...............KMMMKK.....................'
        ])
      })
    }),
    'magma-colossus': Object.freeze({
      hx: 21,
      hy: 21,
      scale: 1.5,
      shadow: Object.freeze([26, 21]),
      frames: Object.freeze({
        walk0: Object.freeze([
          '.KMKKK....................................',
          '.KMMMMK...........................KKKK....',
          '..KMMMMK............KKKKK.......KKMMMMK...',
          '...KMMMYK..........KMMMMMK....KKMMMMMK....',
          '....KFFYFK.........KMMMMK....KYFMMMKK.....',
          '....KYYYFK........KFMMKK....KFYYFMK.......',
          '.....KFFDDK......KYYFYK.....KFYYYK........',
          '......KDDDDK.....KFYYK.....KDDFFK.........',
          '.......KDDDK.....KDFMK.....KDDDK..........',
          '.......KDDDDK....KDDDDK...KDDDDK..........',
          '........KDDDDK.KKKDDHDK...KDDDK...........',
          '.........KDDDHKDDDDDFDKK.KDDDDK....K......',
          '.........KDDDDFFDDDDDFDDKKLDDDK..KKMKK....',
          '.........KMMMMFFMMMMMFMMMMDDDK..KMMMLLK...',
          '........KFMMMMMFMMMMMFFMMMMDK.KKMMMMLLLK..',
          '.......KLFLLHLLFFLHLLFFLHLLHKKMMMMMKKLLLK.',
          '......KLHYYHLLHYYHLLHLYHLLHLMMMMYWK.KYKFK.',
          '......KHLLYLLHLLYLLHLLYLLHLLLLLRFLLKKKWFK.',
          '.....KHLLHYLHLLHYYHLLHYYHLLLLLLLLLHHHKKFFK',
          '.....KLLHFWWFFFFWYYYYFWWFFFFFFFFFFKKHK.KK.',
          '.....KLHLFFWWWWWFWWWWFWWWWFFFFFFFFK.K.....',
          '.....KHLLFFWWWWWFWWWWFWWWWFFFFFFFFK.K.....',
          '.....KLLHFWWFFFFWYYYYFWWFFFFFFFFFFKKHK.KK.',
          '.....KLHLLYLLHLLYYLHLLYYLHLLLLLLLLHHHKKFFK',
          '......KLLHYLHLLHYLHLLHYLHLLLLLLLFLLKKKWFK.',
          '......KLHYYHLLHYYHLLHLYHLLHLMMMRYWK..KKFK.',
          '.......KLFHLLHLFFLLHLFFLLHLLKKMMMMMKKYLLK.',
          '........KFMMMMMFMMMMMFFMMMMDK.KKMMMMLLLK..',
          '.........KMMMMFFMMMMMFMMMMDDDK..KMMMLLK...',
          '........KDDDDDFFDDDDDFDDKKDDDDK..KKMKK....',
          '.......KDDDDDHKDDDDDFDKK.KLDDDDK...K......',
          '......KDDDDDKK.KKKKDHDK...KDDDFFK.........',
          '.....KFFDDDK......KDDDK....KDFYYYK........',
          '....KYYYFDK......KDDDDK.....KFYYFMK.......',
          '....KFFYFK.......KDDDDK......KYFMMMKK.....',
          '...KMMMYK........KDDDK........KKMMMMMK....',
          '..KMMMMK.........KDFMK..........KKMMMMK...',
          '.KMMMMK..........KFYYK............KKKK....',
          '.KMKKK...........KYYFYK...................',
          '..K...............KFMMKK..................',
          '...................KMMMMK.................',
          '...................KMMMMMK................'
        ]),
        walk1: Object.freeze([
          '...................KMMMMMK................',
          '...................KMMMMK.................',
          '..K...............KFMMKK..................',
          '.KMKKK...........KYYFYK...................',
          '.KMMMMK..........KFYYK............KKKK....',
          '..KMMMMK.........KDFMK..........KKMMMMK...',
          '...KMMMYK........KDDDK........KKMMMMMK....',
          '....KFFYFK.......KDDDDK......KYFMMMKK.....',
          '....KYYYFDK......KDDDDK.....KFYYFMK.......',
          '.....KFFDDDK......KDDDK....KDFYYYK........',
          '......KDDDDDKK.KKKKDHDK...KDDDFFK.........',
          '.......KDDDDDHKDDDDDFDKK..KDDDDK...K......',
          '........KDDDDDFFDDDDDFDDKKLDDDK..KKMKK....',
          '.........KMMMMFFMMMMMFMMMMDDDK..KMMMLLK...',
          '........KFMMMMMFMMMMMFFMMMMDK.KKMMMMLLLK..',
          '.......KLFLLHLLFFLHLLFFLHLLHKKMMMMMKKLLLK.',
          '......KLHYYHLLHYYHLLHLYHLLHLMMMMYWK.KYKFK.',
          '......KHLLYLLHLLYLLHLLYLLHLLLLLRFLLKKKWFK.',
          '.....KHLLHYLHLLHYYHLLHYYHLLLLLLLLLHHHKKFFK',
          '.....KLLHFWWFFFFWYYYYFWWFFFFFFFFFFKKHK.KK.',
          '.....KLHLFFWYYYYFWWWWFYWYYFFFFFFFFK.K.....',
          '.....KHLLFFWYYYYFWWWWFYWYYFFFFFFFFK.K.....',
          '.....KLLHFWWFFFFWYYYYFWWFFFFFFFFFFKKHK.KK.',
          '.....KLHLLYLLHLLYYLHLLYYLHLLLLLLLLHHHKKFFK',
          '......KLLHYLHLLHYLHLLHYLHLLLLLLLFLLKKKWFK.',
          '......KLHYYHLLHYYHLLHLYHLLHLMMMRYWK..KKFK.',
          '.......KLFHLLHLFFLLHLFFLLHLLKKMMMMMKKYLLK.',
          '........KFMMMMMFMMMMMFFMMMMDK.KKMMMMLLLK..',
          '.........KMMMMFFMMMMMFMMMMDDDK..KMMMLLK...',
          '.........KDDDDFFDDDDDFDDKKDDDDK..KKMKK....',
          '.........KDDDHKDDDDDFDKK.KLDDDK....K......',
          '........KDDDDK.KKKDDHDK...KDDDK...........',
          '.......KDDDDK....KDDDDK...KDDDDK..........',
          '.......KDDDK.....KDFMK.....KDDDK..........',
          '......KDDDDK.....KFYYK.....KDDFFK.........',
          '.....KFFDDK......KYYFYK.....KFYYYK........',
          '....KYYYFK........KFMMKK....KFYYFMK.......',
          '....KFFYFK.........KMMMMK....KYFMMMKK.....',
          '...KMMMYK..........KMMMMMK....KKMMMMMK....',
          '..KMMMMK............KKKKK.......KKMMMMK...',
          '.KMMMMK...........................KKKK....',
          '.KMKKK....................................'
        ])
      })
    }),
    'apex-canopy-weaver': Object.freeze({
      hx: 22,
      hy: 22,
      scale: 1.4,
      shadow: Object.freeze([24, 19]),
      frames: Object.freeze({
        walk0: Object.freeze([
          '.........................KMLK...............',
          '........................KMMMK...............',
          '...........KK...........KMMK................',
          '..KKK.....KMMK.........KMMMK................',
          '.KMMMKK...KMLMK........KMMMK................',
          '.KMLMMMK...KMMMK.......KMMK.................',
          '..KMMMMMKK..KMMMK......KDDK.................',
          '...KKMMMMMK..KMMMK....KDDDK.................',
          '.....KKMMMMK..KMMK....KDDDK......KKK........',
          '.......KKMMDK.KDDDK...KDDK......KOOOK.......',
          '........KDDDDK.KDDK...KDDK.....KDOOOOKKK....',
          '.........KKDDDKKDDDK..KDDK....KDDDKOOOOOK...',
          '..........KDDDKKDDDK..KDDK...KDDDK.KOOOOOK..',
          '.........KKKDDDKKDDK.KDDDK..KDDDK...KKKOLK..',
          '.......KKDDDDDDKKDDDKKDDK..KDDDK.......KK...',
          '.....KKDDMMOOOODDKDDKKDDKKKDDDK.............',
          '....KDDOOOOMMMMMDDDDKKDDDDDDDK..............',
          '...KDDMMGGGAYAGMMDDKKDMMMMMDK...KKK.........',
          '...KDMMGGGGYYYGGMMDKOOMMMMMMAKKKLLLK........',
          '..KDMMGGGGGAYAGGGMMDMMOMMMMMMDLLLKKYK.......',
          '..KDMMGAYAGGGGAYAMMLLLLOOOLLLYKKK..K........',
          '..KDMMGYYYGGGGYYYMDLLLLLLLOLLLYK............',
          '..KDMMGAYAGGGGAYAMDLLLLLLOOLLLYK............',
          '..KDMMGGGGGGGGGGGMMLLLLLOLLLLYKKK..K........',
          '..KDMMGGGGGAYAGGGMMDMOOOMMMMMDLLLKKYK.......',
          '...KDMMGGGGYYYGGMMDKOMMMMMMMAKKKLLLK........',
          '...KDDMMGGGAYAGMMDDKKDMMMMMDK...KKK.........',
          '....KDDOOOOMMMMMDDDDKKDDDDDDDK..............',
          '.....KKDDMOOOOODDKDDKKDDKKKDDDK.............',
          '.......KKDDDDDDKKDDDKKDDK..KDDDK.......KK...',
          '.........KKKDDDKKDDK.KDDDK..KDDDK...KKKOLK..',
          '..........KDDDKKDDDK..KDDK...KDDDK.KOOOOOK..',
          '.........KKDDDKKDDDK..KDDK....KDDDKOOOOOK...',
          '........KDDDDK.KDDK...KDDK.....KDOOOOKKK....',
          '.......KKMMDK.KDDDK...KDDK......KOOOK.......',
          '.....KKMMMMK..KMMK....KDDDK......KKK........',
          '...KKMMMMMK..KMMMK....KDDDK.................',
          '..KMMMMMKK..KMMMK......KDDK.................',
          '.KMLMMMK...KMMMK.......KMMK.................',
          '.KMMMKK...KMLMK........KMMMK................',
          '..KKK.....KMMK.........KMMMK................',
          '...........KK...........KMMK................',
          '........................KMMMK...............',
          '.........................KMLK...............'
        ]),
        walk1: Object.freeze([
          '..........KMLMK.............................',
          '...........KMMMK............................',
          '...........KMMMK..........KK................',
          '............KMMMK........KMMK...............',
          '............KMMMK.......KMMLK...............',
          '.............KMMMK.....KMMMK................',
          '..............KMMK.....KMMMK.....KKKKK......',
          '..KKK.........KDDDK....KMMK.....KOOOOOKKK...',
          '.KMMMKKKK.....KDDDK....KDDK....KDOOOOOOOOK..',
          '.KMLMMMMMKK....KDDK...KDDDK...KDDDKKKOOOLK..',
          '..KKMMMMMMMKK..KDDDK..KDDK...KKDDDK..KKKK...',
          '....KKKMMMMDDK..KDDK..KDDK..KDDDDK..........',
          '.......KKDDDDKK.KDDK..KDDK..KDDDK...........',
          '.........KKDDDDKKDDDKKDDDK.KDDDK............',
          '.......KKDDDDDDKKDDDKKDDDKKKDDDK............',
          '.....KKDDMMOOOODDKDDKKDDKKDDDDK.............',
          '....KDDOOOOMMMMMDDDDKKDDDDDDDK..............',
          '...KDDMMGGGAYAGMMDDKKDMMMMMDK...............',
          '...KDMMGGGGYYYGGMMDKOOMMMMMMAKKKKKK.........',
          '..KDMMGGGGGAYAGGGMMDMMOMMMMMMDLLLLLK........',
          '..KDMMGAYAGGGGAYAMMLLLLOOOLLLYKKKKKYK.......',
          '..KDMMGYYYGGGGYYYMDLLLLLLLOLLLYK...K........',
          '..KDMMGAYAGGGGAYAMDLLLLLLOOLLLYK...K........',
          '..KDMMGGGGGGGGGGGMMLLLLLOLLLLYKKKKKYK.......',
          '..KDMMGGGGGAYAGGGMMDMOOOMMMMMDLLLLLK........',
          '...KDMMGGGGYYYGGMMDKOMMMMMMMAKKKKKK.........',
          '...KDDMMGGGAYAGMMDDKKDMMMMMDK...............',
          '....KDDOOOOMMMMMDDDDKKDDDDDDDK..............',
          '.....KKDDMOOOOODDKDDKKDDKKDDDDK.............',
          '.......KKDDDDDDKKDDDKKDDDKKKDDDK............',
          '.........KKDDDDKKDDDKKDDDK.KDDDK............',
          '.......KKDDDDKK.KDDK..KDDK..KDDDK...........',
          '....KKKMMMMDDK..KDDK..KDDK..KDDDDK..........',
          '..KKMMMMMMMKK..KDDDK..KDDK...KKDDDK..KKKK...',
          '.KMLMMMMMKK....KDDK...KDDDK...KDDDKKKOOOLK..',
          '.KMMMKKKK.....KDDDK....KDDK....KDOOOOOOOOK..',
          '..KKK.........KDDDK....KMMK.....KOOOOOKKK...',
          '..............KMMK.....KMMMK.....KKKKK......',
          '.............KMMMK.....KMMMK................',
          '............KMMMK.......KMMLK...............',
          '............KMMMK........KMMK...............',
          '...........KMMMK..........KK................',
          '...........KMMMK............................',
          '..........KMLMK.............................'
        ])
      })
    }),
    'chitin-stalker-queen': Object.freeze({
      hx: 21,
      hy: 21,
      scale: 1.45,
      shadow: Object.freeze([24, 18]),
      frames: Object.freeze({
        walk0: Object.freeze([
          '..........................................',
          '..........................................',
          '..............KKK.........................',
          '...KK........KMMMK.............KK.........',
          '..KMMKK......KMMMKK..........KKMMK........',
          '..KMMMMKK.....KMMMMK........KMMMMK........',
          '...KMMMMMK.....KMMMK........KMMMK.........',
          '....KMMMMMK.....KDDDK......KMMMK.KK.......',
          '.....KKMMMKK....KDDDK.....KDMMKKKSSKK.....',
          '.......KDDDDK....KDDK.....KDDKKLLSSSSK....',
          '........KDDDK....KDDK.....KDDKKLLLSSSKK...',
          '.........KDDDK...KDDDK...KDDDLLLLKKSSSSK..',
          '.........KDDDKK..KDDDK...KDDLLLLK..KSSSSK.',
          '..........KDDDDK..KDDKKKKDDLLLLK....KSSSSK',
          '...........KDDDKKKKDDDDDDDLLLKK......KKSSK',
          '.........KKDDDDDDDKDDDLLLDLLLK.........KPK',
          '.....K..KDDMMMMMMMDDLLLLLLLDDDKK........K.',
          '....KSKKDSMMMSMMMSDLLSLLLSLDMMMDK.........',
          '....KSSDDSSMMSSMMSSLLSSLLSDMMMMEDK........',
          '...KDMSDLLSLLLSLLDSHHHSHHDMMMMMMEDK.......',
          '..KDMMPSLLPSLLPSLDPSHHPSHDMMMMMMMDK.......',
          '..KDMMPSLLPSLLPSLDPSHHPSHDMMMMMMMDK.......',
          '...KDMSSLLSSLLSSLDSSHHSSHDMMMMMMEDK.......',
          '....KDSDDMSMMMSMMDSLLLSLLLDMMMMEDK........',
          '....KSKKDSMMMSMMMSDLLSLLLSLDMMMDK.........',
          '.....K..KDDMMMMMMMDDLLLLLLLLLDKK.......KK.',
          '.........KKDDDDDDDKDDDLLLDLLLKK......KKSPK',
          '...........KDDDKKKKDDDDDDDDLLLLK....KSSSSK',
          '..........KDDDDK..KDDKKKKDDDLLLLK..KKSSSK.',
          '.........KDDDKK..KDDDK...KDDKLLLLKKSSSSK..',
          '.........KDDDK...KDDDK...KDDDKKLLLSSSSK...',
          '........KDDDK....KDDK.....KDDKKLLSSSSK....',
          '.......KDDDDK....KDDK.....KDDK.KKSSKK.....',
          '.....KKMMMKK....KDDDK.....KDMMK..KK.......',
          '....KMMMMMK.....KDDDK......KMMMK..........',
          '...KMMMMMK.....KMMMK........KMMMK.........',
          '..KMMMMKK.....KMMMMK........KMMMMK........',
          '..KMMKK......KMMMKK..........KKMMK........',
          '...KK........KMMMK.............KK.........',
          '..............KKK.........................',
          '..........................................',
          '..........................................'
        ]),
        walk1: Object.freeze([
          '.............KMMK.........................',
          '.............KMMMK........................',
          '.............KMMMKK.......................',
          '..............KMMMMK......................',
          '...............KMMMK......................',
          '................KMMK......................',
          '...KKK..........KDDK.........KKKK.........',
          '..KMMMKKK.......KDDDK.......KMMMMK........',
          '..KMMMMMMKK......KDDK......KMMMMMK........',
          '...KKMMMMMDK.....KDDK.....KDMMMKKKK.......',
          '.....KKMMMDKK....KDDK.....KDDDKKKSSKK.....',
          '.......KKDDDDK...KDDDK...KDDDKKLLSSSSK....',
          '........KDDDDKK..KDDDK...KDDDLLLLLSSSKK...',
          '.........KKDDDDK..KDDKKKKDDLLLLLKKKSSSSK..',
          '..........KDDDDKKKKDDDDDDDLLLLLK...KSSSSK.',
          '.........KKDDDDDDDKDDDLLLDLLLKK.....KSSSSK',
          '.....K..KDDMMMMMMMDDLLLLLLLDDDKK.....KKSSK',
          '....KSKKDSMMMSMMMSDLLSLLLSLDMMMDK......KPK',
          '....KSSDDSSMMSSMMSSLLSSLLSDMMMMEDK......K.',
          '...KDMSDLLSLLLSLLDSHHHSHHDMMMMMMEDK.......',
          '..KDMMPSLLPSLLPSLDPSHHPSHDMMMMMMMDK.......',
          '..KDMMPSLLPSLLPSLDPSHHPSHDMMMMMMMDK.......',
          '...KDMSSLLSSLLSSLDSSHHSSHDMMMMMMEDK.......',
          '....KDSDDMSMMMSMMDSLLLSLLLDMMMMEDK.....KK.',
          '....KSKKDSMMMSMMMSDLLSLLLSLDMMMDK....KKSPK',
          '.....K..KDDMMMMMMMDDLLLLLLLLLDKK....KSSSSK',
          '.........KKDDDDDDDKDDDLLLDLLLLLK...KKSSSK.',
          '..........KDDDDKKKKDDDDDDDDLLLLLKKKSSSSK..',
          '.........KKDDDDK..KDDKKKKDDDKLLLLLSSSSK...',
          '........KDDDDKK..KDDDK...KDDDKKLLSSSSK....',
          '.......KKDDDDK...KDDDK...KDDDK.KKSSKK.....',
          '.....KKMMMDKK....KDDK.....KDDDK..KK.......',
          '...KKMMMMMDK.....KDDK.....KDMMMKK.........',
          '..KMMMMMMKK......KDDK......KMMMMMK........',
          '..KMMMKKK.......KDDDK.......KMMMMK........',
          '...KKK..........KDDK.........KKKK.........',
          '................KMMK......................',
          '...............KMMMK......................',
          '..............KMMMMK......................',
          '.............KMMMKK.......................',
          '.............KMMMK........................',
          '.............KMMK.........................'
        ])
      })
    }),
    'abyssal-leviathan': Object.freeze({
      hx: 22,
      hy: 22,
      scale: 1.45,
      shadow: Object.freeze([26, 21]),
      frames: Object.freeze({
        walk0: Object.freeze([
          '............................................',
          '............................................',
          '............................................',
          '............................................',
          '...............................KKKKKK.......',
          '..............................KDLLLMDKKKK...',
          '...........................KKKDLLLLMBBBBBK..',
          '..........................KDDDLLLLLMMMKKK...',
          '........................KKDDDDLLLLLMMMKKBK..',
          '....................K..KDDDDDDDLLLLMMBBBBK..',
          '..KKK..........KKKKKDKKDDDDDDDKDLLLMBKKKK...',
          '.KCDDK.......KKDDDDDDDDDDDDDKK.KKKKKK.......',
          '.KDDDKK.....KDDDBBBDMBBBMDDDK...............',
          '..KDDDDK...KDDBBBCBBBBOBBMMDDK..............',
          '..KDDDDKK.KDDBDBCCCBDOOOBMMMDDK.............',
          '...KKDDDDKDDMBOBBCBBBBOBBMMMMDDK............',
          '....KDDDDDDMMBBDBBBCMBBCMMMCMMDDKKK.........',
          '.....KKDDDMMMMBBBMLLCLLLCLLLCLDDDDDK........',
          '.......KDDMMMMMMMMLLCLLLCLLLCDLLLLCWKK......',
          '.......KDMBBBMMMMMLLLLLLLLLLLLLLLLLLOOKK....',
          '.......KDBBOBBMMMMLLLLLLLLLLDLLLLLCWDKOOK...',
          '.......KDBOOOBMMMMLLLLLLLLLLDLLLLLLLDKKK....',
          '.......KDBBOBBMMMMLLLLLLLLLLDLLLLLLLDKKK....',
          '.......KDMBBBMMMMMLLLLLLLLLLDLLLLLCWDKOOK...',
          '.......KDMMMMMMMMMLLLLLLLLLLLLLLLLLLOOOK....',
          '......KDDDMMMMMMMMLLCLLLCLLLCDLLLLCWKKK.....',
          '.....KDDDDMMMMBBBMLCCLLCCLLCCLDDDDDK........',
          '....KDDDKDDMMBBDBBBCMBBCMMMCMMDDKKK.........',
          '...KDDDK.KDDMBOBBCBBBBOBBMMMMDDK............',
          '..KDDDK...KDDBDBCCCBDOOOBMMMDDK.............',
          '.KDDDK.....KDDBBBCBBBBOBBMMDDK..............',
          '.KDDK.......KDDDBBBDMBBBMDDDK...............',
          '.KCK.........KKDDDDDDDDDDDDDKK..KKKKKK......',
          '..K............KKKKKDKDDDDDDDDKKDLLLMDKKKKK.',
          '....................K.KKDDDDDDDDLLLLMMBBBBBK',
          '........................KDDDDDDLLLLLMMMKKKK.',
          '.........................KKDDDDLLLLLMMMKKKBK',
          '...........................KKDDDLLLLMMBBBBK.',
          '.............................KKKDLLLMDBKKK..',
          '................................KKKKKKK.....',
          '............................................',
          '............................................',
          '............................................',
          '............................................'
        ]),
        walk1: Object.freeze([
          '............................................',
          '............................................',
          '............................................',
          '...................................K........',
          '................................KKKDKKK.....',
          '...............................KDDLLMDDKKKK.',
          '...........................KKKKDLLLLMMBBBBBK',
          '..........................KDDDDDLLLLMMMDKKK.',
          '........................KKDDDDDDLLLLMMMDKKBK',
          '....................K..KDDDDDDDDLLLLMMBBBBBK',
          '...............KKKKKDKKDDDDDDDKKDDLLMDBKKKK.',
          '.............KKDDDDDDDDDDDDDKK..KKKDKKK.....',
          '............KDDDBBBDMBBBMDDDK......K........',
          '..KKK......KDDBBBWBBBBOBBMMDDK..............',
          '.KCDDKK...KDDBDBWWWBDOOOBMMMDDK.............',
          '.KDDDDDKKKDDMBOBBWBBBBOBBMMMMDDK............',
          '..KDDDDDDDDMMBBDBBBCMBBCMMMCMMDDKKK.........',
          '...KKKDDDDMMMMBBBMLLCLLLCLLLCLDDDDDK........',
          '......KKDDMMMMMMMMLLCLLLCLLLCDLLLLCWKK......',
          '.......KDMBBBMMMMMLLLLLLLLLLLLLLLLLLOOKK....',
          '.......KDBBOBBMMMMLLLLLLLLLLDLLLLLCWDKOOK...',
          '.......KDBOOOBMMMMLLLLLLLLLLDLLLLLLLDKKK....',
          '.......KDBBOBBMMMMLLLLLLLLLLDLLLLLLLDKKK....',
          '.......KDMBBBMMMMMLLLLLLLLLLDLLLLLCWDKOOK...',
          '......KKDMMMMMMMMMLLLLLLLLLLLLLLLLLLOOOK....',
          '...KKKDDDDMMMMMMMMLLCLLLCLLLCDLLLLCWKKK.....',
          '..KDDDDDDDMMMMBBBMLCCLLCCLLCCLDDDDDK........',
          '.KDDDDDKKDDMMBBDBBBCMBBCMMMCMMDDKKK.........',
          '.KDDDKK..KDDMBOBBWBBBBOBBMMMMDDK............',
          '.KCKK.....KDDBDBWWWBDOOOBMMMDDK.............',
          '..K........KDDBBBWBBBBOBBMMDDK..............',
          '............KDDDBBBDMBBBMDDDK....K..........',
          '.............KKDDDDDDDDDDDDDKKKKKDKKK.......',
          '...............KKKKKDKDDDDDDDDDDLLMDDKKKK...',
          '....................K.KKDDDDDDLLLLMMBBBBBK..',
          '........................KDDDDDLLLLMMMDKKK...',
          '.........................KKDDDLLLLMMMDKKBK..',
          '...........................KKDLLLLMMBBBBBK..',
          '.............................KDDLLMDBKKKK...',
          '..............................KKKDKKK.......',
          '.................................K..........',
          '............................................',
          '............................................',
          '............................................'
        ])
      })
    }),
    'spire-overmind': Object.freeze({
      hx: 21,
      hy: 21,
      scale: 1.45,
      shadow: Object.freeze([22, 20]),
      frames: Object.freeze({
        walk0: Object.freeze([
          '..........................................',
          '..........................................',
          '..........................................',
          '.........KKK..............................',
          '........KDPDK.............................',
          '.......KPPWPPK................KKK.........',
          '......KDPWWWPDK..............KDPDK........',
          '.......KPPWPPK..............KPPWPPK.......',
          '........KDPDK..............KDPWWWPDK......',
          '.........KKK................KPPWPPK.......',
          '..................KKKKKKK....KDPDK........',
          '................KKDDDDDDDKK...KKK.........',
          '...............KDDDMMMMMDDDK..............',
          '.........KKKK.KDDMMMLMMLMMDDK.............',
          '...KKKKKKMMMMKDMMMMLMMWMMLMMDK............',
          '..KMMMMMMMMMMDPPPMLMMLMWLMMMMDK...........',
          '..KPMMMMMMMKDDMMPPPPPMMLWMLPWDDK..........',
          '..KPMMMMMMMMDMMMLMMLPPPMMWMMLMDK..........',
          '...KKKKKKMMDDMMLMMLMMLMMLMWDGGGDK.........',
          '.........KKDMMLMMLMMLMMLMMDGYYYGDK........',
          '..........KDMLMMPPPPPPPPMLDGYYYYDK........',
          '.........KKDMMMLMMLMMLMMLMDGYYYYDK........',
          '...KKKKKKMMDMMLMMLMMLMMLMMDGYYYGDK........',
          '..KMMMMMMMMDDMMMLMMLMMLMMLWDGGGDK.........',
          '..KPMMMMMMMKDMMLMMLMPPPMWWWLMMDK..........',
          '..KPMMMMMMMMDDMMPPPPPMMLWMLPWDDK..........',
          '...KKKKKKMMMMDPPPMMLMMWWWLMMMDK...........',
          '.........KKKKKDMMMLMMLWMLMMMDK............',
          '..............KDDMMMLMMLMMDDK.............',
          '...............KDDDMMMMMDDDK..............',
          '................KKDDDDDDDKK...KKK.........',
          '..................KKKKKKK....KDPDK........',
          '.........KKK................KPPWPPK.......',
          '........KDPDK..............KDPWWWPDK......',
          '.......KPPWPPK..............KPPWPPK.......',
          '......KDPWWWPDK..............KDPDK........',
          '.......KPPWPPK................KKK.........',
          '........KDPDK.............................',
          '.........KKK..............................',
          '..........................................',
          '..........................................',
          '..........................................'
        ]),
        walk1: Object.freeze([
          '..........................................',
          '..........................................',
          '..........................................',
          '..............................KKK.........',
          '.............................KDPDK........',
          '.........KKK................KPPWPPK.......',
          '........KDPDK..............KDPWWWPDK......',
          '.......KPPWPPK..............KPPWPPK.......',
          '......KDPWWWPDK..............KDPDK........',
          '.......KPPWPPK................KKK.........',
          '........KDPDK.....KKKKKKK.................',
          '...KKKK..KKK....KKDDDDDDDKK...............',
          '..KMMMMKKKK....KDDDMMMMMDDDK..............',
          '..KPMMMMMMMKK.KDDMMMLMMLMMDDK.............',
          '...KKMMMMMMMMKDMMMMLMMWMMLMMDK............',
          '.....KKKKMMMMDPPPMLMMLMWLMMMMDK...........',
          '.........KKKDDMMPPPPPMMLWMLPWDDK..........',
          '.....KKKKMMMDMMMLMMLPPPMMWMMLMDK..........',
          '...KKMMMMMMDDMMLMMLMMLMMLMWDGGGDK.........',
          '..KMMMMMMMMDMMLMMLMMLMMLMMDGYYYGDK........',
          '..KMMMMKKKKDMLMMPPPPPPPPMLDGYYYYDK........',
          '..KPMMMMMMMDMMMLMMLMMLMMLMDGYYYYDK........',
          '...KKMMMMMMDMMLMMLMMLMMLMMDGYYYGDK........',
          '.....KKKKMMDDMMMLMMLMMLMMLWDGGGDK.........',
          '.........KKKDMMLMMLMPPPMWWWLMMDK..........',
          '.....KKKKMMMDDMMPPPPPMMLWMLPWDDK..........',
          '...KKMMMMMMMMDPPPMMLMMWWWLMMMDK...........',
          '..KMMMMMMMMKKKDMMMLMMLWMLMMMDK............',
          '..KPMMMKKKK...KDDMMMLMMLMMDDK.............',
          '...KKKK........KDDDMMMMMDDDK..............',
          '.........KKK....KKDDDDDDDKK...............',
          '........KDPDK.....KKKKKKK.................',
          '.......KPPWPPK................KKK.........',
          '......KDPWWWPDK..............KDPDK........',
          '.......KPPWPPK..............KPPWPPK.......',
          '........KDPDK..............KDPWWWPDK......',
          '.........KKK................KPPWPPK.......',
          '.............................KDPDK........',
          '..............................KKK.........',
          '..........................................',
          '..........................................',
          '..........................................'
        ])
      })
    }),
    'foundry-juggernaut': Object.freeze({
      hx: 21,
      hy: 21,
      scale: 1.5,
      shadow: Object.freeze([26, 22]),
      frames: Object.freeze({
        walk0: Object.freeze([
          '...................KMMMMK.................',
          '..................KLMMMK..................',
          '..................KLLKK...................',
          '.................KLLLK....................',
          '..KKKKK.........KFLLFK....................',
          '.KMMMMLK........KFFFK..............KK.....',
          '..KMMMLK........KDLDK..........KKKKMMK....',
          '...KKLLLKK......KDDDDK.......KKLMMMMMK....',
          '.....KLLLFK......KDDDK.....KKFLLLMMKK.....',
          '......KLLFLK.....KDDDK....KDFLLLKKK.......',
          '......KFFFLDK....KDDDK....KLFFLK..........',
          '.......KLLDDDK...KDDDK.K.KDDLLK...........',
          '........KDDDDDK...KHDDKLKKDDDK.....K......',
          '.........KKDDDDKKKKDDDDDDDMDDK...KKMKK....',
          '........KKDDDDDDDDKDRMMMMMMMK..KKMMMLLKK..',
          '.......KDDRDDDRDDDRRRMMMMMMMMKKMMMMKLLLLK.',
          '......KMMMRMLLRLLLRRRLLLLLLLLMMMMMKKHKLHK.',
          '......KMMMRMLLRLLRLFFLFYRLLLMMMMYK..KHKHK.',
          '.....KMMMMRMLLRLLLLFFLLLLLLLLLLRFYK..K.K..',
          '.....KHHHHRFHHRFHHHFFHHHHHHLLLLLLLKKKKKKK.',
          '.....KRRRRRFFFFFFFHFFHHHHHHHHHLLLLLHHHYYYK',
          '.....KRRRRYFFFYFFYHFFHHHHHHHHHLLLLLHHHHFYK',
          '.....KHHHHRHHHRHHHHFFHHHHHHLLLLLLLKKKKKKK.',
          '.....KMMMMRFLLRFLLLFFLLLLLLLLLLLFLK....K..',
          '......KMMMRMLLRLLLLFFLFYRLLLMMMRYYK..KKHK.',
          '......KMMMRMLLRLLRRRRLLLLLLLLMMMMMK.KHLHK.',
          '.......KDDRDDDRDDDRRRMMMMMMMMKKMMMMKHLLLK.',
          '........KKDDDDDDDDKDRMMMMMMMK..KKMMMLLKK..',
          '..........KKDDDKKKKDDDDDDDMDK....KKMKK....',
          '..........KDDDDK.KDHDDKLKKDDDK.....K......',
          '.........KDDDDK..KDDDK.K.KDDDK............',
          '.........KDDDK...KDDDK...KDDDK............',
          '........KDDDDK..KDLDK....KDDDDK...........',
          '.......KDDDDK...KFFFK.....KDLLK...........',
          '.......KFFLK....KFLLFK....KLFFFK..........',
          '......KFFFLK.....KLLLK....KLFLLKK.........',
          '......KLLFK.......KLLKKK...KKLLLLKK.......',
          '.....KLLLK........KLMMMMK....KLLLMMKK.....',
          '....KLLLK..........KMMMMK.....KLMMMMMK....',
          '...KMMLK............KKKK.......KKKKMMK....',
          '..KMMMLK...........................KK.....',
          '.KMMMKK...................................'
        ]),
        walk1: Object.freeze([
          '.KMMMKK...................................',
          '..KMMMLK...........................KK.....',
          '...KMMLK............KKKK.......KKKKMMK....',
          '....KLLLK..........KMMMMK.....KLMMMMMK....',
          '.....KLLLK........KLMMMMK....KLLLMMKK.....',
          '......KLLFK.......KLLKKK...KKLLLLKK.......',
          '......KFFFLK.....KLLLK....KLFLLKK.........',
          '.......KFFLK....KFLLFK....KLFFFK..........',
          '.......KDDDDK...KFFFK.....KDLLK...........',
          '........KDDDDK..KDLDK....KDDDDK...........',
          '.........KDDDK...KDDDK...KDDDK............',
          '.........KDDDDK..KDDDK.K.KDDDK............',
          '..........KDDDDK.KDHDDKLKKDDDK.....K......',
          '..........KKDDDKKKKDDDDDDDMDK....KKMKK....',
          '........KKDDDDDDDDKDRMMMMMMMK..KKMMMLLKK..',
          '.......KDDRDDDRDDDRRRMMMMMMMMKKMMMMKLLLLK.',
          '......KMMMRMLLRLLLRRRLLLLLLLLMMMMMKKHKLHK.',
          '......KMMMRMLLRLLRLFFLFYRLLLMMMMYK..KHKHK.',
          '.....KMMMMRMLLRLLLLFFLLLLLLLLLLRFYK..K.K..',
          '.....KHHHHRFHHRFHHHFFHHHHHHLLLLLLLKKKKKKK.',
          '.....KRRRRRFFFFFFFHFFHHHHHHHHHLLLLLHHHYYYK',
          '.....KRRRRYFFFYFFYHFFHHHHHHHHHLLLLLHHHHFYK',
          '.....KHHHHRHHHRHHHHFFHHHHHHLLLLLLLKKKKKKK.',
          '.....KMMMMRFLLRFLLLFFLLLLLLLLLLLFLK....K..',
          '......KMMMRMLLRLLLLFFLFYRLLLMMMRYYK..KKHK.',
          '......KMMMRMLLRLLRRRRLLLLLLLLMMMMMK.KHLHK.',
          '.......KDDRDDDRDDDRRRMMMMMMMMKKMMMMKHLLLK.',
          '........KKDDDDDDDDKDRMMMMMMMK..KKMMMLLKK..',
          '.........KKDDDDKKKKDDDDDDDMDDK...KKMKK....',
          '........KDDDDDK...KHDDKLKKDDDK.....K......',
          '.......KLLDDDK...KDDDK.K.KDDLLK...........',
          '......KFFFLDK....KDDDK....KLFFLK..........',
          '......KLLFLK.....KDDDK....KDFLLLKKK.......',
          '.....KLLLFK......KDDDK.....KKFLLLMMKK.....',
          '...KKLLLKK......KDDDDK.......KKLMMMMMK....',
          '..KMMMLK........KDLDK..........KKKKMMK....',
          '.KMMMMLK........KFFFK..............KK.....',
          '..KKKKK.........KFLLFK....................',
          '.................KLLLK....................',
          '..................KLLKK...................',
          '..................KLMMMK..................',
          '...................KMMMMK.................'
        ])
      })
    }),
    'dune-dreadnought': Object.freeze({
      hx: 21,
      hy: 21,
      scale: 1.45,
      shadow: Object.freeze([25, 20]),
      frames: Object.freeze({
        walk0: Object.freeze([
          '....................KHHHHK................',
          '...................KLHHHK.................',
          '...................KLLKK..................',
          '...K..............KLLLK...................',
          '..KHKKK..........KDLLDK...................',
          '..KHHHHK.........KDDDK..........KKKK......',
          '...KHHHLK........KLLLK.........KHHHHK.....',
          '....KKLLLKK......KMMMK.......KKLHHHK......',
          '......KLLLDK.....KMMMK.....KKLLLLKK.......',
          '.......KLLDLK....KMMMMK...KLDLLLK.........',
          '.......KDDDDMK....KMMMK...KLDDDK..........',
          '........KLDLMK....KMMMK..KMLDDK.KKKK......',
          '.........KMMMMK.KKKMMMKK.KMMMK.KMMLLKK....',
          '..........KMMMMKMMMMMMMMKMMMMKKMMMHLLLK...',
          '...........KMMDMMDCCDMMMDMMMKMMMMMHHLLLK..',
          '............KMDDCCHCHCDMDMMMMMMMMKKHHLHHK.',
          '...........KLLDDCHCHCHELDLLLMMMMK..KHKHHK.',
          '..KKKKK...KLLLDDCCHCHCDLDLLMMMMHMK..K.KHK.',
          '.KHELLMKKKKLLLDLLDDDDLLLDLLLLLEEEK....KHK.',
          '.KEEEMLMLMHHHHDHHHHDHHHHDHHHHHHHHHKKKK.K..',
          '..KKMLDMLDHHHHDHHHHDHHHHDHHHHHLLLLLHHHK...',
          '....KKMLMMHHHHDHHHHDHHHHDHHHHHLLLLLHHHK...',
          '......KKKLHHHHDHHHHDHHHHDHHHHHHHHHKKKK.K..',
          '.........KKLLLDLLDDDDLLLDLLLLLLELK....KHK.',
          '..........KLLLDDCHCHCCDLDLLMMMEHEK..K.KHK.',
          '...........KLLDDHCHCHCELDLLLMMMMK..KHKHHK.',
          '............KMDDCHCHCCDMDMMMMMMMMKKHHLHHK.',
          '...........KMMDMMDCCDMMMDMMMKMMMMMHHLLLK..',
          '...........KMMMKMMMMMMMMKMMMMKKMMMHLLLK...',
          '..........KMMMMKKKKMMMKK.KMMMK.KMMLLKK....',
          '..........KMMMK..KMMMMK..KMMMK..KKKK......',
          '.........KMMMMK..KMMMK...KMMMK............',
          '.........KMMMK...KLLLK...KMMMMK...........',
          '........KLLLMK...KDDDK....KLDDK...........',
          '........KDDDK....KDLLDK...KLDDDK..........',
          '.......KLDDDK.....KLLLK...KLDLLLK.........',
          '......KLLLDK.......KLLKKK..KKLLLLKK.......',
          '......KLLLK........KLHHHHK...KKLHHHK......',
          '....KKLLLK..........KLHHHK.....KHHHHK.....',
          '...KHHHLK............KKKK.......KKKK......',
          '..KHHHHK..................................',
          '..KHKKK...................................'
        ]),
        walk1: Object.freeze([
          '..KHKKK...................................',
          '..KHHHHK..................................',
          '...KHHHLK............KKKK.......KKKK......',
          '....KKLLLK..........KLHHHK.....KHHHHK.....',
          '......KLLLK........KLHHHHK...KKLHHHK......',
          '......KLLLDK.......KLLKKK..KKLLLLKK.......',
          '.......KLDDDK.....KLLLK...KLDLLLK.........',
          '........KDDDK....KDLLDK...KLDDDK..........',
          '........KLLLMK...KDDDK....KLDDK...........',
          '.........KMMMK...KLLLK...KMMMMK...........',
          '.........KMMMMK..KMMMK...KMMMK............',
          '..........KMMMK..KMMMMK..KMMMK..KKKK......',
          '..........KMMMMKKKKMMMKK.KMMMK.KMMLLKK....',
          '...........KMMMKMMMMMMMMKMMMMKKMMMHLLLK...',
          '...........KMMDMMDCCDMMMDMMMKMMMMMHHLLLK..',
          '............KMDDCCHCHCDMDMMMMMMMMKKHHLHHK.',
          '...........KLLDDCHCHCHELDLLLMMMMK..KHKHHK.',
          '..........KLLLDDCCHCHCDLDLLMMMMHMK..K.KHK.',
          '.........KKLLLDLLDDDDLLLDLLLLLEEEK....KHK.',
          '......KKKLHHHHDHHHHDHHHHDHHHHHHHHHKKKK.K..',
          '....KKMLMMHHHHDHHHHDHHHHDHHHHHLLLLLHHHK...',
          '..KKMLDMLDHHHHDHHHHDHHHHDHHHHHLLLLLHHHK...',
          '.KEEEMLMLMHHHHDHHHHDHHHHDHHHHHHHHHKKKK.K..',
          '.KHELLMKKKKLLLDLLDDDDLLLDLLLLLLELK....KHK.',
          '..KKKKK...KLLLDDCHCHCCDLDLLMMMEHEK..K.KHK.',
          '...........KLLDDHCHCHCELDLLLMMMMK..KHKHHK.',
          '............KMDDCHCHCCDMDMMMMMMMMKKHHLHHK.',
          '...........KMMDMMDCCDMMMDMMMKMMMMMHHLLLK..',
          '..........KMMMMKMMMMMMMMKMMMMKKMMMHLLLK...',
          '.........KMMMMK.KKKMMMKK.KMMMK.KMMLLKK....',
          '........KLDLMK....KMMMK..KMLDDK.KKKK......',
          '.......KDDDDMK....KMMMK...KLDDDK..........',
          '.......KLLDLK....KMMMMK...KLDLLLK.........',
          '......KLLLDK.....KMMMK.....KKLLLLKK.......',
          '....KKLLLKK......KMMMK.......KKLHHHK......',
          '...KHHHLK........KLLLK.........KHHHHK.....',
          '..KHHHHK.........KDDDK..........KKKK......',
          '..KHKKK..........KDLLDK...................',
          '...K..............KLLLK...................',
          '...................KLLKK..................',
          '...................KLHHHK.................',
          '....................KHHHHK................'
        ])
      })
    }),
    'mire-hydra': Object.freeze({
      hx: 22,
      hy: 22,
      scale: 1.45,
      shadow: Object.freeze([26, 20]),
      frames: Object.freeze({
        walk0: Object.freeze([
          '............................................',
          '............................................',
          '............................................',
          '.................................K..........',
          '..............................KKKDKK........',
          '.............................KDDLLLDK.......',
          '............................KDDLLLYLLKK.....',
          '.......................KKKKKDDLGLLLLLLWK....',
          '.....................KKDDWDDDMDMMMYLLGK.....',
          '...................KKDDDDDDMMLLDMMMDKLWK....',
          '..................KDDDDDDMMMLMDDKDKK.KK.....',
          '.................KDDDDDDMMLLLDDK.K..........',
          '.............KKKKDDDDDDMMMLDDDK.............',
          '...........KKDDDDDDDDMMMLLDDKK..............',
          '..........KDDDMMMMMDMMMLLDKK................',
          '.........KDDMMMMMMMDMMLDDK..................',
          '........KDDMMMMMMMGDDDDDK...................',
          '..KKKKKKDDGYMMMMMMMMMMMDDK..................',
          '.KDDDDDDDMMMMMMMMMMMMMMMDKK.........K.......',
          '.KDDMMMMDHHHHHHHHHHHDDDDDDDKKKKKKKKKDKK.....',
          '.KDGMMMDDHHHHHHHHHHHDMMMMMDDDDDDDDDLLLDKKK..',
          '.KDDDDDDDHHHHHHGYHHHDMMLLLLMMMMMMDLLLYLLLWK.',
          '..KKKKKDDHHHHHHHHHHHDDDDDMLLLLLLLLGLLLLLGK..',
          '......KDDHHHHHHHHHHHHHHHDDDDDDDDDDMMMYLLLWK.',
          '.......KDHHHHHHHHHHHHHHHDKKKKKKKKKDMMMDKKK..',
          '.......KDMMMMMMMMMMMMMMMDK........KKDKK.....',
          '.......KDDGYMMMMMMMDDDDDDK..........K.......',
          '........KDDMMMMMMMGDMMMDDK..................',
          '.........KDDMMMMMMMDMMLMDDKK................',
          '..........KDDDMMMDDDDMMLLDDDKK..............',
          '...........KKDDDDDDDDDDMLLMDDDKKKK..........',
          '.............KKKKKDDDDDDMMLMMDDDDDKKKKK.....',
          '..................KDDDDDDMLLLMMDLLLDLLWK....',
          '...................KKDDDDDDDLLDLLLYLLGK.....',
          '.....................KKDDKKDDDLGLLLLLLWK....',
          '.......................KKWKKKKDMMMYLLKK.....',
          '.........................K....KDMMMDK.......',
          '...............................KKDKK........',
          '.................................K..........',
          '............................................',
          '............................................',
          '............................................',
          '............................................',
          '............................................'
        ]),
        walk1: Object.freeze([
          '............................................',
          '............................................',
          '............................................',
          '............................................',
          '............................................',
          '.................................K..........',
          '..............................KKKDKK........',
          '.......................KKKKKKKDDLLLDK.......',
          '.....................KKDDWDDDDDLLLYLLKK.....',
          '...................KKDDDDDDMMMLGLLLLLLWK....',
          '..................KDDDDDDMMMLLDMMMYLLGK.....',
          '.................KDDDDDDMMLLLDDDMMMDKLWK....',
          '.............KKKKDDDDDDMMMLDDDKKKDKK.KK.....',
          '...........KKDDDDDDDDMMMLLDDKK...K..........',
          '..........KDDDMMMMMDMMMLLDKK................',
          '.........KDDMMMMMMMDMMLDDK..................',
          '........KDDMMMMMMMGDDDDDK...........K.......',
          '.......KDDGYMMMMMMMMMMMDDKKKKKKKKKKKDKK.....',
          '.......KDMMMMMMMMMMMMMMMDDDDDDDDDDDLLLDKKK..',
          '.......KDHHHHHHHHHHHDDDDDMMMMMMMMDLLLYLLLWK.',
          '..KKKKKDDHHHHHHHHHHHDMMMMMLLLLLLLLGLLLLLGK..',
          '.KDDDDDDDHHHHHHGYHHHDMMLLLLDDDDDDDMMMYLLLWK.',
          '.KDDDMMDDHHHHHHHHHHHDDDDDDDKKKKKKKDMMMDKKK..',
          '.KDDMMMDDHHHHHHHHHHHHHHHDDK.......KKDKK.....',
          '.KDGMMDDDHHHHHHHHHHHHHHHDK..........K.......',
          '.KDDDDKKDMMMMMMMMMMMMMMMDK..................',
          '..KKKK.KDDGYMMMMMMMDDDDDDK..................',
          '........KDDMMMMMMMGDMMMDDK..................',
          '.........KDDMMMMMMMDMMLMDDKK................',
          '..........KDDDMMMDDDDMMLLDDDKK..............',
          '...........KKDDDDDDDDDDMLLMDDDK.............',
          '.............KKKKKDDDDDDMMLMMDDK............',
          '..................KDDDDDDMLLLMDDKK..........',
          '...................KKDDDDDDMLMMDDDKKKKK.....',
          '.....................KKDDKDDDLLDLLLDLLWK....',
          '.......................KKWKKDDDLLLYLLGK.....',
          '.........................K..KDLGLLLLLLWK....',
          '.............................KDMMMYLLKK.....',
          '..............................KDMMMDK.......',
          '...............................KKDKK........',
          '.................................K..........',
          '............................................',
          '............................................',
          '............................................'
        ])
      })
    }),
    'crater-tyrant': Object.freeze({
      hx: 21,
      hy: 21,
      scale: 1.5,
      shadow: Object.freeze([26, 21]),
      frames: Object.freeze({
        walk0: Object.freeze([
          '.............KK...........................',
          '..KKK.......KMMK..........................',
          '.KMMMK......KMLMK................KKK......',
          '.KMLMKK......KMMMK.............KKMMMK.....',
          '..KMMMMK.....KMMMLK..........KKMMMMLK.....',
          '...KMMMKK.....KKMMK.........KMMMMMMK......',
          '....KMMMLK.....KMMK.........KMLMMKK.......',
          '.....KMMMDK....KDDDK.......KDDDKK.........',
          '......KMMDK.....KDDHK......KDDK...........',
          '.......KDDDK....KDHHHKK...KDDDK...........',
          '........KDDDK...KDLLLLLKK.KDDK............',
          '.........KDDDKK.KLLLLLLLDKDDDK............',
          '........KKDDDDDKLLLLLLLLDDDDK.............',
          '.....KKKDDDMMMDDDDLLLLLLLLDDK.............',
          '....KHHDMMMMMMMMDLLLLLLLLLLLDKK.KKKKKK....',
          '....KDDHHVMMMVMDLVLLLLVLLLLLDDDKLLLLLHK...',
          '...KDDMMMVVMMVVDLVVLLLVVLLDDMVMDDKKKKKHK..',
          '...KDMMMMLVLLLVLLLVLLLLVLDMMMMMCWDK...KHK.',
          '..KDDMMMMLVVLLVVLLVVLLLVVDMMMMMMCDKK...K..',
          '..KDMMMMMLLVLLDVLLLVLLLHDMMDDDLLLLLHKKKKK.',
          '..KDMMMMMLBBBBBBCBBBBCBBDMMDDDLLLLLHHHHHWK',
          '..KDMMMMMLBBBBBBCBBBBCBBDMMDDDLLLLLHHHHHWK',
          '..KDMMMMMLLVLLDVLLLVLLLHDMMMMMMMMMDKKKKKK.',
          '..KDDMMMMLVLLLVLLLVLLLLHVDMMMMMMCDK...KK..',
          '...KDMMMMLVLLLVLLLVLLLLVLDMMMMMCWDK..KHHK.',
          '...KDDMMMMVMMMVDLLVLLLVLLLDDMVMDDKKKKKHK..',
          '....KDHHHVMMMVMDLVLLLLVLLLLLDDDKLLLLLHHK..',
          '....KHHDMMMMMMMMDLLLLLLLLLLLDKK.KKKKKKK...',
          '.....KKKDDDMMMDDDDLLLLLLLLDDK.............',
          '........KKDDDDDKLLLLLLLLDDDDK.............',
          '.........KDDDKK.KLLLLLLLDKDDDK............',
          '........KDDDK...KDLLLLLKK.KDDK............',
          '.......KDDDK....KDHHHKK...KDDDK...........',
          '......KMMDK.....KDDKK......KDDK...........',
          '.....KMMMDK....KDDDK.......KDDDKK.........',
          '....KMMMLK.....KMMK.........KMLMMKK.......',
          '...KMMMKK.....KKMMK.........KMMMMMMK......',
          '..KMMMMK.....KMMMLK..........KKMMMMLK.....',
          '.KMLMKK......KMMMK.............KKMMMK.....',
          '.KMMMK......KMLMK................KKK......',
          '..KKK.......KMMK..........................',
          '.............KK...........................'
        ]),
        walk1: Object.freeze([
          '............KMMMK.........................',
          '.............KMMMK........................',
          '..............KMMK........................',
          '..............KMMLK.......................',
          '..KKK..........KMMK.......................',
          '.KMMMK.........KDDDK............KKKK......',
          '.KMLMMKK.......KDDDK.........KKKMMMMK.....',
          '..KMMMMMK.......KDDK........KMLMMMMLK.....',
          '...KKMMMLKK.....KDDHK......KDMMMMKKK......',
          '.....KKMMDDK....KDHHHKK...KDDDKKK.........',
          '......KDDDDKK...KDLLLLLKK.KDDDK...........',
          '.......KKDDDDKK.KLLLLLLLDKDDDK............',
          '........KDDDDDDKLLLLLLLLDDDDDK............',
          '.....KKKDDDMMMDDDDLLLLLLLLDDK.............',
          '....KHHDMMMMMMMMDLLLLLLLLLLLDKK.KKK.......',
          '....KDDHHVMMMVMDLVLLLLVLLLLLDDDKLLLKKKK...',
          '...KDDMMMVVMMVVDLVVLLLVVLLDDMVMDDKLLLHHK..',
          '...KDMMMMLVLLLVLLLVLLLLVLDMMMMMCWDKKKKHK..',
          '..KDDMMMMLVVLLVVLLVVLLLVVDMMMMMMCDKK.KHHK.',
          '..KDMMMMMLLVLLDVLLLVLLLHDMMDDDLLLLLHKKKKK.',
          '..KDMMMMMLBBBBBBCBBBBCBBDMMDDDLLLLLHHHHHWK',
          '..KDMMMMMLBBBBBBCBBBBCBBDMMDDDLLLLLHHHHHWK',
          '..KDMMMMMLLVLLDVLLLVLLLHDMMMMMMMMMDKKKKKK.',
          '..KDDMMMMLVLLLVLLLVLLLLHVDMMMMMMCDK...KHK.',
          '...KDMMMMLVLLLVLLLVLLLLVLDMMMMMCWDKKKKHK..',
          '...KDDMMMMVMMMVDLLVLLLVLLLDDMVMDDKKLLHK...',
          '....KDHHHVMMMVMDLVLLLLVLLLLLDDDKLLLKKK....',
          '....KHHDMMMMMMMMDLLLLLLLLLLLDKK.KKK.......',
          '.....KKKDDDMMMDDDDLLLLLLLLDDK.............',
          '........KDDDDDDKLLLLLLLLDDDDDK............',
          '.......KKDDDDKK.KLLLLLLLDKDDDK............',
          '......KDDDDKK...KDLLLLLKK.KDDDK...........',
          '.....KKMMDDK....KDHHHKK...KDDDKKK.........',
          '...KKMMMLKK.....KDDKK......KDMMMMKKK......',
          '..KMMMMMK.......KDDK........KMLMMMMLK.....',
          '.KMLMMKK.......KDDDK.........KKKMMMMK.....',
          '.KMMMK.........KDDDK............KKKK......',
          '..KKK..........KMMK.......................',
          '..............KMMLK.......................',
          '..............KMMK........................',
          '.............KMMMK........................',
          '............KMMMK.........................'
        ])
      })
    }),
    'sky-sovereign': Object.freeze({
      hx: 22,
      hy: 22,
      scale: 1.45,
      shadow: Object.freeze([24, 18]),
      frames: Object.freeze({
        walk0: Object.freeze([
          '............................................',
          '............KKK.............................',
          '...........KHHLKKKK.........................',
          '...........KLHHMCLLKK.......................',
          '............KCCHHCLLLK......................',
          '............KLCCDDDLLLK.....................',
          '....KKKKKK...KLCCLDDLLLK....................',
          '...KHHCMCLKKKKLLCLLMDDLLK...................',
          '....KLHHDCCLLKLLLLLCMDDLLK..................',
          '.....KCCCDDDDLLLLLLLCLDLLLK.................',
          '......KCCCLLDDMLLLLLLCDDLLK.................',
          '.......KLLLMLLDMLLLLLCDDLLK.................',
          '........KLCCLCDDLLLLLCLDLLLK................',
          '.........KLLLMLDDLLLLLLDLLLK................',
          '..........KLLLLCDDLLLLLDLLLK....KKKK........',
          '...........KKLLLLDDLLLCDLLK...KKMMLLKK......',
          '.............KKLLLDDLLLDDLK..KMMMMLWLLKKKK..',
          '...............KKLLDDKLDDLKKKMMMKKKKKLLHDDK.',
          '.............KKKKKKLDDKHMMKMMMMKCCKKKDDHHK..',
          '......KKKKKKKMMDMMDMMMMMMMMMMMMCWWDDDKKKHK..',
          '..KKKKDLLDLLDLLDLLDLLLLLLLLLLMMMCCMHK...K...',
          '.KYYWWDLCCCCCCCCCCCCHHHHHHHHHLLLLLLKWK......',
          '.KYCWWDLCCCCCCCCCCCCHHHCHWHHHLLLLLLKWK......',
          '..KKKKDLLDLLDLLDLLDLLLLLLLLLLMMMCCMHK...K...',
          '......KKKKKKKMMDMMDMMMMMMMMMMMMCWWDDDKKKHK..',
          '.............KKKKKKLDDKHMMKMMMMKCCKKKDDHHK..',
          '...............KKLLDDKLDDLKKKMMMKKKKKCLHDDK.',
          '.............KKLLLDDLLLDDLK..KMMMMLWLLKKKK..',
          '...........KKLLLLDDLLLCDLLK...KKMMLLKK......',
          '..........KLLLLCDDLLLLLDLLLK....KKKK........',
          '.........KLLLCLDDLLLLLLDLLLK................',
          '........KLCMLCDDLLLLLCLDLLLK................',
          '.......KLLLCLLDCLLLLLCDDLLK.................',
          '......KCCMLLDDCLLLLLLMDDLLK.................',
          '.....KMCCDDDDLLLLLLLCLDLLLK.................',
          '....KLHHDCCLLKLLLLLMCDDLLK..................',
          '...KHHCCMLKKKKLLMLLCDDLLK...................',
          '....KKKKKK...KLCCLDDLLLK....................',
          '............KLMCDDDLLLK.....................',
          '............KCCHHCLLLK......................',
          '...........KLHHCMLLKK.......................',
          '...........KHHLKKKK.........................',
          '............KKK.............................',
          '............................................'
        ]),
        walk1: Object.freeze([
          '............................................',
          '............................................',
          '............................................',
          '............................................',
          '...............K............................',
          '..............KHKKKK........................',
          '..............KHHCLLKK......................',
          '..............KMHHCMLLK.....................',
          '.......KKKK...KLMCDCMLLK....................',
          '......KLLLLKKKKLLMLDDLLLK...................',
          '.....KHHHCMLLLKLLLLLDDLLLK..................',
          '.....KLLCDDDDLLLLLLLCDLLLLK.................',
          '......KLLLCLDDDLLLCCMDDLLLK.................',
          '.......KLLCLCMDDLLLLLLDLLLK.................',
          '........KLLCLLLDDLLLLLDLLLK.....KKKK........',
          '.........KKLLLLLDDLLLLDDLLK...KKMMLLKK......',
          '...........KKLLLLDDLLLLDLLK..KMMMMLWLLKKKK..',
          '.............KKLLLDDLLLDDLKKKMMMKKKKKLLHDDK.',
          '.............KKKKLLDDLLDMMKMMMMKCCKKKDDHHK..',
          '......KKKKKKKMMDMMDMMMMMMMMMMMMCWWDDDKKKHK..',
          '..KKKKDLLDLLDLLDLLDLLLLLLLLLLMMMCCMHK...K...',
          '.KYYWWDLCCCCCCCCCCCCHHHHHHHHHLLLLLLKWK......',
          '.KYCWWDLCCCCCCCCCCCCHHHCHWHHHLLLLLLKWK......',
          '..KKKKDLLDLLDLLDLLDLLLLLLLLLLMMMCCMHK...K...',
          '......KKKKKKKMMDMMDMMMMMMMMMMMMCWWDDDKKKHK..',
          '.............KKKKLLDDLLDMMKMMMMKCCKKKDDHHK..',
          '.............KKLLLDDLLLDDLKKKMMMKKKKKCLHDDK.',
          '...........KKLLLLDDLLLLDLLK..KMMMMLWLLKKKK..',
          '.........KKLLLLLDDLLLLDDLLK...KKMMLLKK......',
          '........KLLCLLLDDLLLLLDLLLK.....KKKK........',
          '.......KLLMLCCDDLLLLLLDLLLK.................',
          '......KLLLCLDDDLLLCMCDDLLLK.................',
          '.....KLLMDDDDLLLLLLLMDLLLLK.................',
          '.....KHHHMCLLLKLLLLLDDLLLK..................',
          '......KLLLLKKKKLLCLDDLLLK...................',
          '.......KKKK...KLCCDMCLLK....................',
          '..............KCHHCCLLK.....................',
          '..............KHHMLLKK......................',
          '..............KHKKKK........................',
          '...............K............................',
          '............................................',
          '............................................',
          '............................................',
          '............................................'
        ])
      })
    }),
    'ash-warden': Object.freeze({
      hx: 21,
      hy: 21,
      scale: 1.45,
      shadow: Object.freeze([25, 20]),
      frames: Object.freeze({
        walk0: Object.freeze([
          '..........................................',
          '.............KK...........................',
          '............KMMKK.........................',
          '...KK.......KMMMMK........................',
          '..KMMKK......KMMMK........................',
          '..KMMMMKK.....KMMMK.............KKKKK.....',
          '...KMMMMMK.....KMMK..........KKKLLLLHKKK..',
          '....KMMMMDK....KDDDK.......KKDLLFYYFLHHHK.',
          '.....KKMMDK.....KDDK.....KKDDDLFYYYYFLKKHK',
          '.......KDDDK....KDDK...KKDDDDDLFYYYYFLKKK.',
          '........KDDDK...KDDKKKKDHDDDDDLLFYYFHHHHHK',
          '.........KDDDK.KKDDDDDDDDHDDDDKKLLLLKKKKK.',
          '.........KDDDKKDDDMMMMMDDHHKKK..KKKK......',
          '..........KDDDDMMMMMMMMMMMHDK.............',
          '...........KDDMMMLLLLLLLMMHHDK............',
          '..........KDDMFMLLFLLLFLLMFHDDKKK.........',
          '..........KDMMFLLLFLLLFLLLFMDDDDDK........',
          '.........KDDMMYLLLYLLLYLLLYDMMMMMDK.......',
          '.........KDMMLLFLLLFFFLFLLLMMMMFYMK.......',
          '.........KDMRRRRRRFFYFFRRRDMMMMMMMDK......',
          '.........KDMRRRRRRFYYYFRRRDMMMMMMMYK......',
          '.........KDMMLLLLLFYYYFHHHDMMMMMMMYK......',
          '.........KDMMLLFLLFFYFFFHHDMMMMMMMDK......',
          '.........KDMMLLFLLLFFFLFLLLMMMMFYMK.......',
          '.........KDDMMYFLLYFLLYFLLYDMMMMMDK.......',
          '..........KDMMFLLLFLLLFLLLFMDDDDDK........',
          '..........KDDMFMLLFLLLFLLMFHDDKKK.........',
          '...........KDDMMMLLLLLLLMMHDDK............',
          '..........KDDDDMMMMMMMMMMMHDK.............',
          '.........KDDDKKDDDMMMMMDDHDDKK...KKKK.K...',
          '.........KDDDK.KKDDDDDDDHHDDDDKKKLLLLKHKK.',
          '........KDDDK...KDDKKKDDHDDDDDDLLFYYFLHHHK',
          '.......KDDDK....KDDK..KKKDDDDDDLFYYYYFLKHK',
          '.....KKMMDK.....KDDK.....KKKDDDLFYYYYFLKK.',
          '....KMMMMDK....KDDDK........KKKLLFYYFLHHHK',
          '...KMMMMMK.....KMMK............KKLLLLKKKK.',
          '..KMMMMKK.....KMMMK..............KKKK.....',
          '..KMMKK......KMMMK........................',
          '...KK.......KMMMMK........................',
          '............KMMKK.........................',
          '.............KK...........................',
          '..........................................'
        ]),
        walk1: Object.freeze([
          '............KMMMK.........................',
          '.............KMMMK........................',
          '.............KMMMK........................',
          '..............KMMMK.......................',
          '...............KMMK.......................',
          '...............KDDDK.............KKKKKK...',
          '...KKKK........KDDDK...........KKLLLLLHKK.',
          '..KMMMMKK.......KDDK.........KKDLFFYFFHHHK',
          '..KMMMMMMKK.....KDDK.....KKKKDDDLFYYYFLKKH',
          '...KKMMMMDDK....KDDK...KKDDDDDDDLFYYYFLKKK',
          '.....KKDDDDKK...KDDDKKKDHDDDDDDDLFFYFFHHHH',
          '.......KKDDDDK.KKDDDDDDDDHDDDDDKKLLLLLKKKK',
          '........KDDDDKKDDDMMMMMDDHHDKKK..KKKKK....',
          '.........KKDDDDMMMMMMMMMMMHDK.............',
          '..........KDDDMMMLLLLLLLMMHHDK............',
          '..........KDDMFMLLFLLLFLLMFHDDKKK.........',
          '..........KDMMFLLLFLLLFLLLFMDDDDDK........',
          '.........KDDMMYLLLYLLLYLLLYDMMMMMDK.......',
          '.........KDMMLLFLLLFFFLFLLLMMMMFYMK.......',
          '.........KDMRRRRRRFFYFFRRRDMMMMMMMDK......',
          '.........KDMRRRRRRFYYYFRRRDMMMMMMMYK......',
          '.........KDMMLLLLLFYYYFHHHDMMMMMMMYK......',
          '.........KDMMLLFLLFFYFFFHHDMMMMMMMDK......',
          '.........KDMMLLFLLLFFFLFLLLMMMMFYMK.......',
          '.........KDDMMYFLLYFLLYFLLYDMMMMMDK.......',
          '..........KDMMFLLLFLLLFLLLFMDDDDDK........',
          '..........KDDMFMLLFLLLFLLMFHDDKKK.........',
          '..........KDDDMMMLLLLLLLMMHDDK............',
          '.........KKDDDDMMMMMMMMMMMHDK.............',
          '........KDDDDKKDDDMMMMMDDHDKKK.KKKKKK.....',
          '.......KKDDDDK.KKDDDDDDDHHDDDDKLLLLLHKK...',
          '.....KKDDDDKK...KDDDKKDDHDDDDDLFFYFFHHHK..',
          '...KKMMMMDDK....KDDK..KKKDDDDDLFYYYFLKKHK.',
          '..KMMMMMMKK.....KDDK.....KKDDDLFYYYFLKKK..',
          '..KMMMMKK.......KDDK.......KKKLFFYFFHHHHK.',
          '...KKKK........KDDDK..........KLLLLLKKKK..',
          '...............KDDDK...........KKKKK......',
          '...............KMMK.......................',
          '..............KMMMK.......................',
          '.............KMMMK........................',
          '.............KMMMK........................',
          '............KMMMK.........................'
        ])
      })
    }),
    'void-hull-behemoth': Object.freeze({
      hx: 22,
      hy: 22,
      scale: 1.5,
      shadow: Object.freeze([27, 22]),
      frames: Object.freeze({
        walk0: Object.freeze([
          '............................................',
          '............................................',
          '............................................',
          '......K.......................KKKKKKKKK.....',
          '.....KRKKK...................KMMMMMMMHHK....',
          '......KFFFK..................KMMMMMMMHHKKKK.',
          '......KFFFFK.................KMMMMMMMHHHHHHK',
          '.......KKFFFK..............KKFMMMMMMMHHKKKK.',
          '........KFFFFK...........KKFFFMMMMMMMHHKKKHK',
          '.........KKFFFKKKKKKKKKKKFFFFFMMMMMMMHHHHHK.',
          '..........KFFFHHHHHHHHHHHHHHFFMMMMMMMHHKKK..',
          '...........KKHDDDYYDDYYDDYYDHFKKKKKKKKK.....',
          '............KHDLDYDDYYDDYYDDHK..............',
          '............KHDDDDDYYDDYYDDYHK..............',
          '...........KDHDDDDYYDDYYDDYYHK..............',
          '..........KDDHDLDYYDDYYDDYYDHDK.............',
          '.........KDDFHDDDYDDYYDDYYDDHDDKK...KK......',
          '.........KDFFRHHHHHHHHHHHHHHDMMMDKKKHWK.....',
          '........KDDDHHHHHHHHHHHHHHDDMMMMMDDKKK......',
          '........KDDDLLLLLLLLLLLLLLDMMMMMEEEKHWK.....',
          '........KDDDEEEEEEEEEEELLDMMMMMEWWWEKK......',
          '........KDDDEEEEWEEEEEELLDMMMMMEWWWEK.......',
          '........KDDDLLLLLLLLLLLLLDMMMMMEWWWEK.......',
          '........KDDDLLLLLLLLLLLLLDMMMMMEWWWEKK......',
          '........KDDDLLLLLLLLLLLLLLDMMMMMEEEKHWK.....',
          '........KDDDHHHHHHHHHHHHHHDDMMMMMDDKKK......',
          '.........KDFFFHHHHHHHHHHHHHHDMMMDKKKHWK.....',
          '.........KDDFHDDDYYDDYYDDYYDHDDKK...KK......',
          '..........KDDHDLDYDDYYDDYYDDHDK.............',
          '...........KDHDDDDDYYDDYYDDYHK..............',
          '............KHDDDDYYDDYYDDYYHK..............',
          '...........KFHDLDYYDDYYDDYYDHK..KKKKKKK.....',
          '..........KFFHDDDYDDYYDDYYDDHFKKMMMMMHHK....',
          '.........KFFFKHHHHHHHHHHHHHHFFFFMMMMMHHKKKK.',
          '........KFFFFKKKKKKKKKKKKFFFFFFFMMMMMHHHHHHK',
          '.......KFFFKK............KKFFFFFMMMMMHHKKKK.',
          '......KFFFFK...............KKFFFMMMMMHHKKKHK',
          '......KFFKK..................KKFMMMMMHHHHHHK',
          '.....KRFFK.....................KMMMMMHHKKKK.',
          '......KKK.......................KKKKKKK.....',
          '............................................',
          '............................................',
          '............................................',
          '............................................'
        ]),
        walk1: Object.freeze([
          '............................................',
          '............................................',
          '............................................',
          '................................KKKKKKKK....',
          '...............................KMMMMMHHHK...',
          '...............................KMMMMMHHHKKKK',
          '.......KK.....................KKMMMMMHHHHHHH',
          '......KFFKK.................KKFFMMMMMHHHKKKK',
          '.....KRFFFFKK............KKKFFFFMMMMMHHHKKKH',
          '......KFFFFFFKKKKKKKKKKKKFFFFFFFMMMMMHHHHHHK',
          '.......KKFFFFFHHHHHHHHHHHHHHFFFFMMMMMHHHKKK.',
          '.........KKFFHDDDYYDDYYDDYYDHFKKKKKKKKKK....',
          '...........KKHDLDYDDYYDDYYDDHK..............',
          '............KHDDDDDYYDDYYDDYHK..............',
          '...........KDHDDDDYYDDYYDDYYHK..............',
          '..........KDDHDLDYYDDYYDDYYDHDK.............',
          '.........KDDFHDDDYDDYYDDYYDDHDDKK...KK......',
          '.........KDFFRHHHHHHHHHHHHHHDMMMDKKKHWK.....',
          '........KDDDHHHHHHHHHHHHHHDDMMMMMDDKKK......',
          '........KDDDLLLLLLLLLLLLLLDMMMMMEEEKHWK.....',
          '........KDDDEEEEEEEEEEELLDMMMMMEWWWEKK......',
          '........KDDDEEEEWEEEEEELLDMMMMMEWWWEK.......',
          '........KDDDLLLLLLLLLLLLLDMMMMMEWWWEK.......',
          '........KDDDLLLLLLLLLLLLLDMMMMMEWWWEKK......',
          '........KDDDLLLLLLLLLLLLLLDMMMMMEEEKHWK.....',
          '........KDDDHHHHHHHHHHHHHHDDMMMMMDDKKK......',
          '.........KDFFFHHHHHHHHHHHHHHDMMMDKKKHWK.....',
          '.........KDDFHDDDYYDDYYDDYYDHDDKK...KK......',
          '..........KDDHDLDYDDYYDDYYDDHDK.............',
          '...........KDHDDDDDYYDDYYDDYHK..............',
          '...........KKHDDDDYYDDYYDDYYHK..............',
          '.........KKFFHDLDYYDDYYDDYYDHKKKKKKKKK......',
          '.......KKFFFFHDDDYDDYYDDYYDDHKMMMMMMMHK.....',
          '......KFFFFFFKHHHHHHHHHHHHHHFFMMMMMMMHKKKK..',
          '......KFFFFKK.KKKKKKKKKKKFFFFFMMMMMMMHHHHHK.',
          '......KKKKK..............KKFFFMMMMMMMHKKKK..',
          '.....KRK...................KKFMMMMMMMHKKKHK.',
          '......K......................KMMMMMMMHHHHK..',
          '.............................KMMMMMMMHKKK...',
          '..............................KKKKKKKK......',
          '............................................',
          '............................................',
          '............................................',
          '............................................'
        ])
      })
    })
  });

  function compileFrame(rows, palette) {
    const h = rows.length;
    const w = rows.reduce((max, r) => Math.max(max, r.length), 0);
    const spans = [];
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      let x = 0;
      while (x < row.length) {
        const ch = row[x];
        const color = ch === '.' ? null : palette[ch];
        if (!color) {
          x++;
          continue;
        }
        let end = x + 1;
        while (end < row.length && row[end] === ch) end++;
        spans.push({ x, y, len: end - x, color });
        x = end;
      }
    }
    return Object.freeze({ w, h, spans: Object.freeze(spans) });
  }

  const COMPILED = {};
  for (const [type, spec] of Object.entries(MATRICES)) {
    const variants = {
      base: Object.freeze({
        walk0: compileFrame(spec.frames.walk0, PALETTES[type]),
        walk1: compileFrame(spec.frames.walk1, PALETTES[type])
      })
    };
    if (BROKEN_PALETTES[type]) {
      const brokenPal = Object.freeze({ ...PALETTES[type], ...BROKEN_PALETTES[type] });
      variants.broken = Object.freeze({
        walk0: compileFrame(spec.frames.walk0, brokenPal),
        walk1: compileFrame(spec.frames.walk1, brokenPal)
      });
    }
    if (CHILLED_PALETTES[type]) {
      const chilledPal = Object.freeze({ ...PALETTES[type], ...CHILLED_PALETTES[type] });
      variants.chilled = Object.freeze({
        walk0: compileFrame(spec.frames.walk0, chilledPal),
        walk1: compileFrame(spec.frames.walk1, chilledPal)
      });
    }
    COMPILED[type] = Object.freeze({
      hx: spec.hx,
      hy: spec.hy,
      scale: spec.scale,
      shadow: spec.shadow,
      variants: Object.freeze(variants)
    });
  }
  Object.freeze(COMPILED);

  function isBroken(b, t) {
    if (!b) return false;
    return (
      (b.carapaceBrokenUntil || 0) > t ||
      (b.shellBrokenUntil || 0) > t ||
      (b.barrierBrokenUntil || 0) > t ||
      (b.armorBrokenUntil || 0) > t ||
      (b.membraneBrokenUntil || 0) > t ||
      (b.exposedUntil || 0) > t
    );
  }

  function isChilled(a, b, t) {
    return Boolean((b && (b.chilledUntil || 0) > t) || (a && (a.cooledUntil || 0) > t));
  }

  function resolveFrameName(a, s, t) {
    const b = a?.boss;
    const rate = b?.phase === 2 ? 6 : 4;
    return Math.floor(t * rate) % 2 ? 'walk1' : 'walk0';
  }

  function resolveVariant(a, b, t, entry) {
    if (isChilled(a, b, t) && entry.variants.chilled) return 'chilled';
    if (isBroken(b, t) && entry.variants.broken) return 'broken';
    return 'base';
  }

  function getCachedCanvas(key, compiled) {
    if (typeof OffscreenCanvas !== 'function') return null;
    if (frameCache.has(key)) return frameCache.get(key);
    try {
      const canvas = new OffscreenCanvas(compiled.w, compiled.h);
      const g = canvas.getContext('2d');
      if (!g) return null;
      let last = '';
      for (const sp of compiled.spans) {
        if (sp.color !== last) {
          g.fillStyle = sp.color;
          last = sp.color;
        }
        g.fillRect(sp.x, sp.y, sp.len, 1);
      }
      frameCache.set(key, canvas);
      return canvas;
    } catch {
      return null;
    }
  }

  function drawCompiled(ctx, cacheKey, compiled, hx, hy) {
    const offscreen = getCachedCanvas(cacheKey, compiled);
    if (offscreen) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(offscreen, -hx, -hy);
      return;
    }
    let last = '';
    for (const sp of compiled.spans) {
      if (sp.color !== last) {
        ctx.fillStyle = sp.color;
        last = sp.color;
      }
      ctx.fillRect(sp.x - hx, sp.y - hy, sp.len, 1);
    }
  }

  function drawBoss(ctx, a, s) {
    if (!ctx || !a?.boss) return false;
    const b = a.boss;
    const entry = COMPILED[b.kind];
    if (!entry) return false;

    const t = s?.t || 0;
    const frameName = resolveFrameName(a, s, t);
    const variant = resolveVariant(a, b, t, entry);
    const compiled = entry.variants[variant]?.[frameName] || entry.variants.base[frameName];
    if (!compiled) return false;

    const broken = isBroken(b, t);
    const chilled = isChilled(a, b, t);
    const phase2 = b.phase === 2;
    const untargetable = Boolean(b.untargetable);

    ctx.save();
    ctx.translate(Math.round(a.x), Math.round(a.y));

    // Ground contact shadow underneath boss
    ctx.save();
    ctx.fillStyle = untargetable ? 'rgba(0,0,0,0.14)' : 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(untargetable ? -4 : -2, untargetable ? 10 : 4, entry.shadow[0], entry.shadow[1], 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (untargetable) {
      ctx.globalAlpha = 0.4;
    }

    // Phase-2 aura pulse ring beneath rotated sprite
    if (phase2) {
      const pulse = 0.55 + 0.25 * Math.sin(t * 8);
      ctx.save();
      ctx.strokeStyle = PHASE2_GLOW[b.kind] || '#ffd666';
      ctx.globalAlpha = (untargetable ? 0.4 : 1) * pulse;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, Math.round(compiled.w * entry.scale * 0.48), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.rotate(a.angle || 0);
    ctx.imageSmoothingEnabled = false;

    ctx.save();
    ctx.scale(entry.scale, entry.scale);
    drawCompiled(ctx, `${b.kind}:${variant}:${frameName}`, compiled, entry.hx, entry.hy);
    ctx.restore();

    // State overlays for broken armor & chilled magma
    if (broken) {
      ctx.save();
      ctx.strokeStyle = b.kind === 'chitin-stalker-queen' ? '#ff5c38' : '#ffb866';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, Math.round(compiled.w * entry.scale * 0.44), -Math.PI * 0.8, Math.PI * 0.8);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    } else if (chilled && b.kind === 'magma-colossus') {
      ctx.save();
      ctx.strokeStyle = '#9ef0ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, Math.round(compiled.w * entry.scale * 0.45), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    return true;
  }

  return Object.freeze({
    TYPES: Object.freeze(Object.keys(MATRICES)),
    PALETTES,
    BROKEN_PALETTES,
    CHILLED_PALETTES,
    MATRICES,
    COMPILED,
    isBroken,
    isChilled,
    resolveFrameName,
    resolveVariant,
    drawBoss
  });
})();
