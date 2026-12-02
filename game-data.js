// Game Data & Balance for Grand Pixel Hotel
const GAME_CONFIG = {
  MAX_DAYS: 10,
  TARGET_REP: 40,
  BASE_AP: 3,
  MAX_HAND: 6,
  START_GOLD: 120,
  START_REP: 5,
  CLEAN_COST: 5,
  UPKEEP_PER_ROOM: 4
};

const DIFFICULTY_PRESETS = {
  easy: {
    id: 'easy',
    label: 'EASY',
    startGold: 160,
    baseAp: 4,
    upkeep: 2,
    cleanCost: 5,
    startRooms: 2,
    drawPerDay: 2,
    lobbyPenalty: 1,
    allGuestPenalty: false,
    badEventChance: 0.2,
    repPerDay: 3.2,
    vipBias: 0
  },
  normal: {
    id: 'normal',
    label: 'NORMAL',
    startGold: 100,
    baseAp: 3,
    upkeep: 6,
    cleanCost: 8,
    startRooms: 2,
    drawPerDay: 2,
    lobbyPenalty: 2,
    allGuestPenalty: false,
    badEventChance: 0.4,
    repPerDay: 4.8,
    vipBias: 0.25
  },
  hard: {
    id: 'hard',
    label: 'HARD',
    startGold: 70,
    baseAp: 3,
    upkeep: 9,
    cleanCost: 10,
    startRooms: 1,
    drawPerDay: 1,
    lobbyPenalty: 2,
    allGuestPenalty: true,
    badEventChance: 0.58,
    repPerDay: 6.0,
    vipBias: 1
  }
};

const ROOM_TYPES = {
  standard: {
    id: 'standard',
    name: 'ห้องมาตรฐาน',
    enName: 'Standard Room',
    stars: 1,
    bonusGold: 0,
    sprite: 'standard',
    desc: 'ห้องพักเริ่มต้น 1★'
  },
  deluxe: {
    id: 'deluxe',
    name: 'ห้องดีลักซ์',
    enName: 'Deluxe Room',
    stars: 2,
    bonusGold: 8,
    sprite: 'deluxe',
    desc: 'ห้องหรู 2★ (+$8/คืน)'
  },
  suite: {
    id: 'suite',
    name: 'เพนท์เฮาส์สวีท',
    enName: 'Penthouse Suite',
    stars: 3,
    bonusGold: 18,
    sprite: 'suite',
    desc: 'ห้องระดับท็อป 3★ (+$18/คืน)'
  },
  spa: {
    id: 'spa',
    name: 'ห้องสปารีสอร์ท',
    enName: 'Spa Resort Suite',
    stars: 2,
    bonusGold: 10,
    bonusRep: 1,
    sprite: 'spa',
    desc: 'ห้องสปา 2★ (+$10/คืน, +1★ เมื่อเช็กเอาท์)'
  }
};

const GUEST_POOL = [
  {
    type: 'backpacker',
    name: 'แบ็คแพ็คเกอร์',
    enName: 'Backpacker',
    minStars: 1,
    nights: 1,
    goldPerNight: 16,
    repReward: 2,
    tag: '1★+ | 1 คืน'
  },
  {
    type: 'tourist',
    name: 'นักท่องเที่ยว',
    enName: 'Tourist',
    minStars: 1,
    nights: 2,
    goldPerNight: 22,
    repReward: 3,
    tag: '1★+ | 2 คืน'
  },
  {
    type: 'business',
    name: 'นักธุรกิจ',
    enName: 'Business Traveler',
    minStars: 2,
    nights: 2,
    goldPerNight: 34,
    repReward: 4,
    tag: '2★+ | จ่ายหนัก'
  },
  {
    type: 'honeymoon',
    name: 'คู่รักฮันนีมูน',
    enName: 'Honeymooners',
    minStars: 2,
    nights: 3,
    goldPerNight: 32,
    repReward: 6,
    tag: '2★+ | ชื่อเสียงสูง'
  },
  {
    type: 'critic',
    name: 'นักวิจารณ์โรงแรม',
    enName: 'Hotel Critic',
    minStars: 2,
    nights: 1,
    goldPerNight: 18,
    repReward: 7,
    tag: '2★+ | ★ มหาศาล'
  },
  {
    type: 'vip',
    name: 'เซเลบ VIP',
    enName: 'VIP Celebrity',
    minStars: 3,
    nights: 2,
    goldPerNight: 54,
    repReward: 8,
    tag: '3★ เท่านั้น | VIP'
  }
];

