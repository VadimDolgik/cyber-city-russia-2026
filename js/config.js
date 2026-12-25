/* CYBER CITY: RUSSIA 2026 — конфигурация мира, оружия и врагов */
(function (CC) {
  'use strict';

  CC.VIEW_W = 640;
  CC.VIEW_H = 360;
  CC.GROUND_Y = 300;
  CC.GRAVITY = 1050;

  CC.PALETTE = {
    black: '#05070d',
    ink: '#090d16',
    dark: '#111824',
    slate: '#1b2534',
    grey: '#2a3647',
    steel: '#44536a',
    light: '#8fa1b8',
    snow: '#eef6ff',
    ice: '#b8d8ee',
    olive: '#4b5430',
    oliveLight: '#6f7a46',
    oliveDark: '#2f3720',
    blue: '#1247a8',
    blueLight: '#2d72e8',
    blueDark: '#0a2a66',
    cyan: '#25e6ff',
    cyanDim: '#0d8da8',
    red: '#ff2e3f',
    redDim: '#9b1624',
    orange: '#ff8a2b',
    gold: '#ffc233',
    goldDark: '#9c6a16',
    skin: '#d39a6c',
    skinDark: '#9f6a47'
  };

  /* ---------------- ОРУЖИЕ ---------------- */
  /* dmg — урон за пулю/дробинку, spread — радианы, speed — px/сек */
  CC.WEAPONS = {
    pistol: {
      id: 'pistol', name: 'ПМ-К «ИГЛА»', short: 'ПМ-К', slot: 1,
      desc: 'Пистолет ВДВ. Патроны не кончаются.',
      dmg: 18, pellets: 1, spread: 0.018, speed: 840, fireRate: 0.26,
      mag: 12, reserveMax: Infinity, reload: 0.9, bulletLife: 0.85,
      bulletSize: 2, gunLen: 18, color: '#ffd27a', core: '#fff3cf', casing: '#e0b04a',
      sfx: 'pistol', shake: 1.2, flash: 5, knock: 18
    },
    smg: {
      id: 'smg', name: 'ПП «ВИХРЬ-26»', short: 'ПП «ВИХРЬ»', slot: 2,
      desc: 'Пистолет-пулемёт. Высокий темп, средняя точность.',
      dmg: 9, pellets: 1, spread: 0.075, speed: 900, fireRate: 0.072,
      mag: 35, reserveMax: 210, reload: 1.3, bulletLife: 0.75,
      bulletSize: 2, gunLen: 26, color: '#ffe39a', core: '#ffffff', casing: '#e0b04a',
      sfx: 'smg', shake: 1.2, flash: 6, knock: 10
    },
    shotgun: {
      id: 'shotgun', name: 'ДРОБОВИК «МЕДВЕДЬ»', short: '«МЕДВЕДЬ»', slot: 3,
      desc: 'Семь дробинок. Смерть в упор.',
      dmg: 9, pellets: 7, spread: 0.27, speed: 720, fireRate: 0.72,
      mag: 6, reserveMax: 42, reload: 1.5, bulletLife: 0.33,
      bulletSize: 2, gunLen: 34, color: '#ffb45e', core: '#fff0c4', casing: '#b53a2e',
      sfx: 'shotgun', shake: 4, flash: 10, knock: 70
    },
    sniper: {
      id: 'sniper', name: 'СВД «СОКОЛ»', short: 'СВД «СОКОЛ»', slot: 4,
      desc: 'Снайперская винтовка. Пробивает двух врагов.',
      dmg: 88, pellets: 1, spread: 0.004, speed: 1700, fireRate: 0.95,
      mag: 5, reserveMax: 30, reload: 1.55, bulletLife: 0.7,
      bulletSize: 3, gunLen: 43, color: '#9ff3ff', core: '#ffffff', casing: '#c9a24d',
      sfx: 'sniper', shake: 5, flash: 11, knock: 60, pierce: 2
    },
    plasma: {
      id: 'plasma', name: 'ПЛАЗМА «ЦИКЛОН»', short: '«ЦИКЛОН»', slot: 5,
      desc: 'Плазменный пистолет. Взрыв по площади.',
      dmg: 36, pellets: 1, spread: 0.018, speed: 580, fireRate: 0.42,
      mag: 10, reserveMax: 60, reload: 1.4, bulletLife: 1.1,
      bulletSize: 4, gunLen: 25, color: '#25e6ff', core: '#d8fdff', casing: '#2b7f95',
      sfx: 'plasma', shake: 3, flash: 9, knock: 30, splash: 48, splashDmg: 26
    }
  };
  CC.WEAPON_ORDER = ['pistol', 'smg', 'shotgun', 'sniper', 'plasma'];
  CC.START_RESERVE = { pistol: Infinity, smg: 140, shotgun: 18, sniper: 10, plasma: 20 };

  /* ---------------- ВРАГИ ---------------- */
  CC.ENEMIES = {
    gopnik: {
      id: 'gopnik', name: 'ГОПНИК', hp: 48, speed: 94, w: 12, h: 34,
      score: 100, gunH: 24, gunLen: 8, gunType: 'knife', blood: '#25e6ff'
    },
    punk: {
      id: 'punk', name: 'ПАНК', hp: 62, speed: 72, w: 12, h: 36,
      score: 150, gunH: 27, gunLen: 17, gunType: 'pistol', blood: '#ff2e3f'
    },
    brute: {
      id: 'brute', name: 'ВЫШИБАЛА', hp: 135, speed: 44, w: 20, h: 48,
      score: 250, gunH: 34, gunLen: 32, gunType: 'shotgun', blood: '#ff8a2b'
    },
    mafia: {
      id: 'mafia', name: 'МЕХ-МАФИОЗИ', hp: 92, speed: 58, w: 15, h: 44,
      score: 300, gunH: 32, gunLen: 16, gunType: 'pistol', blood: '#ff2e3f'
    },
    sniper: {
      id: 'sniper', name: 'КИБЕРСНАЙПЕР', hp: 62, speed: 56, w: 15, h: 36,
      score: 250, gunH: 23, gunLen: 40, gunType: 'sniper', blood: '#9cff57'
    },
    drone: {
      id: 'drone', name: 'ДРОН-НАБЛЮДАТЕЛЬ', hp: 34, speed: 92, w: 18, h: 12,
      score: 120, flying: true, scoreText: 'ДРОН', blood: '#ff2e3f'
    },
    vor: {
      id: 'vor', name: 'МЕХ-ВОР «АРКАДИЙ»', hp: 560, speed: 54, w: 28, h: 60,
      score: 2000, boss: true, gunH: 42, gunLen: 35, gunType: 'shotgun', blood: '#ffc233'
    },
    don: {
      id: 'don', name: 'МЕХ-ДОН «БАТЯ»', hp: 1200, speed: 46, w: 34, h: 82,
      score: 6000, boss: true, gunH: 58, gunLen: 29, gunType: 'smg', blood: '#ff2e3f'
    }
  };

  /* ---------------- ТЕМЫ РАЙОНОВ ---------------- */
  CC.THEMES = {
    courtyards: {
      id: 'courtyards', music: 'courtyards',
      sky: ['#05070f', '#0a1020', '#101a2f', '#172640', '#243254'],
      haze: '#3b3a66', haze2: '#ff5a3d',
      farColor: '#0d1626', midColors: ['#131c2c', '#182234', '#1d293d', '#101827'],
      nearColor: '#0b111d', groundTop: '#dbe8f5', groundBody: '#1a2230', curb: '#2e3a4c',
      windowWarm: '#ffc76b', windowWarm2: '#ff9648', windowCool: '#38d6ff', windowDim: '#2b3b52',
      signs: ['КИБЕРСИТИ', 'ДВОР 13', '24/7', 'КВАРТАЛ', 'ЖКХ', 'ПЯТЁРОЧКА', 'СНОС'],
      signColors: ['#25e6ff', '#ff2e3f', '#ffc233', '#ff2e3f', '#25e6ff'],
      accent: '#25e6ff', accent2: '#ff2e3f'
    },
    streets: {
      id: 'streets', music: 'streets',
      sky: ['#060612', '#0d0c22', '#191233', '#281843', '#3b1f4d'],
      haze: '#6a2b75', haze2: '#ff2e5e',
      farColor: '#100f24', midColors: ['#17162d', '#1d1b38', '#231f42', '#131226'],
      nearColor: '#0c0b1a', groundTop: '#d6e4f2', groundBody: '#171b29', curb: '#394055',
      windowWarm: '#ffd166', windowWarm2: '#ff8a3d', windowCool: '#3de3ff', windowDim: '#2a2c4c',
      signs: ['ЛАДА', 'НЕОН', 'БАР 24', 'КИБЕР', 'ТАКСИ', 'АПТЕКА', 'КРАСНОЕ', 'ПИВО'],
      signColors: ['#ff2e3f', '#25e6ff', '#ffc233', '#ff2e3f', '#25e6ff', '#ff8a2b'],
      accent: '#ff2e3f', accent2: '#25e6ff'
    },
    factory: {
      id: 'factory', music: 'factory',
      sky: ['#070608', '#130b0d', '#241012', '#3a1712', '#55210f'],
      haze: '#8a3a1f', haze2: '#ff6a1f',
      farColor: '#1c0e0f', midColors: ['#241416', '#2c1919', '#351d1b', '#1b1012'],
      nearColor: '#120c0d', groundTop: '#b9c4cc', groundBody: '#1d1b1c', curb: '#3d3432',
      windowWarm: '#ffb347', windowWarm2: '#ff6a1f', windowCool: '#ff4d33', windowDim: '#3a2320',
      signs: ['ЗАВОД №9', 'КРАСНЫЙ МОЛОТ', 'ЦЕХ 3', 'ОПАСНО', 'ХИМПРОМ', 'ВЫСОКОЕ НАПРЯЖЕНИЕ'],
      signColors: ['#ff8a2b', '#ff2e3f', '#ffc233', '#ff2e3f', '#ff8a2b'],
      accent: '#ff8a2b', accent2: '#ff2e3f'
    },
    center: {
      id: 'center', music: 'center',
      sky: ['#04050c', '#090b1c', '#10122f', '#1a183f', '#2a1d46'],
      haze: '#4b2c73', haze2: '#ff2e3f',
      farColor: '#0e1024', midColors: ['#15152d', '#1b1936', '#221d40', '#111126'],
      nearColor: '#0a0a17', groundTop: '#e4eef8', groundBody: '#1b1d29', curb: '#4c4254',
      windowWarm: '#ffd98a', windowWarm2: '#ffb347', windowCool: '#47d9ff', windowDim: '#2b2b4e',
      signs: ['ЦЕНТР', 'КРЕМЛЬ', 'ДОН', 'ВЛАСТЬ', 'БАНК', 'ЭЛИТА', 'ЗОЛОТО'],
      signColors: ['#ffc233', '#ff2e3f', '#25e6ff', '#ff2e3f', '#ffc233'],
      accent: '#ffc233', accent2: '#ff2e3f'
    }
  };

  /* ---------------- РАЙОНЫ ---------------- */
  /* platforms: [x, y(верх), w, h, тип] ; enemies: [тип, x, y?] ; pickups: [тип, значение, x, y?] */
  CC.LEVELS = [
    {
      id: 'courtyards', num: 1, theme: 'courtyards', music: 'courtyards',
      title: 'ДВОРЫ', subtitle: 'СПАЛЬНЫЙ РАЙОН · 19:40',
      objective: 'Зачистить дворы и пробиться к переулку',
      length: 2520, exitX: 2460,
      brief: 'ШТАБ: Боец, дворы кишат гопотой и мафией. Пробейся к переулку — дальше улицы под контролем синдиката.',
      platforms: [
        [430, 268, 42, 32, 'crate'],
        [720, 248, 112, 52, 'container'],
        [1000, 266, 42, 34, 'crate'],
        [1380, 256, 88, 44, 'dumpster'],
        [1760, 250, 112, 50, 'container'],
        [2050, 266, 42, 34, 'crate'],
        [2100, 266, 42, 34, 'crate']
      ],
      enemies: [
        ['gopnik', 520], ['gopnik', 585],
        ['punk', 840], ['gopnik', 905],
        ['mafia', 1160], ['gopnik', 1215],
        ['gopnik', 1510], ['punk', 1570], ['gopnik', 1625],
        ['mafia', 1880], ['punk', 1950],
        ['gopnik', 2240], ['gopnik', 2305]
      ],
      pickups: [
        ['weapon', 'shotgun', 1085, 300],
        ['health', 0, 1330, 300],
        ['ammo', 0, 1815, 250],
        ['health', 0, 2180, 300]
      ]
    },
    {
      id: 'streets', num: 2, theme: 'streets', music: 'streets',
      title: 'УЛИЦЫ', subtitle: 'ПРОСПЕКТ КИБЕРНЕТИКИ · 21:15',
      objective: 'Пробиться по проспекту, снять снайперов и выйти к заводу',
      length: 3040, exitX: 2980,
      brief: 'ШТАБ: Улицы простреливаются. Снайперы любят сидеть в глубине квартала — двигайся рывками и не стой на месте.',
      platforms: [
        [360, 248, 112, 52, 'container'],
        [700, 266, 42, 34, 'crate'],
        [745, 266, 42, 34, 'crate'],
        [1050, 250, 108, 50, 'kiosk'],
        [1380, 248, 112, 52, 'container'],
        [1700, 266, 42, 34, 'crate'],
        [2060, 250, 108, 50, 'kiosk'],
        [2380, 248, 112, 52, 'container'],
        [2620, 266, 42, 34, 'crate']
      ],
      enemies: [
        ['gopnik', 500], ['gopnik', 555], ['punk', 770],
        ['brute', 980], ['mafia', 1160], ['gopnik', 1220],
        ['punk', 1310], ['sniper', 1510], ['gopnik', 1600], ['gopnik', 1650],
        ['mafia', 1820], ['brute', 1910], ['drone', 1980, 208], ['drone', 2040, 188],
        ['punk', 2170], ['gopnik', 2220],
        ['sniper', 2380], ['mafia', 2500], ['brute', 2600], ['gopnik', 2660],
        ['sniper', 2790], ['gopnik', 2840]
      ],
      pickups: [
        ['ammo', 0, 1090, 250],
        ['weapon', 'sniper', 1660, 300],
        ['health', 0, 1745, 300],
        ['ammo', 0, 2105, 250],
        ['health', 0, 2440, 300],
        ['ammo', 0, 2700, 300]
      ]
    },
    {
      id: 'factory', num: 3, theme: 'factory', music: 'factory',
      title: 'ЗАВОД «КРАСНЫЙ МОЛОТ»', subtitle: 'ПРОМЗОНА · 00:20',
      objective: 'Пройти цеха и уничтожить Мех-вора в законе',
      length: 3020, exitX: 2960,
      brief: 'ШТАБ: Завод — логово Вора. В цеху много тяжёлых и снайперов. За воротами его берлога. Не подпускай его к себе вплотную.',
      arena: { left: 2500, right: 3020, triggerX: 2585, bossX: 2830 },
      platforms: [
        [340, 252, 130, 16, 'pipe'],
        [600, 266, 42, 34, 'crate'],
        [880, 246, 112, 54, 'container'],
        [1180, 238, 140, 16, 'pipe'],
        [1380, 266, 42, 34, 'crate'],
        [1520, 248, 112, 52, 'container'],
        [1830, 250, 130, 16, 'pipe'],
        [2040, 266, 42, 34, 'crate'],
        [2160, 246, 112, 54, 'container'],
        [2420, 240, 130, 16, 'pipe']
      ],
      enemies: [
        ['brute', 470], ['gopnik', 530], ['gopnik', 585],
        ['mafia', 720], ['drone', 770, 198],
        ['sniper', 960], ['punk', 1020], ['gopnik', 1070],
        ['brute', 1260], ['mafia', 1320], ['drone', 1370, 190],
        ['punk', 1460], ['sniper', 1630], ['gopnik', 1700],
        ['brute', 1800], ['mafia', 1930], ['drone', 1970, 200],
        ['gopnik', 2040], ['sniper', 2150], ['brute', 2260], ['mafia', 2340], ['gopnik', 2400],
        ['vor', 2830]
      ],
      pickups: [
        ['ammo', 0, 920, 246],
        ['health', 0, 1120, 300],
        ['weapon', 'plasma', 1480, 300],
        ['ammo', 0, 1875, 250],
        ['health', 0, 2100, 300],
        ['ammo', 0, 2470, 240],
        ['health', 0, 2560, 300]
      ]
    },
    {
      id: 'center', num: 4, theme: 'center', music: 'boss',
      title: 'ЦЕНТР ГОРОДА', subtitle: 'СЕРДЦЕ СИНДИКАТА · 03:45',
      objective: 'Убить Мех-дона и снять информационную блокаду',
      length: 2360, final: true, exitX: 2300,
      arena: { left: 1260, right: 2360, triggerX: 1340, bossX: 1870 },
      brief: 'ШТАБ: Это финальная точка. Дон вооружён до зубов, у него три фазы и свора прихвостней. Держи дистанцию, используй рывок и добивай. Город смотрит на тебя.',
      platforms: [
        [330, 266, 42, 34, 'crate'],
        [376, 266, 42, 34, 'crate'],
        [600, 246, 112, 54, 'container'],
        [920, 250, 108, 50, 'kiosk'],
        [1110, 266, 42, 34, 'crate']
      ],
      enemies: [
        ['mafia', 420], ['gopnik', 470], ['gopnik', 520],
        ['brute', 590], ['sniper', 730], ['drone', 790, 206],
        ['punk', 850], ['mafia', 1000], ['gopnik', 1050], ['gopnik', 1120],
        ['don', 1870]
      ],
      pickups: [
        ['ammo', 0, 520, 300],
        ['ammo', 0, 840, 300],
        ['health', 0, 1040, 300],
        ['health', 0, 1185, 300],
        ['ammo', 0, 1210, 300]
      ]
    }
  ];

  /* Короткие реплики по ходу штурма (показываются внизу экрана) */
  CC.RADIO_LINES = {
    courtyards: [
      { x: 700, text: 'ШТАБ: Вижу мафию в пальто с красной подсветкой. Целься в голову — точнее, в кибер-глаз.' },
      { x: 1700, text: 'ШТАБ: Дальше переулок. Там уже не дворовая шпана, а профессионалы.' }
    ],
    streets: [
      { x: 700, text: 'ШТАБ: На проспекте глушат связь. Работай по целям и не давай окружить.' },
      { x: 1460, text: 'ШТАБ: Впереди снайпер! Красный луч — это прицел. Уходи с линии огня.' },
      { x: 2450, text: 'ШТАБ: Ещё немного. Заводские ворота уже близко.' }
    ],
    factory: [
      { x: 1200, text: 'ШТАБ: Цеха патрулируют вышибалы. Дробовик в упор — плохая идея, держи дистанцию.' },
      { x: 2000, text: 'ШТАБ: Плазма у тебя уже есть. Взрывы бьют по площади — собирай врагов плотнее.' },
      { x: 2540, text: 'ШТАБ: Вор в законе за воротами. Берегись его рывка — он бьёт как молот.' }
    ],
    center: [
      { x: 700, text: 'ШТАБ: Центр. Здесь даже снег пахнет деньгами и порохом.' },
      { x: 1150, text: 'ШТАБ: Дон ждёт на площади. Это последний бой. Не подведи, десантник.' }
    ]
  };

  CC.DIFFICULTY_TEXT = ['', 'НОВОБРАНЕЦ', 'ДЕСАНТНИК', 'СПЕЦНАЗ', 'ЛЕГЕНДА ВДВ'];
})(window.CC = window.CC || {});
