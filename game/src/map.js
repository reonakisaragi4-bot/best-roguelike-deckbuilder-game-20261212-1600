// Giltspire — the climb's map: columns of rooms, linked forward, ending
// in the boss. The player picks one room per column; cleared rooms stay
// lit and the road ahead is always visible.

import { MAP_COLUMNS } from './config.js';
import { pick } from './random.js';

let uid = 1;

export const ROOM_LABEL = {
  combat: 'Fight',
  elite: 'Elite',
  rest: 'Rest',
  treasure: 'Treasure',
  boss: 'Boss',
};

export function buildMap(rng) {
  const columns = [];
  MAP_COLUMNS.forEach((kinds, ci) => {
    const nodes = kinds.map((kind, ri) => ({
      uid: uid++,
      col: ci,
      row: ri,
      kind,
      cleared: false,
      available: ci === 0,
      next: [],
    }));
    columns.push(nodes);
  });
  // The boss waits alone at the top of the climb.
  const boss = { uid: uid++, col: MAP_COLUMNS.length, row: 1, kind: 'boss', cleared: false, available: false, next: [] };
  columns.push([boss]);
  // Link each node forward to one or two nodes in the next column, so the
  // map always offers a real choice and never strands the player.
  for (let ci = 0; ci < columns.length - 1; ci++) {
    for (const node of columns[ci]) {
      const nextCol = columns[ci + 1];
      if (nextCol.length === 1) {
        node.next = [nextCol[0].uid];
        continue;
      }
      const first = nextCol[node.row];
      const second = pick(rng, nextCol.filter((n) => n !== first));
      node.next = [first.uid, second.uid];
    }
  }
  return { columns, boss: boss.uid, current: null, column: -1 };
}

export function findNode(map, uidValue) {
  for (const col of map.columns) {
    const found = col.find((n) => n.uid === uidValue);
    if (found) return found;
  }
  return null;
}

export function availableNodes(map) {
  const out = [];
  for (const col of map.columns) {
    for (const node of col) if (node.available && !node.cleared) out.push(node);
  }
  return out;
}

// After a room is cleared, open the rooms its roads lead to.
export function advanceMap(map, node) {
  node.cleared = true;
  node.available = false;
  map.current = node.uid;
  map.column = node.col;
  for (const col of map.columns) {
    for (const n of col) {
      if (!n.cleared) n.available = node.next.includes(n.uid);
    }
  }
}

export function roomsCleared(map) {
  let n = 0;
  for (const col of map.columns) for (const node of col) if (node.cleared) n++;
  return n;
}
