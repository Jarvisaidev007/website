import { GAME, STORAGE_KEYS } from "./config";
import type { Entity, GameAction, RunState } from "./types";

let nextId = 1;

function loadNumber(key: string) {
  if (typeof window === "undefined") return 0;
  return Number(window.localStorage.getItem(key)) || 0;
}

export function createRunState(): RunState {
  return {
    phase: "menu",
    speed: GAME.baseSpeed,
    distance: 0,
    score: 0,
    coins: 0,
    boost: 0,
    boostActive: false,
    boostT: 0,
    player: {
      lane: 1,
      x: 0,
      y: 0,
      jumpT: 0,
      slideT: 0,
      jumping: false,
      sliding: false,
    },
    entities: [],
    scoreMult: 1,
    worldIndex: 0,
    best: loadNumber(STORAGE_KEYS.best),
  };
}

export function startRun(state: RunState, scoreMult = 1, worldIndex = 0) {
  const best = state.best;
  Object.assign(state, createRunState(), { phase: "running", best, scoreMult, worldIndex });
  seedTrack(state);
}

/** Pre-fill the track ahead of the player so the world never looks empty. */
function seedTrack(state: RunState) {
  let z = -30;
  while (z > GAME.spawnZ) {
    spawnPattern(state, z);
    z -= GAME.minGap + Math.random() * (GAME.maxGap - GAME.minGap);
  }
}

function spawnPattern(state: RunState, z: number) {
  const roll = Math.random();

  if (roll < 0.42) {
    // Coin line, sometimes arcing for a jump
    const lane = Math.floor(Math.random() * 3);
    const arc = Math.random() < 0.3;
    const count = 5 + Math.floor(Math.random() * 4);
    for (let i = 0; i < count; i += 1) {
      const t = i / (count - 1);
      state.entities.push({
        id: nextId++,
        kind: "coin",
        lane,
        z: z - i * 2.2,
        y: arc ? 0.6 + Math.sin(t * Math.PI) * 1.7 : 0.6,
      });
    }
    return;
  }

  if (roll < 0.62) {
    // Low barrier on 1 lane — jump it (coins arc over it)
    const lane = Math.floor(Math.random() * 3);
    state.entities.push({ id: nextId++, kind: "barrier", lane, z });
    for (let i = 0; i < 5; i += 1) {
      state.entities.push({
        id: nextId++,
        kind: "coin",
        lane,
        z: z + 4.4 - i * 2.2,
        y: 0.6 + Math.sin((i / 4) * Math.PI) * 1.7,
      });
    }
    return;
  }

  if (roll < 0.8) {
    // Overhead gate on 1 lane — slide under it
    const lane = Math.floor(Math.random() * 3);
    state.entities.push({ id: nextId++, kind: "gate", lane, z });
    return;
  }

  // Full blocks on 2 lanes — switch to the free lane (coins mark it)
  const free = Math.floor(Math.random() * 3);
  for (let lane = 0; lane < 3; lane += 1) {
    if (lane !== free) state.entities.push({ id: nextId++, kind: "block", lane, z });
  }
  for (let i = 0; i < 4; i += 1) {
    state.entities.push({ id: nextId++, kind: "coin", lane: free, z: z + 2 - i * 2.2, y: 0.6 });
  }
}

export function applyAction(state: RunState, action: GameAction) {
  if (state.phase !== "running") return;
  const p = state.player;
  switch (action) {
    case "left":
      p.lane = Math.max(0, p.lane - 1);
      break;
    case "right":
      p.lane = Math.min(2, p.lane + 1);
      break;
    case "jump":
      if (!p.jumping) {
        p.jumping = true;
        p.jumpT = 0;
        p.sliding = false;
      }
      break;
    case "slide":
      if (!p.sliding) {
        p.sliding = true;
        p.slideT = 0;
        p.jumping = false;
        p.jumpT = 0;
        p.y = 0;
      }
      break;
  }
}

function playerHeight(state: RunState) {
  return state.player.sliding ? 0.85 : 1.75;
}

export function tick(state: RunState, dt: number): "none" | "crash" {
  if (state.phase !== "running") return "none";

  const p = state.player;
  state.speed = Math.min(GAME.maxSpeed, state.speed + GAME.acceleration * dt);
  const dz = state.speed * dt;
  state.distance += dz;
  state.score += dz * GAME.distanceScore * (state.boostActive ? 2 : 1) * state.scoreMult;

  // Lane interpolation
  const targetX = GAME.lanes[p.lane];
  p.x += (targetX - p.x) * Math.min(1, GAME.laneChangeSpeed * dt);

  // Jump / slide timers
  if (p.jumping) {
    p.jumpT += dt / GAME.jumpDuration;
    if (p.jumpT >= 1) {
      p.jumping = false;
      p.y = 0;
    } else {
      p.y = Math.sin(p.jumpT * Math.PI) * GAME.jumpHeight;
    }
  }
  if (p.sliding) {
    p.slideT += dt / GAME.slideDuration;
    if (p.slideT >= 1) p.sliding = false;
  }

  // Boost
  if (state.boostActive) {
    state.boostT += dt;
    if (state.boostT >= GAME.boostDuration) {
      state.boostActive = false;
      state.boost = 0;
    }
  }

  // Move world toward the player
  let furthest = 0;
  for (const e of state.entities) {
    e.z += dz;
    if (e.z < furthest) furthest = e.z;
  }

  // Spawn ahead
  if (furthest > GAME.spawnZ) {
    spawnPattern(state, furthest - GAME.minGap - Math.random() * (GAME.maxGap - GAME.minGap));
  }

  // Collisions + cleanup
  const px = p.x;
  const height = playerHeight(state);
  let crashed = false;

  state.entities = state.entities.filter((e) => {
    if (e.z > GAME.despawnZ) return false;
    if (e.collected) return false;

    const sameLane = Math.abs(GAME.lanes[e.lane] - px) < 1.1;
    const zHit = e.z > -0.9 && e.z < 0.9;
    if (!sameLane || !zHit) return true;

    if (e.kind === "coin") {
      const coinY = e.y ?? 0.6;
      const playerTop = p.y + height;
      if (coinY > p.y - 0.4 && coinY < playerTop + 0.6) {
        e.collected = true;
        collectCoin(state);
        return false;
      }
      return true;
    }

    if (e.kind === "barrier") {
      if (p.y < 1.0) crashed = true; // cleared only mid-jump
      return true;
    }
    if (e.kind === "gate") {
      if (!p.sliding) crashed = true;
      return true;
    }
    // block
    crashed = true;
    return true;
  });

  if (crashed) {
    // Debug: `window.__peperGod = true` in the console disables crashes
    if ((globalThis as { __peperGod?: boolean }).__peperGod) return "none";
    endRun(state);
    return "crash";
  }
  return "none";
}

function collectCoin(state: RunState) {
  state.coins += GAME.coinValue;
  state.score += GAME.coinScore * (state.boostActive ? 2 : 1) * state.scoreMult;
  if (!state.boostActive) {
    state.boost = Math.min(1, state.boost + 1 / GAME.boostTarget);
    if (state.boost >= 1) {
      state.boostActive = true;
      state.boostT = 0;
    }
  }
}

export function endRun(state: RunState) {
  state.phase = "gameover";
  const score = Math.round(state.score);
  if (score > state.best) {
    state.best = score;
    window.localStorage.setItem(STORAGE_KEYS.best, String(score));
  }
  const total = Number(window.localStorage.getItem(STORAGE_KEYS.coins)) || 0;
  window.localStorage.setItem(STORAGE_KEYS.coins, String(total + state.coins));
}
