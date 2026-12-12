// Giltspire — the game itself: run state, combat rules, the map flow and
// the main loop. Rendering lives in render.js; this file decides what
// happens when a card is played or a room is entered.

import { CONFIG, RELICS } from './config.js';
import { mulberry32, shuffle, sample, range } from './random.js';
import { makeCard, starterDeck, rewardChoices, upgradeCard, effectiveDamage, lookupCard } from './cards.js';
import { rollIntent, intentDamage, encounterFor } from './enemies.js';
import { buildMap, findNode, advanceMap } from './map.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import { attachInput, pickRegion } from './input.js';
import { render, hitRegions, needsTarget } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = CONFIG.width;
canvas.height = CONFIG.height;

const state = {
  screen: 'title',
  showHow: false,
  deckOpen: false,
  seed: 1,
  rng: mulberry32(1),
  time: 0,
  run: null,
  map: null,
  currentNode: null,
  combat: null,
  reward: null,
  treasure: null,
  restUsed: false,
  restDone: '',
  hover: null,
  muted: false,
};

function setStatus(msg) {
  if (statusEl) statusEl.textContent = msg;
}

function setScreen(screen) {
  state.screen = screen;
  state.deckOpen = false;
  state.combat && (state.combat.selected = null);
}

// ---- run setup ----

function newRun(seed) {
  state.seed = seed;
  state.rng = mulberry32(seed);
  state.run = {
    hp: CONFIG.playerMaxHp,
    maxHp: CONFIG.playerMaxHp,
    gold: CONFIG.startGold,
    deck: starterDeck(),
    relics: [],
    strength: 0,
    rally: false,
    aegis: false,
    vuln: 0,
    block: 0,
    roomsCleared: 0,
    cardsPlayed: 0,
    goldEarned: 0,
    kills: 0,
  };
  state.map = buildMap(state.rng);
  state.currentNode = null;
  state.combat = null;
  state.reward = null;
  state.treasure = null;
  setScreen('map');
  setStatus('The climb begins. Choose a room on the map.');
}

// ---- rooms ----

function enterNode(node) {
  state.currentNode = node;
  sfx.click();
  if (node.kind === 'combat' || node.kind === 'elite') {
    startCombat(encounterFor(node.kind, node.col, state.rng), node.kind);
  } else if (node.kind === 'boss') {
    startCombat(encounterFor('boss', node.col, state.rng), 'boss');
  } else if (node.kind === 'rest') {
    state.restUsed = false;
    state.restDone = '';
    setScreen('rest');
    setStatus('A quiet landing. Rest or smith a card.');
  } else if (node.kind === 'treasure') {
    const owned = state.run.relics.map((r) => r.id);
    const pool = Object.values(RELICS).filter((r) => !owned.includes(r.id));
    const relic = pool.length ? sample(state.rng, pool, 1)[0] : RELICS.charm;
    state.treasure = { gold: range(state.rng, 40, 70), relic };
    setScreen('treasure');
    setStatus(`A gilded cache. ${state.treasure.gold} gold and a relic.`);
  }
}

function leaveRoom() {
  if (!state.currentNode) return;
  advanceMap(state.map, state.currentNode);
  state.run.roomsCleared += 1;
  state.currentNode = null;
  setScreen('map');
  setStatus('Choose your next room.');
}

// ---- combat ----

function startCombat(enemies, kind) {
  const deck = state.run.deck.map((c) => ({ ...c }));
  const drawPile = shuffle(state.rng, deck.slice());
  state.combat = {
    kind,
    enemies,
    drawPile,
    discardPile: [],
    hand: [],
    energy: 0,
    turn: 0,
    selected: null,
    phase: 'player',
    log: [`${enemies.map((e) => e.name).join(' and ')} bar${enemies.length > 1 ? '' : 's'} the way.`],
    damageNumbers: [],
    enemyQueue: [],
    nextActionAt: 0,
  };
  setScreen('combat');
  beginTurn();
}

function drawCards(n) {
  const c = state.combat;
  for (let i = 0; i < n; i++) {
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = shuffle(state.rng, c.discardPile.splice(0));
      c.log.push('The discard pile is shuffled back into the deck.');
    }
    if (c.hand.length >= CONFIG.maxHand) {
      c.discardPile.push(c.drawPile.pop());
      continue;
    }
    c.hand.push(c.drawPile.pop());
  }
}

