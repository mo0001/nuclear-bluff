import {
  ROLES,
  SOUND_KMPS,
  THERMOCLINE_M,
  dist,
  rockBlocks,
  seabedAt,
} from "./map.js";

const STEALTH_RANGE = 0.7;

export function roleOf(boat) {
  return ROLES[boat.role] || ROLES.balanced;
}

export function isStealth(boat) {
  return !boat.sunk && boat.speed === 0 && boat.sonarMode === "passive" && roleOf(boat).quiet;
}

export function acousticMask(listener, target) {
  if (rockBlocks(listener.x, listener.y, target.x, target.y)) return 0.12;
  let mask = 1;
  if ((listener.depth - THERMOCLINE_M) * (target.depth - THERMOCLINE_M) < 0) mask *= 0.38;
  if (target.depth >= seabedAt(target.x, target.y) - 26) mask *= 0.22;
  return mask;
}

export function activeStrength(listener, target) {
  const range = dist(listener.x, listener.y, target.x, target.y);
  const reach = roleOf(listener).active;
  if (range > reach || range < 0.02) return 0;
  let strength = 1.15 / (0.42 + range * range * 0.08);
  strength *= acousticMask(listener, target);
  if (target.speed === 0) strength *= 0.72;
  return strength;
}

export function passiveLoudness(listener, target) {
  const range = dist(listener.x, listener.y, target.x, target.y);
  const reach = roleOf(listener).passive;
  if (range > reach || range < 0.02) return 0;
  let loud = target.speed === 0 ? 0.16 : 0.42 + Math.abs(target.speed) / 22;
  if (target.sonarMode === "active") loud += 0.55;
  if (target.action === "launch" || target.action === "fire") loud += 0.35;
  loud /= 0.34 + range * range * 0.28;
  loud *= acousticMask(listener, target);
  return loud;
}

export function echoDelay(listener, target) {
  return (2 * dist(listener.x, listener.y, target.x, target.y)) / SOUND_KMPS;
}

export function detectContact(listener, target, now) {
  if (!listener || !target || target.sunk || listener.id === target.id) return null;
  const range = dist(listener.x, listener.y, target.x, target.y);
  const bearing = (Math.atan2(target.x - listener.x, target.y - listener.y) * 180) / Math.PI;

  if (isStealth(target) && range > STEALTH_RANGE) return null;
  if (isStealth(target) && range <= STEALTH_RANGE) {
    return picture(target, range, bearing, 0.2, "faint");
  }

  if (listener.sonarMode === "active" && listener.pingAt) {
    const age = now - listener.pingAt;
    const strength = activeStrength(listener, target);
    if (strength >= 0.16 && age >= echoDelay(listener, target) && age <= 7.5) {
      return picture(target, range, bearing, strength, strength >= 0.42 ? "clear" : "medium");
    }
  }

  const loud = passiveLoudness(listener, target);
  if (loud >= 0.16) {
    return picture(target, range, bearing, loud, loud >= 0.42 ? "medium" : "bearing");
  }
  return null;
}

function picture(target, range, bearing, strength, quality) {
  const noisy = quality === "bearing" || quality === "faint";
  const jitter = noisy ? 0.18 : quality === "medium" ? 0.06 : 0;
  return {
    id: target.id,
    team: target.team,
    kind: target.bot ? "hostile" : "contact",
    quality,
    strength: Number(strength.toFixed(3)),
    range: Number(range.toFixed(2)),
    bearing: Number((((bearing % 360) + 360) % 360).toFixed(1)),
    x: Number((target.x + (noisy ? Math.sin(target.heading) * jitter : 0)).toFixed(3)),
    y: Number((target.y + (noisy ? Math.cos(target.heading) * jitter : 0)).toFixed(3)),
    depthBand: target.depth < THERMOCLINE_M ? "above layer" : "below layer",
    depth: quality === "clear" ? Math.round(target.depth) : null,
    role: quality === "clear" ? target.role : null,
    action: quality === "clear" ? target.action : target.speed > 0 ? "underway" : "quiet",
  };
}

export function detectTorpedo(listener, torpedo) {
  if (torpedo.ownerId === listener.id) {
    return {
      id: torpedo.id,
      own: true,
      x: torpedo.x,
      y: torpedo.y,
      heading: torpedo.heading,
      depth: torpedo.depth,
    };
  }
  const range = dist(listener.x, listener.y, torpedo.x, torpedo.y);
  if (range > Math.max(roleOf(listener).passive, 2.4)) return null;
  if (acousticMask(listener, torpedo) < 0.2 && range > 1.1) return null;
  return {
    id: torpedo.id,
    own: false,
    x: torpedo.x,
    y: torpedo.y,
    heading: torpedo.heading,
    depth: Math.round(torpedo.depth),
    range: Number(range.toFixed(2)),
  };
}

export function detectMine(listener, mine) {
  if (mine.ownerId === listener.id) {
    return { id: mine.id, own: true, x: mine.x, y: mine.y };
  }
  const range = dist(listener.x, listener.y, mine.x, mine.y);
  if (range > 1.3) return null;
  return { id: mine.id, own: false, x: mine.x, y: mine.y, range: Number(range.toFixed(2)) };
}
