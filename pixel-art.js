// Procedural Pixel-Art Sprite Generator (16x16 & 14x12 matrices -> Crisp DataURLs)
const PixelSprites = (() => {
  const cache = {};

  function renderMatrix(matrix, palette, scale = 3) {
    const h = matrix.length;
    const w = matrix[0].length;
    const canvas = document.createElement('canvas');
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < h; y++) {
      const row = matrix[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === '.' || !palette[ch]) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    return canvas.toDataURL();
  }

  // Brand Hotel Icon (12x12)
  const HOTEL_ICON = {
    palette: {
      R: '#c93b4b', r: '#8a222f', G: '#f5b942', W: '#f7eed6',
      B: '#5eb8e8', D: '#2b2133', Y: '#ffd670'
    },
    grid: [
      '....GGGG....',
      '..RRRRRRRR..',
      '.RRRRRRRRRR.',
      '.DDDDDDDDDD.',
      '.D.BB..BB.D.',
      '.D.BB..BB.D.',
      '.D.YY..YY.D.',
      '.D.YY..YY.D.',
      '.D...GG...D.',
      '.D..GGGG..D.',
      '.DDDDDDDDDD.',
      'WWWWWWWWWWWW'
    ]
  };

  // Guest Portraits (12x12)
  const GUEST_SPRITES = {
    tourist: {
      palette: { H: '#4a3222', S: '#f2c29b', E: '#1b1420', C: '#5eb8e8', Y: '#f5b942', W: '#ffffff' },
      grid: [
        '...YYYYYY...',
        '..YYYYYYYY..',
        '..HHHHHHHH..',
        '..SSSSSSSS..',
        '..SEESSESS..',
        '..SSSSSSSS..',
        '...SSSSSS...',
        '..CCCCCCCC..',
        '.CCWCCCCWCC.',
        '.CCCCCCCCCC.',
        '..CCCCCCCC..',
        '..HH....HH..'
      ]
    },
    business: {
      palette: { H: '#242029', S: '#f0be96', E: '#1b1420', B: '#34495e', R: '#e85d5d', W: '#f7eed6' },
      grid: [
        '...HHHHHH...',
        '..HHHHHHHH..',
        '..HHHHHHHH..',
        '..SSSSSSSS..',
        '..SEESSESS..',
        '..SSSSSSSS..',
        '...SSWWSS...',
        '..BBBRRBBB..',
        '.BBBBWWBBBB.',
        '.BBBBBBBBBB.',
        '..BBBBBBBB..',
        '..HH....HH..'
      ]
    },
    vip: {
      palette: { G: '#f5b942', S: '#f7cfb0', E: '#1b1420', P: '#9b59b6', D: '#1a1221', W: '#fff3b0' },
      grid: [
        '...G.GG.G...',
        '..GGGGGGGG..',
        '..DDDDDDDD..',
        '..SSSSSSSS..',
        '..SDDDDDDS..',
        '..SSSSSSSS..',
        '...SSWWSS...',
        '..PPPPPPPP..',
        '.PPWPPPPWPP.',
        '.PPPPPPPPPP.',
        '..PPPPPPPP..',
        '..GG....GG..'
      ]
    },
    critic: {
      palette: { H: '#7a7582', S: '#ebc09d', E: '#1b1420', M: '#5c2b38', W: '#f7eed6', G: '#4cc980' },
      grid: [
        '...HHHHHH...',
        '..HHHHHHHH..',
        '..SSSSSSSS..',
        '..SEESSESS..',
        '..SSHHHHSS..',
        '...SSSSSS...',
        '..MMMMMMMM..',
        '.MMWWWWWWMM.',
        '.MMWGGGGWMM.',
        '.MMMMMMMMMM.',
        '..MMMMMMMM..',
        '..EE....EE..'
      ]
    },
    honeymoon: {
      palette: { H: '#8c4427', S: '#f5c7a3', E: '#1b1420', P: '#ff7eb6', R: '#e85d5d', W: '#ffffff' },
      grid: [
        '..PP....PP..',
        '.PPPP..PPPP.',
        '..HHHHHHHH..',
        '..SSSSSSSS..',
        '..SEESSESS..',
        '..SSSSSSSS..',
        '...SSRRSS...',
        '..WWWWWWWW..',
        '.WWPPPPPPWW.',
        '.WWWWWWWWWW.',
        '..WWWWWWWW..',
        '..PP....PP..'
      ]
    },
    backpacker: {
      palette: { H: '#3c6e47', S: '#e3b088', E: '#1b1420', O: '#d97724', B: '#4a3222' },
      grid: [
        '..HHHHHHHH..',
        '.HHHHHHHHHH.',
        '..SSSSSSSS..',
        '..SEESSESS..',
        '..SSSSSSSS..',
        '..BOOOOOOB..',
        '.BBOOOOOOBB.',
        '.BBOOOOOOBB.',
        '..OOOOOOOO..',
        '..OOOOOOOO..',
        '..BB....BB..',
        '..BB....BB..'
      ]
    }
  };

  // Room Interiors (14x12)
  const ROOM_SPRITES = {
    standard: {
      palette: { W: '#4e3b5c', F: '#7a5942', B: '#5eb8e8', P: '#f7eed6', D: '#241a2b', G: '#f5b942' },
      grid: [
        'DDDDDDDDDDDDDD',
        'DWWWWWWWWWWWWD',
        'DWBBWWWWWWGGWD',
        'DWBBWWWWWWGGWD',
        'DWWWWWWWWWWWWD',
        'DWWWWWWWWWWWWD',
        'DWWPPPPWWWWWWD',
        'DWWBBBBBBBBWWD',
        'DWWBBBBBBBBWWD',
        'DFFFFFFFFFFFFD',
        'DFFFFFFFFFFFFD',
        'DDDDDDDDDDDDDD'
      ]
    },
    deluxe: {
      palette: { W: '#5c334a', F: '#9c6e49', R: '#e85d5d', P: '#f7eed6', D: '#241a2b', G: '#f5b942', L: '#5eb8e8' },
      grid: [
        'DDDDDDDDDDDDDD',
        'DWWWWGGGGWWWWD',
        'DWLLWWWWWWLLWD',
        'DWLLWWWWWWLLWD',
        'DWWWWWWWWWWWWD',
        'DWWPPWWWWPPWWD',
        'DWRRRRRRRRRRWD',
        'DWRRRRRRRRRRWD',
        'DWWGGGGGGGGWWD',
        'DFFFFFFFFFFFFD',
        'DFFFFFFFFFFFFD',
        'DDDDDDDDDDDDDD'
      ]
    },
    suite: {
      palette: { W: '#3e2d5e', F: '#c29246', G: '#f5b942', P: '#f7eed6', D: '#171024', V: '#b57ae8', L: '#85e3ff' },
      grid: [
        'DDDDDDDDDDDDDD',
        'DWWGGGGGGGGWWD',
        'DWLLWWGGWWLLWD',
        'DWLLWWWWWWLLWD',
        'DWGGGGGGGGGGWD',
        'DWPPWWWWWWPPWD',
        'DWVVVVVVVVVVWD',
        'DWVVGGGGGGVVWD',
        'DWVVVVVVVVVVWD',
        'DFFFFFFFFFFFFD',
        'DFFFFFFFFFFFFD',
        'DDDDDDDDDDDDDD'
      ]
    },
    spa: {
      palette: { W: '#254f4b', F: '#4ea89d', L: '#85e3ff', P: '#f7eed6', D: '#112422', G: '#4cc980' },
      grid: [
        'DDDDDDDDDDDDDD',
        'DWWWWWWWWWWWWD',
        'DWGWWLLLLWWGWD',
        'DWGGWLLLLWGGWD',
        'DWWWWWWWWWWWWD',
        'DWWLLLLLLLLWWD',
        'DWLLLLLLLLLLWD',
        'DWLLLLPPPLLLWD',
        'DWWLLLLLLLLWWD',
        'DFFFFFFFFFFFFD',
        'DFFFFFFFFFFFFD',
        'DDDDDDDDDDDDDD'
      ]
    }
  };

  // Card Icons (10x10)
  const CARD_ICONS = {
    room: {
      palette: { B: '#5eb8e8', W: '#f7eed6', F: '#9c6e49', D: '#1b1420' },
      grid: [
        '..........',
        '.DDDDDDDD.',
        '.DWWWWWWFD',
        '.DBBBBBBFD',
        '.DBBBBBBFD',
        '.DFFFFFFFD',
        '.DF.....FD',
        '.DF.....FD',
        '..........',
        '..........'
      ]
    },
    maid: {
      palette: { Y: '#f5b942', B: '#8c5508', L: '#85e3ff', W: '#f7eed6' },
      grid: [
        '.......BB.',
        '......BB..',
        '.....BB...',
        '....BB....',
        '...YYL....',
        '..YYYY....',
        '.YYYYYY.W.',
        '.Y.YY.Y...',
        '..........',
        '..........'
      ]
    },
    chef: {
      palette: { W: '#f7eed6', R: '#e85d5d', G: '#4cc980', Y: '#f5b942' },
      grid: [
        '..WWWWWW..',
        '.WWWWWWWW.',
        '.WWWWWWWW.',
        '..WWWWWW..',
        '..WWWWWW..',
        '..........',
        '.YYYYYYYY.',
        '..RRRRRR..',
        '..GGGGGG..',
        '..........'
      ]
    },
    strategy: {
      palette: { G: '#f5b942', P: '#b57ae8', W: '#ffffff' },
      grid: [
        '....GG....',
        '....GG....',
        '..GGGGGG..',
        '.GGGGGGGG.',
        '..GGGGGG..',
        '...GGGG...',
        '..GG..GG..',
        '.GG....GG.',
        '..........',
        '..........'
      ]
    },
    bellboy: {
      palette: { R: '#e85d5d', G: '#f5b942', S: '#f7c59f', D: '#1b1420' },
      grid: [
        '...RRRR...',
        '..RGGGGR..',
        '..SSSSSS..',
        '..SDSDSD..',
        '...SSSS...',
        '..RRRRRR..',
        '.RRGGGGRR.',
        '..RRRRRR..',
        '..DD..DD..',
        '..........'
      ]
    },
    clock: {
      palette: { G: '#f5b942', W: '#f7eed6', D: '#1b1420', B: '#5eb8e8' },
      grid: [
        '..GGGGGG..',
        '.GWWWWWWG.',
        'GWWDWWWWWG',
        'GWWDWWWWWG',
        'GWWDDBBWWG',
        'GWWWWWWWWG',
        '.GWWWWWWG.',
        '..GGGGGG..',
        '..........',
        '..........'
      ]
    },
    coin: {
      palette: { G: '#f5b942', Y: '#ffe680', B: '#b87b16', D: '#1b1420' },
      grid: [
        '..GGGGGG..',
        '.GYYYYYYG.',
        'GYGGBBGGYG',
        'GYGBYYBGYG',
        'GYGBYYBGYG',
        'GYGGBBGGYG',
        '.GYYYYYYG.',
        '..GGGGGG..',
        '..........',
        '..........'
      ]
    },
    gift: {
      palette: { R: '#e85d5d', G: '#f5b942', W: '#f7eed6', D: '#1b1420' },
      grid: [
        '..GG..GG..',
        '.GWWGGWWG.',
        '.GGGGGGGG.',
        '.RRRRRRRR.',
        '.RRRGGGRR.',
        '.RRRGGGRR.',
        '.RRRGGGRR.',
        '.RRRRRRRR.',
        '..........',
        '..........'
      ]
    }
  };

  function getCached(key, def, scale) {
    const fullKey = `${key}_${scale}`;
    if (!cache[fullKey]) {
      cache[fullKey] = renderMatrix(def.grid, def.palette, scale);
    }
    return cache[fullKey];
  }

  return {
    hotelIcon(scale = 3) {
      return getCached('hotel', HOTEL_ICON, scale);
    },
    guest(type, scale = 3) {
      const def = GUEST_SPRITES[type] || GUEST_SPRITES.tourist;
      return getCached(`guest_${type}`, def, scale);
    },
    room(type, scale = 3) {
      const def = ROOM_SPRITES[type] || ROOM_SPRITES.standard;
      return getCached(`room_${type}`, def, scale);
    },
    cardIcon(kind, scale = 3) {
      const def = CARD_ICONS[kind] || CARD_ICONS.strategy;
      return getCached(`card_${kind}`, def, scale);
    }
  };
})();
