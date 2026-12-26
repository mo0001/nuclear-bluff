import {
  HOMES,
  NUKE_RANGE_KM,
  PATROL_X,
  ROLES,
  SPAWNS,
  THERMOCLINE_M,
  angleDiff,
  clamp,
  dist,
  enemyShoreDistance,
  headingTo,
  inLaunchBand,
  publicMap,
  rockAt,
  seabedAt,
  sovietShoreAt,
  usShoreAt,
  wrapHeading,
  zoneName,
} from "./map.js";
import { detectContact, detectMine, detectTorpedo, roleOf } from "./sonar.js";

const TICK_MS = 100;
const KNOT_KMPS = 0.0045;
const TORP_KMPS = 0.16;
const TURN_DPS = 16;
const DEPTH_MPS = 8;
const HIT_LIMIT = 3;
const ARM_SECONDS = 5;
const LAUNCH_SECONDS = 4;
const THROTTLE = { rev: -12, stop: 0, slow: 6, std: 12, full: 18 };

let nextRoom = 1;
let nextId = 1;

function uid(prefix) {
  nextId += 1;
  return `${prefix}${nextId}`;
}

function makeBoat({ team, role, bot, socketId }) {
  const spawn = SPAWNS[team];
  const spec = ROLES[role] || ROLES.balanced;
  return {
    id: uid(bot ? "bot" : "p"),
    socketId: socketId || null,
    bot: !!bot,
    team,
    role: spec.id,
    x: spawn.x + (bot ? 0.35 : 0),
    y: spawn.y,
    heading: spawn.heading,
    speed: 6,
    throttle: "slow",
    depth: spawn.depth,
    depthTarget: spawn.depth,
    rudder: 0,
    sonarMode: "passive",
    pingAt: 0,
    pingCool: 0,
    torps: spec.torps,
    mines: spec.mines,
    hits: 0,
    sunk: false,
    action: "underway",
    armed: false,
    arming: 0,
    launching: 0,
    fireCool: 0,
    mineCool: 0,
    lastHeard: null,
  };
}

export function createRoom({ mode, hostSocketId, role }) {
  const code = mode === "solo" ? `SOLO${nextRoom}` : String(1000 + (nextRoom % 9000));
  nextRoom += 1;
  const player = makeBoat({ team: "us", role: role || "balanced", bot: false, socketId: hostSocketId });
  const room = {
    code,
    mode,
    phase: mode === "solo" ? "live" : "lobby",
    reason: "",
    winner: null,
    t: 0,
    boats: [player],
    torpedoes: [],
    mines: [],
    inputs: new Map(),
  };
  if (mode === "solo") {
    room.boats.push(makeBoat({ team: "soviet", role: "balanced", bot: true }));
  }
  return room;
}

export function addHuman(room, socketId, role) {
  if (room.boats.some((b) => !b.bot && b.team === "soviet")) return null;
  const boat = makeBoat({ team: "soviet", role: role || "balanced", bot: false, socketId });
  room.boats = room.boats.filter((b) => !b.bot);
  room.boats.push(boat);
  room.mode = "duel";
  room.phase = "live";
  return boat;
}

export function startWithBot(room) {
  if (room.phase !== "lobby") return;
  if (!room.boats.some((b) => b.team === "soviet")) {
    room.boats.push(makeBoat({ team: "soviet", role: "balanced", bot: true }));
  }
  room.mode = "solo";
  room.phase = "live";
}

function boatBySocket(room, socketId) {
  return room.boats.find((b) => b.socketId === socketId) || null;
}

export function setInput(room, socketId, input) {
  const boat = boatBySocket(room, socketId);
  if (!boat || boat.sunk || room.phase !== "live") return;
  const prev = room.inputs.get(boat.id) || {};
  room.inputs.set(boat.id, {
    rudder: clamp(Number(input.rudder) || 0, -1, 1),
    throttle: THROTTLE[input.throttle] === undefined ? boat.throttle : input.throttle,
    depthTarget: input.depthTarget == null ? boat.depthTarget : clamp(Number(input.depthTarget), 30, 230),
    sonarMode: input.sonarMode === "active" ? "active" : "passive",
    ping: !!(input.ping || prev.ping),
    fire: !!(input.fire || prev.fire),
    mine: !!(input.mine || prev.mine),
    arm: !!(input.arm || prev.arm),
    launch: !!(input.launch || prev.launch),
  });
}

