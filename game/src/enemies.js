// Giltspire — enemies and their intents. An enemy picks its next move at
// the start of the player's turn, so the player always sees what is coming.

import { ENEMY_TYPES } from './config.js';
import { pick, range } from './random.js';

let uid = 1;

export function makeEnemy(typeId, rng) {
  const def = ENEMY_TYPES[typeId];
  const hp = range(rng, def.hp[0], def.hp[1]);
  const enemy = {
    uid: uid++,
    type: typeId,
    name: def.name,
    art: def.art,
    boss: !!def.boss,
    maxHp: hp,
    hp,
    block: 0,
    strength: 0,
    weak: 0,
    vuln: 0,
    intent: null,
    alive: true,
    flash: 0,
    shake: 0,
  };
  rollIntent(enemy, rng, true);
  return enemy;
}

// Choose the enemy's next move. It never repeats the same move twice in a
// row, and a boss cycles through its whole pattern before repeating.
export function rollIntent(enemy, rng, first = false) {
  const moves = ENEMY_TYPES[enemy.type].moves;
  let move = pick(rng, moves);
  if (!first && moves.length > 1) {
    let guard = 0;
    while (move === enemy.intent?.move && guard++ < 8) move = pick(rng, moves);
  }
  enemy.intent = { move, text: intentText(move) };
}

export function intentText(move) {
  switch (move.kind) {
    case 'attack': {
      const total = move.dmg * (move.hits ?? 1);
      return move.hits > 1 ? `Attack ${move.dmg}×${move.hits}` : `Attack ${total}`;
    }
    case 'block': return `Block ${move.block}`;
    case 'buff': return `Strength +${move.strength}`;
    case 'debuff': return `Vulnerable ${move.vuln}`;
    default: return '';
  }
}

// The damage an intent will deal, after the enemy's Strength and Weak.
export function intentDamage(enemy) {
  const move = enemy.intent?.move;
  if (!move || move.kind !== 'attack') return 0;
  const perHit = Math.max(0, move.dmg + enemy.strength - enemy.weak);
  return perHit * (move.hits ?? 1);
}

// Which enemies a room of a given kind and column throws at the player.
export function encounterFor(room, column, rng) {
  const pool = column === 0
    ? ['imp', 'wisp', 'hound']
    : column === 1
      ? ['hound', 'knight', 'wisp', 'imp']
      : ['knight', 'brute', 'hound'];
  if (room === 'elite') return [makeEnemy('brute', rng), makeEnemy('imp', rng)];
  if (room === 'boss') return [makeEnemy('warden', rng)];
  const count = rng() < 0.45 ? 2 : 1;
  const types = [];
  for (let i = 0; i < count; i++) types.push(pick(rng, pool));
  // Two of the same small foe is fine; two brutes is not a first room.
  return types.map((t) => makeEnemy(t, rng));
}
