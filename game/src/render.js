// Giltspire — every pixel the game draws, on one canvas. Layout is
// computed here and shared with main.js through hitRegions(), so a click
// lands exactly where the picture says it should.

import { CONFIG, PALETTE } from './config.js';
import { ROOM_LABEL } from './map.js';

const { width: W, height: H } = CONFIG;
const P = PALETTE;

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'center', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function wrapText(ctx, s, x, y, maxW, size, color, lineH = 19) {
  ctx.fillStyle = color;
  ctx.font = `500 ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const words = s.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  const startY = y - ((lines.length - 1) * lineH) / 2;
  lines.forEach((l, i) => ctx.fillText(l, x, startY + i * lineH));
  return lines.length;
}

function bar(ctx, x, y, w, h, frac, fill, bg = '#00000088') {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  if (frac > 0) {
    roundRect(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

// ---- card and enemy art: small drawn glyphs, no image files ----

export function drawArt(ctx, art, cx, cy, s, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.08);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const u = s / 2;
  switch (art) {
    case 'blade': case 'blades': {
      ctx.beginPath(); ctx.moveTo(-u * 0.7, u * 0.7); ctx.lineTo(u * 0.7, -u * 0.7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-u * 0.7, u * 0.7); ctx.lineTo(-u * 0.2, u * 0.2); ctx.stroke();
      if (art === 'blades') {
        ctx.beginPath(); ctx.moveTo(u * 0.7, u * 0.7); ctx.lineTo(-u * 0.7, -u * 0.7); ctx.stroke();
      }
      break;
    }
    case 'hammer': {
      ctx.fillRect(-u * 0.8, -u * 0.9, u * 1.6, u * 0.6);
      ctx.beginPath(); ctx.moveTo(0, -u * 0.3); ctx.lineTo(0, u * 0.9); ctx.stroke();
      break;
    }
    case 'shield': {
      ctx.beginPath();
      ctx.moveTo(0, -u); ctx.lineTo(u * 0.8, -u * 0.5); ctx.lineTo(u * 0.8, u * 0.2);
      ctx.quadraticCurveTo(u * 0.8, u * 0.8, 0, u); ctx.quadraticCurveTo(-u * 0.8, u * 0.8, -u * 0.8, u * 0.2);
      ctx.lineTo(-u * 0.8, -u * 0.5); ctx.closePath(); ctx.fill();
      break;
    }
    case 'flame': {
      ctx.beginPath();
      ctx.moveTo(0, -u);
      ctx.bezierCurveTo(u * 0.9, -u * 0.1, u * 0.7, u * 0.7, 0, u * 0.9);
      ctx.bezierCurveTo(-u * 0.7, u * 0.7, -u * 0.9, -u * 0.1, 0, -u);
      ctx.fill();
      break;
    }
    case 'needle': {
      ctx.beginPath(); ctx.moveTo(0, -u); ctx.lineTo(0, u); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -u * 0.6, u * 0.25, 0, Math.PI * 2); ctx.stroke();
      break;
    }
    case 'heart': {
      ctx.beginPath();
      ctx.moveTo(0, u * 0.8);
      ctx.bezierCurveTo(-u, 0, -u * 0.7, -u, 0, -u * 0.3);
      ctx.bezierCurveTo(u * 0.7, -u, u, 0, 0, u * 0.8);
      ctx.fill();
      break;
    }
    case 'eye': {
      ctx.beginPath(); ctx.ellipse(0, 0, u, u * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, u * 0.35, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'whet': {
      ctx.save(); ctx.rotate(0.5);
      ctx.fillRect(-u * 0.7, -u * 0.35, u * 1.4, u * 0.7);
      ctx.restore();
      break;
    }
    case 'veil': {
      ctx.beginPath(); ctx.arc(-u * 0.4, 0, u * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(u * 0.3, -u * 0.2, u * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(u * 0.4, u * 0.3, u * 0.45, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'coin': {
      ctx.beginPath(); ctx.arc(0, 0, u * 0.85, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.ink;
      text(ctx, 'G', 0, 1, s * 0.55, P.ink, 'center', '700');
      break;
    }
    case 'brand': {
      ctx.beginPath(); ctx.moveTo(0, -u); ctx.lineTo(u * 0.5, u * 0.6); ctx.lineTo(-u * 0.5, u * 0.6); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -u * 0.4); ctx.lineTo(0, u * 0.3); ctx.stroke();
      break;
    }
    case 'banner': {
      ctx.beginPath(); ctx.moveTo(-u * 0.7, -u); ctx.lineTo(u * 0.7, -u); ctx.lineTo(u * 0.7, u * 0.7); ctx.lineTo(0, u * 0.2); ctx.lineTo(-u * 0.7, u * 0.7); ctx.closePath(); ctx.fill();
      break;
    }
    case 'aegis': {
      ctx.beginPath(); ctx.arc(0, 0, u * 0.9, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, u * 0.45, 0, Math.PI * 2); ctx.fill();
      break;
    }
    default: {
      ctx.beginPath(); ctx.arc(0, 0, u * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawEnemyFigure(ctx, art, cx, cy, s, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  const u = s / 2;
  if (art === 'imp') {
    ctx.beginPath(); ctx.moveTo(-u * 0.6, -u * 0.4); ctx.lineTo(-u * 0.9, -u); ctx.lineTo(-u * 0.2, -u * 0.6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(u * 0.6, -u * 0.4); ctx.lineTo(u * 0.9, -u); ctx.lineTo(u * 0.2, -u * 0.6); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, u * 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, u * 0.9, u * 0.5, 0, Math.PI); ctx.fill();
  } else if (art === 'hound') {
    ctx.beginPath(); ctx.ellipse(0, u * 0.2, u * 0.9, u * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(u * 0.7, -u * 0.4, u * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(u * 0.45, -u * 0.8); ctx.lineTo(u * 0.55, -u * 1.2); ctx.lineTo(u * 0.85, -u * 0.75); ctx.fill();
    ctx.beginPath(); ctx.moveTo(u * 1.05, -u * 0.3); ctx.lineTo(u * 1.5, -u * 0.1); ctx.lineTo(u * 1.05, 0); ctx.fill();
  } else if (art === 'knight') {
    ctx.fillRect(-u * 0.7, -u * 0.9, u * 1.4, u * 1.1);
    ctx.beginPath(); ctx.arc(0, -u * 0.9, u * 0.55, Math.PI, 0); ctx.fill();
    ctx.fillRect(-u * 0.95, -u * 0.2, u * 0.25, u * 1.1);
    ctx.beginPath(); ctx.moveTo(u * 0.95, -u * 0.9); ctx.lineTo(u * 0.95, u * 0.9); ctx.stroke();
    ctx.lineWidth = u * 0.18;
  } else if (art === 'wisp') {
    ctx.beginPath(); ctx.arc(0, 0, u * 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-u * 0.5, u * 0.4); ctx.quadraticCurveTo(0, u * 1.1, u * 0.5, u * 0.4); ctx.closePath(); ctx.fill();
  } else if (art === 'brute') {
    ctx.beginPath(); ctx.arc(0, 0, u * 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-u * 1.05, -u * 0.3, u * 0.45, u * 1.2);
    ctx.fillRect(u * 0.6, -u * 0.3, u * 0.45, u * 1.2);
    ctx.beginPath(); ctx.moveTo(-u * 0.5, -u * 0.7); ctx.lineTo(-u * 0.8, -u * 1.2); ctx.lineTo(-u * 0.1, -u * 0.85); ctx.fill();
    ctx.beginPath(); ctx.moveTo(u * 0.5, -u * 0.7); ctx.lineTo(u * 0.8, -u * 1.2); ctx.lineTo(u * 0.1, -u * 0.85); ctx.fill();
  } else { // warden
    ctx.beginPath(); ctx.arc(0, 0, u * 0.85, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -u * 0.2, u * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = P.gold; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-u * 0.9, -u * 0.7); ctx.lineTo(-u * 1.2, -u * 1.3); ctx.lineTo(-u * 0.4, -u * 0.9); ctx.fill();
    ctx.beginPath(); ctx.moveTo(u * 0.9, -u * 0.7); ctx.lineTo(u * 1.2, -u * 1.3); ctx.lineTo(u * 0.4, -u * 0.9); ctx.fill();
    ctx.fillStyle = color;
    ctx.fillRect(-u * 0.3, u * 0.8, u * 0.6, u * 0.7);
  }
  // Eyes, always watching.
  ctx.fillStyle = '#fff2cf';
  ctx.beginPath(); ctx.arc(-u * 0.28, -u * 0.1, u * 0.11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(u * 0.28, -u * 0.1, u * 0.11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---- layout: where things sit, shared with hit-testing ----

export function handLayout(state) {
  const hand = state.combat?.hand ?? [];
  const n = hand.length;
  const cw = 138, ch = 196, gap = 10;
  const total = n * cw + (n - 1) * gap;
  const x0 = (W - total) / 2;
  const y = H - ch - 18;
  return hand.map((card, i) => ({
    card,
    x: x0 + i * (cw + gap),
    y: card.uid === state.combat?.selected ? y - 26 : y,
    w: cw,
    h: ch,
  }));
}

export function enemyLayout(state) {
  const enemies = (state.combat?.enemies ?? []).filter((e) => e.alive);
  const n = enemies.length;
  const size = 120;
  const gap = 90;
  const total = n * size + (n - 1) * gap;
  const x0 = (W - total) / 2;
  return enemies.map((enemy, i) => ({
    enemy,
    x: x0 + i * (size + gap),
    y: 150,
    w: size,
    h: size + 46,
  }));
}

function mapLayout(state) {
  const map = state.map;
  const cols = map.columns.length;
  const x0 = 240;
  const x1 = W - 240;
  const stepX = cols > 1 ? (x1 - x0) / (cols - 1) : 0;
  const positions = new Map();
  map.columns.forEach((col, ci) => {
    col.forEach((node) => {
      const rows = col.length;
      const y = rows === 1 ? H / 2 : 170 + node.row * ((H - 340) / (rows - 1));
      positions.set(node.uid, { x: x0 + ci * stepX, y, node });
    });
  });
  return positions;
}

export function hitRegions(state) {
  const regions = [];
  const add = (id, x, y, w, h, data = {}) => regions.push({ id, x, y, w, h, ...data });
  if (state.screen === 'title') {
    add('start', W / 2 - 130, 470, 260, 58);
    add('howto', W / 2 - 130, 540, 260, 44);
    return regions;
  }
  if (state.screen === 'map') {
    for (const { x, y, node } of mapLayout(state).values()) {
      if (node.available && !node.cleared) add('node', x - 34, y - 34, 68, 68, { node });
    }
    add('deck', 20, 14, 120, 40);
    return regions;
  }
  if (state.screen === 'combat') {
    for (const slot of handLayout(state)) add('card', slot.x, slot.y, slot.w, slot.h, { card: slot.card });
    for (const slot of enemyLayout(state)) add('enemy', slot.x, slot.y, slot.w, slot.h, { enemy: slot.enemy });
    add('endturn', W - 190, H - 96, 160, 52);
    add('deck', 20, 14, 120, 40);
    add('discard', W - 140, 14, 120, 40);
    return regions;
  }
  if (state.screen === 'reward') {
    state.reward.choices.forEach((card, i) => {
      const cw = 170, ch = 240;
      const total = 3 * cw + 2 * 30;
      const x = (W - total) / 2 + i * (cw + 30);
      add('reward-card', x, 210, cw, ch, { card });
    });
    add('reward-skip', W / 2 - 90, 500, 180, 48);
    return regions;
  }
  if (state.screen === 'rest') {
    add('rest-heal', W / 2 - 260, 330, 240, 90);
    add('rest-upgrade', W / 2 + 20, 330, 240, 90);
    add('rest-leave', W / 2 - 90, 460, 180, 48);
    return regions;
  }
  if (state.screen === 'treasure') {
    add('treasure-take', W / 2 - 110, 420, 220, 56);
    return regions;
  }
  if (state.screen === 'victory' || state.screen === 'defeat') {
    add('again', W / 2 - 130, 500, 260, 56);
    add('menu', W / 2 - 130, 570, 260, 44);
    return regions;
  }
  if (state.screen === 'deckview') {
    add('deck-close', W / 2 - 90, H - 70, 180, 48);
    return regions;
  }
  return regions;
}

// ---- drawing ----

function drawCardFace(ctx, card, x, y, w, h, opts = {}) {
  const selected = !!opts.selected;
  const disabled = !!opts.disabled;
  ctx.save();
  if (selected) { ctx.shadowColor = P.gold; ctx.shadowBlur = 22; }
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = P.cardBg;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = selected ? 3 : 2;
  ctx.strokeStyle = selected ? P.gold : P.cardLine;
  ctx.stroke();
  if (disabled) { ctx.fillStyle = '#241a1088'; ctx.fill(); }

  // Cost orb.
  ctx.beginPath(); ctx.arc(x + 24, y + 24, 17, 0, Math.PI * 2);
  ctx.fillStyle = P.energy; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#1d5a66'; ctx.stroke();
  text(ctx, String(card.cost), x + 24, y + 25, 20, '#ffffff', 'center', '700');

  // Name.
  text(ctx, card.name, x + w / 2, y + 26, 15, P.ink, 'center', '700');
  ctx.strokeStyle = P.cardLine; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 14, y + 46); ctx.lineTo(x + w - 14, y + 46); ctx.stroke();

  // Art.
  drawArt(ctx, card.art, x + w / 2, y + 92, 52, card.type === 'attack' ? P.ember : card.type === 'power' ? P.goldDim : P.block);

  // Rules text.
  wrapText(ctx, card.text, x + w / 2, y + h - 48, w - 22, 13, P.ink, 17);

  // Type line.
  text(ctx, card.type.toUpperCase(), x + w / 2, y + h - 14, 11, P.faint, 'center', '700');
  if (card.upgraded) text(ctx, '+', x + w - 16, y + 16, 18, P.goldDim, 'center', '700');
  ctx.restore();
}

function drawEnemy(ctx, slot, time) {
  const { enemy, x, y, w } = slot;
  const cx = x + w / 2;
  const cy = y + 58;
  const shakeX = enemy.shake > 0 ? Math.sin(time * 40) * 4 * enemy.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  if (enemy.flash > 0) {
    ctx.globalAlpha = 0.55 + 0.45 * Math.sin(enemy.flash * 20);
  }
  // Intent bubble.
  const intent = enemy.intent;
  if (intent) {
    roundRect(ctx, cx - 52, y - 46, 104, 30, 15);
    ctx.fillStyle = '#f2e3c6';
    ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = P.ember; ctx.stroke();
    text(ctx, intent.text, cx, y - 30, 13, P.ink, 'center', '700');
  }
  // Body.
  ctx.beginPath(); ctx.arc(cx, cy, 58, 0, Math.PI * 2);
  ctx.fillStyle = P.enemyBg; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = enemy.boss ? P.gold : P.panelLine; ctx.stroke();
  drawEnemyFigure(ctx, enemy.art, cx, cy, 84, enemy.boss ? P.gold : P.emberSoft);
  // Name and HP.
  text(ctx, enemy.name, cx, y + 128, 15, P.parchment, 'center', '700');
  bar(ctx, cx - 52, y + 142, 104, 12, enemy.hp / enemy.maxHp, P.hp);
  text(ctx, `${enemy.hp} / ${enemy.maxHp}`, cx, y + 148, 10, '#ffffff', 'center', '700');
  // Block and statuses.
  let statusY = y + 164;
  if (enemy.block > 0) {
    text(ctx, `Block ${enemy.block}`, cx, statusY, 12, P.block, 'center', '700');
    statusY += 18;
  }
  const parts = [];
  if (enemy.strength > 0) parts.push(`Str +${enemy.strength}`);
  if (enemy.weak > 0) parts.push(`Weak ${enemy.weak}`);
  if (enemy.vuln > 0) parts.push(`Vuln ${enemy.vuln}`);
  if (parts.length) text(ctx, parts.join('  ·  '), cx, statusY, 12, P.muted, 'center', '600');
  ctx.restore();
}

function drawPlayerPanel(ctx, state) {
  const run = state.run;
  const x = 24, y = H - 210;
  // Player figure.
  ctx.beginPath(); ctx.arc(x + 52, y + 52, 48, 0, Math.PI * 2);
  ctx.fillStyle = P.panel; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = P.gold; ctx.stroke();
  drawArt(ctx, 'coin', x + 52, y + 52, 56, P.gold);
  text(ctx, 'You', x + 52, y + 116, 14, P.parchment, 'center', '700');
  bar(ctx, x + 4, y + 132, 150, 14, run.hp / run.maxHp, P.hp);
  text(ctx, `${run.hp} / ${run.maxHp} HP`, x + 79, y + 139, 11, '#ffffff', 'center', '700');
  let sy = y + 158;
  if (run.block > 0) { text(ctx, `Block ${run.block}`, x + 79, sy, 12, P.block, 'center', '700'); sy += 18; }
  const parts = [];
  if (run.strength > 0) parts.push(`Str +${run.strength}`);
  if (run.vuln > 0) parts.push(`Vuln ${run.vuln}`);
  if (run.rally) parts.push('Rally');
  if (run.aegis) parts.push('Aegis');
  if (parts.length) text(ctx, parts.join('  ·  '), x + 79, sy, 12, P.muted, 'center', '600');
}

function drawTopBar(ctx, state) {
  const run = state.run;
  ctx.fillStyle = '#00000055';
  ctx.fillRect(0, 0, W, 64);
  // Deck button (hit region 'deck' at 20,14,120,40).
  roundRect(ctx, 20, 14, 120, 36, 9);
  ctx.fillStyle = P.panel; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = P.panelLine; ctx.stroke();
  text(ctx, 'Deck (D)', 80, 33, 14, P.parchment, 'center', '700');
  text(ctx, `HP ${run.hp}/${run.maxHp}`, 200, 32, 17, P.hp, 'left', '700');
  text(ctx, `${run.gold} gold`, 330, 32, 17, P.gold, 'left', '700');
  text(ctx, `Floor ${Math.max(1, state.map.column + 1)} · Rooms ${state.run.roomsCleared}`, 480, 32, 15, P.muted, 'left', '600');
  if (run.relics.length) {
    text(ctx, `Relics: ${run.relics.map((r) => r.name).join(', ')}`, 700, 32, 14, P.goldDim, 'left', '600');
  }
  text(ctx, state.muted ? 'M: sound off' : 'M: sound on', W - 24, 32, 13, P.faint, 'right', '600');
}

function drawEnergy(ctx, state) {
  const c = state.combat;
  const cx = 210, cy = H - 78;
  ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fillStyle = P.energy; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#1d5a66'; ctx.stroke();
  text(ctx, `${c.energy}`, cx, cy + 1, 30, '#ffffff', 'center', '700');
  text(ctx, 'energy', cx, cy + 52, 11, P.muted, 'center', '600');
}

function drawPiles(ctx, state) {
  const c = state.combat;
  text(ctx, `Draw pile: ${c.drawPile.length}`, 24, 84, 13, P.muted, 'left', '600');
  text(ctx, `Discard: ${c.discardPile.length}`, W - 24, 84, 13, P.muted, 'right', '600');
}

function drawLog(ctx, state) {
  const log = state.combat?.log ?? [];
  const lines = log.slice(-3);
  lines.forEach((line, i) => {
    text(ctx, line, 24, 108 + i * 20, 13, P.muted, 'left', '500');
  });
}

function drawDamageNumbers(ctx, state) {
  const now = state.time;
  for (const dn of state.combat?.damageNumbers ?? []) {
    const age = now - dn.born;
    if (age > 900) continue;
    const alpha = 1 - age / 900;
    const y = dn.y - age * 0.05;
    ctx.save();
    ctx.globalAlpha = alpha;
    text(ctx, dn.text, dn.x, y, 24, dn.color, 'center', '800');
    ctx.restore();
  }
}

function drawTitle(ctx, state) {
  const cx = W / 2;
  // Ember glow behind the title.
  const grad = ctx.createRadialGradient(cx, 210, 40, cx, 210, 420);
  grad.addColorStop(0, '#e8b64c33');
  grad.addColorStop(1, '#17120e00');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  drawArt(ctx, 'coin', cx, 170, 110, P.gold);
  text(ctx, 'Giltspire', cx, 300, 72, P.gold, 'center', '800');
  text(ctx, 'a roguelike deckbuilder', cx, 352, 22, P.parchment, 'center', '500');
  text(ctx, 'Climb the spire. Spend your cards well. The Warden waits at the top.', cx, 396, 16, P.muted, 'center', '500');
  // Start button.
  roundRect(ctx, cx - 130, 470, 260, 58, 12);
  ctx.fillStyle = P.gold; ctx.fill();
  text(ctx, 'Begin the climb', cx, 500, 20, P.ink, 'center', '700');
  roundRect(ctx, cx - 130, 540, 260, 44, 12);
  ctx.fillStyle = P.panel; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = P.panelLine; ctx.stroke();
  text(ctx, state.showHow ? 'Hide how to play ▲' : 'How to play ▼', cx, 563, 15, P.parchment, 'center', '600');
  if (state.showHow) {
    const lines = [
      'Pick a room on the map. Fight with the cards in your hand.',
      'Each card costs energy — you get 3 every turn. Click a card,',
      'then click an enemy to hit it. Guard and skills play at once.',
      'End your turn and the enemies show their intent, then strike.',
      'Win a fight to take a new card. Rest to heal or smith a card.',
      'Beat the Gilt Warden at the top to finish the run.',
      'Keys: 1–7 play cards · Space ends turn · D views deck · M mutes',
    ];
    lines.forEach((l, i) => text(ctx, l, cx, 606 + i * 20, 14, P.muted, 'center', '500'));
  }
  text(ctx, 'v1 · original game · plays offline in this browser', cx, H - 24, 12, P.faint, 'center', '500');
}

function drawMapScreen(ctx, state) {
  const positions = mapLayout(state);
  text(ctx, 'The climb — choose your next room', W / 2, 96, 26, P.parchment, 'center', '700');
  text(ctx, 'Cleared rooms stay lit. The Warden waits at the top.', W / 2, 126, 14, P.muted, 'center', '500');
  // Roads.
  ctx.strokeStyle = P.mapLine;
  ctx.lineWidth = 3;
  for (const { node } of positions.values()) {
    for (const nextUid of node.next) {
      const a = positions.get(node.uid);
      const b = positions.get(nextUid);
      if (!a || !b) continue;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
  // Nodes.
  for (const { x, y, node } of positions.values()) {
    const isCurrent = state.map.current === node.uid;
    const r = node.kind === 'boss' ? 40 : 30;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = node.cleared ? P.goldDim : node.available ? P.gold : P.panel;
    ctx.fill();
    ctx.lineWidth = isCurrent ? 4 : 2;
    ctx.strokeStyle = isCurrent ? P.parchment : P.panelLine;
    ctx.stroke();
    const icon = node.kind === 'combat' ? '⚔' : node.kind === 'elite' ? '☠' : node.kind === 'rest' ? '✦' : node.kind === 'treasure' ? '◆' : '♛';
    text(ctx, icon, x, y - 2, node.kind === 'boss' ? 26 : 20, node.available || node.cleared ? P.ink : P.muted, 'center', '700');
    text(ctx, ROOM_LABEL[node.kind], x, y + r + 16, 13, node.available ? P.parchment : P.muted, 'center', '700');
    if (node.cleared) text(ctx, '✓', x, y - r - 14, 14, P.good, 'center', '700');
  }
  text(ctx, 'Click a glowing room to enter it', W / 2, H - 60, 14, P.muted, 'center', '500');
}

function drawCombat(ctx, state, time) {
  drawTopBar(ctx, state);
  drawPiles(ctx, state);
  drawLog(ctx, state);
  for (const slot of enemyLayout(state)) drawEnemy(ctx, slot, time);
  drawPlayerPanel(ctx, state);
  drawEnergy(ctx, state);
  // Hand.
  for (const slot of handLayout(state)) {
    const disabled = state.combat.phase !== 'player' || slot.card.cost > state.combat.energy;
    drawCardFace(ctx, slot.card, slot.x, slot.y, slot.w, slot.h, {
      selected: slot.card.uid === state.combat.selected,
      disabled,
    });
  }
  // End turn.
  const endEnabled = state.combat.phase === 'player';
  roundRect(ctx, W - 190, H - 96, 160, 52, 12);
  ctx.fillStyle = endEnabled ? P.ember : P.panel;
  ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = endEnabled ? '#a83a1f' : P.panelLine; ctx.stroke();
  text(ctx, 'End Turn', W - 110, H - 69, 18, endEnabled ? '#ffffff' : P.muted, 'center', '700');
  // Target hint.
  if (state.combat.selected) {
    const card = state.combat.hand.find((c) => c.uid === state.combat.selected);
    if (card && needsTarget(card)) {
      text(ctx, `Choose a target for ${card.name} — click an enemy, or click the card again to cancel`, W / 2, H - 232, 14, P.gold, 'center', '600');
    }
  }
  drawDamageNumbers(ctx, state);
}

function drawReward(ctx, state) {
  drawTopBar(ctx, state);
  text(ctx, 'Victory! Choose a card for your deck', W / 2, 120, 26, P.parchment, 'center', '700');
  text(ctx, `+${state.reward.gold} gold from the fallen`, W / 2, 154, 16, P.gold, 'center', '600');
  state.reward.choices.forEach((card, i) => {
    const cw = 170, ch = 240;
    const total = 3 * cw + 2 * 30;
    const x = (W - total) / 2 + i * (cw + 30);
    const hover = state.hover?.id === 'reward-card' && state.hover.card?.uid === card.uid;
    drawCardFace(ctx, card, x, 210, cw, ch, { selected: hover });
  });
  roundRect(ctx, W / 2 - 90, 500, 180, 48, 12);
  ctx.fillStyle = P.panel; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = P.panelLine; ctx.stroke();
  text(ctx, 'Skip', W / 2, 525, 16, P.parchment, 'center', '600');
}

function drawRest(ctx, state) {
  drawTopBar(ctx, state);
  text(ctx, 'A quiet landing — catch your breath', W / 2, 150, 26, P.parchment, 'center', '700');
  text(ctx, 'Choose one. The spire does not wait long.', W / 2, 184, 15, P.muted, 'center', '500');
  const heal = { x: W / 2 - 260, y: 330, w: 240, h: 90 };
  const smith = { x: W / 2 + 20, y: 330, w: 240, h: 90 };
  for (const [box, title, sub] of [[heal, 'Rest', `Heal ${CONFIG.restHeal} HP`], [smith, 'Smith a card', 'Upgrade a random card']]) {
    roundRect(ctx, box.x, box.y, box.w, box.h, 12);
    ctx.fillStyle = P.panel; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = P.goldDim; ctx.stroke();
    text(ctx, title, box.x + box.w / 2, box.y + 32, 19, P.parchment, 'center', '700');
    text(ctx, sub, box.x + box.w / 2, box.y + 62, 14, P.muted, 'center', '500');
  }
  roundRect(ctx, W / 2 - 90, 460, 180, 48, 12);
  ctx.fillStyle = P.panel; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = P.panelLine; ctx.stroke();
  text(ctx, 'Move on', W / 2, 485, 16, P.parchment, 'center', '600');
  if (state.restDone) text(ctx, state.restDone, W / 2, 540, 15, P.good, 'center', '600');
}

function drawTreasure(ctx, state) {
  drawTopBar(ctx, state);
  text(ctx, 'A gilded cache!', W / 2, 150, 26, P.parchment, 'center', '700');
  drawArt(ctx, 'coin', W / 2, 250, 90, P.gold);
  text(ctx, `You found ${state.treasure.gold} gold — and a relic:`, W / 2, 320, 17, P.parchment, 'center', '600');
  text(ctx, state.treasure.relic.name, W / 2, 356, 20, P.gold, 'center', '700');
  wrapText(ctx, state.treasure.relic.text, W / 2, 392, 500, 14, P.muted);
  roundRect(ctx, W / 2 - 110, 420, 220, 56, 12);
  ctx.fillStyle = P.gold; ctx.fill();
  text(ctx, 'Take it', W / 2, 449, 19, P.ink, 'center', '700');
}

function drawEnd(ctx, state) {
  const won = state.screen === 'victory';
  const cx = W / 2;
  text(ctx, won ? 'The Spire is yours' : 'The Spire claims you', cx, 150, 40, won ? P.gold : P.ember, 'center', '800');
  text(ctx, won
    ? 'The Gilt Warden falls. Your name is struck into the spire in gold.'
    : 'Your deck scatters down the stairs. The climb will be there tomorrow.', cx, 200, 16, P.parchment, 'center', '500');
  const rows = [
    ['Rooms cleared', String(state.run.roomsCleared)],
    ['Cards played', String(state.run.cardsPlayed)],
    ['Foes felled', String(state.run.kills)],
    ['Gold gathered', String(state.run.goldEarned)],
    ['Deck size', String(state.run.deck.length)],
  ];
  rows.forEach(([label, value], i) => {
    const y = 270 + i * 34;
    text(ctx, label, cx - 40, y, 16, P.muted, 'right', '600');
    text(ctx, value, cx + 40, y, 16, P.parchment, 'left', '700');
  });
  roundRect(ctx, cx - 130, 500, 260, 56, 12);
  ctx.fillStyle = P.gold; ctx.fill();
  text(ctx, 'Climb again', cx, 529, 19, P.ink, 'center', '700');
  roundRect(ctx, cx - 130, 570, 260, 44, 12);
  ctx.fillStyle = P.panel; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = P.panelLine; ctx.stroke();
  text(ctx, 'Back to title', cx, 593, 15, P.parchment, 'center', '600');
}

function drawDeckView(ctx, state) {
  ctx.fillStyle = '#17120ef2';
  ctx.fillRect(0, 0, W, H);
  text(ctx, `Your deck — ${state.run.deck.length} cards`, W / 2, 60, 26, P.parchment, 'center', '700');
  const cw = 138, ch = 196, gap = 12;
  const perRow = 7;
  state.run.deck.forEach((card, i) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const rowCount = Math.min(perRow, state.run.deck.length - row * perRow);
    const total = rowCount * cw + (rowCount - 1) * gap;
    const x = (W - total) / 2 + col * (cw + gap);
    const y = 100 + row * (ch + 16);
    drawCardFace(ctx, card, x, y, cw, ch, {});
  });
  roundRect(ctx, W / 2 - 90, H - 70, 180, 48, 12);
  ctx.fillStyle = P.gold; ctx.fill();
  text(ctx, 'Close', W / 2, H - 45, 16, P.ink, 'center', '700');
}

export function needsTarget(card) {
  return (card.dmg > 0 && !card.splash) || card.weak > 0 || card.vuln > 0;
}

export function render(ctx, state, time) {
  ctx.clearRect(0, 0, W, H);
  // Backdrop.
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, P.bg2);
  grad.addColorStop(1, P.bg);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  switch (state.screen) {
    case 'title': drawTitle(ctx, state); break;
    case 'map': drawTopBar(ctx, state); drawMapScreen(ctx, state); break;
    case 'combat': drawCombat(ctx, state, time); break;
    case 'reward': drawReward(ctx, state); break;
    case 'rest': drawRest(ctx, state); break;
    case 'treasure': drawTreasure(ctx, state); break;
    case 'victory': case 'defeat': drawEnd(ctx, state); break;
    default: break;
  }
  if (state.deckOpen) drawDeckView(ctx, state);
}