// Card Types:
// target: 'empty_room' | 'any_room' | 'dirty_room' | 'occupied_room' | 'global'
const CARD_TEMPLATES = [
  {
    id: 'build_standard',
    title: 'สร้างห้องมาตรฐาน',
    enTitle: 'Standard Room',
    category: 'room',
    icon: 'room',
    cost: 35,
    ap: 1,
    target: 'empty_room',
    roomType: 'standard',
    desc: 'สร้างห้อง 1★ บนช่องว่าง'
  },
  {
    id: 'build_deluxe',
    title: 'สร้าง/อัปเกรด ดีลักซ์',
    enTitle: 'Deluxe Upgrade',
    category: 'room',
    icon: 'room',
    cost: 55,
    ap: 1,
    target: 'build_or_upgrade_2',
    roomType: 'deluxe',
    desc: 'สร้างห้อง 2★ หรืออัปเกรดห้อง 1★'
  },
  {
    id: 'build_spa',
    title: 'สร้างห้องสปา 2★',
    enTitle: 'Spa Suite',
    category: 'room',
    icon: 'room',
    cost: 60,
    ap: 1,
    target: 'build_or_upgrade_2',
    roomType: 'spa',
    desc: 'สร้างห้องสปา 2★ (+1★ เมื่อแขกออก)'
  },
  {
    id: 'upgrade_suite',
    title: 'อัปเกรดเพนท์เฮาส์',
    enTitle: 'Penthouse Suite',
    category: 'room',
    icon: 'room',
    cost: 80,
    ap: 1,
    target: 'upgrade_3',
    roomType: 'suite',
    desc: 'อัปเกรดห้อง 1★/2★ เป็นสวีท 3★'
  },
  {
    id: 'staff_maid',
    title: 'ทีมแม่บ้านมือโปร',
    enTitle: 'Housekeeping',
    category: 'staff',
    icon: 'maid',
    cost: 10,
    ap: 0,
    target: 'global',
    effect: 'clean_all',
    desc: 'ทำความสะอาดทุกห้องในโรงแรมทันที (0 AP)'
  },
  {
    id: 'staff_chef',
    title: 'เชฟเสิร์ฟรูมเซอร์วิส',
    enTitle: 'Room Service',
    category: 'staff',
    icon: 'chef',
    cost: 15,
    ap: 1,
    target: 'occupied_room',
    effect: 'pamper_guest',
    desc: 'แขกในห้องพอใจ: +$25 และ +2★ ทันที'
  },
  {
    id: 'staff_concierge',
    title: 'พนักงานต้อนรับดีเด่น',
    enTitle: 'Concierge',
    category: 'staff',
    icon: 'strategy',
    cost: 18,
    ap: 0,
    target: 'global',
    effect: 'gain_ap',
    desc: 'เพิ่ม +1 AP ในเทิร์นนี้ และจั่วการ์ด 1 ใบ'
  },
  {
    id: 'strat_promo',
    title: 'แคมเปญโปรโมทโรงแรม',
    enTitle: 'PR Campaign',
    category: 'strategy',
    icon: 'strategy',
    cost: 25,
    ap: 1,
    target: 'global',
    effect: 'gain_rep_4',
    desc: 'เพิ่มชื่อเสียง +4★ ทันที'
  },
  {
    id: 'strat_vip_invite',
    title: 'เชิญแขก VIP ด่วน',
    enTitle: 'VIP Invitation',
    category: 'strategy',
    icon: 'strategy',
    cost: 15,
    ap: 0,
    target: 'global',
    effect: 'summon_vip',
    desc: 'เรียกแขกคุณภาพสูง 1 คนมาที่ล็อบบี้ (0 AP)'
  },
  {
    id: 'strat_express_checkout',
    title: 'บริการฟาสต์แทร็ก',
    enTitle: 'Express Cash',
    category: 'strategy',
    icon: 'coin',
    cost: 0,
    ap: 0,
    target: 'global',
    effect: 'bonus_gold_20',
    desc: 'รับเงินทุนหมุนเวียน +$20 ทันที (0 AP)'
  },
  {
    id: 'staff_bellboy',
    title: 'เบลบอยเช็กอินด่วน',
    enTitle: 'Bellboy Check-in',
    category: 'staff',
    icon: 'bellboy',
    cost: 10,
    ap: 0,
    target: 'global',
    effect: 'quick_checkin',
    desc: 'เช็กอินแขกในล็อบบี้เข้าห้องว่างทันที (0 AP)'
  },
  {
    id: 'staff_inspector',
    title: 'เมดสปีดคลีน',
    enTitle: 'Quick Turnaround',
    category: 'staff',
    icon: 'maid',
    cost: 0,
    ap: 0,
    target: 'dirty_room',
    effect: 'clean_one_bonus',
    desc: 'ล้างห้องสกปรก 1 ห้องฟรี และรับ +1★ (0 AP)'
  },
  {
    id: 'strat_extend_stay',
    title: 'โปรต่อเวลาพัก',
    enTitle: 'Extend Stay',
    category: 'strategy',
    icon: 'clock',
    cost: 12,
    ap: 0,
    target: 'occupied_room',
    effect: 'extend_stay',
    desc: 'แขกในห้องพักเพิ่ม +1 คืน และรับ +$15 (0 AP)'
  },
  {
    id: 'strat_flash_sale',
    title: 'ดีลนาทีทอง',
    enTitle: 'Flash Sale',
    category: 'strategy',
    icon: 'coin',
    cost: 0,
    ap: 1,
    target: 'global',
    effect: 'flash_sale',
    desc: 'รับ +$15 ต่อทุกห้องที่สร้างแล้วในโรงแรม'
  },
  {
    id: 'strat_loyalty_gift',
    title: 'ของขวัญต้อนรับ',
    enTitle: 'Welcome Amenity',
    category: 'strategy',
    icon: 'gift',
    cost: 20,
    ap: 0,
    target: 'occupied_room',
    effect: 'loyalty_gift',
    desc: 'มอบของขวัญแขก: +3★ ทันที และจั่วการ์ด 1 ใบ'
  },
  {
    id: 'strat_replan',
    title: 'จัดแผนต้อนรับใหม่',
    enTitle: 'Shift Handover',
    category: 'strategy',
    icon: 'strategy',
    cost: 5,
    ap: 0,
    target: 'global',
    effect: 'draw_2',
    desc: 'จั่วการ์ดเพิ่ม 2 ใบทันที (0 AP)'
  },
  {
    id: 'perm_head_maid',
    title: 'หัวหน้าแม่บ้าน (ถาวร)',
    enTitle: 'Exec. Housekeeper',
    category: 'staff',
    icon: 'maid',
    cost: 35,
    ap: 1,
    target: 'tableau',
    isPermanent: true,
    effect: 'auto_clean_morning',
    desc: 'วางบนโต๊ะ: ทุกเช้าล้างห้องสกปรกฟรี 1 ห้อง'
  },
  {
    id: 'perm_manager',
    title: 'ผู้จัดการโรงแรม (ถาวร)',
    enTitle: 'General Manager',
    category: 'staff',
    icon: 'bellboy',
    cost: 40,
    ap: 1,
    target: 'tableau',
    isPermanent: true,
    effect: 'reduce_upkeep_2',
    desc: 'วางบนโต๊ะ: ลดค่าดูแลทุกห้อง -$2/คืน'
  },
  {
    id: 'perm_sommelier',
    title: 'เชฟมิชลิน (ถาวร)',
    enTitle: 'Executive Chef',
    category: 'staff',
    icon: 'chef',
    cost: 45,
    ap: 1,
    target: 'tableau',
    isPermanent: true,
    effect: 'checkout_tip_10',
    desc: 'วางบนโต๊ะ: แขกเช็กเอาท์ให้ทิปเพิ่ม +$10'
  }
];

