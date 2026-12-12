// Giltspire — the card catalogue and deck helpers. A card is a plain data
// object; playing one is main.js's job, drawing it is this file's.

import { CARD_POOL, STARTER_CARDS, STARTER_DECK } from './config.js';

let uid = 1;

export function makeCard(def, upgraded = false) {
  return {
    uid: uid++,
    id: def.id,
    name: def.name,
    cost: def.cost,
    type: def.type,
    text: def.text,
    art: def.art,
    dmg: def.dmg ?? 0,
    hits: def.hits ?? 1,
    splash: def.splash ?? 0,
    pierce: !!def.pierce,
    block: def.block ?? 0,
    heal: def.heal ?? 0,
    draw: def.draw ?? 0,
    strength: def.strength ?? 0,
    weak: def.weak ?? 0,
    vuln: def.vuln ?? 0,
    gold: def.gold ?? 0,
    rally: !!def.rally,
    aegis: !!def.aegis,
    upgraded,
  };
}

export function lookupCard(id) {
  if (STARTER_CARDS[id]) return STARTER_CARDS[id];
  return CARD_POOL.find((c) => c.id === id) ?? null;
}

export function starterDeck() {
  return STARTER_DECK.map((id) => makeCard(lookupCard(id)));
}

export function rewardChoices(rng, count = 3) {
  const pool = CARD_POOL.slice();
  const out = [];
  while (out.length < count && pool.length > 0) {
    const i = Math.floor(rng() * pool.length);
    out.push(makeCard(pool.splice(i, 1)[0]));
  }
  return out;
}

// Upgrade a card in place: +3 damage, +3 block, or +1 draw, and rename it.
export function upgradeCard(card) {
  if (card.upgraded) return card;
  card.upgraded = true;
  card.name = `${card.name}+`;
  if (card.dmg > 0) card.dmg += 3;
  if (card.block > 0) card.block += 3;
  if (card.draw > 0) card.draw += 1;
  if (card.heal > 0) card.heal += 3;
  card.text = card.text.replace(/(\d+)/, (m) => String(Number(m) + 3));
  return card;
}

// A card's damage after the player's Strength and the target's Vulnerable.
export function effectiveDamage(card, strength, targetVuln) {
  if (card.dmg <= 0) return 0;
  return Math.max(0, card.dmg + strength + targetVuln);
}