function applyHumanInput(room, boat) {
  const input = room.inputs.get(boat.id);
  if (!input) return;
  boat.rudder = input.rudder;
  boat.throttle = input.throttle;
  boat.depthTarget = input.depthTarget;
  boat.sonarMode = input.sonarMode;
  if (input.ping) tryPing(boat, room.t);
  if (input.fire) tryFire(room, boat);
  if (input.mine) tryMine(room, boat);
  if (input.arm) tryArm(boat);
  if (input.launch) tryLaunch(boat);
  room.inputs.set(boat.id, { ...input, ping: false, fire: false, mine: false, arm: false, launch: false });
}

function tryPing(boat, now) {
  if (boat.sunk || boat.pingCool > 0) return;
  boat.sonarMode = "active";
  boat.pingAt = now;
  boat.pingCool = 3.6;
  boat.action = "ping";
}

function tryFire(room, boat, aim) {
  if (boat.sunk || boat.torps <= 0 || boat.fireCool > 0) return;
  const heading = aim == null ? boat.heading : aim;
  boat.torps -= 1;
  boat.fireCool = 2.4;
  boat.action = "fire";
  room.torpedoes.push({
    id: uid("t"),
    ownerId: boat.id,
    team: boat.team,
    x: boat.x + Math.sin((heading * Math.PI) / 180) * 0.08,
    y: boat.y + Math.cos((heading * Math.PI) / 180) * 0.08,
    heading,
    depth: boat.depth,
    age: 0,
    targetId: boat.lastHeard,
  });
}

function tryMine(room, boat) {
  if (boat.sunk || boat.mines <= 0 || boat.mineCool > 0) return;
  boat.mines -= 1;
  boat.mineCool = 1.6;
  boat.action = "mine";
  room.mines.push({
    id: uid("m"),
    ownerId: boat.id,
    team: boat.team,
    x: boat.x,
    y: boat.y,
    armedIn: 2,
  });
}

function tryArm(boat) {
  if (boat.sunk) return;
  if (!inLaunchBand(boat.team, boat.y)) {
    boat.armed = false;
    boat.arming = 0;
    return;
  }
  if (!boat.armed) boat.arming = Math.max(boat.arming, 0.01);
}

function tryLaunch(boat) {
  if (boat.sunk || !boat.armed || !inLaunchBand(boat.team, boat.y)) return;
  boat.launching = Math.max(boat.launching, 0.01);
  boat.action = "launch";
}

function steerBot(room, bot) {
  const player = room.boats.find((b) => b.team !== bot.team && !b.sunk);
  const heard = player ? detectContact(bot, player, room.t) : null;
  if (heard) bot.lastHeard = player.id;

  let goal = { x: 0.2, y: -3.4 };
  bot.sonarMode = "passive";
  bot.throttle = "std";
  bot.depthTarget = 120;

  if (inLaunchBand(bot.team, bot.y) && (!heard || heard.range > 1.6)) {
    goal = { x: bot.x, y: -4.2 };
    bot.throttle = "slow";
    tryArm(bot);
    if (bot.armed) tryLaunch(bot);
  } else if (heard && heard.range < 3.4) {
    goal = { x: player.x, y: player.y };
    bot.throttle = heard.range < 1.4 ? "slow" : "std";
    if (heard.quality !== "clear" && bot.pingCool <= 0) tryPing(bot, room.t);
    if (heard.range < 2.3 && Math.abs(angleDiff(headingTo(bot, player), bot.heading)) < 28) {
      tryFire(room, bot, headingTo(bot, player));
    }
  } else if (bot.y > 2.2) {
    goal = { x: -0.6, y: 0.4 };
  } else if (bot.y > -1.2) {
    goal = { x: -0.4, y: -2.4 };
  }

  const ahead = {
    x: bot.x + Math.sin((bot.heading * Math.PI) / 180) * 0.45,
    y: bot.y + Math.cos((bot.heading * Math.PI) / 180) * 0.45,
  };
  if (rockAt(ahead.x, ahead.y, 0.08)) goal = { x: bot.x - 0.8, y: bot.y - 0.2 };

  const want = headingTo(bot, goal);
  const diff = angleDiff(want, bot.heading);
  bot.rudder = Math.abs(diff) < 4 ? 0 : diff > 0 ? 1 : -1;
}

