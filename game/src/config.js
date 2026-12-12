// Giltspire — tuning, palette and copy. One place for every number the
// game balances on, so a balance pass touches this file and nothing else.

export const CONFIG = {
  width: 1280,
  height: 720,
  playerMaxHp: 70,
  startGold: 40,
  energyPerTurn: 3,
  handSize: 5,
  maxHand: 10,
  restHeal: 18,
  bossFloor: 3,
  title: 'Giltspire',
  subtitle: 'a roguelike deckbuilder',
};

// Warm brass-and-ember palette: golds, soot and ember red on deep charcoal.
export const PALETTE = {
  bg: '#17120e',
  bg2: '#221a13',
  panel: '#2a211a',
  panelLine: '#4a3823',
  gold: '#e8b64c',
  goldDim: '#a67c2e',
  ember: '#e4572e',
  emberSoft: '#f08a5c',
  parchment: '#f2e3c6',
  ink: '#241a10',
  muted: '#b39a78',
  faint: '#7a6a55',
  hp: '#d94f3d',
  block: '#5b8dd9',
  energy: '#3fb6c9',
  good: '#7fc96b',
  cardBg: '#f2e3c6',
  cardLine: '#8a6d3b',
  enemyBg: '#33241c',
  mapLine: '#6b5334',
  danger: '#e4572e',
};

export const CARD_TYPES = {
  attack: 'Attack',
  skill: 'Skill',
  power: 'Power',
};

// The reward pool: every card a run can earn after a fight.
export const CARD_POOL = [
  { id: 'heavy', name: 'Heavy Blow', cost: 2, type: 'attack', dmg: 12, text: 'Deal 12 damage.', art: 'hammer' },
  { id: 'twin', name: 'Twin Cut', cost: 1, type: 'attack', dmg: 4, hits: 2, text: 'Deal 4 damage twice.', art: 'blades' },
  { id: 'cinder', name: 'Cinder Burst', cost: 1, type: 'attack', dmg: 7, splash: 3, text: 'Deal 7 damage. 3 to all other enemies.', art: 'flame' },
  { id: 'pierce', name: 'Pierce', cost: 1, type: 'attack', dmg: 9, pierce: true, text: 'Deal 9 damage. Ignores Block.', art: 'needle' },
  { id: 'guard2', name: 'Iron Guard', cost: 1, type: 'skill', block: 9, text: 'Gain 9 Block.', art: 'shield' },
  { id: 'brace', name: 'Brace', cost: 0, type: 'skill', block: 4, text: 'Gain 4 Block.', art: 'shield' },
  { id: 'mend', name: 'Mend', cost: 1, type: 'skill', heal: 6, text: 'Heal 6 HP.', art: 'heart' },
  { id: 'focus', name: 'Focus', cost: 1, type: 'skill', draw: 2, text: 'Draw 2 cards.', art: 'eye' },
  { id: 'whet', name: 'Whetstone', cost: 0, type: 'skill', strength: 2, text: 'Gain 2 Strength.', art: 'whet' },
  { id: 'soot', name: 'Soot Veil', cost: 1, type: 'skill', weak: 2, text: 'Apply 2 Weak to an enemy.', art: 'veil' },
  { id: 'gild', name: 'Gild', cost: 1, type: 'skill', block: 6, gold: 8, text: 'Gain 6 Block and 8 gold.', art: 'coin' },
  { id: 'ember', name: 'Ember Brand', cost: 1, type: 'skill', vuln: 2, text: 'Apply 2 Vulnerable to an enemy.', art: 'brand' },
  { id: 'rally', name: 'Rally', cost: 2, type: 'power', rally: true, text: 'Draw 1 extra card each turn.', art: 'banner' },
  { id: 'aegis', name: 'Aegis', cost: 2, type: 'power', aegis: true, text: 'Gain 4 Block at the start of each turn.', art: 'aegis' },
];

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard',
];

export const STARTER_CARDS = {
  strike: { id: 'strike', name: 'Strike', cost: 1, type: 'attack', dmg: 6, text: 'Deal 6 damage.', art: 'blade' },
  guard: { id: 'guard', name: 'Guard', cost: 1, type: 'skill', block: 5, text: 'Gain 5 Block.', art: 'shield' },
};

export const RELICS = {
  charm: { id: 'charm', name: 'Gilded Charm', text: '+8 max HP, heal 8.' },
  lantern: { id: 'lantern', name: 'Soot Lantern', text: 'Draw 1 extra card on turn 1.' },
  whetstone: { id: 'whetstone', name: 'Whetstone Relic', text: 'Your Strikes deal +2 damage.' },
};

export const ENEMY_TYPES = {
  imp: {
    name: 'Soot Imp', hp: [16, 22], art: 'imp',
    moves: [
      { kind: 'attack', dmg: 5 },
      { kind: 'attack', dmg: 7 },
      { kind: 'buff', strength: 2 },
    ],
  },
  hound: {
    name: 'Rust Hound', hp: [22, 28], art: 'hound',
    moves: [
      { kind: 'attack', dmg: 8 },
      { kind: 'attack', dmg: 6, weak: 1 },
      { kind: 'block', block: 8 },
    ],
  },
  knight: {
    name: 'Tarnished Knight', hp: [30, 38], art: 'knight',
    moves: [
      { kind: 'attack', dmg: 9 },
      { kind: 'attack', dmg: 12 },
      { kind: 'block', block: 12 },
    ],
  },
  wisp: {
    name: 'Ember Wisp', hp: [14, 18], art: 'wisp',
    moves: [
      { kind: 'attack', dmg: 4, hits: 2 },
      { kind: 'debuff', vuln: 2 },
      { kind: 'attack', dmg: 6 },
    ],
  },
  brute: {
    name: 'Cinder Brute', hp: [40, 48], art: 'brute',
    moves: [
      { kind: 'attack', dmg: 13 },
      { kind: 'attack', dmg: 9, weak: 1 },
      { kind: 'buff', strength: 3 },
    ],
  },
  warden: {
    name: 'The Gilt Warden', hp: [88, 88], art: 'warden', boss: true,
    moves: [
      { kind: 'attack', dmg: 12 },
      { kind: 'attack', dmg: 8, hits: 2 },
      { kind: 'block', block: 16 },
      { kind: 'buff', strength: 3 },
    ],
  },
};

// What each room column can hold. Column 0 is always combat; the boss
// waits at the end of the climb.
export const MAP_COLUMNS = [
  ['combat', 'combat', 'combat'],
  ['combat', 'elite', 'rest'],
  ['combat', 'treasure', 'rest'],
];