const HOTEL_VOCAB = [
  { word: 'Check-in (เช็กอิน)', meaning: '— ลงทะเบียนเข้าพักที่เคาน์เตอร์ต้อนรับ (Front Desk)' },
  { word: 'Check-out (เช็กเอาท์)', meaning: '— คืนกุญแจห้องและชำระค่าใช้จ่ายเมื่อสิ้นสุดการเข้าพัก' },
  { word: 'Vacancy (เวแคนซี)', meaning: '— ห้องพักว่างที่พร้อมเปิดให้บริการแก่แขก' },
  { word: 'Occupancy (ออคคิวแพนซี)', meaning: '— อัตราการเข้าพักของห้องทั้งหมดในโรงแรม' },
  { word: 'Housekeeping (เฮาส์คีปปิง)', meaning: '— แผนกแม่บ้านที่ดูแลความสะอาดและความเรียบร้อยของห้องพัก' },
  { word: 'Concierge (คอนเซียร์จ)', meaning: '— พนักงานอำนวยความสะดวก แนะนำสถานที่ และช่วยจัดการความต้องการของแขก' },
  { word: 'Bellboy / Bellhop (เบลบอย)', meaning: '— พนักงานยกกระเป๋าและพาแขกไปยังห้องพัก' },
  { word: 'Room Service (รูมเซอร์วิส)', meaning: '— บริการสั่งอาหารและเครื่องดื่มมาเสิร์ฟถึงในห้องพัก' },
  { word: 'Amenity (อะเมนิตี)', meaning: '— สิ่งอำนวยความสะดวกในห้องพัก เช่น สบู่ แชมพู ผ้าเช็ดตัว' },
  { word: 'Complimentary (คอมพลิเมนทารี)', meaning: '— บริการเสริมที่โรงแรมมอบให้ฟรีโดยไม่คิดค่าใช้จ่าย' },
  { word: 'Extend Stay (เอ็กซ์เทนด์ สเตย์)', meaning: '— การขอขยายเวลาเข้าพักต่อจากกำหนดเดิม' },
  { word: 'Upkeep (อัพคีป)', meaning: '— ค่าใช้จ่ายในการบำรุงรักษาและดูแลห้องพักประจำวัน' }
];

