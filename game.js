// Core Game Engine for Grand Pixel Hotel
(() => {
  const state = {
    day: 1,
    maxDays: GAME_CONFIG.MAX_DAYS,
    targetRep: GAME_CONFIG.TARGET_REP,
    difficulty: 'normal',
    baseAp: GAME_CONFIG.BASE_AP,
    upkeepPerRoom: GAME_CONFIG.UPKEEP_PER_ROOM,
    cleanCost: GAME_CONFIG.CLEAN_COST,
    gold: GAME_CONFIG.START_GOLD,
    rep: GAME_CONFIG.START_REP,
    ap: GAME_CONFIG.BASE_AP,
    maxAp: GAME_CONFIG.BASE_AP,
    rooms: [],
    lobby: [],
    deck: [],
    hand: [],
    discard: [],
    currentEvent: null,
    selectedCardIndex: null,
    selectedGuestIndex: null,
    soldCardToday: false,
    guestsServed: 0,
    dayScores: [],
    newlyDrawnUids: [],
    prevHud: { gold: null, rep: null, ap: null },
    staffSlots: [null, null],
    currentObjective: null,
    completedObjectiveIds: [],
    vocabIndex: 0,
    fxEnabled: true,
    gameOver: false
  };

  // DOM References
  const el = {
    brandSprite: document.getElementById('brand-sprite'),
    day: document.getElementById('hud-day'),
    hudDiff: document.getElementById('hud-diff'),
    dayTrack: document.getElementById('day-track'),
    gold: document.getElementById('hud-gold'),
    rep: document.getElementById('hud-rep'),
    ap: document.getElementById('hud-ap'),
    repProgress: document.getElementById('rep-progress'),
    eventTitle: document.getElementById('event-title'),
    eventDesc: document.getElementById('event-desc'),
    objectiveBox: document.getElementById('objective-box'),
    objectiveTitle: document.getElementById('objective-title'),
    objectiveDesc: document.getElementById('objective-desc'),
    objectiveReward: document.getElementById('objective-reward'),
    staffTableau: document.getElementById('staff-tableau'),
    staffSlots: document.getElementById('staff-slots'),
    vocabWord: document.getElementById('vocab-word'),
    vocabMeaning: document.getElementById('vocab-meaning'),
    btnNextVocab: document.getElementById('btn-next-vocab'),
    phaseBadge: document.getElementById('phase-badge'),
    lobbyQueue: document.getElementById('lobby-queue'),
    lobbyCount: document.getElementById('lobby-count'),
    floorsContainer: document.getElementById('floors-container'),
    handCards: document.getElementById('hand-cards'),
    handCount: document.getElementById('hand-count'),
    deckCount: document.getElementById('deck-count'),
    discardCount: document.getElementById('discard-count'),
    selectionStatus: document.getElementById('selection-status'),
    logList: document.getElementById('log-list'),
    btnDraw: document.getElementById('btn-draw'),
    btnEndDay: document.getElementById('btn-end-day'),
    btnSellCard: document.getElementById('btn-sell-card'),
    btnRules: document.getElementById('btn-rules'),
    btnScoreboard: document.getElementById('btn-scoreboard'),
    btnSound: document.getElementById('btn-sound'),
    btnFx: document.getElementById('btn-fx'),
    btnRestart: document.getElementById('btn-restart'),
    modalRules: document.getElementById('modal-rules'),
    closeRules: document.getElementById('close-rules'),
    btnStartPlaying: document.getElementById('btn-start-playing'),
    modalGameover: document.getElementById('modal-gameover'),
    gameoverTitle: document.getElementById('gameover-title'),
    gameoverRank: document.getElementById('gameover-rank'),
    gameoverMsg: document.getElementById('gameover-msg'),
    finalRep: document.getElementById('final-rep'),
    finalGold: document.getElementById('final-gold'),
    finalDays: document.getElementById('final-days'),
    finalGuests: document.getElementById('final-guests'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnGameoverBoard: document.getElementById('btn-gameover-board'),
    modalScoreboard: document.getElementById('modal-scoreboard'),
    closeScoreboard: document.getElementById('close-scoreboard'),
    btnCloseScoreboard: document.getElementById('btn-close-scoreboard'),
    sbTotalScore: document.getElementById('sb-total-score'),
    sbAvgGrade: document.getElementById('sb-avg-grade'),
    sbHighScore: document.getElementById('sb-high-score'),
    sbChart: document.getElementById('sb-chart'),
    sbTableBody: document.getElementById('sb-table-body'),
    sbHallOfFame: document.getElementById('sb-hall-of-fame'),
    modalSetup: document.getElementById('modal-setup'),
    closeSetup: document.getElementById('close-setup'),
    setupDiffOptions: document.getElementById('setup-diff-options'),
    setupDaysOptions: document.getElementById('setup-days-options'),
    setupPreview: document.getElementById('setup-preview'),
    btnLaunchGame: document.getElementById('btn-launch-game'),
    modalSpecialEvent: document.getElementById('modal-special-event'),
    seTag: document.getElementById('se-tag'),
    seTitle: document.getElementById('se-title'),
    seDesc: document.getElementById('se-desc'),
    seChoices: document.getElementById('se-choices'),
    eventFxLayer: document.getElementById('event-fx-layer'),
    fxLayer: document.getElementById('fx-layer')
  };

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function buildDeck() {
    const cards = [];
    let uid = 1;
    for (const entry of DECK_RECIPE) {
      const tpl = CARD_TEMPLATES.find(c => c.id === entry.id);
      if (!tpl) continue;
      for (let i = 0; i < entry.count; i++) {
        cards.push({ ...tpl, uid: uid++ });
      }
    }
    return shuffle(cards);
  }

  function hasStaffEffect(effectName) {
    return state.staffSlots.some(s => s && s.effect === effectName);
  }

  function pickNewObjective() {
    if (typeof OBJECTIVE_CARDS === 'undefined' || OBJECTIVE_CARDS.length === 0) return;
    let pool = OBJECTIVE_CARDS.filter(o => !state.completedObjectiveIds.includes(o.id));
    if (pool.length === 0) {
      state.completedObjectiveIds = [];
      pool = OBJECTIVE_CARDS;
    }
    state.currentObjective = pool[Math.floor(Math.random() * pool.length)];
  }

  function isObjectiveMet(obj) {
    if (!obj) return false;
    const built = state.rooms.filter(r => r.type !== null);
    switch (obj.id) {
      case 'obj_rooms_3':
        return built.length >= 3;
      case 'obj_stars_2':
        return built.filter(r => ROOM_TYPES[r.type].stars >= 2).length >= 2;
      case 'obj_suite':
        return built.some(r => r.type === 'suite');
      case 'obj_guests_3':
        return state.rooms.filter(r => r.guest !== null).length >= 3;
      case 'obj_clean_sweep':
        return built.length >= 3 && built.every(r => !r.dirty);
      case 'obj_rich':
        return state.gold >= 180;
      default:
        return false;
    }
  }

  function checkObjectiveCompletion() {
    if (!state.currentObjective || state.gameOver) return;
    if (!isObjectiveMet(state.currentObjective)) return;
    const obj = state.currentObjective;
    state.rep += obj.rewardRep || 0;
    state.gold += obj.rewardGold || 0;
    state.completedObjectiveIds.push(obj.id);
    PixelAudio.eventGood();
    addLog(`★ สำเร็จภารกิจ "${obj.title}"! รับ ${obj.rewardText}`, 'good');
    playCardEffectFX({ category: 'strategy', effect: 'gain_rep_4' }, el.objectiveBox, `สำเร็จ! ${obj.rewardText}`);
    pickNewObjective();
  }

  function drawCards(count) {
    let drawn = 0;
    for (let i = 0; i < count; i++) {
      if (state.hand.length >= GAME_CONFIG.MAX_HAND) break;
      if (state.deck.length === 0) {
        if (state.discard.length === 0) break;
        state.deck = shuffle([...state.discard]);
        state.discard = [];
        addLog('สับการ์ดจากกองทิ้งกลับเข้าสำรับ', 'warn');
      }
      const card = state.deck.pop();
      state.hand.push(card);
      state.newlyDrawnUids.push(card.uid);
      animateCardDraw(drawn * 85);
      drawn++;
    }
    if (drawn > 0) {
      bumpElement(document.querySelector('.deck-pile'), 'pile-bump');
    }
  }

  function addLog(text, tone = 'normal') {
    const item = document.createElement('div');
    item.className = `log-item ${tone}`;
    item.textContent = `[วัน ${state.day}] ${text}`;
    el.logList.prepend(item);
    while (el.logList.children.length > 35) {
      el.logList.removeChild(el.logList.lastChild);
    }
  }

  function spawnFloatText(targetEl, text, color = '#f5b942') {
    if (!state.fxEnabled || !targetEl) return;
    const rect = targetEl.getBoundingClientRect();
    const div = document.createElement('div');
    div.className = 'float-text';
    div.style.left = `${rect.left + rect.width / 2 - 20}px`;
    div.style.top = `${rect.top + 10}px`;
    div.style.color = color;
    div.textContent = text;
    el.fxLayer.appendChild(div);
    setTimeout(() => div.remove(), 1100);
  }

  function bumpElement(targetEl, cls) {
    if (!state.fxEnabled || !targetEl) return;
    targetEl.classList.remove(cls);
    void targetEl.offsetWidth;
    targetEl.classList.add(cls);
  }

  function animateFly(fromEl, toEl, node, duration = 360, delay = 0) {
    if (!state.fxEnabled || !fromEl || !toEl || !node.animate) {
      node.remove();
      return;
    }
    const r1 = fromEl.getBoundingClientRect();
    const r2 = toEl.getBoundingClientRect();
    node.style.left = `${r1.left + r1.width / 2 - 32}px`;
    node.style.top = `${r1.top + r1.height / 2 - 44}px`;
    el.fxLayer.appendChild(node);

    const dx = (r2.left + r2.width / 2) - (r1.left + r1.width / 2);
    const dy = (r2.top + r2.height / 2) - (r1.top + r1.height / 2);

    const anim = node.animate(
      [
        { transform: 'translate(0, 0) scale(0.95) rotate(-4deg)', opacity: 0.95 },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 26}px) scale(1.08) rotate(3deg)`, opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.75) rotate(0deg)`, opacity: 0.15 }
      ],
      { duration, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
    );
    anim.onfinish = () => node.remove();
  }

  function animateCardDraw(delay = 0) {
    const deckEl = document.querySelector('.deck-pile');
    const handEl = el.handCards;
    if (!deckEl || !handEl) return;
    const card = document.createElement('div');
    card.className = 'flying-card';
    card.textContent = '★';
    animateFly(deckEl, handEl, card, 380, delay);
  }

  function animateCardPlay(cardIndex, targetEl, title) {
    if (!state.fxEnabled) return;
    const cardEls = el.handCards.querySelectorAll('.play-card');
    const fromEl = cardEls[cardIndex] || el.handCards;
    const discardEl = document.querySelector('.discard-pile');
    const slamEl = targetEl || document.querySelector('.hotel-board') || discardEl;
    if (!fromEl || !slamEl || !HTMLElement.prototype.animate) return;

    const fromRect = fromEl.getBoundingClientRect();
    const slamRect = slamEl.getBoundingClientRect();
    const discRect = (discardEl || slamEl).getBoundingClientRect();

    const clone = fromEl.classList.contains('play-card')
      ? fromEl.cloneNode(true)
      : document.createElement('div');
    if (!fromEl.classList.contains('play-card')) {
      clone.className = 'flying-card face-up';
      clone.textContent = title || 'CARD';
    } else {
      clone.classList.remove('selected', 'card-newly-drawn');
      clone.classList.add('uno-slam-card');
    }

    const startX = fromRect.left + fromRect.width / 2;
    const startY = fromRect.top + fromRect.height / 2;
    const slamX = slamRect.left + slamRect.width / 2;
    const slamY = slamRect.top + slamRect.height / 2;
    const endX = discRect.left + discRect.width / 2;
    const endY = discRect.top + discRect.height / 2;

    clone.style.left = `${startX - 68}px`;
    clone.style.top = `${startY - 88}px`;
    el.fxLayer.appendChild(clone);

    const dxSlam = slamX - startX;
    const dySlam = slamY - startY;
    const dxEnd = endX - startX;
    const dyEnd = endY - startY;

    // Flash burst on slam
    setTimeout(() => {
      if (!state.fxEnabled) return;
      const flash = document.createElement('div');
      flash.className = 'uno-slam-flash';
      flash.style.left = `${slamX}px`;
      flash.style.top = `${slamY}px`;
      el.fxLayer.appendChild(flash);
      setTimeout(() => flash.remove(), 460);
    }, 170);

    const anim = clone.animate(
      [
        { transform: 'translate(0, 0) scale(0.9) rotate(-8deg)', opacity: 1, offset: 0 },
        { transform: `translate(${dxSlam}px, ${dySlam - 22}px) scale(1.32) rotate(5deg)`, opacity: 1, offset: 0.34 },
        { transform: `translate(${dxSlam}px, ${dySlam}px) scale(1.16) rotate(0deg)`, opacity: 1, offset: 0.48 },
        { transform: `translate(${dxSlam}px, ${dySlam}px) scale(1.16) rotate(0deg)`, opacity: 1, offset: 0.68 },
        { transform: `translate(${dxEnd}px, ${dyEnd}px) scale(0.35) rotate(12deg)`, opacity: 0.1, offset: 1 }
      ],
      { duration: 640, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
    );
    anim.onfinish = () => clone.remove();
  }

  function animateGuestFly(guestIndex, roomEl, guestType) {
    const guestEls = el.lobbyQueue.querySelectorAll('.guest-card');
    const fromEl = guestEls[guestIndex] || el.lobbyQueue;
    if (!fromEl || !roomEl) return;
    const chip = document.createElement('div');
    chip.className = 'flying-guest';
    chip.innerHTML = `<img src="${PixelSprites.guest(guestType, 3)}" alt="guest" />`;
    animateFly(fromEl, roomEl, chip, 360, 0);
  }

  const CARD_FX_THEMES = {
    build: { cls: '', color: '#f5b942', syms: ['▲', '✦', '★'] },
    clean: { cls: 'fx-clean', color: '#85e3ff', syms: ['✦', '✧', '◈'] },
    love:  { cls: 'fx-love', color: '#ff7aa2', syms: ['♥', '✦', '★'] },
    ap:    { cls: 'fx-ap', color: '#5eb8e8', syms: ['◈', '▸', '✦'] },
    rep:   { cls: 'fx-rep', color: '#b57ae8', syms: ['★', '✦', '✧'] },
    gold:  { cls: '', color: '#f5b942', syms: ['♦', '$', '✦'] },
    time:  { cls: 'fx-time', color: '#4cc980', syms: ['◷', '✦', '+'] },
    vip:   { cls: 'fx-vip', color: '#e85d5d', syms: ['★', '♦', '▸'] }
  };

  function getCardFxTheme(card) {
    if (!card) return CARD_FX_THEMES.build;
    if (card.category === 'room') return CARD_FX_THEMES.build;
    switch (card.effect) {
      case 'clean_all':
      case 'clean_one_bonus':
        return CARD_FX_THEMES.clean;
      case 'pamper_guest':
        return CARD_FX_THEMES.love;
      case 'gain_ap':
      case 'draw_2':
        return CARD_FX_THEMES.ap;
      case 'gain_rep_4':
      case 'loyalty_gift':
        return CARD_FX_THEMES.rep;
      case 'summon_vip':
      case 'quick_checkin':
        return CARD_FX_THEMES.vip;
      case 'extend_stay':
        return CARD_FX_THEMES.time;
      case 'bonus_gold_20':
      case 'bonus_gold_30':
      case 'flash_sale':
      default:
        return CARD_FX_THEMES.gold;
    }
  }

  function playCardEffectFX(card, targetEl, bannerText = '') {
    if (!state.fxEnabled || !targetEl) return;
    const rect = targetEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const theme = getCardFxTheme(card);

    // Shockwave ring
    const ring = document.createElement('div');
    ring.className = `card-fx-ring ${theme.cls}`;
    ring.style.left = `${cx}px`;
    ring.style.top = `${cy}px`;
    el.fxLayer.appendChild(ring);
    setTimeout(() => ring.remove(), 600);

    // Burst particles
    const count = 10;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'card-fx-particle';
      p.textContent = theme.syms[i % theme.syms.length];
      p.style.color = theme.color;
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      el.fxLayer.appendChild(p);

      const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.35 - 0.17);
      const dist = 34 + Math.random() * 34;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 10;

      if (p.animate) {
        const anim = p.animate(
          [
            { transform: 'translate(-50%, -50%) scale(0.6)', opacity: 1 },
            { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.25)`, opacity: 0.95, offset: 0.65 },
            { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy * 1.15 + 12}px)) scale(0.7)`, opacity: 0 }
          ],
          { duration: 540 + Math.random() * 140, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
        );
        anim.onfinish = () => p.remove();
      } else {
        setTimeout(() => p.remove(), 600);
      }
    }

    // Banner text
    if (bannerText) {
      const banner = document.createElement('div');
      banner.className = 'card-fx-banner';
      banner.style.left = `${cx}px`;
      banner.style.top = `${cy - 10}px`;
      banner.style.borderColor = theme.color;
      banner.style.color = theme.color;
      banner.textContent = bannerText;
      el.fxLayer.appendChild(banner);
      setTimeout(() => banner.remove(), 920);
    }
  }

  function createGuestInstance(forceHighTier = false) {
    let pool = GUEST_POOL;
    const preset = DIFFICULTY_PRESETS[state.difficulty] || DIFFICULTY_PRESETS.normal;
    if (forceHighTier || (preset.vipBias && Math.random() < 0.35)) {
      pool = GUEST_POOL.filter(g => g.minStars >= 2);
    } else if (state.day <= 2 && state.difficulty !== 'hard') {
      pool = GUEST_POOL.filter(g => g.minStars <= 2);
    }
    const tpl = pool[Math.floor(Math.random() * pool.length)];
    return { ...tpl, id: Math.random().toString(36).slice(2, 8) };
  }

  function triggerSpecialEvent() {
    const ev = SPECIAL_EVENTS[Math.floor(Math.random() * SPECIAL_EVENTS.length)];
    el.seTag.textContent = ev.tag;
    el.seTitle.textContent = ev.title;
    el.seDesc.textContent = ev.desc;
    el.seChoices.innerHTML = '';

    ev.choices.forEach(choice => {
      const btn = document.createElement('button');
      btn.className = 'special-choice-btn';
      const affordable = state.gold >= (choice.minGold || 0);
      btn.disabled = !affordable;
      btn.innerHTML = `
        <strong>${choice.label}</strong>
        <span>${choice.sub}${!affordable ? ' (เงินไม่พอ)' : ''}</span>
      `;
      btn.addEventListener('click', () => {
        PixelAudio.card();
        state.ap = Math.max(0, state.ap + (choice.apDelta || 0));
        state.gold += choice.goldDelta || 0;
        let repChange = choice.repDelta || 0;
        if (choice.checkCleanliness) {
          const hasDirty = state.rooms.some(r => r.type && r.dirty);
          repChange += hasDirty ? -3 : 2;
        }
        state.rep = Math.max(0, state.rep + repChange);
        if (choice.drawCards > 0) {
          drawCards(choice.drawCards);
        }
        addLog(`อีเวนต์พิเศษ [${ev.title}]: ${choice.label}`, 'warn');
        el.modalSpecialEvent.classList.add('hidden');
        render();
      });
      el.seChoices.appendChild(btn);
    });

    el.modalSpecialEvent.classList.remove('hidden');
  }

  function applyEventVisualFX(ev) {
    const layer = el.eventFxLayer;
    if (!layer || !ev) return;
    layer.innerHTML = '';
    layer.className = '';
    if (!state.fxEnabled) return;

    if (ev.id === 'rainstorm') {
      layer.classList.add('fx-rainstorm');
      for (let i = 0; i < 42; i++) {
        const drop = document.createElement('div');
        drop.className = 'fx-raindrop';
        drop.style.left = `${Math.random() * 105}%`;
        drop.style.animationDuration = `${0.55 + Math.random() * 0.45}s`;
        drop.style.animationDelay = `${Math.random() * 1.2}s`;
        layer.appendChild(drop);
      }
      if (state.day > 1) PixelAudio.eventThunder();
    } else if (ev.id === 'festival') {
      const colors = ['#f5b942', '#4cc980', '#5eb8e8', '#e85d5d', '#b57ae8'];
      for (let i = 0; i < 28; i++) {
        const bit = document.createElement('div');
        bit.className = 'fx-confetti';
        bit.style.left = `${Math.random() * 100}%`;
        bit.style.background = colors[i % colors.length];
        bit.style.animationDuration = `${2.5 + Math.random() * 2.2}s`;
        bit.style.animationDelay = `${Math.random() * 2.5}s`;
        layer.appendChild(bit);
      }
      if (state.day > 1) PixelAudio.eventGood();
    } else if (ev.id === 'sunny') {
      layer.classList.add('fx-sunny');
      for (let i = 0; i < 18; i++) {
        const mote = document.createElement('div');
        mote.className = 'fx-sunmote';
        mote.style.left = `${10 + Math.random() * 85}%`;
        mote.style.top = `${10 + Math.random() * 80}%`;
        mote.style.animationDuration = `${2.2 + Math.random() * 2.0}s`;
        mote.style.animationDelay = `${Math.random() * 2}s`;
        layer.appendChild(mote);
      }
      if (state.day > 1) PixelAudio.eventGood();
    } else if (ev.id === 'pipe_leak') {
      for (let i = 0; i < 18; i++) {
        const drip = document.createElement('div');
        drip.className = 'fx-waterdrip';
        drip.style.left = `${Math.random() * 100}%`;
        drip.style.animationDuration = `${1.2 + Math.random() * 0.9}s`;
        drip.style.animationDelay = `${Math.random() * 1.5}s`;
        layer.appendChild(drip);
      }
      if (state.day > 1) PixelAudio.eventAlert();
    } else if (ev.id === 'influencer') {
      for (let i = 0; i < 16; i++) {
        const star = document.createElement('div');
        star.className = 'fx-starburst';
        star.textContent = i % 2 === 0 ? '★' : '✦';
        star.style.left = `${5 + Math.random() * 90}%`;
        star.style.top = `${8 + Math.random() * 82}%`;
        star.style.animationDelay = `${Math.random() * 2.2}s`;
        layer.appendChild(star);
      }
      if (state.day > 1) PixelAudio.eventGood();
    } else if (ev.id === 'inspection' || ev.id === 'tax_audit' || ev.id === 'water_shortage') {
      layer.classList.add('fx-alert');
      if (state.day > 1) PixelAudio.eventAlert();
    } else if (ev.id === 'heatwave') {
      layer.classList.add('fx-heatwave');
      if (state.day > 1) PixelAudio.eventAlert();
    } else if (ev.id === 'snowstorm') {
      layer.classList.add('fx-snow');
      for (let i = 0; i < 34; i++) {
        const flake = document.createElement('div');
        flake.className = 'fx-snowflake';
        flake.style.left = `${Math.random() * 100}%`;
        flake.style.animationDuration = `${3.2 + Math.random() * 2.8}s`;
        flake.style.animationDelay = `${Math.random() * 3.0}s`;
        layer.appendChild(flake);
      }
      if (state.day > 1) PixelAudio.clean();
    } else if (ev.id === 'music_night') {
      for (let i = 0; i < 14; i++) {
        const note = document.createElement('div');
        note.className = 'fx-musicnote';
        note.textContent = i % 2 === 0 ? '♪' : '♫';
        note.style.left = `${6 + Math.random() * 88}%`;
        note.style.top = `${15 + Math.random() * 72}%`;
        note.style.animationDuration = `${2.2 + Math.random() * 1.6}s`;
        note.style.animationDelay = `${Math.random() * 2.2}s`;
        layer.appendChild(note);
      }
      if (state.day > 1) PixelAudio.eventGood();
    }
  }

  function renderVocab() {
    if (typeof HOTEL_VOCAB === 'undefined' || !HOTEL_VOCAB.length || !el.vocabWord) return;
    const item = HOTEL_VOCAB[state.vocabIndex % HOTEL_VOCAB.length];
    el.vocabWord.textContent = item.word;
    el.vocabMeaning.textContent = item.meaning;
  }

  function startMorningPhase() {
    state.vocabIndex = (state.day - 1) % (typeof HOTEL_VOCAB !== 'undefined' ? HOTEL_VOCAB.length : 1);
    renderVocab();
    state.soldCardToday = false;
    state.selectedCardIndex = null;
    state.selectedGuestIndex = null;
    state.maxAp = state.baseAp;
    state.ap = state.maxAp;

    // Draw Event (weighted by difficulty badEventChance)
    const preset = DIFFICULTY_PRESETS[state.difficulty] || DIFFICULTY_PRESETS.normal;
    const badPool = DAILY_EVENTS.filter(e => e.type === 'bad' || e.type === 'warn');
    const goodPool = DAILY_EVENTS.filter(e => e.type === 'good' || e.type === 'neutral');
    const pickPool = (state.day >= 2 && Math.random() < (preset.badEventChance || 0.35) && badPool.length > 0)
      ? badPool
      : goodPool;
    const ev = pickPool[Math.floor(Math.random() * pickPool.length)];
    state.currentEvent = ev;
    el.eventTitle.textContent = ev.title;
    el.eventDesc.textContent = ev.desc;
    applyEventVisualFX(ev);
    addLog(`เหตุการณ์: ${ev.title}`, ev.type === 'bad' ? 'bad' : ev.type === 'good' ? 'good' : 'warn');

    if (ev.apBonus) {
      state.maxAp += ev.apBonus;
      state.ap += ev.apBonus;
    }
    if (ev.repBonus) {
      state.rep += ev.repBonus;
    }
    if (ev.goldPenalty) {
      state.gold -= ev.goldPenalty;
    }
    if (ev.guestRepBonus) {
      const occupiedCount = state.rooms.filter(r => r.guest !== null).length;
      if (occupiedCount > 0) {
        const bonus = occupiedCount * ev.guestRepBonus;
        state.rep += bonus;
        addLog(`คืนดนตรีแจ๊ส: แขก ${occupiedCount} ห้องประทับใจ (+${bonus}★)`, 'good');
      }
    }
    if (ev.dirtyPenalty) {
      const dirtyRooms = state.rooms.filter(r => r.dirty).length;
      if (dirtyRooms > 0) {
        const loss = dirtyRooms * ev.dirtyPenalty;
        state.rep = Math.max(0, state.rep - loss);
        addLog(`ห้องสกปรก ${dirtyRooms} ห้องถูกหักชื่อเสียง -${loss}★`, 'bad');
      }
    }
    if (ev.dirtyOne) {
      const builtClean = state.rooms.filter(r => r.type && !r.dirty && !r.guest);
      if (builtClean.length > 0) {
        const pick = builtClean[Math.floor(Math.random() * builtClean.length)];
        pick.dirty = true;
      }
    }

    // Permanent Staff: Head Maid auto-cleans 1 dirty room every morning
    if (hasStaffEffect('auto_clean_morning')) {
      const dirtyRoom = state.rooms.find(r => r.type && r.dirty && !r.guest);
      if (dirtyRoom) {
        dirtyRoom.dirty = false;
        addLog(`หัวหน้าแม่บ้านทำความสะอาดห้อง ${dirtyRoom.label} ให้อัตโนมัติ!`, 'good');
      }
    }

    // Spawn 2-3 guests in lobby
    state.lobby = [];
    const guestCount = state.day >= 4 ? 3 : 2 + (Math.random() < 0.4 ? 1 : 0);
    for (let i = 0; i < guestCount; i++) {
      state.lobby.push(createGuestInstance(false));
    }

    // Draw cards at start of day (Hard draws 1/day, Easy/Normal draw 2/day)
    const morningDraw = state.day === 1 ? 4 : (preset.drawPerDay || 2);
    drawCards(morningDraw);
    render();

    // Trigger Special Event on milestone days (every 5 days) or 38% chance from Day 2+
    if (state.day >= 2 && (state.day % 5 === 0 || Math.random() < 0.38)) {
      triggerSpecialEvent();
    }
  }

  function initGame(difficulty = state.difficulty, maxDays = state.maxDays) {
    const preset = DIFFICULTY_PRESETS[difficulty] || DIFFICULTY_PRESETS.normal;
    state.difficulty = preset.id;
    state.maxDays = maxDays;
    state.targetRep = Math.round(maxDays * preset.repPerDay);
    state.baseAp = preset.baseAp;
    state.upkeepPerRoom = preset.upkeep;
    state.cleanCost = preset.cleanCost || GAME_CONFIG.CLEAN_COST;

    state.day = 1;
    state.gold = preset.startGold;
    state.rep = GAME_CONFIG.START_REP;
    state.guestsServed = 0;
    state.dayScores = [];
    state.gameOver = false;
    state.deck = buildDeck();
    state.hand = [];
    state.discard = [];
    state.staffSlots = [null, null];
    state.completedObjectiveIds = [];
    pickNewObjective();
    el.logList.innerHTML = '';

    // 6 Room Slots across 3 Floors (index 0-1 Floor 3, 2-3 Floor 2, 4-5 Floor 1)
    state.rooms = [
      { id: 0, floor: 3, label: '301', type: null, dirty: false, guest: null },
      { id: 1, floor: 3, label: '302', type: null, dirty: false, guest: null },
      { id: 2, floor: 2, label: '201', type: null, dirty: false, guest: null },
      { id: 3, floor: 2, label: '202', type: null, dirty: false, guest: null },
      { id: 4, floor: 1, label: '101', type: 'standard', dirty: false, guest: null },
      { id: 5, floor: 1, label: '102', type: preset.startRooms === 1 ? null : 'standard', dirty: false, guest: null }
    ];

    el.modalGameover.classList.add('hidden');
    el.modalSetup.classList.add('hidden');
    addLog(`เปิดกิจการ [${preset.label}] เป้าหมาย: ${state.targetRep}★ ภายใน ${state.maxDays} วัน`, 'good');
    startMorningPhase();
  }

  function isRoomValidForCard(room, card) {
    if (!card) return false;
    if (card.target === 'empty_room') {
      return room.type === null;
    }
    if (card.target === 'build_or_upgrade_2') {
      return room.type === null || (room.type === 'standard' && !room.guest);
    }
    if (card.target === 'upgrade_3') {
      return (room.type === 'standard' || room.type === 'deluxe' || room.type === 'spa') && !room.guest;
    }
    if (card.target === 'occupied_room') {
      return room.type !== null && room.guest !== null;
    }
    if (card.target === 'dirty_room') {
      return room.type !== null && room.dirty && !room.guest;
    }
    return false;
  }

  function isRoomValidForGuest(room, guest) {
    if (!guest || !room.type || room.dirty || room.guest) return false;
    const roomInfo = ROOM_TYPES[room.type];
    return roomInfo.stars >= guest.minStars;
  }

  function playCardOnRoom(cardIndex, roomId) {
    const card = state.hand[cardIndex];
    const room = state.rooms.find(r => r.id === roomId);
    if (!card || !room) return;

    if (state.ap < card.ap) {
      PixelAudio.error();
      setStatus('AP ไม่พอสำหรับใช้การ์ดนี้!');
      return;
    }
    if (state.gold < card.cost) {
      PixelAudio.error();
      setStatus(`เงินไม่พอ! ต้องการ $${card.cost}`);
      return;
    }
    if (!isRoomValidForCard(room, card)) {
      PixelAudio.error();
      setStatus('ห้องนี้ไม่ตรงเงื่อนไขของการ์ด');
      return;
    }

    state.ap -= card.ap;
    state.gold -= card.cost;

    const roomEl = document.querySelector(`[data-room-id="${room.id}"]`);
    animateCardPlay(cardIndex, roomEl, card.title);

    if (card.category === 'room') {
      room.type = card.roomType;
      room.dirty = false;
      PixelAudio.checkin();
      const rInfo = ROOM_TYPES[card.roomType];
      addLog(`สร้าง/อัปเกรดห้อง ${room.label} เป็น ${rInfo.name} (${rInfo.stars}★)`, 'good');
      playCardEffectFX(card, roomEl, `${rInfo.stars}★ ใหม่!`);
    } else if (card.effect === 'pamper_guest') {
      state.gold += 25;
      state.rep += 2;
      PixelAudio.coin();
      addLog(`เชฟเสิร์ฟอาหารที่ห้อง ${room.label}: +$25, +2★`, 'good');
      playCardEffectFX(card, roomEl, '+$25 +2★');
    } else if (card.effect === 'clean_one_bonus') {
      room.dirty = false;
      state.rep += 1;
      PixelAudio.clean();
      addLog(`เมดสปีดคลีนห้อง ${room.label} ฟรี และรับ +1★!`, 'good');
      playCardEffectFX(card, roomEl, '✦ สะอาด +1★');
    } else if (card.effect === 'extend_stay') {
      room.guest.nightsLeft += 1;
      state.gold += 15;
      PixelAudio.coin();
      addLog(`ต่อเวลาพักให้ ${room.guest.name} ห้อง ${room.label} +1 คืน และรับ +$15`, 'good');
      playCardEffectFX(card, roomEl, '+1 คืน +$15');
    } else if (card.effect === 'loyalty_gift') {
      state.rep += 3;
      drawCards(1);
      PixelAudio.checkin();
      addLog(`มอบของขวัญแขกห้อง ${room.label}: +3★ และจั่วการ์ด 1 ใบ!`, 'good');
      playCardEffectFX(card, roomEl, '+3★ +1 การ์ด');
    }

    state.discard.push(state.hand.splice(cardIndex, 1)[0]);
    state.selectedCardIndex = null;
    checkObjectiveCompletion();
    render();
    bumpElement(document.querySelector(`[data-room-id="${room.id}"]`), 'room-flash');
    bumpElement(document.querySelector('.discard-pile'), 'pile-bump');
  }

  function playGlobalCard(cardIndex) {
    const card = state.hand[cardIndex];
    if (!card || (card.target !== 'global' && card.target !== 'tableau')) return;

    if (state.ap < card.ap) {
      PixelAudio.error();
      setStatus('AP ไม่พอสำหรับใช้การ์ดนี้!');
      return;
    }
    if (state.gold < card.cost) {
      PixelAudio.error();
      setStatus(`เงินไม่พอ! ต้องการ $${card.cost}`);
      return;
    }

    if (card.target === 'tableau') {
      state.ap -= card.ap;
      state.gold -= card.cost;
      animateCardPlay(cardIndex, el.staffSlots, card.title);
      const played = state.hand.splice(cardIndex, 1)[0];
      const emptyIdx = state.staffSlots.findIndex(s => s === null);
      if (emptyIdx !== -1) {
        state.staffSlots[emptyIdx] = played;
        addLog(`วางพนักงานประจำ "${played.title}" ลงช่องที่ ${emptyIdx + 1}`, 'good');
      } else {
        const replaced = state.staffSlots[0];
        state.discard.push(replaced);
        state.staffSlots[0] = played;
        addLog(`เปลี่ยนพนักงานประจำเป็น "${played.title}" (ส่ง "${replaced.title}" ลงกองทิ้ง)`, 'warn');
      }
      PixelAudio.checkin();
      playCardEffectFX(played, el.staffSlots, '★ STAFF ACTIVE!');
      state.selectedCardIndex = null;
      checkObjectiveCompletion();
      render();
      return;
    }

    // Pre-check for quick_checkin so we don't waste card/gold if no valid match
    let matchedGuestIdx = -1;
    let matchedRoom = null;
    if (card.effect === 'quick_checkin') {
      for (let gi = 0; gi < state.lobby.length; gi++) {
        const g = state.lobby[gi];
        const r = state.rooms.find(rm => isRoomValidForGuest(rm, g));
        if (r) {
          matchedGuestIdx = gi;
          matchedRoom = r;
          break;
        }
      }
      if (!matchedRoom) {
        PixelAudio.error();
        setStatus('ไม่มีแขกในล็อบบี้และห้องว่างที่จับคู่ได้ในตอนนี้!');
        return;
      }
    }

    state.ap -= card.ap;
    state.gold -= card.cost;
    animateCardPlay(cardIndex, document.querySelector('.hotel-board'), card.title);

    if (card.effect === 'clean_all') {
      let cleaned = 0;
      state.rooms.forEach(r => {
        if (r.dirty) {
          r.dirty = false;
          cleaned++;
          const rEl = document.querySelector(`[data-room-id="${r.id}"]`);
          playCardEffectFX(card, rEl, '✦ สะอาด!');
        }
      });
      if (cleaned === 0) {
        playCardEffectFX(card, el.floorsContainer, '✦ สะอาดเอี่ยม!');
      }
      PixelAudio.clean();
      addLog(`ทีมแม่บ้านทำความสะอาด ${cleaned} ห้องเรียบร้อย!`, 'good');
    } else if (card.effect === 'gain_ap') {
      state.ap += 1;
      drawCards(1);
      PixelAudio.card();
      addLog('พนักงานต้อนรับช่วยงาน: +1 AP และจั่วการ์ด 1 ใบ!', 'good');
      playCardEffectFX(card, document.querySelector('.token-ap'), '+1 AP +1 การ์ด');
    } else if (card.effect === 'gain_rep_4') {
      state.rep += 4;
      PixelAudio.checkin();
      addLog('แคมเปญโปรโมทสำเร็จ: ชื่อเสียง +4★!', 'good');
      playCardEffectFX(card, document.querySelector('.token-rep'), '+4★');
    } else if (card.effect === 'summon_vip') {
      const vipGuest = createGuestInstance(true);
      state.lobby.push(vipGuest);
      PixelAudio.checkin();
      addLog(`เชิญแขกพิเศษ "${vipGuest.name}" มาถึงล็อบบี้!`, 'good');
      playCardEffectFX(card, el.lobbyQueue, `VIP: ${vipGuest.name}`);
    } else if (card.effect === 'bonus_gold_20' || card.effect === 'bonus_gold_30') {
      state.gold += 20;
      PixelAudio.coin();
      addLog('บริการฟาสต์แทร็ก: รับเงินทุนหมุนเวียน +$20', 'good');
      playCardEffectFX(card, document.querySelector('.token-gold'), '+$20');
    } else if (card.effect === 'quick_checkin' && matchedRoom) {
      const guest = state.lobby[matchedGuestIdx];
      const roomEl = document.querySelector(`[data-room-id="${matchedRoom.id}"]`);
      animateGuestFly(matchedGuestIdx, roomEl, guest.type);
      matchedRoom.guest = { ...guest, nightsLeft: guest.nights };
      state.lobby.splice(matchedGuestIdx, 1);
      PixelAudio.checkin();
      addLog(`เบลบอยเช็กอิน ${guest.name} เข้าห้อง ${matchedRoom.label} ทันที!`, 'good');
      playCardEffectFX(card, roomEl, 'EXPRESS CHECK-IN!');
    } else if (card.effect === 'flash_sale') {
      const builtRooms = state.rooms.filter(r => r.type !== null);
      const bonus = builtRooms.length * 15;
      state.gold += bonus;
      PixelAudio.coin();
      addLog(`ดีลนาทีทอง (${builtRooms.length} ห้อง): รับเงิน +$${bonus}!`, 'good');
      playCardEffectFX(card, document.querySelector('.token-gold'), `+$${bonus}`);
    } else if (card.effect === 'draw_2') {
      drawCards(2);
      PixelAudio.card();
      addLog('จัดแผนต้อนรับใหม่: จั่วการ์ด 2 ใบ!', 'good');
      playCardEffectFX(card, el.handCards, '+2 การ์ด');
    }

    state.discard.push(state.hand.splice(cardIndex, 1)[0]);
    state.selectedCardIndex = null;
    checkObjectiveCompletion();
    render();
    bumpElement(document.querySelector('.discard-pile'), 'pile-bump');
  }

  function checkInGuest(guestIndex, roomId) {
    const guest = state.lobby[guestIndex];
    const room = state.rooms.find(r => r.id === roomId);
    if (!guest || !room) return;

    if (state.ap < 1) {
      PixelAudio.error();
      setStatus('AP หมดแล้ว! กดจบวันหรือใช้การ์ดเพิ่ม AP');
      return;
    }
    if (!isRoomValidForGuest(room, guest)) {
      PixelAudio.error();
      setStatus(`ห้อง ${room.label} ไม่พร้อม (ต้องสะอาด, ว่าง และระดับ ${guest.minStars}★+)`);
      return;
    }

    const roomEl = document.querySelector(`[data-room-id="${room.id}"]`);
    animateGuestFly(guestIndex, roomEl, guest.type);

    state.ap -= 1;
    room.guest = { ...guest, nightsLeft: guest.nights };
    state.lobby.splice(guestIndex, 1);
    state.selectedGuestIndex = null;

    PixelAudio.checkin();
    addLog(`เช็กอิน ${guest.name} เข้าห้อง ${room.label} (${guest.nights} คืน)`, 'good');
    spawnFloatText(roomEl, 'CHECK-IN!', '#4cc980');
    checkObjectiveCompletion();
    render();
    bumpElement(document.querySelector(`[data-room-id="${room.id}"]`), 'room-flash');
  }

  function quickCleanRoom(roomId) {
    const room = state.rooms.find(r => r.id === roomId);
    if (!room || !room.dirty || room.guest) return;

    const cost = state.cleanCost + (state.currentEvent?.cleanSurcharge || 0);
    if (state.ap < 1) {
      PixelAudio.error();
      setStatus('AP ไม่พอสำหรับทำความสะอาด!');
      return;
    }
    if (state.gold < cost) {
      PixelAudio.error();
      setStatus(`เงินไม่พอทำความสะอาด (ต้องการ $${cost})`);
      return;
    }

    state.ap -= 1;
    state.gold -= cost;
    room.dirty = false;
    PixelAudio.clean();
    addLog(`ทำความสะอาดห้อง ${room.label} (-$${cost})`, 'normal');
    const roomEl = document.querySelector(`[data-room-id="${room.id}"]`);
    spawnFloatText(roomEl, '✦ สะอาด!', '#5eb8e8');
    checkObjectiveCompletion();
    render();
    bumpElement(document.querySelector(`[data-room-id="${room.id}"]`), 'room-flash');
  }

  function endDay() {
    if (state.gameOver) return;

    let earnedGold = 0;
    let earnedRep = 0;
    let dayCheckouts = 0;
    const eventGoldBonus = state.currentEvent?.goldBonusPerGuest || 0;

    // 1. Process occupied rooms
    state.rooms.forEach(room => {
      if (!room.guest) return;
      const rInfo = ROOM_TYPES[room.type];
      let weatherDelta = 0;
      if (state.currentEvent?.highTierBonus && rInfo.stars >= 2) {
        weatherDelta += state.currentEvent.highTierBonus;
      }
      if (state.currentEvent?.lowTierPenalty && rInfo.stars === 1) {
        weatherDelta -= state.currentEvent.lowTierPenalty;
      }
      const nightPay = Math.max(0, room.guest.goldPerNight + (rInfo.bonusGold || 0) + eventGoldBonus + weatherDelta);
      earnedGold += nightPay;
      room.guest.nightsLeft -= 1;

      if (room.guest.nightsLeft <= 0) {
        const luxuryBonus = rInfo.stars > room.guest.minStars ? 1 : 0;
        const luxuryGold = luxuryBonus ? 10 : 0;
        const sommelierTip = hasStaffEffect('checkout_tip_10') ? 10 : 0;
        const totalCheckoutGold = nightPay + luxuryGold + sommelierTip;
        earnedGold += luxuryGold + sommelierTip;
        const repGain = room.guest.repReward + (rInfo.bonusRep || 0) + luxuryBonus;
        earnedRep += repGain;
        dayCheckouts += 1;
        state.guestsServed += 1;
        const bonusNotes = [
          luxuryBonus ? 'โบนัสห้องหรู +$10 +1★' : '',
          sommelierTip ? 'ทิปเชฟมิชลิน +$10' : ''
        ].filter(Boolean).join(', ');
        addLog(`${room.guest.name} เช็กเอาท์จากห้อง ${room.label}: +$${totalCheckoutGold} และ +${repGain}★${bonusNotes ? ` (${bonusNotes})` : ''}`, 'good');
        room.guest = null;
        room.dirty = true;
      } else {
        addLog(`${room.guest.name} พักต่อห้อง ${room.label} (เหลือ ${room.guest.nightsLeft} คืน): +$${nightPay}`, 'normal');
      }
    });

    // 2. Unserved lobby guests leave
    const preset = DIFFICULTY_PRESETS[state.difficulty] || DIFFICULTY_PRESETS.normal;
    let repPenalty = 0;
    state.lobby.forEach(g => {
      if (g.minStars >= 2) {
        repPenalty += preset.lobbyPenalty || 1;
      } else if (preset.allGuestPenalty) {
        repPenalty += 1;
      }
    });
    if (repPenalty > 0) {
      addLog(`แขกสำคัญในล็อบบี้รอนานเกินไป (-${repPenalty}★)`, 'bad');
    }

    // 3. Room upkeep
    const builtCount = state.rooms.filter(r => r.type !== null).length;
    const perRoomUpkeep = Math.max(0, state.upkeepPerRoom - (hasStaffEffect('reduce_upkeep_2') ? 2 : 0));
    const upkeep = builtCount * perRoomUpkeep;

    const netGold = earnedGold - upkeep;
    const netRep = earnedRep - repPenalty;
    state.gold += netGold;
    state.rep = Math.max(0, state.rep + netRep);
    checkObjectiveCompletion();

    const dayScore = Math.max(0, netGold + netRep * 15 + dayCheckouts * 10);
    const dayGrade = getGradeFromScore(dayScore);
    state.dayScores.push({
      day: state.day,
      earnedGold,
      upkeep,
      netGold,
      netRep,
      checkouts: dayCheckouts,
      score: dayScore,
      grade: dayGrade
    });

    addLog(`สรุปคืนวันที่ ${state.day}: รายรับ +$${earnedGold}, ค่าดูแล -$${upkeep}, ชื่อเสียง ${netRep >= 0 ? '+' : ''}${netRep}★ (คะแนนตา: ${dayScore} / เกรด ${dayGrade})`, 'warn');

    if (earnedGold > 0) PixelAudio.coin();

    // Check Bankrupt
    if (state.gold < 0) {
      finishGame(false);
      return;
    }

    // Check End of Campaign Days
    if (state.day >= state.maxDays) {
      finishGame(state.rep >= state.targetRep);
      return;
    }

    state.day += 1;
    PixelAudio.newDay();
    startMorningPhase();
  }

  function finishGame(won) {
    state.gameOver = true;
    el.modalGameover.classList.remove('hidden');

    let rank = 'C';
    if (state.gold < 0) {
      rank = 'F';
      el.gameoverTitle.textContent = '✕ โรงแรมล้มละลาย!';
      el.gameoverMsg.textContent = 'เงินทุนติดลบระหว่างการบริหาร ลองวางแผนการเงินใหม่อีกครั้งนะ!';
    } else if (state.rep >= 55 && state.gold >= 200) {
      rank = 'S';
      el.gameoverTitle.textContent = '★ ตำนานโรงแรม 5 ดาว!';
      el.gameoverMsg.textContent = 'สุดยอดผู้จัดการ! ชื่อเสียงและกำไรของคุณโด่งดังระดับโลก!';
      PixelAudio.victory();
    } else if (won) {
      rank = 'A';
      el.gameoverTitle.textContent = '★ ผ่านเป้าหมายโรงแรม 5 ดาว!';
      el.gameoverMsg.textContent = 'ยอดเยี่ยมมาก! คุณบริหารโรงแรมจนได้ชื่อเสียงครบตามเป้าหมาย!';
      PixelAudio.victory();
    } else if (state.rep >= 25) {
      rank = 'B';
      el.gameoverTitle.textContent = '◈ จบฤดูกาลบริหารโรงแรม';
      el.gameoverMsg.textContent = 'โรงแรมดำเนินกิจการได้มั่นคง แต่อีกนิดเดียวก็จะถึง 40★ แล้ว!';
    } else {
      rank = 'C';
      el.gameoverTitle.textContent = '■ จบ 10 วัน';
      el.gameoverMsg.textContent = 'โรงแรมยังอยู่รอดได้ ลองอัปเกรดห้องและรับแขก VIP ให้มากขึ้น!';
    }

    el.gameoverRank.textContent = rank;
    el.finalRep.textContent = `${state.rep} ★`;
    el.finalGold.textContent = `$${state.gold}`;
    el.finalDays.textContent = `${state.day} วัน`;
    el.finalGuests.textContent = `${state.guestsServed} คน`;

    const totalScore = state.dayScores.reduce((sum, d) => sum + d.score, 0);
    saveRunScore({
      rank,
      score: totalScore,
      rep: state.rep,
      gold: state.gold,
      days: state.day,
      guests: state.guestsServed
    });
  }

  function getGradeFromScore(score) {
    if (score >= 140) return 'S';
    if (score >= 95) return 'A';
    if (score >= 55) return 'B';
    if (score >= 25) return 'C';
    return 'D';
  }

  function getTopRuns() {
    try {
      const raw = localStorage.getItem('grandPixelHotel_topRuns');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveRunScore(run) {
    try {
      const runs = getTopRuns();
      runs.push({ ...run, date: new Date().toLocaleDateString('th-TH') });
      runs.sort((a, b) => b.score - a.score);
      localStorage.setItem('grandPixelHotel_topRuns', JSON.stringify(runs.slice(0, 5)));
    } catch {
      // ignore storage errors
    }
  }

  function renderScoreboard() {
    const totalScore = state.dayScores.reduce((sum, d) => sum + d.score, 0);
    const avgScore = state.dayScores.length > 0 ? Math.round(totalScore / state.dayScores.length) : 0;
    const avgGrade = state.dayScores.length > 0 ? getGradeFromScore(avgScore) : '-';
    const topRuns = getTopRuns();
    const highScore = Math.max(totalScore, topRuns[0]?.score || 0);

    el.sbTotalScore.textContent = totalScore;
    el.sbAvgGrade.textContent = avgGrade;
    el.sbHighScore.textContent = highScore;

    // Render Pixel Bar Chart
    el.sbChart.innerHTML = '';
    if (state.dayScores.length === 0) {
      el.sbChart.innerHTML = '<div class="chart-empty">ยังไม่มีข้อมูลรายวัน (จบวันแรกเพื่อดูผลคะแนน)</div>';
    } else {
      const maxScore = Math.max(100, ...state.dayScores.map(d => d.score));
      const maxRep = Math.max(5, ...state.dayScores.map(d => Math.max(0, d.netRep)));
      state.dayScores.forEach(d => {
        const col = document.createElement('div');
        col.className = 'chart-col';
        const scoreH = Math.max(6, Math.round((d.score / maxScore) * 70));
        const repH = Math.max(4, Math.round((Math.max(0, d.netRep) / maxRep) * 70));
        col.title = `วันที่ ${d.day}: คะแนน ${d.score} (เกรด ${d.grade}) | ชื่อเสียง ${d.netRep >= 0 ? '+' : ''}${d.netRep}★`;
        col.innerHTML = `
          <div class="chart-bars">
            <div class="bar-score" style="height:${scoreH}px"></div>
            <div class="bar-rep" style="height:${repH}px"></div>
          </div>
          <div class="chart-label">D${d.day}</div>
        `;
        el.sbChart.appendChild(col);
      });
    }

    // Render Day-by-Day Table
    el.sbTableBody.innerHTML = '';
    if (state.dayScores.length === 0) {
      el.sbTableBody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#8f7ba3;">ยังไม่มีบันทึกคะแนน</td></tr>';
    } else {
      state.dayScores.forEach(d => {
        const tr = document.createElement('tr');
        const netColor = d.netGold >= 0 ? '#4cc980' : '#e85d5d';
        const repColor = d.netRep >= 0 ? '#4cc980' : '#e85d5d';
        tr.innerHTML = `
          <td><strong>วัน ${d.day}</strong></td>
          <td style="color:#f5b942">+$${d.earnedGold}</td>
          <td style="color:#cfc1a3">-$${d.upkeep}</td>
          <td style="color:${netColor}"><strong>${d.netGold >= 0 ? '+' : ''}$${d.netGold}</strong></td>
          <td style="color:${repColor}"><strong>${d.netRep >= 0 ? '+' : ''}${d.netRep}★</strong></td>
          <td>${d.checkouts} คน</td>
          <td><strong>${d.score}</strong></td>
          <td><span class="grade-pill grade-${d.grade}">${d.grade}</span></td>
        `;
        el.sbTableBody.appendChild(tr);
      });
    }

    // Render Hall of Fame
    el.sbHallOfFame.innerHTML = '';
    if (topRuns.length === 0) {
      el.sbHallOfFame.innerHTML = '<div style="color:#8f7ba3;font-size:0.82rem;">เล่นจบ 10 วันเพื่อบันทึกสถิติลงบอร์ด!</div>';
    } else {
      topRuns.forEach((run, i) => {
        const row = document.createElement('div');
        row.className = 'hof-row';
        row.innerHTML = `
          <span><strong class="hof-rank">#${i + 1} [${run.rank}]</strong> คะแนนรวม <strong>${run.score}</strong></span>
          <span>${run.rep}★ | $${run.gold} | ${run.guests} แขก (${run.date || '-'})</span>
        `;
        el.sbHallOfFame.appendChild(row);
      });
    }
  }

  function openScoreboard() {
    renderScoreboard();
    el.modalScoreboard.classList.remove('hidden');
  }

  function setStatus(msg) {
    el.selectionStatus.textContent = msg;
  }

  function render() {
    // HUD
    const preset = DIFFICULTY_PRESETS[state.difficulty] || DIFFICULTY_PRESETS.normal;
    el.hudDiff.textContent = preset.label;
    el.day.textContent = `DAY ${state.day} / ${state.maxDays}`;
    el.gold.textContent = `$${state.gold}`;
    el.rep.textContent = `${state.rep} / ${state.targetRep}`;
    el.ap.textContent = `${state.ap} / ${state.maxAp}`;

    if (state.prevHud.gold !== null && state.prevHud.gold !== state.gold) {
      bumpElement(document.querySelector('.token-gold'), 'token-pop');
    }
    if (state.prevHud.rep !== null && state.prevHud.rep !== state.rep) {
      bumpElement(document.querySelector('.token-rep'), 'token-pop');
    }
    if (state.prevHud.ap !== null && state.prevHud.ap !== state.ap) {
      bumpElement(document.querySelector('.token-ap'), 'token-pop');
    }
    state.prevHud = { gold: state.gold, rep: state.rep, ap: state.ap };

    // Render Board Round Track
    el.dayTrack.innerHTML = '';
    for (let d = 1; d <= state.maxDays; d++) {
      const space = document.createElement('div');
      const isMilestone = d % 5 === 0 || d === state.maxDays;
      const isActive = d === state.day;
      const isPassed = d < state.day;
      space.className = `track-space ${isMilestone ? 'milestone' : ''} ${isActive ? 'active' : ''} ${isPassed ? 'passed' : ''}`;
      space.innerHTML = isActive
        ? `<span class="track-pawn">▲</span><span>D${d}</span>`
        : `<span>D${d}</span>`;
      el.dayTrack.appendChild(space);
    }

    const pct = Math.min(100, Math.round((state.rep / state.targetRep) * 100));
    el.repProgress.style.width = `${pct}%`;

    el.handCount.textContent = state.hand.length;
    el.deckCount.textContent = state.deck.length;
    el.discardCount.textContent = state.discard.length;

    el.btnDraw.disabled = state.ap < 1 || state.hand.length >= GAME_CONFIG.MAX_HAND;
    el.btnSellCard.disabled = state.soldCardToday || state.selectedCardIndex === null;

    // Selection status message
    if (state.selectedGuestIndex !== null) {
      const g = state.lobby[state.selectedGuestIndex];
      setStatus(`เลือกแขก "${g.name}" -> คลิกห้องที่ไฮไลต์สีเขียวเพื่อเช็กอิน (1 AP)`);
    } else if (state.selectedCardIndex !== null) {
      const c = state.hand[state.selectedCardIndex];
      if (c.target === 'global') {
        setStatus(`เลือกการ์ด "${c.title}" -> คลิกการ์ดซ้ำอีกครั้งเพื่อใช้งานทันที!`);
      } else if (c.target === 'tableau') {
        setStatus(`เลือกการ์ด "${c.title}" -> คลิกการ์ดซ้ำอีกครั้งเพื่อวางลงช่องพนักงานประจำ!`);
      } else {
        setStatus(`เลือกการ์ด "${c.title}" -> คลิกห้องที่ไฮไลต์สีเขียวบนกระดาน`);
      }
    } else {
      setStatus('เลือกการ์ดในมือ หรือคลิกแขกในล็อบบี้เพื่อเริ่มดำเนินการ');
    }

    // Render Public Objective Card
    if (state.currentObjective && el.objectiveBox) {
      el.objectiveTitle.textContent = state.currentObjective.title;
      el.objectiveDesc.textContent = state.currentObjective.desc;
      el.objectiveReward.textContent = state.currentObjective.rewardText;
    }

    // Render Staff Tableau Slots
    if (el.staffSlots && el.staffTableau) {
      const activeCount = state.staffSlots.filter(Boolean).length;
      const smallEl = el.staffTableau.querySelector('.staff-tableau-label small');
      if (smallEl) smallEl.textContent = `(Tableau ${activeCount}/2)`;
      el.staffSlots.innerHTML = '';
      state.staffSlots.forEach((staff, idx) => {
        const slotDiv = document.createElement('div');
        slotDiv.className = `staff-slot ${staff ? 'filled' : ''}`;
        if (staff) {
          slotDiv.innerHTML = `
            <div class="staff-slot-icon"><img src="${PixelSprites.cardIcon(staff.icon, 2)}" alt="${staff.title}" /></div>
            <div class="staff-slot-info">
              <strong>${staff.title}</strong>
              <span>${staff.desc.replace('วางบนโต๊ะ: ', '')}</span>
            </div>
          `;
        } else {
          slotDiv.innerHTML = `<span>ช่องพนักงาน #${idx + 1} (ว่าง) — ใช้การ์ดถาวรเพื่อวาง</span>`;
        }
        el.staffSlots.appendChild(slotDiv);
      });
    }

    // Render Lobby
    el.lobbyCount.textContent = `${state.lobby.length} คน`;
    el.lobbyQueue.innerHTML = '';
    if (state.lobby.length === 0) {
      el.lobbyQueue.innerHTML = '<div style="color:#8f7ba3;font-size:0.82rem;padding:14px;text-align:center;">ไม่มีแขกรอในล็อบบี้แล้ว</div>';
    } else {
      state.lobby.forEach((guest, idx) => {
        const card = document.createElement('div');
        card.className = `guest-card ${state.selectedGuestIndex === idx ? 'selected' : ''}`;
        card.innerHTML = `
          <div class="guest-avatar"><img src="${PixelSprites.guest(guest.type, 3)}" alt="${guest.name}" /></div>
          <div class="guest-info">
            <h4>${guest.name} <span class="en-sub">${guest.enName || ''}</span></h4>
            <div class="guest-meta">
              <span class="guest-tag">${guest.tag}</span>
            </div>
          </div>
          <div class="guest-payout">
            <span class="pay-gold">$${guest.goldPerNight}/คืน</span>
            <span class="pay-rep">+${guest.repReward}★</span>
          </div>
        `;
        card.addEventListener('click', () => {
          PixelAudio.click();
          state.selectedCardIndex = null;
          state.selectedGuestIndex = state.selectedGuestIndex === idx ? null : idx;
          render();
        });
        el.lobbyQueue.appendChild(card);
      });
    }

    // Render Hotel Floors (Floor 3 -> 2 -> 1)
    el.floorsContainer.innerHTML = '';
    const selectedCard = state.selectedCardIndex !== null ? state.hand[state.selectedCardIndex] : null;
    const selectedGuest = state.selectedGuestIndex !== null ? state.lobby[state.selectedGuestIndex] : null;

    [3, 2, 1].forEach(floorNum => {
      const floorRow = document.createElement('div');
      floorRow.className = 'floor-row';

      const floorLabel = document.createElement('div');
      floorLabel.className = 'floor-label';
      floorLabel.innerHTML = `
        <div class="floor-num">ชั้น ${floorNum}</div>
        <div class="floor-bonus">${floorNum === 3 ? 'วิวสวย' : floorNum === 2 ? 'เงียบสงบ' : 'ใกล้ล็อบบี้'}</div>
      `;
      floorRow.appendChild(floorLabel);

      const floorRooms = state.rooms.filter(r => r.floor === floorNum);
      floorRooms.forEach(room => {
        const slot = document.createElement('div');
        slot.dataset.roomId = room.id;

        const validTarget =
          (selectedCard && isRoomValidForCard(room, selectedCard)) ||
          (selectedGuest && isRoomValidForGuest(room, selectedGuest));

        if (!room.type) {
          slot.className = `room-slot empty ${validTarget ? 'target-valid' : ''}`;
          slot.innerHTML = `
            <div><strong>ห้อง ${room.label} (ว่าง)</strong></div>
            <div style="font-size:0.75rem;margin-top:4px;">ใช้การ์ดสร้างห้องเพื่อเปิดบริการ</div>
          `;
        } else {
          const rInfo = ROOM_TYPES[room.type];
          slot.className = `room-slot ${room.dirty ? 'dirty' : ''} ${validTarget ? 'target-valid' : ''}`;

          const starsText = '★'.repeat(rInfo.stars);
          const hasSynergy = room.guest && rInfo.stars > room.guest.minStars;
          const occupantHtml = room.guest
            ? `<div class="occupant-name">${room.guest.name}</div><div>เหลือ ${room.guest.nightsLeft} คืน</div>${hasSynergy ? '<div class="synergy-badge">★ อัปเกรด (+$10 +1★)</div>' : ''}`
            : `<div style="color:#9d8cb0;">ห้องว่างพร้อมรับแขก</div><div>${rInfo.desc}</div>`;

          const statusHtml = room.dirty
            ? `<span class="badge-dirty">DIRTY</span> <button class="clean-quick-btn" data-clean-id="${room.id}">✦ ล้าง ($${state.cleanCost + (state.currentEvent?.cleanSurcharge || 0)})</button>`
            : room.guest
              ? `<span class="badge-clean">OCCUPIED</span>`
              : `<span class="badge-clean">CLEAN</span>`;

          slot.innerHTML = `
            <div class="room-top">
              <span class="room-name">${room.label} • ${rInfo.name} <span class="en-sub">${rInfo.enName || ''}</span></span>
              <span class="room-stars">${starsText}</span>
            </div>
            <div class="room-mid">
              <div class="room-sprite-box">
                <img src="${PixelSprites.room(rInfo.sprite, 3)}" alt="${rInfo.name}" />
              </div>
              <div class="room-occupant">${occupantHtml}</div>
            </div>
            <div class="room-bottom">
              ${statusHtml}
            </div>
          `;
        }

        slot.addEventListener('click', (e) => {
          const cleanBtn = e.target.closest('[data-clean-id]');
          if (cleanBtn) {
            e.stopPropagation();
            quickCleanRoom(room.id);
            return;
          }
          if (selectedCard) {
            playCardOnRoom(state.selectedCardIndex, room.id);
          } else if (selectedGuest) {
            checkInGuest(state.selectedGuestIndex, room.id);
          }
        });

        floorRow.appendChild(slot);
      });

      el.floorsContainer.appendChild(floorRow);
    });

    // Render Hand
    el.handCards.innerHTML = '';
    const freshUids = new Set(state.newlyDrawnUids);
    state.newlyDrawnUids = [];
    state.hand.forEach((card, idx) => {
      const cardEl = document.createElement('div');
      const isFresh = freshUids.has(card.uid);
      cardEl.className = `play-card type-${card.category} ${state.selectedCardIndex === idx ? 'selected' : ''} ${isFresh ? 'card-newly-drawn' : ''}`;
      const catLabel = card.category === 'room' ? 'ROOM' : card.category === 'staff' ? 'STAFF' : 'STRATEGY';
      cardEl.innerHTML = `
        <div>
          <div class="card-cat-ribbon">${catLabel}</div>
          <div class="card-top">
            <span class="card-cost">♦ $${card.cost}</span>
            <span class="card-ap ${card.ap === 0 ? 'free-ap' : ''}">◈ ${card.ap} AP</span>
          </div>
          <div class="card-art">
            <img src="${PixelSprites.cardIcon(card.icon, 3)}" alt="${card.title}" />
          </div>
          <div class="card-title">${card.title}</div>
          <div class="card-en-sub">${card.enTitle || ''}</div>
        </div>
        <div class="card-desc">${card.desc}</div>
      `;

      cardEl.addEventListener('click', () => {
        PixelAudio.click();
        state.selectedGuestIndex = null;
        if (state.selectedCardIndex === idx) {
          if (card.target === 'global' || card.target === 'tableau') {
            playGlobalCard(idx);
            return;
          }
          state.selectedCardIndex = null;
        } else {
          state.selectedCardIndex = idx;
        }
        render();
      });

      el.handCards.appendChild(cardEl);
    });
  }

  // Event Listeners
  el.btnDraw.addEventListener('click', () => {
    if (state.ap < 1 || state.hand.length >= GAME_CONFIG.MAX_HAND) return;
    state.ap -= 1;
    drawCards(1);
    PixelAudio.card();
    addLog('จั่วการ์ดเพิ่ม 1 ใบ', 'normal');
    render();
  });

  el.btnSellCard.addEventListener('click', () => {
    if (state.soldCardToday || state.selectedCardIndex === null) return;
    const cardIdx = state.selectedCardIndex;
    const removed = state.hand[cardIdx];
    animateCardPlay(cardIdx, document.querySelector('.discard-pile'), removed.title);
    state.hand.splice(cardIdx, 1);
    state.discard.push(removed);
    state.gold += 10;
    state.soldCardToday = true;
    state.selectedCardIndex = null;
    PixelAudio.coin();
    addLog(`ขายการ์ด "${removed.title}" แลก +$10`, 'normal');
    render();
    bumpElement(document.querySelector('.discard-pile'), 'pile-bump');
  });

  // Setup Modal State & Helpers
  let pendingDiff = 'normal';
  let pendingDays = 10;

  function updateSetupPreview() {
    const preset = DIFFICULTY_PRESETS[pendingDiff] || DIFFICULTY_PRESETS.normal;
    const goal = Math.round(pendingDays * preset.repPerDay);
    el.setupPreview.innerHTML = `เป้าหมายรอบนี้ [${preset.label}]: สะสมชื่อเสียง <strong>${goal}★</strong> ภายใน <strong>${pendingDays} วัน</strong>`;
  }

  function openSetupModal() {
    pendingDiff = state.difficulty;
    pendingDays = state.maxDays;
    el.setupDiffOptions.querySelectorAll('.setup-opt').forEach(b => {
      b.classList.toggle('selected', b.dataset.diff === pendingDiff);
    });
    el.setupDaysOptions.querySelectorAll('.setup-opt').forEach(b => {
      b.classList.toggle('selected', Number(b.dataset.days) === pendingDays);
    });
    updateSetupPreview();
    el.modalSetup.classList.remove('hidden');
  }

  el.setupDiffOptions.querySelectorAll('.setup-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      PixelAudio.click();
      pendingDiff = btn.dataset.diff;
      el.setupDiffOptions.querySelectorAll('.setup-opt').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      updateSetupPreview();
    });
  });

  el.setupDaysOptions.querySelectorAll('.setup-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      PixelAudio.click();
      pendingDays = Number(btn.dataset.days);
      el.setupDaysOptions.querySelectorAll('.setup-opt').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      updateSetupPreview();
    });
  });

  el.btnLaunchGame.addEventListener('click', () => {
    PixelAudio.checkin();
    initGame(pendingDiff, pendingDays);
  });
  el.closeSetup.addEventListener('click', () => {
    PixelAudio.click();
    el.modalSetup.classList.add('hidden');
  });

  el.btnEndDay.addEventListener('click', endDay);
  el.btnRestart.addEventListener('click', () => {
    PixelAudio.click();
    openSetupModal();
  });
  el.btnPlayAgain.addEventListener('click', () => {
    PixelAudio.click();
    el.modalGameover.classList.add('hidden');
    openSetupModal();
  });

  el.btnRules.addEventListener('click', () => {
    PixelAudio.click();
    el.modalRules.classList.remove('hidden');
  });
  el.closeRules.addEventListener('click', () => {
    PixelAudio.click();
    el.modalRules.classList.add('hidden');
  });
  el.btnStartPlaying.addEventListener('click', () => {
    PixelAudio.click();
    el.modalRules.classList.add('hidden');
  });

  el.btnScoreboard.addEventListener('click', () => {
    PixelAudio.click();
    openScoreboard();
  });
  el.btnGameoverBoard.addEventListener('click', () => {
    PixelAudio.click();
    openScoreboard();
  });
  el.closeScoreboard.addEventListener('click', () => {
    PixelAudio.click();
    el.modalScoreboard.classList.add('hidden');
  });
  el.btnCloseScoreboard.addEventListener('click', () => {
    PixelAudio.click();
    el.modalScoreboard.classList.add('hidden');
  });

  el.btnSound.addEventListener('click', () => {
    const on = PixelAudio.toggle();
    el.btnSound.textContent = on ? '♪ เสียง: เปิด' : '✕ เสียง: ปิด';
  });

  el.btnFx.addEventListener('click', () => {
    PixelAudio.click();
    state.fxEnabled = !state.fxEnabled;
    el.btnFx.textContent = state.fxEnabled ? '✦ เอฟเฟกต์: เปิด' : '✕ เอฟเฟกต์: ปิด';
    if (!state.fxEnabled) {
      el.eventFxLayer.innerHTML = '';
      el.eventFxLayer.className = '';
      el.fxLayer.innerHTML = '';
    } else if (state.currentEvent) {
      applyEventVisualFX(state.currentEvent);
    }
  });

  if (el.btnNextVocab) {
    el.btnNextVocab.addEventListener('click', () => {
      PixelAudio.click();
      if (typeof HOTEL_VOCAB !== 'undefined' && HOTEL_VOCAB.length > 0) {
        state.vocabIndex = (state.vocabIndex + 1) % HOTEL_VOCAB.length;
        renderVocab();
      }
    });
  }

  // Unlock 8-bit BGM on first user interaction
  const unlockAudio = () => {
    PixelAudio.unlock();
    window.removeEventListener('pointerdown', unlockAudio);
    window.removeEventListener('keydown', unlockAudio);
  };
  window.addEventListener('pointerdown', unlockAudio);
  window.addEventListener('keydown', unlockAudio);

  // Initialize Brand Icon & Start Game
  el.brandSprite.innerHTML = `<img src="${PixelSprites.hotelIcon(3)}" alt="Hotel" />`;
  initGame();
})();
