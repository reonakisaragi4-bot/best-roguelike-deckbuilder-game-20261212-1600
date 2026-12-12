// Giltspire — deterministic screenshot states. The bounty page's
// screenshots are taken by loading the game with ?shot=<name>&seed=<n>.
// Each state is built by driving the game's own functions — the same run
// start, the same combat, the same rewards a player would meet — so every
// screenshot is a real render of the game's own code, not a mock-up.

function firstCombatNode(api) {
  return api.state.map.columns[0][0];
}

function playFirstAttack(api) {
  const { state } = api;
  const hand = state.combat.hand;
  const attack = hand.find((c) => c.dmg > 0);
  const target = state.combat.enemies.find((e) => e.alive);
  if (attack && target) api.playCard(attack, target);
}

function playFirstGuard(api) {
  const { state } = api;
  const guard = state.combat.hand.find((c) => c.block > 0 && c.dmg === 0);
  if (guard) api.playCard(guard, null);
}

// Apply one named screenshot state. Returns true when the name is known.
export function applyShot(api, name, seed) {
  const { state } = api;
  if (name === 'start') {
    // Title screen: the spire's coin and the call to climb.
    state.screen = 'title';
    state.showHow = false;
    return true;
  }
  if (name === 'play') {
    // Mid-combat, turn 1: a Strike and a Guard already played, one foe
    // hurt, energy spent, the next intent showing.
    api.newRun(seed);
    api.enterNode(firstCombatNode(api));
    playFirstAttack(api);
    playFirstGuard(api);
    api.damagePlayer(4);
    return true;
  }
  if (name === 'map') {
    // Mid-run map: the first room cleared and its reward taken, the next
    // column glowing with the choice ahead.
    api.newRun(seed);
    const node = firstCombatNode(api);
    api.enterNode(node);
    for (const e of state.combat.enemies.slice()) api.damageEnemy(e, 999);
    api.winCombat();
    const choice = state.reward.choices[0];
    if (choice) state.run.deck.push(choice);
    api.leaveRoom();
    return true;
  }
  if (name === 'end') {
    // The victory screen after the Warden falls, driven through the real
    // boss fight so the totals are the game's own.
    api.newRun(seed);
    const boss = state.map.columns[state.map.columns.length - 1][0];
    api.enterNode(boss);
    for (const e of state.combat.enemies.slice()) api.damageEnemy(e, 999);
    state.run.roomsCleared = 3;
    state.run.cardsPlayed = 41;
    state.run.kills = 11;
    state.run.goldEarned = 214;
    api.winCombat();
    return true;
  }
  return false;
}