const OBJECTIVE_CARDS = [
  {
    id: 'obj_rooms_3',
    title: 'ขยายปีกโรงแรม',
    desc: 'มีห้องที่สร้างแล้ว 3 ห้องขึ้นไป',
    rewardRep: 4,
    rewardGold: 20,
    rewardText: '+4★ +$20'
  },
  {
    id: 'obj_stars_2',
    title: 'มาตรฐานระดับพรีเมียม',
    desc: 'มีห้องระดับ 2★ ขึ้นไปอย่างน้อย 2 ห้อง',
    rewardRep: 4,
    rewardGold: 25,
    rewardText: '+4★ +$25'
  },
  {
    id: 'obj_suite',
    title: 'อาณาจักรเพนท์เฮาส์',
    desc: 'สร้างห้องเพนท์เฮาส์ 3★ อย่างน้อย 1 ห้อง',
    rewardRep: 5,
    rewardGold: 30,
    rewardText: '+5★ +$30'
  },
  {
    id: 'obj_guests_3',
    title: 'ต้อนรับเต็มพิกัด',
    desc: 'มีแขกเข้าพักพร้อมกัน 3 ห้องขึ้นไป',
    rewardRep: 4,
    rewardGold: 25,
    rewardText: '+4★ +$25'
  },
  {
    id: 'obj_clean_sweep',
    title: 'โรงแรมสะอาดไร้ที่ติ',
    desc: 'มีห้องเปิดบริการ 3+ ห้อง และไม่มีห้องสกปรก',
    rewardRep: 3,
    rewardGold: 20,
    rewardText: '+3★ +$20'
  },
  {
    id: 'obj_rich',
    title: 'คลังสำรองมั่นคง',
    desc: 'สะสมเงินทุนในมือครบ $180 ขึ้นไป',
    rewardRep: 5,
    rewardGold: 0,
    rewardText: '+5★'
  }
];