function beginTurn() {
  const c = state.combat;
  c.turn += 1;
  c.phase = 'player';
  c.energy = CONFIG.energyPerTurn;
  state.run.block = 0;
  for (const e of c.enemies) {
    if (!e.alive) continue;
    e.block = 0;
    rollIntent(e, state.rng);
  }
  if (state.run.aegis) {
    state.run.block += 4;
    c.log.push('Aegis grants 4 Block.');
  }
  if (state.run.vuln > 0) state.run.vuln -= 1;
  let draw = CONFIG.handSize;
  if (state.run.rally) draw += 1;
  if (c.turn === 1 && state.run.relics.some((r) => r.id === 'lantern')) draw += 1;
  drawCards(draw);
  c.log.push(`Turn ${c.turn} — ${c.energy} energy, ${c.hand.length} cards.`);
  setStatus(`Turn ${c.turn}. ${c.hand.length} cards in hand, ${c.energy} energy. Enemies intend: ${c.enemies.filter((e) => e.alive).map((e) => `${e.name} ${e.intent.text}`).join(', ')}.`);
}

function addDamageNumber(x, y, text, color) {
  state.combat.damageNumbers.push({ x, y, text, color, born: state.time });
}

function enemyCenter(enemy) {
  const slots = enemySlots();
  const slot = slots.find((s) => s.enemy.uid === enemy.uid);
  return slot ? { x: slot.x + slot.w / 2, y: slot.y + 60 } : { x: 640, y: 200 };
}

function enemySlots() {
  // Mirrors render.js enemyLayout without importing layout internals.
  const enemies = state.combat.enemies.filter((e) => e.alive);
  const size = 120, gap = 90;
  const total = enemies.length * size + (enemies.length - 1) * gap;
  const x0 = (CONFIG.width - total) / 2;
  return enemies.map((enemy, i) => ({ enemy, x: x0 + i * (size + gap), y: 150, w: size, h: size + 46 }));
}

function damageEnemy(enemy, amount, pierce = false) {
  if (!enemy.alive || amount <= 0) return;
  let remaining = amount;
  if (!pierce && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, remaining);
    enemy.block -= absorbed;
    remaining -= absorbed;
  }
  enemy.hp -= remaining;
  enemy.flash = 1;
  enemy.shake = 1;
  const at = enemyCenter(enemy);
  addDamageNumber(at.x, at.y - 130, `-${remaining}`, '#ffb199');
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.alive = false;
    state.run.kills += 1;
    sfx.enemyDie();
    state.combat.log.push(`${enemy.name} falls.`);
  }
}

function damagePlayer(amount) {
  if (amount <= 0) return;
  // Vulnerable: each stack adds 1 damage to a hit against you.
  const vuln = state.run.vuln ?? 0;
  let remaining = amount + vuln;
  if (state.run.block > 0) {
    const absorbed = Math.min(state.run.block, remaining);
    state.run.block -= absorbed;
    remaining -= absorbed;
    sfx.block();
  }
  if (remaining > 0) {
    state.run.hp -= remaining;
    sfx.hit();
    addDamageNumber(100, 480, `-${remaining}`, '#ff6b5e');
    state.combat.log.push(`You take ${remaining} damage.`);
  } else {
    state.combat.log.push('Your Block holds.');
  }
  if (state.run.hp <= 0) {
    state.run.hp = 0;
    state.combat.phase = 'lost';
    setScreen('defeat');
    sfx.lose();
    setStatus('Defeat. The spire claims you.');
  }
}

function playCard(card, target) {
  const c = state.combat;
  if (c.phase !== 'player') return;
  if (card.cost > c.energy) {
    sfx.error();
    c.log.push(`Not enough energy for ${card.name}.`);
    return;
  }
  c.energy -= card.cost;
  c.hand = c.hand.filter((h) => h.uid !== card.uid);
  c.discardPile.push(card);
  state.run.cardsPlayed += 1;
  const strikeBonus = state.run.relics.some((r) => r.id === 'whetstone') && card.id === 'strike' ? 2 : 0;

  if (card.dmg > 0 && target) {
    const perHit = effectiveDamage(card, state.run.strength + strikeBonus, target.vuln);
    for (let i = 0; i < card.hits; i++) damageEnemy(target, perHit, card.pierce);
    if (card.splash > 0) {
      for (const e of c.enemies) {
        if (e.alive && e.uid !== target.uid) damageEnemy(e, card.splash, false);
      }
    }
    sfx.hit();
    c.log.push(`${card.name} hits ${target.name} for ${perHit * card.hits}.`);
  }
  if (card.block > 0) {
    state.run.block += card.block;
    sfx.block();
    c.log.push(`${card.name} grants ${card.block} Block.`);
  }
  if (card.heal > 0) {
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + card.heal);
    sfx.heal();
    c.log.push(`${card.name} heals ${card.heal}.`);
  }
  if (card.draw > 0) {
    drawCards(card.draw);
    sfx.draw();
  }
  if (card.strength > 0) {
    state.run.strength += card.strength;
    c.log.push(`Strength +${card.strength}.`);
  }
  if (card.weak > 0 && target) {
    target.weak += card.weak;
    c.log.push(`${target.name} is Weakened.`);
  }
  if (card.vuln > 0 && target) {
    target.vuln += card.vuln;
    c.log.push(`${target.name} is Vulnerable.`);
  }
  if (card.gold > 0) {
    state.run.gold += card.gold;
    state.run.goldEarned += card.gold;
    sfx.coin();
  }
  if (card.rally) {
    state.run.rally = true;
    c.log.push('Rally: draw 1 extra card each turn.');
  }
  if (card.aegis) {
    state.run.aegis = true;
    c.log.push('Aegis: gain 4 Block at the start of each turn.');
  }
  c.selected = null;
  if (state.run.hp <= 0) return;
  if (c.enemies.every((e) => !e.alive)) winCombat();
}

