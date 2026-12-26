export const MAP_NAME = "Atlantic Gate";

export const PATROL_X = 5.2;
export const US_SHORE_Y = -6.6;
export const SOVIET_SHORE_Y = 6.6;
export const US_TERRITORIAL_Y = -4.24;
export const SOVIET_TERRITORIAL_Y = 4.24;
export const NUKE_RANGE_KM = 4.7;
export const NUKE_RANGE_NMI = 100;
export const THERMOCLINE_M = 78;
export const SOUND_KMPS = 3.4;

export const HOMES = {
  us: { x: 0, y: -5.45, r: 0.5 },
  soviet: { x: 0, y: 5.45, r: 0.5 },
};

export const SPAWNS = {
  us: { x: 0, y: -5.15, heading: 0, depth: 120 },
  soviet: { x: 0, y: 5.15, heading: 180, depth: 120 },
};

export const BANKS = [
  { id: "sable", name: "Sable Bank", x: -3.2, y: -4.8, r: 0.9 },
  { id: "azores", name: "Azores Bank", x: -2.4, y: 0.4, r: 1.1 },
  { id: "charlie", name: "Charlie Bank", x: 3.0, y: 4.6, r: 0.85 },
  { id: "islet", name: "Ridge Islet", x: 0.4, y: 0.5, r: 0.18, solid: true },
];

export const ROCKS = [
  { x: 0.2, y: -1.6, r: 0.3 },
  { x: 0.6, y: -0.2, r: 0.34 },
  { x: 0.1, y: 1.1, r: 0.32 },
  { x: 0.8, y: 2.3, r: 0.28 },
  { x: -2.6, y: 0.9, r: 0.26 },
  { x: -1.8, y: -0.5, r: 0.24 },
  { x: 2.8, y: -1.0, r: 0.22 },
  { x: 2.4, y: 1.6, r: 0.26 },
  { x: -1.4, y: -3.6, r: 0.22 },
  { x: 1.6, y: 3.8, r: 0.24 },
  { x: 0.4, y: 0.5, r: 0.18 },
];

export const VALLEYS = [
  { id: "western", name: "Western Deep", x: -3.6, y: -1.8, r: 0.8 },
  { id: "central", name: "Central Trough", x: -0.8, y: 0.6, r: 0.65 },
  { id: "eastern", name: "Eastern Trench", x: 3.4, y: 0.3, r: 0.9 },
  { id: "shelf", name: "US Shelf Valley", x: -2.2, y: -4.2, r: 0.55 },
  { id: "kola", name: "Kola Approach Valley", x: 1.8, y: 4.0, r: 0.55 },
];

export const LANES = [
  { id: "west", name: "Western", x0: -5.2, x1: -2.2 },
  { id: "central", name: "Central", x0: -1.2, x1: 1.2 },
  { id: "east", name: "Eastern", x0: 2.2, x1: 5.2 },
];

export const ROLES = {
  recon: { id: "recon", name: "SONAR / RECON", torps: 4, mines: 4, active: 10, passive: 6.2, quiet: true },
  attack: { id: "attack", name: "ATTACK", torps: 6, mines: 4, active: 8, passive: 4.5, quiet: true },
  repair: { id: "repair", name: "REPAIR", torps: 4, mines: 5, active: 7.5, passive: 4.8, quiet: false },
  mine: { id: "mine", name: "MINE WARFARE", torps: 4, mines: 8, active: 7, passive: 4.2, quiet: false },
  balanced: { id: "balanced", name: "BALANCED", torps: 5, mines: 6, active: 8.5, passive: 5, quiet: true },
};

export function sovietShoreAt(x) {
  return SOVIET_SHORE_Y + 0.35 + Math.sin(x * 1.7) * 0.25;
}

export function usShoreAt(x) {
  return US_SHORE_Y - 0.35 + Math.cos(x * 1.4) * 0.22;
}

export function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function wrapHeading(deg) {
  return ((deg % 360) + 360) % 360;
}

export function headingTo(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return wrapHeading((Math.atan2(dx, dy) * 180) / Math.PI);
}

export function angleDiff(a, b) {
  let d = wrapHeading(a) - wrapHeading(b);
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

export function enemyShoreDistance(team, y) {
  return team === "us" ? SOVIET_SHORE_Y - y : y - US_SHORE_Y;
}

export function inLaunchBand(team, y) {
  return enemyShoreDistance(team, y) <= NUKE_RANGE_KM;
}

export function zoneName(y) {
  if (y <= US_SHORE_Y) return "US land";
  if (y < US_TERRITORIAL_Y) return "US territory";
  if (y <= SOVIET_TERRITORIAL_Y) return "Contested Atlantic";
  if (y < SOVIET_SHORE_Y) return "Soviet territory";
  return "Soviet land";
}

export function seabedAt(x, y) {
  const north = sovietShoreAt(x) - y;
  const south = y - usShoreAt(x);
  const shore = Math.min(north, south);
  let bed = 188;
  if (shore < 1.15) bed = 46 + shore * 78;
  for (const bank of BANKS) {
    if (dist(x, y, bank.x, bank.y) <= bank.r) bed = Math.min(bed, bank.solid ? 28 : 52);
  }
  for (const valley of VALLEYS) {
    if (dist(x, y, valley.x, valley.y) <= valley.r) bed = Math.max(bed, 246);
  }
  return bed;
}

function segmentHitsCircle(ax, ay, bx, by, cx, cy, r) {
  const abx = bx - ax;
  const aby = by - ay;
  const acx = cx - ax;
  const acy = cy - ay;
  const ab2 = abx * abx + aby * aby || 1;
  const t = clamp((acx * abx + acy * aby) / ab2, 0, 1);
  const px = ax + abx * t;
  const py = ay + aby * t;
  return dist(px, py, cx, cy) <= r;
}

export function rockBlocks(ax, ay, bx, by) {
  return ROCKS.some((rock) => segmentHitsCircle(ax, ay, bx, by, rock.x, rock.y, rock.r));
}

export function rockAt(x, y, pad = 0) {
  return ROCKS.find((rock) => dist(x, y, rock.x, rock.y) <= rock.r + pad) || null;
}

export function publicMap() {
  return {
    name: MAP_NAME,
    patrolX: PATROL_X,
    usShoreY: US_SHORE_Y,
    sovietShoreY: SOVIET_SHORE_Y,
    usTerritorialY: US_TERRITORIAL_Y,
    sovietTerritorialY: SOVIET_TERRITORIAL_Y,
    nukeRangeKm: NUKE_RANGE_KM,
    nukeRangeNmi: NUKE_RANGE_NMI,
    thermoclineM: THERMOCLINE_M,
    homes: HOMES,
    spawns: SPAWNS,
    banks: BANKS,
    rocks: ROCKS,
    valleys: VALLEYS,
    lanes: LANES,
    roles: ROLES,
  };
}