const DECK_RECIPE = [
  { id: 'build_standard', count: 3 },
  { id: 'build_deluxe', count: 4 },
  { id: 'build_spa', count: 2 },
  { id: 'upgrade_suite', count: 3 },
  { id: 'staff_maid', count: 2 },
  { id: 'staff_chef', count: 2 },
  { id: 'staff_concierge', count: 2 },
  { id: 'staff_bellboy', count: 2 },
  { id: 'staff_inspector', count: 2 },
  { id: 'strat_promo', count: 2 },
  { id: 'strat_vip_invite', count: 2 },
  { id: 'strat_express_checkout', count: 2 },
  { id: 'strat_extend_stay', count: 2 },
  { id: 'strat_flash_sale', count: 2 },
  { id: 'strat_loyalty_gift', count: 2 },
  { id: 'strat_replan', count: 2 },
  { id: 'perm_head_maid', count: 1 },
  { id: 'perm_manager', count: 1 },
  { id: 'perm_sommelier', count: 1 }
];

const DAILY_EVENTS = [
  {
    id: 'festival',
    title: '✦ เทศกาลประจำเมือง',
    desc: 'นักท่องเที่ยวคึกคัก: วันนี้แขกทุกคนจ่ายทิปเพิ่ม +$10/คืน',
    type: 'good',
    goldBonusPerGuest: 10
  },
  {
    id: 'sunny',
    title: '◈ วันฟ้าใสอากาศดี',
    desc: 'บรรยากาศสดชื่น: ได้รับ +1 AP พิเศษในวันนี้',
    type: 'good',
    apBonus: 1
  },
  {
    id: 'pipe_leak',
    title: '▲ ท่อน้ำซึมเล็กน้อย',
    desc: 'ต้องซ่อมแซมด่วน: ห้องว่าง 1 ห้องกลายเป็นสกปรก',
    type: 'bad',
    dirtyOne: true
  },
  {
    id: 'influencer',
    title: '★ บล็อกเกอร์รีวิวโรงแรม',
    desc: 'มีกระแสบนโซเชียล: รับชื่อเสียง +2★ ทันที',
    type: 'good',
    repBonus: 2
  },
  {
    id: 'rainstorm',
    title: '❖ พายุฝนกระหน่ำ',
    desc: 'แขกอยากพักผ่อนเงียบๆ: การทำความสะอาดวันนี้มีค่าใช้จ่าย +$5',
    type: 'warn',
    cleanSurcharge: 5
  },
  {
    id: 'inspection',
    title: '▲ ตรวจมาตรฐานความสะอาด',
    desc: 'ผู้ตรวจมาเยือน: ห้องที่ยังสกปรกอยู่จะหักชื่อเสียงห้องละ -1★',
    type: 'bad',
    dirtyPenalty: 1
  },
  {
    id: 'tax_audit',
    title: '♦ ค่าบำรุงระบบโรงแรม',
    desc: 'มีค่าตรวจเช็กความปลอดภัยประจำรอบ: เสียเงิน -$15 ทันที',
    type: 'bad',
    goldPenalty: 15
  },
  {
    id: 'heatwave',
    title: '▲ คลื่นความร้อนถล่ม',
    desc: 'แอร์ทำงานหนัก: เสียค่าไฟเพิ่ม -$12 และทำความสะอาดแพงขึ้น +$4',
    type: 'bad',
    goldPenalty: 12,
    cleanSurcharge: 4
  },
  {
    id: 'water_shortage',
    title: '✕ แรงดันน้ำประปาตก',
    desc: 'ต้องใช้น้ำสำรอง: วันนี้ค่าทำความสะอาดห้องเพิ่ม +$7',
    type: 'warn',
    cleanSurcharge: 7
  },
  {
    id: 'snowstorm',
    title: '❖ ลมหนาวพัดผ่านเมือง',
    desc: 'แขกชอบห้องอุ่น: ห้องระดับ 2★+ จ่ายทิปเพิ่ม +$8/คืน (ห้อง 1★ -$4)',
    type: 'warn',
    highTierBonus: 8,
    lowTierPenalty: 4
  },
  {
    id: 'music_night',
    title: '♪ คืนดนตรีแจ๊สหน้าโรงแรม',
    desc: 'บรรยากาศสุดพิเศษ: รับ +1★ ทันทีต่อแขกที่กำลังพักอยู่ทุกห้อง',
    type: 'good',
    guestRepBonus: 1
  },
  {
    id: 'calm_day',
    title: '■ วันบริการปกติ',
    desc: 'ทุกอย่างราบรื่น ไม่มีเหตุการณ์พิเศษในวันนี้',
    type: 'neutral'
  }
];