function moveBoat(boat, dt) {
  if (boat.sunk) {
    boat.speed = 0;
    boat.action = "sunk";
    return;
  }
  boat.heading = wrapHeading(boat.heading + boat.rudder * TURN_DPS * dt);
  const knots = THROTTLE[boat.throttle] ?? 0;
  boat.speed = knots;
  const km = knots * KNOT_KMPS * dt;
  boat.x += Math.sin((boat.heading * Math.PI) / 180) * km;
  boat.y += Math.cos((boat.heading * Math.PI) / 180) * km;

  const bed = seabedAt(boat.x, boat.y);
  const floor = Math.max(28, bed - 8);
  boat.depthTarget = clamp(boat.depthTarget, 30, floor);
  if (boat.depth < boat.depthTarget) boat.depth = Math.min(boat.depthTarget, boat.depth + DEPTH_MPS * dt);
  if (boat.depth > boat.depthTarget) boat.depth = Math.max(boat.depthTarget, boat.depth - DEPTH_MPS * dt);
  boat.depth = clamp(boat.depth, 24, floor);

  let bumped = false;
  const rock = rockAt(boat.x, boat.y, 0.05);
  if (rock) {
    const dx = boat.x - rock.x;
    const dy = boat.y - rock.y;
    const len = Math.hypot(dx, dy) || 1;
    boat.x = rock.x + (dx / len) * (rock.r + 0.06);
    boat.y = rock.y + (dy / len) * (rock.r + 0.06);
    bumped = true;
  }
  if (boat.y >= sovietShoreAt(boat.x) - 0.08) {
    boat.y = sovietShoreAt(boat.x) - 0.1;
    bumped = true;
  }
  if (boat.y <= usShoreAt(boat.x) + 0.08) {
    boat.y = usShoreAt(boat.x) + 0.1;
    bumped = true;
  }
  if (Math.abs(boat.x) > PATROL_X) {
    boat.x = clamp(boat.x, -PATROL_X, PATROL_X);
    boat.throttle = boat.throttle === "full" ? "std" : boat.throttle;
  }
  if (bumped) {
    boat.hits += 1;
    boat.speed = 0;
    boat.throttle = "stop";
    if (boat.hits >= HIT_LIMIT) boat.sunk = true;
  }

  boat.pingCool = Math.max(0, boat.pingCool - dt);
  boat.fireCool = Math.max(0, boat.fireCool - dt);
  boat.mineCool = Math.max(0, boat.mineCool - dt);

  if (!inLaunchBand(boat.team, boat.y)) {
    boat.armed = false;
    boat.arming = 0;
    boat.launching = 0;
  } else if (boat.arming > 0 && !boat.armed) {
    boat.arming += dt;
    boat.action = "arming";
    if (boat.arming >= ARM_SECONDS) {
      boat.armed = true;
      boat.arming = ARM_SECONDS;
      boat.action = "armed";
    }
  }
  if (boat.launching > 0) {
    boat.launching += dt;
    boat.action = "launch";
  }

  const home = HOMES[boat.team];
  if (dist(boat.x, boat.y, home.x, home.y) <= home.r) {
    const spec = roleOf(boat);
    boat.torps = spec.torps;
    boat.mines = spec.mines;
    if (boat.action !== "launch" && boat.action !== "arming") boat.action = "rearm";
  } else if (!["ping", "fire", "mine", "arming", "armed", "launch", "rearm"].includes(boat.action) || boat.fireCool <= 0) {
    if (boat.launching <= 0 && boat.arming <= 0) boat.action = boat.speed === 0 ? "quiet" : "underway";
  }
}

function moveTorpedoes(room, dt) {
  for (const shot of room.torpedoes) {
    shot.age += dt;
    const target = room.boats.find((b) => b.id === shot.targetId && !b.sunk && b.team !== shot.team);
    if (target) {
      const owner = room.boats.find((b) => b.id === shot.ownerId);
      const seen = owner ? detectContact(owner, target, room.t) : null;
      if (seen || dist(shot.x, shot.y, target.x, target.y) < 0.8) {
        const want = headingTo(shot, target);
        const diff = angleDiff(want, shot.heading);
        const maxTurn = 18 * dt;
        shot.heading = wrapHeading(shot.heading + clamp(diff, -maxTurn, maxTurn));
        shot.depth += clamp(target.depth - shot.depth, -DEPTH_MPS * dt, DEPTH_MPS * dt);
      }
    }
    shot.x += Math.sin((shot.heading * Math.PI) / 180) * TORP_KMPS * dt;
    shot.y += Math.cos((shot.heading * Math.PI) / 180) * TORP_KMPS * dt;
    for (const boat of room.boats) {
      if (boat.sunk || boat.team === shot.team) continue;
      if (dist(shot.x, shot.y, boat.x, boat.y) <= 0.12 && Math.abs(shot.depth - boat.depth) < 28) {
        boat.hits += 1;
        if (boat.hits >= HIT_LIMIT) boat.sunk = true;
        shot.age = 99;
      }
    }
    if (rockAt(shot.x, shot.y, 0) || shot.y >= sovietShoreAt(shot.x) || shot.y <= usShoreAt(shot.x)) shot.age = 99;
  }
  room.torpedoes = room.torpedoes.filter((shot) => shot.age < 28);
}