function endTurn() {
  const c = state.combat;
  if (c.phase !== 'player') return;
  c.selected = null;
  c.discardPile.push(...c.hand.splice(0));
  c.phase = 'enemy';
  c.enemyQueue = c.enemies.filter((e) => e.alive).map((e) => e.uid);
  c.nextActionAt = state.time + 350;
  c.log.push('The enemies stir…');
  setStatus('Enemies act.');
}

function processEnemyQueue() {
  const c = state.combat;
  if (!c || c.phase !== 'enemy') return;
  if (c.enemyQueue.length === 0) {
    beginTurn();
    return;
  }
  if (state.time < c.nextActionAt) return;
  const enemy = c.enemies.find((e) => e.uid === c.enemyQueue.shift());
  c.nextActionAt = state.time + 450;
  if (!enemy || !enemy.alive) return;
  const move = enemy.intent.move;
  if (move.kind === 'attack') {
    const dmg = intentDamage(enemy);
    damagePlayer(dmg);
  } else if (move.kind === 'block') {
    enemy.block += move.block;
    c.log.push(`${enemy.name} raises ${move.block} Block.`);
    sfx.block();
  } else if (move.kind === 'buff') {
    enemy.strength += move.strength;
    c.log.push(`${enemy.name} grows stronger (+${move.strength}).`);
  } else if (move.kind === 'debuff') {
    // Ember Wisps hex the player: Vulnerable means the next hits hurt more.
    c.log.push(`${enemy.name} hexes you — Vulnerable ${move.vuln}.`);
    state.run.vuln = (state.run.vuln ?? 0) + move.vuln;
  }
  if (state.run.hp <= 0) return;
}

function winCombat() {
  const c = state.combat;
  const kind = c.kind;
  sfx.win();
  if (kind === 'boss') {
    leaveRoom();
    setScreen('victory');
    setStatus('Victory! The Gilt Warden falls and the spire is yours.');
    return;
  }
  const gold = kind === 'elite' ? range(state.rng, 40, 55) : range(state.rng, 18, 30);
  state.run.gold += gold;
  state.run.goldEarned += gold;
  state.reward = { choices: rewardChoices(state.rng, 3), gold };
  setScreen('reward');
  setStatus(`Victory! Choose a card. You gained ${gold} gold.`);
}

// ---- clicks and keys ----

