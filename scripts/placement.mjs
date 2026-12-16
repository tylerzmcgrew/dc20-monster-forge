/**
 * Finding room for tokens on the current scene.
 */

/** Grid cells (as "x,y") taken by tokens on the current scene. */
function takenCells() {
  const size = canvas.grid.size;
  const taken = new Set();
  for ( const t of canvas.tokens.placeables ) {
    const x0 = Math.round(t.document.x / size), y0 = Math.round(t.document.y / size);
    const w = Math.max(1, Math.round(t.document.width)), h = Math.max(1, Math.round(t.document.height));
    for ( let dx = 0; dx < w; dx++ ) for ( let dy = 0; dy < h; dy++ ) taken.add(`${x0 + dx},${y0 + dy}`);
  }
  return taken;
}

/**
 * Free grid spaces in rings around a rectangle of cells, nearest first.
 * @param {object} o
 * @param {number} o.cx, o.cy     top-left cell of the rectangle
 * @param {number} [o.w=1], [o.h=1]  its size in cells (the rectangle itself is never used)
 * @param {number} o.range        how many rings out to look
 * @param {number} o.needed       how many spaces
 * @param {object} [o.from]       a point; spaces on the far side of a wall from it are skipped
 * @param {boolean} [o.includeCenter=false]  also use the rectangle's own cells
 * @returns {{x: number, y: number}[]}  top-left corners in scene pixels
 */
export function freeSpaces({ cx, cy, w = 1, h = 1, range, needed, from, includeCenter = false }) {
  const size = canvas.grid.size;
  const taken = takenCells();
  const spots = [];
  const tryCell = (x, y) => {
    if ( taken.has(`${x},${y}`) ) return;
    const px = x * size, py = y * size;
    const r = canvas.dimensions.sceneRect;
    if ( px < r.x || py < r.y || px + size > r.x + r.width || py + size > r.y + r.height ) return;
    if ( from ) {
      const to = { x: px + size / 2, y: py + size / 2 };
      if ( CONFIG.Canvas.polygonBackends.move.testCollision(from, to, { type: "move", mode: "any" }) ) return;
    }
    taken.add(`${x},${y}`);
    spots.push({ x: px, y: py });
  };
  if ( includeCenter ) {
    for ( let x = cx; x < cx + w && spots.length < needed; x++ ) for ( let y = cy; y < cy + h && spots.length < needed; y++ ) tryCell(x, y);
  }
  else for ( let dx = 0; dx < w; dx++ ) for ( let dy = 0; dy < h; dy++ ) taken.add(`${cx + dx},${cy + dy}`);
  for ( let ring = 1; ring <= range && spots.length < needed; ring++ ) {
    for ( let x = cx - ring; x < cx + w + ring && spots.length < needed; x++ ) {
      for ( let y = cy - ring; y < cy + h + ring && spots.length < needed; y++ ) {
        const onRing = (x === cx - ring) || (x === cx + w + ring - 1) || (y === cy - ring) || (y === cy + h + ring - 1);
        if ( onRing ) tryCell(x, y);
      }
    }
  }
  return spots;
}

/**
 * Puts tokens for monsters on the current scene, around the middle of the view, without stacking them.
 * @param {{actor: Actor, count: number}[]} groups
 * @returns {Promise<TokenDocument[]>}
 */
export async function placeTokens(groups, { hidden = false } = {}) {
  if ( !canvas.scene ) {
    ui.notifications.warn("Open a scene first to place the tokens.");
    return [];
  }
  const size = canvas.grid.size;
  const center = canvas.stage.pivot;
  const cx = Math.floor(center.x / size), cy = Math.floor(center.y / size);
  const needed = groups.reduce((s, g) => s + g.count, 0);
  const spots = freeSpaces({ cx, cy, range: 12, needed, from: { x: center.x, y: center.y }, includeCenter: true });
  if ( spots.length < needed ) ui.notifications.warn(`Only found room for ${spots.length} of ${needed} tokens.`);
  const docs = [];
  let i = 0;
  for ( const { actor, count } of groups ) {
    for ( let n = 0; n < count && i < spots.length; n++, i++ ) {
      const td = await actor.getTokenDocument({ ...spots[i], hidden });
      docs.push(td.toObject());
    }
  }
  return docs.length ? canvas.scene.createEmbeddedDocuments("Token", docs) : [];
}
