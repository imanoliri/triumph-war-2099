'use strict';
// Top-down retro pixel-art sprites for custom enemy bugs.
// Uses OffscreenCanvas caching in browser and RLE fillRect fallback in headless Node VMs (zero DOM calls).
window.TriumphEnemyPixelArt = (() => {
  const frameCache = new Map();

  const PALETTES = Object.freeze({
    'brace-beetle': Object.freeze({
      K: '#10150e',
      T: '#2b2116',
      D: '#45311b',
      B: '#6e4f2b',
      M: '#9c743f',
      L: '#cfa259',
      G: '#ffe088',
      S: '#b58947',
      P: '#d8b36b',
      E: '#ff6b35'
    }),
    'signal-moth': Object.freeze({
      K: '#10150e',
      T: '#263d31',
      V: '#1e4a34',
      W: '#357a55',
      G: '#56b879',
      Y: '#98ff9c',
      C: '#dcffd6',
      A: '#74d98d'
    }),
    'siege-spitter': Object.freeze({
      K: '#10150e',
      D: '#323b1b',
      O: '#4e592d',
      H: '#738542',
      S: '#7fb832',
      L: '#b4e64c',
      X: '#e3ff80',
      M: '#9c4b22',
      R: '#d4743b',
      F: '#ffae52'
    }),
    'tether-hunter': Object.freeze({
      K: '#16121a',
      D: '#2e2040',
      V: '#47365c',
      L: '#6c528c',
      M: '#a83cd4',
      P: '#d46bff',
      H: '#ff9ef5',
      E: '#ff6be6'
    }),
    'brood-courier': Object.freeze({
      K: '#10150e',
      D: '#423523',
      C: '#6b5b43',
      R: '#967e59',
      G: '#b89333',
      Y: '#ffe052',
      W: '#fff59c',
      E: '#ff9a3c'
    }),
    'echo-decoy': Object.freeze({
      K: '#16121a',
      D: '#283059',
      I: '#4a558f',
      F: '#6382c9',
      C: '#5bc7ff',
      B: '#9cf0ff',
      W: '#e6fbff'
    }),
    'echo-decoy-ghost': Object.freeze({
      K: '#1d4666',
      D: '#3078a8',
      I: '#43a5e0',
      F: '#5bc7ff',
      C: '#8ae2ff',
      B: '#bdf4ff',
      W: '#ffffff'
    })
  });

  const MATRICES = Object.freeze({
    'brace-beetle': Object.freeze({
      hx: 15,
      hy: 13,
      shadow: [13, 10],
      frames: Object.freeze({
        walk0: [
          '......KK..........KK..........',
          '.....KTK....KK...KTK..........',
          '....KTK....KTK...KTK..........',
          '...KTK.....KTK..KTK...........',
          '...KDK..KKKKKKKKKDK..KKKK.....',
          '..KBBKKKDDDDDDDDDKKKKSPSK.....',
          '.KDBBBBBMMMMMLMMBBKKSPPPPK....',
          '.KDBBBMMLLLLLLLLMBBKSPEPPPK...',
          'KDBBMMLLGGGGGGGLMBBKSPSPPPK...',
          'KDBBMMLLGGMMMMGLMBBKSPPPPKK...',
          'KDBBMMLGMMMMMMMMBBKSSPPPK.....',
          'KDBBMMLGMMMMMMMMBBKSSPPPK.....',
          'KDBBMMLLGGMMMMGLMBBKSPPPPKK...',
          'KDBBMMLLGGGGGGGLMBBKSPSPPPK...',
          '.KDBBBMMLLLLLLLLMBBKSPEPPPK...',
          '.KDBBBBBMMMMMLMMBBKKSPPPPK....',
          '..KBBKKKDDDDDDDDDKKKKSPSK.....',
          '...KDK..KKKKKKKKKDK..KKKK.....',
          '....KTK....KTK...KTK..........',
          '.....KTK...KTK....KTK.........',
          '......KK...KTK.....KK.........',
          '............KK................',
          '..............................',
          '..............................'
        ],
        walk1: [
          '........KK......KK............',
          '.......KTK.....KTK....KK......',
          '......KTK.....KTK....KTK......',
          '.....KTK......KTK...KTK.......',
          '....KDK..KKKKKKKKKDK..KKKK....',
          '..KBBKKKDDDDDDDDDKKKKSPSK.....',
          '.KDBBBBBMMMMMLMMBBKKSPPPPK....',
          '.KDBBBMMLLLLLLLLMBBKSPEPPPK...',
          'KDBBMMLLGGGGGGGLMBBKSPSPPPK...',
          'KDBBMMLLGGMMMMGLMBBKSPPPPKK...',
          'KDBBMMLGMMMMMMMMBBKSSPPPK.....',
          'KDBBMMLGMMMMMMMMBBKSSPPPK.....',
          'KDBBMMLLGGMMMMGLMBBKSPPPPKK...',
          'KDBBMMLLGGGGGGGLMBBKSPSPPPK...',
          '.KDBBBMMLLLLLLLLMBBKSPEPPPK...',
          '.KDBBBBBMMMMMLMMBBKKSPPPPK....',
          '..KBBKKKDDDDDDDDDKKKKSPSK.....',
          '....KDK..KKKKKKKKKDK..KKKK....',
          '...KTK.....KTK...KTK..........',
          '..KTK......KTK....KTK.........',
          '..KK........KK.....KK.........',
          '..............................',
          '..............................',
          '..............................'
        ],
        braced: [
          '..............................',
          '..............................',
          '......KK....KK......KKKK......',
          '.....KTK...KTK....KKPPPPK.....',
          '....KDK.KKKKKKKKKKSPGGGGPK....',
          '..KBBKKKDDDDDDDDDKSPGGGGPPK...',
          '.KDBBBBBMMMMMLMMBKSPPPGPPPK...',
          '.KDBBBMMLLLLLLLLMKSPPEPPPKK...',
          'KDBBMMLLGGGGGGGLMKSPPGGPPK....',
          'KDBBMMLLGGMMMMGLMKSPPGGPPK....',
          'KDBBMMLGMMMMMMMMBKSPPGGPPK....',
          'KDBBMMLGMMMMMMMMBKSPPGGPPK....',
          'KDBBMMLLGGMMMMGLMKSPPGGPPK....',
          'KDBBMMLLGGGGGGGLMKSPPGGPPK....',
          '.KDBBBMMLLLLLLLLMKSPPEPPPKK...',
          '.KDBBBBBMMMMMLMMBKSPPPGPPPK...',
          '..KBBKKKDDDDDDDDDKSPGGGGPPK...',
          '....KDK.KKKKKKKKKKSPGGGGPK....',
          '.....KTK...KTK....KKPPPPK.....',
          '......KK....KK......KKKK......',
          '..............................',
          '..............................',
          '..............................',
          '..............................'
        ]
      })
    }),
    'signal-moth': Object.freeze({
      hx: 15,
      hy: 14,
      shadow: [12, 11],
      frames: Object.freeze({
        flap0: [
          '.....KKKKKK...................',
          '....KVVVVVVKK.................',
          '...KVVGGGGGGVKK...............',
          '..KVVGGYYYYGGVVKK.............',
          '..KVGYYCCCCYYGGVK.......KAA...',
          '.KVGGYCCCCCCYGGVVK.....KAA....',
          '.KVGGGYCCCCYGGGVVK....KAA.....',
          '.KVVGGGGGGGGGGVVKK...KAA......',
          '..KVVVWWWWWWVVVKKK..KAK.......',
          '...KKVVWWWWVVKKTTKKKKK........',
          '....KVVWWWWVVKTTTTTTTKK.......',
          '...KVVGGGGGGVKTTYYYYTTKK......',
          '..KVVGGWWWWGGKTTYCCYYTTKK.....',
          '..KVVGGWWWWGGKTTYCCYYTTKK.....',
          '...KVVGGGGGGVKTTYYYYTTKK......',
          '....KVVWWWWVVKTTTTTTTKK.......',
          '...KKVVWWWWVVKKTTKKKKK........',
          '..KVVVWWWWWWVVVKKK..KAK.......',
          '.KVVGGGGGGGGGGVVKK...KAA......',
          '.KVGGGYCCCCYGGGVVK....KAA.....',
          '.KVGGYCCCCCCYGGVVK.....KAA....',
          '..KVGYYCCCCYYGGVK.......KAA...',
          '..KVVGGYYYYGGVVKK.............',
          '...KVVGGGGGGVKK...............',
          '....KVVVVVVKK.................',
          '.....KKKKKK...................'
        ],
        flap1: [
          '..............................',
          '..............................',
          '....KKKKKK....................',
          '...KVVVVVVKK..................',
          '..KVVGGGGGGVKK..........KAA...',
          '.KVVGGYYYYGGVKK........KAA....',
          '.KVGYYCCCCYYGVK.......KAA.....',
          '.KVGGYCCCCCCYGVKK....KAA......',
          '.KVVGGYYYYYYGGVKK...KAK.......',
          '..KVVVWWWWWWVVKKTKKKKK........',
          '...KVVWWWWWWVKTTTTTTTKK.......',
          '..KVVGGGGGGGVKTTYYYYTTKK......',
          '..KVVGGWWWWGGKTTYCCYYTTKK.....',
          '..KVVGGWWWWGGKTTYCCYYTTKK.....',
          '..KVVGGGGGGGVKTTYYYYTTKK......',
          '...KVVWWWWWWVKTTTTTTTKK.......',
          '..KVVVWWWWWWVVKKTKKKKK........',
          '.KVVGGYYYYYYGGVKK...KAK.......',
          '.KVGGYCCCCCCYGVKK....KAA......',
          '.KVGYYCCCCYYGVK.......KAA.....',
          '.KVVGGYYYYGGVKK........KAA....',
          '..KVVGGGGGGVKK..........KAA...',
          '...KVVVVVVKK..................',
          '....KKKKKK....................',
          '..............................',
          '..............................'
        ],
        flap2: [
          '..............................',
          '..............................',
          '..............................',
          '...KKKKKK.....................',
          '..KVVVVVVKK.............KAA...',
          '.KVVGGGGGGVKK..........KAA....',
          '.KVVGGYYYYGVKK........KAA.....',
          '.KVGGYCCCCYGVKK......KAA......',
          '.KVVGGYYYYGGVKK.....KAK.......',
          '..KVVWWWWWWVVKKTKKKKKK........',
          '..KVVWWWWWWVVKTTTTTTTKK.......',
          '..KVVGGGGGGVVKTTYYYYTTKK......',
          '..KVVGGWWWWGGKTTYCCYYTTKK.....',
          '..KVVGGWWWWGGKTTYCCYYTTKK.....',
          '..KVVGGGGGGVVKTTYYYYTTKK......',
          '..KVVWWWWWWVVKTTTTTTTKK.......',
          '..KVVWWWWWWVVKKTKKKKKK........',
          '.KVVGGYYYYGGVKK.....KAK.......',
          '.KVGGYCCCCYGVKK......KAA......',
          '.KVVGGYYYYGVKK........KAA.....',
          '.KVVGGGGGGVKK..........KAA....',
          '..KVVVVVVKK.............KAA...',
          '...KKKKKK.....................',
          '..............................',
          '..............................',
          '..............................'
        ]
      })
    }),
    'siege-spitter': Object.freeze({
      hx: 17,
      hy: 13,
      shadow: [15, 10],
      frames: Object.freeze({
        walk0: [
          '.....KK.......KK......KK..........',
          '....KDK......KDK.....KDK..........',
          '...KDK.......KDK....KDK...........',
          '...KOK..KKKKKKKKKKKKOK............',
          '..KOOOKKDDDDDDDDDDDDOOK...........',
          '.KDOOOOHHHOOOOOOHHHHHOOK..KKKK....',
          '.KDOOSSSSSSSSSSSSOOOOOHKKKRRRRK...',
          'KDOSSLLLLLLLLLLLLSSOOOOHKRRMMRRK..',
          'KDOSSLXXXXXXXXXXLSSOOOOHKRMKKMRRK.',
          'KDOSSLXXLLLLLLXXLSSOOOOHKRMKKKRRK.',
          'KDOSSLXXLLLLLLXXLSSOOOOHKRMKKKRRK.',
          'KDOSSLXXXXXXXXXXLSSOOOOHKRMKKMRRK.',
          'KDOSSLLLLLLLLLLLLSSOOOOHKRRMMRRK..',
          '.KDOOSSSSSSSSSSSSOOOOOHKKKRRRRK...',
          '.KDOOOOHHHOOOOOOHHHHHOOK..KKKK....',
          '..KOOOKKDDDDDDDDDDDDOOK...........',
          '...KOK..KKKKKKKKKKKKOK............',
          '....KDK......KDK....KDK...........',
          '.....KDK......KDK....KDK..........',
          '......KK.......KK.....KK..........',
          '..................................',
          '..................................',
          '..................................',
          '..................................'
        ],
        walk1: [
          '.......KK....KK.........KK........',
          '......KDK...KDK........KDK........',
          '.....KDK....KDK.......KDK.........',
          '....KOK.KKKKKKKKKKKKKOK...........',
          '..KOOOKKDDDDDDDDDDDDOOK...........',
          '.KDOOOOHHHOOOOOOHHHHHOOK..KKKK....',
          '.KDOOSSSSSSSSSSSSOOOOOHKKKRRRRK...',
          'KDOSSLLLLLLLLLLLLSSOOOOHKRRMMRRK..',
          'KDOSSLXXXXXXXXXXLSSOOOOHKRMKKMRRK.',
          'KDOSSLXXLLLLLLXXLSSOOOOHKRMKKKRRK.',
          'KDOSSLXXLLLLLLXXLSSOOOOHKRMKKKRRK.',
          'KDOSSLXXXXXXXXXXLSSOOOOHKRMKKMRRK.',
          'KDOSSLLLLLLLLLLLLSSOOOOHKRRMMRRK..',
          '.KDOOSSSSSSSSSSSSOOOOOHKKKRRRRK...',
          '.KDOOOOHHHOOOOOOHHHHHOOK..KKKK....',
          '..KOOOKKDDDDDDDDDDDDOOK...........',
          '....KOK.KKKKKKKKKKKKKOK...........',
          '...KDK.....KDK.....KDK............',
          '..KDK......KDK......KDK...........',
          '..KK........KK.......KK...........',
          '..................................',
          '..................................',
          '..................................',
          '..................................'
        ],
        windup: [
          '......KK.....KK......KK...........',
          '.....KDK....KDK.....KDK...........',
          '....KOK.KKKKKKKKKKKKOK............',
          '..KOOOKKDDDDDDDDDDDDOOK...........',
          '.KDOOSSSSSSSSSSSSSSOOOK..KKKKK....',
          'KDOSSLLLLLLLLLLLLLLSSOHKKRFFFRK...',
          'KDOSSLXXXXXXXXXXXXLSSOHKRFMMFFRK..',
          'KDOSSLXXXLLLLLLXXXLSSOHKRFMXXFRRK.',
          'KDOSSLXXLLXXXXLLXXLSSOHKRFMXKFRRK.',
          'KDOSSLXXLLXXXXLLXXLSSOHKRFMXKFRRK.',
          'KDOSSLXXXLLLLLLXXXLSSOHKRFMXXFRRK.',
          'KDOSSLXXXXXXXXXXXXLSSOHKRFMMFFRK..',
          'KDOSSLLLLLLLLLLLLLLSSOHKKRFFFRK...',
          '.KDOOSSSSSSSSSSSSSSOOOK..KKKKK....',
          '..KOOOKKDDDDDDDDDDDDOOK...........',
          '....KOK.KKKKKKKKKKKKOK............',
          '.....KDK....KDK.....KDK...........',
          '......KK.....KK......KK...........',
          '..................................',
          '..................................',
          '..................................',
          '..................................',
          '..................................',
          '..................................'
        ]
      })
    }),
    'tether-hunter': Object.freeze({
      hx: 16,
      hy: 13,
      shadow: [13, 10],
      frames: Object.freeze({
        stalk0: [
          '....KK......KK.......KK.........',
          '...KDK.....KDK......KDK.........',
          '..KDK......KDK.....KDK..........',
          '..KVK.....KVK.....KVK...KKKK....',
          '...KVK...KVK.....KVK...KPPPPK...',
          '...KDK.KKKKKKK.KKKKK..KPPHHHPK..',
          '..KVVKKDDDDDDDKDDDDKKKPPPK.KPHK.',
          '.KDVVVVLLLLLLVDLLLLVVVPEPK..KPK.',
          'KDVVVLLLMMMMLLVLLMMMVPPEK.......',
          'KDVVLLMMMMMMLLVLLMMMVPPK........',
          'KDVVLLMMMMMMLLVLLMMMVPPK........',
          'KDVVVLLLMMMMLLVLLMMMVPPEK.......',
          '.KDVVVVLLLLLLVDLLLLVVVPEPK..KPK.',
          '..KVVKKDDDDDDDKDDDDKKKPPPK.KPHK.',
          '...KDK.KKKKKKK.KKKKK..KPPHHHPK..',
          '....KVK...KVK.....KVK...KKKK....',
          '.....KVK...KVK.....KVK..........',
          '......KDK...KDK.....KDK.........',
          '.......KK....KK......KK.........',
          '................................',
          '................................',
          '................................',
          '................................',
          '................................'
        ],
        stalk1: [
          '......KK......KK.......KK.......',
          '.....KDK.....KDK......KDK.......',
          '....KDK.....KDK......KDK........',
          '...KVK.....KVK......KVK..KKKK...',
          '...KVK....KVK......KVK..KPPPPK..',
          '...KDK.KKKKKKK.KKKKK...KPPHHHPK.',
          '..KVVKKDDDDDDDKDDDDKKKKPPPKKPHK.',
          '.KDVVVVLLLLLLVDLLLLVVVPEPK..KPK.',
          'KDVVVLLLMMMMLLVLLMMMVPPEK.......',
          'KDVVLLMMMMMMLLVLLMMMVPPK........',
          'KDVVLLMMMMMMLLVLLMMMVPPK........',
          'KDVVVLLLMMMMLLVLLMMMVPPEK.......',
          '.KDVVVVLLLLLLVDLLLLVVVPEPK..KPK.',
          '..KVVKKDDDDDDDKDDDDKKKKPPPKKPHK.',
          '...KDK.KKKKKKK.KKKKK...KPPHHHPK.',
          '..KVK.....KVK......KVK...KKKK...',
          '.KVK......KVK......KVK..........',
          '.KDK.......KDK......KDK.........',
          '.KK.........KK.......KK.........',
          '................................',
          '................................',
          '................................',
          '................................',
          '................................'
        ]
      })
    }),
    'brood-courier': Object.freeze({
      hx: 17,
      hy: 14,
      shadow: [15, 12],
      frames: Object.freeze({
        scuttle0: [
          '......KK......KK......KK..........',
          '.....KDK.....KDK.....KDK..........',
          '....KCK.....KCK.....KCK...........',
          '....KCK..KKKKKKKKKKKKCK...........',
          '..KKCCCKKDDDDDDDDDDDDCCKKK........',
          '.KDDCCCCCCCCCRRRRRRRCCCCCKK.......',
          '.KDCCCCGGGGGGGGGGGCCRRRRCCK.......',
          'KDCCCGGYYYYGGYYYYGGCCRRECCCK......',
          'KDCCGYYWWYYGGYYWWYYGCRRRCCCK......',
          'KDCCGYYYYYYWWYYYYYYGCRRRCCCK......',
          'KDCCGGGGYYWWWWYYGGGGCRRRCCCK......',
          'KDCCGYYYYYYWWYYYYYYGCRRRCCCK......',
          'KDCCGYYWWYYGGYYWWYYGCRRRCCCK......',
          'KDCCCGGYYYYGGYYYYGGCCRRECCCK......',
          '.KDCCCCGGGGGGGGGGGCCRRRRCCK.......',
          '.KDDCCCCCCCCCRRRRRRRCCCCCKK.......',
          '..KKCCCKKDDDDDDDDDDDDCCKKK........',
          '....KCK..KKKKKKKKKKKKCK...........',
          '.....KCK.....KCK.....KCK..........',
          '......KDK.....KDK.....KDK.........',
          '.......KK......KK......KK.........',
          '..................................',
          '..................................',
          '..................................'
        ],
        scuttle1: [
          '........KK......KK......KK........',
          '.......KDK.....KDK.....KDK........',
          '......KCK.....KCK.....KCK.........',
          '.....KCK.KKKKKKKKKKKKKCK..........',
          '..KKCCCKKDDDDDDDDDDDDCCKKK........',
          '.KDDCCCCCCCCCRRRRRRRCCCCCKK.......',
          '.KDCCCCGGGGGGGGGGGCCRRRRCCK.......',
          'KDCCCGGYYYYGGYYYYGGCCRRECCCK......',
          'KDCCGYYWWYYGGYYWWYYGCRRRCCCK......',
          'KDCCGYYYYYYWWYYYYYYGCRRRCCCK......',
          'KDCCGGGGYYWWWWYYGGGGCRRRCCCK......',
          'KDCCGYYYYYYWWYYYYYYGCRRRCCCK......',
          'KDCCGYYWWYYGGYYWWYYGCRRRCCCK......',
          'KDCCCGGYYYYGGYYYYGGCCRRECCCK......',
          '.KDCCCCGGGGGGGGGGGCCRRRRCCK.......',
          '.KDDCCCCCCCCCRRRRRRRCCCCCKK.......',
          '..KKCCCKKDDDDDDDDDDDDCCKKK........',
          '....KCK..KKKKKKKKKKKKCK...........',
          '...KCK.....KCK.....KCK............',
          '..KDK......KDK.....KDK............',
          '..KK........KK......KK............',
          '..................................',
          '..................................',
          '..................................'
        ],
        telegraph: [
          '......KK......KK......KK..........',
          '.....KDK.....KDK.....KDK..........',
          '....KCK..KKKKKKKKKKKKCK...........',
          '..KKCCCKKDDDDDDDDDDDDCCKKK........',
          '.KDDCCGGGGGGGGGGGGGGCCCCCKK.......',
          '.KDCCGGYYYYYYGGYYYYYYGCRCCK.......',
          'KDCCGYYWWWWYYGGYYWWWWYYGCECK......',
          'KDCCGYYWWWWYYYYYYWWWWYYGCRCK......',
          'KDCCGGYYYYYYWWWWYYYYYYGGCRCK......',
          'KDCCGGGYYYYWWWWWWYYYYGGGCRCK......',
          'KDCCGGYYYYYYWWWWYYYYYYGGCRCK......',
          'KDCCGYYWWWWYYYYYYWWWWYYGCRCK......',
          'KDCCGYYWWWWYYGGYYWWWWYYGCECK......',
          '.KDCCGGYYYYYYGGYYYYYYGCRCCK.......',
          '.KDDCCGGGGGGGGGGGGGGCCCCCKK.......',
          '..KKCCCKKDDDDDDDDDDDDCCKKK........',
          '....KCK..KKKKKKKKKKKKCK...........',
          '.....KDK.....KDK.....KDK..........',
          '......KK......KK......KK..........',
          '..................................',
          '..................................',
          '..................................',
          '..................................',
          '..................................'
        ]
      })
    }),
    'echo-decoy': Object.freeze({
      hx: 15,
      hy: 13,
      shadow: [11, 9],
      frames: Object.freeze({
        shimmer0: [
          '..............................',
          '.....KKKKKK...................',
          '....KFFFFFFKK.................',
          '...KFCCCCCCFFKK...............',
          '..KFCCBBBBCCFFKK....KKKK......',
          '..KFCBBBBBBCCFFK...KCCBBK.....',
          '.KDFFCCCCCCFFIIK..KCBWWBK.....',
          '.KDIIIFFFFIIIIDKKKCBWCCK......',
          'KDIIIIICCCCCIIDIICBWCK........',
          'KDIIICBBBBBBCIICCBWK..........',
          'KDIIICBWWWWBCIICCBK...........',
          'KDIIICBWWWWBCIICCBK...........',
          'KDIIICBBBBBBCIICCBWK..........',
          'KDIIIIICCCCCIIDIICBWCK........',
          '.KDIIIFFFFIIIIDKKKCBWCCK......',
          '.KDFFCCCCCCFFIIK..KCBWWBK.....',
          '..KFCBBBBBBCCFFK...KCCBBK.....',
          '..KFCCBBBBCCFFKK....KKKK......',
          '...KFCCCCCCFFKK...............',
          '....KFFFFFFKK.................',
          '.....KKKKKK...................',
          '..............................',
          '..............................',
          '..............................'
        ],
        shimmer1: [
          '..............................',
          '.....KKKKKK...................',
          '....KCCCCCCKK.................',
          '...KCBBBBBBCCKK...............',
          '..KFCBWWWWBCFFKK....KKKK......',
          '..KFCBBBBBBCCFFK...KBBWWK.....',
          '.KDFFCCCCCCFFIIK..KBWWWBK.....',
          '.KDIIIFFFFIIIIDKKKBWCCCK......',
          'KDIIIIIBBBBBIIIDICBWCK........',
          'KDIIIBWWWWWWBIICCBWK..........',
          'KDIIIBWCCCCWBIICCBK...........',
          'KDIIIBWCCCCWBIICCBK...........',
          'KDIIIBWWWWWWBIICCBWK..........',
          'KDIIIIIBBBBBIIIDICBWCK........',
          '.KDIIIFFFFIIIIDKKKBWCCCK......',
          '.KDFFCCCCCCFFIIK..KBWWWBK.....',
          '..KFCBBBBBBCCFFK...KBBWWK.....',
          '..KFCBWWWWBCFFKK....KKKK......',
          '...KCBBBBBBCCKK...............',
          '....KCCCCCCKK.................',
          '.....KKKKKK...................',
          '..............................',
          '..............................',
          '..............................'
        ],
        decoy0: [
          '..............................',
          '.....KKKKKK...................',
          '..............................',
          '...KFCCCCCCFFKK...............',
          '..KFCCBBBBCCFFKK....KKKK......',
          '..............................',
          '.KDFFCCCCCCFFIIK..KCBWWBK.....',
          '..............................',
          'KDIIIIICCCCCIIDIICBWCK........',
          'KDIIICBBBBBBCIICCBWK..........',
          '..............................',
          'KDIIICBWWWWBCIICCBK...........',
          '..............................',
          'KDIIIIICCCCCIIDIICBWCK........',
          '.KDIIIFFFFIIIIDKKKCBWCCK......',
          '..............................',
          '..KFCBBBBBBCCFFK...KCCBBK.....',
          '..............................',
          '...KFCCCCCCFFKK...............',
          '....KFFFFFFKK.................',
          '..............................',
          '..............................',
          '..............................',
          '..............................'
        ],
        decoy1: [
          '..............................',
          '..............................',
          '....KCCCCCCKK.................',
          '..............................',
          '..KFCBWWWWBCFFKK....KKKK......',
          '..KFCBBBBBBCCFFK...KBBWWK.....',
          '..............................',
          '.KDIIIFFFFIIIIDKKKBWCCCK......',
          '..............................',
          'KDIIIBWWWWWWBIICCBWK..........',
          'KDIIIBWCCCCWBIICCBK...........',
          '..............................',
          'KDIIIBWWWWWWBIICCBWK..........',
          '..............................',
          '.KDIIIFFFFIIIIDKKKBWCCCK......',
          '.KDFFCCCCCCFFIIK..KBWWWBK.....',
          '..............................',
          '..KFCBWWWWBCFFKK....KKKK......',
          '..............................',
          '....KCCCCCCKK.................',
          '.....KKKKKK...................',
          '..............................',
          '..............................',
          '..............................'
        ]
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
    return { w, h, spans };
  }

  const COMPILED = {};
  for (const [type, spec] of Object.entries(MATRICES)) {
    const frames = {};
    for (const [frameName, rows] of Object.entries(spec.frames)) {
      const palKey = type === 'echo-decoy' && frameName.startsWith('decoy') ? 'echo-decoy-ghost' : type;
      frames[frameName] = compileFrame(rows, PALETTES[palKey]);
    }
    COMPILED[type] = Object.freeze({
      hx: spec.hx,
      hy: spec.hy,
      shadow: spec.shadow,
      frames: Object.freeze(frames)
    });
  }

  function getCachedCanvas(key, compiled) {
    if (typeof OffscreenCanvas !== 'function') return null;
    if (frameCache.has(key)) return frameCache.get(key);
    const canvas = new OffscreenCanvas(compiled.w, compiled.h);
    const g = canvas.getContext('2d');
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

  function resolveFrameName(a, s, t) {
    const moving = (a.movingUntil || 0) > t;
    const walkBit = moving ? Math.floor(t * 8) % 2 : Math.floor(t * 3) % 2;
    if (a.type === 'brace-beetle') {
      if (a.customEnemy?.brace?.active && t < a.customEnemy.brace.activeUntil) return 'braced';
      return walkBit ? 'walk1' : 'walk0';
    }
    if (a.type === 'signal-moth') {
      const idx = Math.floor(t * 9) % 3;
      return idx === 0 ? 'flap0' : idx === 1 ? 'flap1' : 'flap2';
    }
    if (a.type === 'siege-spitter') {
      const firingGlob = Boolean(s?.siegeGlobs?.some(g => g.source === a && !g.resolved && t < g.impactAt));
      const nearShot = Boolean(a.customEnemy && a.customEnemy.nextShotAt - t <= 0.7 && a.customEnemy.nextShotAt - t >= -0.15);
      if (firingGlob || nearShot) return 'windup';
      return walkBit ? 'walk1' : 'walk0';
    }
    if (a.type === 'tether-hunter') {
      return walkBit ? 'stalk1' : 'stalk0';
    }
    if (a.type === 'brood-courier') {
      if (a.customEnemy?.state === 'telegraph') return 'telegraph';
      return walkBit ? 'scuttle1' : 'scuttle0';
    }
    if (a.type === 'echo-decoy') {
      const shimmerBit = Math.floor(t * 7) % 2;
      if (a.isDecoy) return shimmerBit ? 'decoy1' : 'decoy0';
      return shimmerBit ? 'shimmer1' : 'shimmer0';
    }
    return null;
  }

  function drawEnemy(ctx, a, s) {
    if (!ctx || !a || !COMPILED[a.type]) return false;
    const t = s?.t || 0;
    const entry = COMPILED[a.type];
    const frameName = resolveFrameName(a, s, t);
    const compiled = entry.frames[frameName];
    if (!compiled) return false;

    ctx.save();
    ctx.translate(Math.round(a.x), Math.round(a.y));

    // Ground contact shadow underneath rotated sprite
    ctx.save();
    ctx.fillStyle = a.isDecoy ? 'rgba(40,120,180,0.22)' : 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(-1, 3, entry.shadow[0], entry.shadow[1], 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (a.isDecoy) {
      ctx.globalAlpha = 0.45 + 0.12 * Math.sin(t * 14);
    }

    ctx.rotate(a.angle || 0);
    drawCompiled(ctx, `${a.type}:${frameName}`, compiled, entry.hx, entry.hy);

    // State overlays
    if (a.type === 'brace-beetle' && a.customEnemy?.brace?.active && t < a.customEnemy.brace.activeUntil) {
      ctx.strokeStyle = '#ffbe3d';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(2, 0, 14, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();
    } else if (a.type === 'signal-moth' && a.customEnemy?.pulseAt !== null && a.customEnemy?.pulseAt !== undefined) {
      ctx.strokeStyle = '#7dff8e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 13 + Math.sin(t * 14) * 1.4, 0, Math.PI * 2);
      ctx.stroke();
    } else if (a.type === 'siege-spitter' && frameName === 'windup') {
      ctx.strokeStyle = '#ffae52';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(13, 0, 4.5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (a.type === 'tether-hunter' && a.customEnemy?.tether) {
      ctx.strokeStyle = a.customEnemy.tether.locked ? '#d46bff' : '#ff9ef5';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(12, 0, 3.5 + Math.sin(t * 16) * 0.8, -Math.PI * 0.6, Math.PI * 0.6);
      ctx.stroke();
    } else if (a.type === 'brood-courier') {
      if (a.customEnemy?.state === 'telegraph') {
        ctx.strokeStyle = '#ffe052';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 14);
        ctx.beginPath();
        ctx.arc(-2, 0, 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      const eggs = a.customEnemy?.eggsRemaining || 0;
      for (let i = 0; i < eggs; i++) {
        ctx.fillStyle = '#10150e';
        ctx.fillRect(-10 + i * 5, -15, 4, 4);
        ctx.fillStyle = '#fff59c';
        ctx.fillRect(-9 + i * 5, -14, 2, 2);
      }
    } else if (a.type === 'echo-decoy') {
      ctx.strokeStyle = '#9cf0ff';
      ctx.lineWidth = 1.5;
      if (a.isDecoy) ctx.setLineDash([3, 3]);
      else ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
    return true;
  }

  return Object.freeze({
    PALETTES,
    MATRICES,
    COMPILED,
    resolveFrameName,
    drawEnemy
  });
})();