function moveMines(room, dt) {
  for (const mine of room.mines) {
    mine.armedIn = Math.max(0, mine.armedIn - dt);
    if (mine.armedIn > 0) continue;
    for (const boat of room.boats) {
      if (boat.sunk || boat.team === mine.team) continue;
      if (dist(mine.x, mine.y, boat.x, boat.y) <= 0.16) {
        boat.hits += 1;
        if (boat.hits >= HIT_LIMIT) boat.sunk = true;
        mine.dead = true;
      }
    }
  }
  room.mines = room.mines.filter((mine) => !mine.dead);
}

function finish(room, winner, reason) {
  room.phase = "over";
  room.winner = winner;
  room.reason = reason;
}

function checkEnd(room) {
  const live = room.boats.filter((b) => !b.sunk);
  const us = live.filter((b) => b.team === "us");
  const soviet = live.filter((b) => b.team === "soviet");
  if (!us.length) return finish(room, "soviet", "PLAYER BOAT SUNK");
  if (!soviet.length) return finish(room, "us", "ALL HOSTILES SUNK");
  for (const boat of room.boats) {
    if (!boat.sunk && boat.launching >= LAUNCH_SECONDS && inLaunchBand(boat.team, boat.y)) {
      if (boat.team === "us") return finish(room, "us", "NUCLEAR LAUNCH WITHIN 100 MILES OF ENEMY LAND");
      return finish(room, "soviet", "ENEMY LAUNCH NEAR OWN SHORE");
    }
  }
}

export function tickRoom(room, dt = TICK_MS / 1000) {
  if (room.phase !== "live") return;
  room.t += dt;
  for (const boat of room.boats) {
    if (boat.bot) steerBot(room, boat);
    else applyHumanInput(room, boat);
    moveBoat(boat, dt);
  }
  moveTorpedoes(room, dt);
  moveMines(room, dt);
  checkEnd(room);
}

function publicBoat(boat) {
  return {
    id: boat.id,
    team: boat.team,
    role: boat.role,
    x: Number(boat.x.toFixed(3)),
    y: Number(boat.y.toFixed(3)),
    heading: Number(boat.heading.toFixed(1)),
    speed: boat.speed,
    throttle: boat.throttle,
    depth: Math.round(boat.depth),
    depthTarget: Math.round(boat.depthTarget),
    sonarMode: boat.sonarMode,
    pingAge: boat.pingAt ? Number((boat._now - boat.pingAt).toFixed(2)) : null,
    torps: boat.torps,
    mines: boat.mines,
    hits: boat.hits,
    sunk: boat.sunk,
    action: boat.action,
    armed: boat.armed,
    arming: Number(boat.arming.toFixed(1)),
    launching: Number(boat.launching.toFixed(1)),
    launchLegal: inLaunchBand(boat.team, boat.y),
    shoreKm: Number(enemyShoreDistance(boat.team, boat.y).toFixed(2)),
    zone: zoneName(boat.y),
    home: dist(boat.x, boat.y, HOMES[boat.team].x, HOMES[boat.team].y) <= HOMES[boat.team].r,
    layer: boat.depth < THERMOCLINE_M ? "above" : "below",
  };
}

export function snapshotFor(room, socketId) {
  const you = boatBySocket(room, socketId);
  if (!you) {
    return { phase: room.phase, reason: room.reason, winner: room.winner, code: room.code };
  }
  you._now = room.t;
  const contacts = [];
  for (const other of room.boats) {
    const seen = detectContact(you, other, room.t);
    if (seen) contacts.push(seen);
  }
  const torpedoes = room.torpedoes.map((shot) => detectTorpedo(you, shot)).filter(Boolean);
  const mines = room.mines.map((mine) => detectMine(you, mine)).filter(Boolean);
  return {
    t: Number(room.t.toFixed(2)),
    code: room.code,
    mode: room.mode,
    phase: room.phase,
    reason: room.reason,
    winner: room.winner,
    youWon: room.phase === "over" ? room.winner === you.team : null,
    map: publicMap(),
    you: publicBoat(you),
    contacts,
    torpedoes,
    mines,
    nukeRangeKm: NUKE_RANGE_KM,
  };
}

export function roomPublic(room) {
  return {
    code: room.code,
    mode: room.mode,
    phase: room.phase,
    players: room.boats.filter((b) => !b.bot).length,
    bots: room.boats.filter((b) => b.bot).length,
  };
}

export { TICK_MS };