const SPECIAL_EVENTS = [
  {
    id: 'film_crew',
    tag: 'SPECIAL ENCOUNTER',
    title: '❖ กองถ่ายภาพยนตร์ขอเช่าล็อบบี้',
    desc: 'ผู้กำกับชื่อดังอยากใช้โรงแรมของคุณถ่ายทำฉากสำคัญในวันนี้',
    choices: [
      {
        label: '▸ รับงานถ่ายทำ (-1 AP วันนี้)',
        sub: 'ได้รับค่าเช่าสถานที่ +$55 และชื่อเสียง +3★',
        minGold: 0,
        apDelta: -1,
        goldDelta: 55,
        repDelta: 3,
        drawCards: 0
      },
      {
        label: '▸ ปฏิเสธเพื่อดูแลแขกประจำ',
        sub: 'บริการคล่องตัว: ได้รับ +1 AP และ +1★',
        minGold: 0,
        apDelta: 1,
        goldDelta: 0,
        repDelta: 1,
        drawCards: 0
      }
    ]
  },
  {
    id: 'vip_gala',
    tag: 'VIP OPPORTUNITY',
    title: '★ แขก VIP ขอจัดงานเลี้ยงฉลอง',
    desc: 'แขกกระเป๋าหนักต้องการจัดงานปาร์ตี้ส่วนตัวที่โรงแรมคืนนี้',
    choices: [
      {
        label: '▸ จัดงานระดับพรีเมียม (จ่าย $40)',
        sub: 'รับชื่อเสียง +6★ และจั่วการ์ดกลยุทธ์ 1 ใบ',
        minGold: 40,
        apDelta: 0,
        goldDelta: -40,
        repDelta: 6,
        drawCards: 1
      },
      {
        label: '▸ จัดแบบเรียบง่าย (ฟรี)',
        sub: 'ประหยัดงบ: รับชื่อเสียง +2★',
        minGold: 0,
        apDelta: 0,
        goldDelta: 0,
        repDelta: 2,
        drawCards: 0
      }
    ]
  },
  {
    id: 'power_issue',
    tag: 'CRISIS EVENT',
    title: '▲ ระบบไฟฟ้าชั้นบนขัดข้อง',
    desc: 'ไฟสำรองทำงานชั่วคราว ต้องรีบจัดการก่อนแขกจะไม่พอใจ',
    choices: [
      {
        label: '▸ จ้างช่างไฟด่วน (จ่าย $25)',
        sub: 'แก้ไขทันที ไม่มีผลกระทบต่อ AP',
        minGold: 25,
        apDelta: 0,
        goldDelta: -25,
        repDelta: 0,
        drawCards: 0
      },
      {
        label: '▸ ลงมือซ่อมเอง (-1 AP วันนี้)',
        sub: 'ประหยัดเงิน แต่เสียเวลาทำงาน 1 AP',
        minGold: 0,
        apDelta: -1,
        goldDelta: 0,
        repDelta: 0,
        drawCards: 0
      }
    ]
  },
  {
    id: 'investor_offer',
    tag: 'BUSINESS DEAL',
    title: '♦ นักลงทุนเสนองบรีโนเวท',
    desc: 'นักลงทุนสนใจขยายโรงแรมของคุณ และพร้อมอัดฉีดเงินสดทันที',
    choices: [
      {
        label: '▸ รับเงินทุนเร่งด่วน (+$60)',
        sub: 'ได้เงินสด +$60 แต่เสีย -2★ จากงานก่อสร้าง',
        minGold: 0,
        apDelta: 0,
        goldDelta: 60,
        repDelta: -2,
        drawCards: 0
      },
      {
        label: '▸ รักษาความสงบของแขก',
        sub: 'แขกประทับใจ: รับ +2★ และจั่วการ์ด 1 ใบ',
        minGold: 0,
        apDelta: 0,
        goldDelta: 0,
        repDelta: 2,
        drawCards: 1
      }
    ]
  },
  {
    id: 'culinary_fest',
    tag: 'FESTIVAL EVENT',
    title: '✦ เทศกาลอาหารนานาชาติ',
    desc: 'หน้าโรงแรมมีงานเทศกาลอาหาร คึกคักเป็นพิเศษ!',
    choices: [
      {
        label: '▸ ออกบูธอาหารของโรงแรม (จ่าย $20)',
        sub: 'ขายดีมาก: ได้คืน +$45 และชื่อเสียง +4★',
        minGold: 20,
        apDelta: 0,
        goldDelta: 25,
        repDelta: 4,
        drawCards: 0
      },
      {
        label: '▸ แจกคูปองต้อนรับแขก (ฟรี)',
        sub: 'รับ +1 AP และ +1★ ทันที',
        minGold: 0,
        apDelta: 1,
        goldDelta: 0,
        repDelta: 1,
        drawCards: 0
      }
    ]
  },
  {
    id: 'critic_undercover',
    tag: 'VIP INSPECTION',
    title: '★ นักวิจารณ์ลึกลับเข้าตรวจโรงแรม',
    desc: 'มีคนกระซิบว่านักวิจารณ์ระดับประเทศกำลังเดินสำรวจล็อบบี้และห้องพัก',
    choices: [
      {
        label: '▸ ทุ่มบริการระดับพรีเมียม (จ่าย $30)',
        sub: 'ประทับใจสุดขีด: รับชื่อเสียง +5★ ทันที',
        minGold: 30,
        apDelta: 0,
        goldDelta: -30,
        repDelta: 5,
        drawCards: 0
      },
      {
        label: '▸ ปล่อยตรวจตามสภาพจริง',
        sub: 'เสี่ยงโชค: รับ +2★ หากทุกห้องสะอาด หรือเสีย -3★ หากมีห้องสกปรก',
        minGold: 0,
        apDelta: 0,
        goldDelta: 0,
        repDelta: 0,
        checkCleanliness: true,
        drawCards: 0
      }
    ]
  },
  {
    id: 'overbooking',
    tag: 'CRISIS EVENT',
    title: '▲ ปัญหาระบบจองห้องซ้อน',
    desc: 'ระบบจองออนไลน์ส่งรายชื่อซ้อนกัน ต้องรีบแก้ปัญหาเฉพาะหน้า!',
    choices: [
      {
        label: '▸ ชดเชยและอัปเกรดให้แขก (จ่าย $35)',
        sub: 'แขกพึงพอใจ: รับชื่อเสียง +2★',
        minGold: 35,
        apDelta: 0,
        goldDelta: -35,
        repDelta: 2,
        drawCards: 0
      },
      {
        label: '▸ ขอเลื่อนคิวแขกออกไป (-1 AP วันนี้)',
        sub: 'ประหยัดเงิน แต่เสียเวลาจัดการ 1 AP และเสีย -2★',
        minGold: 0,
        apDelta: -1,
        goldDelta: 0,
        repDelta: -2,
        drawCards: 0
      }
    ]
  }
];