function onClick(x, y) {
  if (state.deckOpen) {
    const region = pickRegion(hitRegions(state), x, y);
    if (region?.id === 'deck-close') state.deckOpen = false;
    return;
  }
  const region = pickRegion(hitRegions(state), x, y);
  if (!region) {
    if (state.combat) state.combat.selected = null;
    return;
  }
  switch (region.id) {
    case 'start':
      sfx.play();
      newRun((Math.random() * 1e9) | 0);
      break;
    case 'howto':
      state.showHow = !state.showHow;
      sfx.click();
      break;
    case 'node':
      enterNode(region.node);
      break;
    case 'deck':
      state.deckOpen = true;
      sfx.click();
      break;
    case 'card': {
      const card = region.card;
      const c = state.combat;
      if (!c || c.phase !== 'player') return;
      if (c.selected === card.uid) { c.selected = null; return; }
      if (card.cost > c.energy) { sfx.error(); c.log.push(`Not enough energy for ${card.name}.`); return; }
      if (needsTarget(card)) {
        c.selected = card.uid;
        sfx.click();
      } else {
        sfx.play();
        playCard(card, null);
      }
      break;
    }
    case 'enemy': {
      const c = state.combat;
      if (!c || c.phase !== 'player' || !c.selected) return;
      const card = c.hand.find((h) => h.uid === c.selected);
      if (!card) { c.selected = null; return; }
      sfx.play();
      playCard(card, region.enemy);
      break;
    }
    case 'endturn':
      endTurn();
      break;
    case 'reward-card': {
      state.run.deck.push(region.card);
      sfx.coin();
      leaveRoom();
      break;
    }
    case 'reward-skip':
      leaveRoom();
      break;
    case 'rest-heal': {
      if (state.restUsed) return;
      state.restUsed = true;
      state.run.hp = Math.min(state.run.maxHp, state.run.hp + CONFIG.restHeal);
      state.restDone = `You rest and recover ${CONFIG.restHeal} HP.`;
      sfx.heal();
      break;
    }
    case 'rest-upgrade': {
      if (state.restUsed) return;
      state.restUsed = true;
      const upgradable = state.run.deck.filter((c) => !c.upgraded);
      if (upgradable.length) {
        const card = sample(state.rng, upgradable, 1)[0];
        upgradeCard(card);
        state.restDone = `${card.name} is smithied sharper.`;
      } else {
        state.restDone = 'Every card is already smithied. You rest instead.';
        state.run.hp = Math.min(state.run.maxHp, state.run.hp + CONFIG.restHeal);
      }
      sfx.coin();
      break;
    }
    case 'rest-leave':
      leaveRoom();
      break;
    case 'treasure-take': {
      const t = state.treasure;
      state.run.gold += t.gold;
      state.run.goldEarned += t.gold;
      if (!state.run.relics.some((r) => r.id === t.relic.id)) {
        state.run.relics.push(t.relic);
        if (t.relic.id === 'charm') {
          state.run.maxHp += 8;
          state.run.hp = Math.min(state.run.maxHp, state.run.hp + 8);
        }
      }
      sfx.coin();
      leaveRoom();
      break;
    }
    case 'again':
      newRun((Math.random() * 1e9) | 0);
      break;
    case 'menu':
      state.run = null;
      state.map = null;
      setScreen('title');
      break;
    case 'deck-close':
      state.deckOpen = false;
      break;
    default:
      break;
  }
}

function onKey(key) {
  if (key === 'm') {
    state.muted = toggleMute();
    return;
  }
  if (key === 'd') {
    if (state.screen === 'map' || state.screen === 'combat') state.deckOpen = !state.deckOpen;
    return;
  }
  if (key === 'escape') {
    if (state.deckOpen) { state.deckOpen = false; return; }
    if (state.combat) state.combat.selected = null;
    return;
  }
  if (state.deckOpen) return;
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) {
    newRun((Math.random() * 1e9) | 0);
    return;
  }
  if (state.screen === 'combat') {
    const c = state.combat;
    if (key === ' ' || key === 'enter') { endTurn(); return; }
    const n = Number.parseInt(key, 10);
    if (n >= 1 && n <= 7) {
      const card = c.hand[n - 1];
      if (!card || c.phase !== 'player') return;
      if (c.selected === card.uid) { c.selected = null; return; }
      if (card.cost > c.energy) { sfx.error(); return; }
      if (needsTarget(card)) c.selected = card.uid;
      else playCard(card, null);
    }
  }
}

attachInput(canvas, {
  onClick,
  onKey,
  onHover: (x, y) => {
    const region = pickRegion(hitRegions(state), x, y);
    state.hover = region && (region.id === 'reward-card') ? region : null;
  },
  onRightClick: () => {
    if (state.combat) state.combat.selected = null;
  },
});

// ---- loop ----

let last = 0;
function loop(now) {
  const dt = Math.min(100, now - (last || now));
  last = now;
  state.time = now;
  if (state.combat) {
    for (const e of state.combat.enemies) {
      if (e.flash > 0) e.flash = Math.max(0, e.flash - dt / 300);
      if (e.shake > 0) e.shake = Math.max(0, e.shake - dt / 300);
    }
    state.combat.damageNumbers = state.combat.damageNumbers.filter((d) => now - d.born < 900);
    processEnemyQueue();
  }
  render(ctx, state, now);
  requestAnimationFrame(loop);
}

// ---- screenshot mode: ?shot=<name>&seed=<n> ----

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '1', 10);
if (shot) {
  state.time = 0;
  const api = {
    state,
    newRun,
    enterNode,
    startCombat,
    playCard,
    endTurn,
    winCombat,
    leaveRoom,
    beginTurn,
    damageEnemy,
    damagePlayer,
    drawCards,
  };
  applyShot(api, shot, Number.isNaN(seedParam) ? 1 : seedParam);
  render(ctx, state, 0);
} else {
  requestAnimationFrame(loop);
}

// Exposed for the screenshot states and for play-testing in the console.
window.__giltspire = { state, newRun, applyShot };
