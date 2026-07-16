import type Phaser from "phaser";
import { GAME, WORLD_THEMES } from "./config";
import { tick } from "./engine";
import type { RunState } from "./types";

export interface SceneBridge {
  state: RunState;
  onHud: (crashed: boolean) => void;
}

const CAM_DEPTH = 10; // pseudo-3D camera distance in track units
const VIEW_DEPTH = 150;

const WORLD_COLORS = [
  { ground: 0x0b1016, road: 0x161c26, edge: 0x4ade80, dash: 0x74f79a, glowAlpha: 0.55 },
  { ground: 0x2a1708, road: 0x3a2812, edge: 0xfbbf24, dash: 0xfcd34d, glowAlpha: 0.45 },
  { ground: 0x0a0a12, road: 0x1b1e2c, edge: 0x4ade80, dash: 0xa78bfa, glowAlpha: 0.6 },
];

/**
 * Flash-style pseudo-3D renderer: the pure engine state is projected onto
 * the screen every frame (vanishing point + 1/z scaling), like the classic
 * lane-runner web games. All game logic stays in engine.ts.
 */
export function createRunnerScene(PhaserLib: typeof Phaser, bridge: SceneBridge) {
  return class RunnerScene extends PhaserLib.Scene {
    private backdrop!: Phaser.GameObjects.Image;
    private ground!: Phaser.GameObjects.Graphics;
    private roadGfx!: Phaser.GameObjects.Graphics;
    private playerShadow!: Phaser.GameObjects.Ellipse;
    private player!: Phaser.GameObjects.Image;
    private sprites = new Map<number, Phaser.GameObjects.Image>();
    private shadows = new Map<number, Phaser.GameObjects.Ellipse>();
    private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;
    private runFrames = ["run-0", "run-1", "run-2", "run-3"];
    private runFrame = 0;
    private runFrameT = 0;
    private hudT = 0;
    private worldIndex = -1;

    constructor() {
      super("runner");
    }

    preload() {
      const load = this.load;
      load.image("run-0", "/game/anim/run-0.png");
      load.image("run-1", "/game/anim/run-1.png");
      load.image("run-2", "/game/anim/run-2.png");
      load.image("run-3", "/game/anim/run-3.png");
      load.image("jump", "/game/anim/jump.png");
      load.image("slide", "/game/anim/slide.png");
      load.image("coin", "/images/generated/gear/peper-coin.png");
      load.image("barrier", "/game/sprite/obstacle-barrier.png");
      load.image("gate", "/game/sprite/obstacle-gate.png");
      load.image("block", "/game/sprite/obstacle-block.png");
      load.image("sky-0", "/game/world/city-skyline.png");
      load.image("sky-1", "/game/world/desert-skyline.png");
      load.image("sky-2", "/game/world/moon-skyline.png");
    }

    create() {
      this.backdrop = this.add.image(0, 0, "sky-0").setOrigin(0.5, 1).setDepth(-20);
      this.ground = this.add.graphics().setDepth(-10);
      this.roadGfx = this.add.graphics().setDepth(0);

      this.playerShadow = this.add.ellipse(0, 0, 10, 10, 0x000000, 0.42).setDepth(9000);
      this.player = this.add.image(0, 0, "run-0").setOrigin(0.5, 1).setDepth(9001);

      this.sparks = this.add.particles(0, 0, "coin", {
        speed: { min: 90, max: 220 },
        scale: { start: 0.05, end: 0 },
        lifespan: 380,
        gravityY: 320,
        emitting: false,
      });
      this.sparks.setDepth(9500);

      this.scale.on("resize", () => this.layoutStatic());
      this.layoutStatic();
    }

    private layoutStatic() {
      const { width, height } = this.scale;
      const horizon = height * 0.42;
      this.backdrop.setPosition(width / 2, horizon + 4);
      const tex = this.textures.get(this.backdrop.texture.key).getSourceImage() as HTMLImageElement;
      const scale = Math.max(width / tex.width, (horizon + 10) / tex.height);
      this.backdrop.setScale(scale);
    }

    /** Project a track position into screen space. depth 0 = player plane. */
    private project(laneUnit: number, yUnit: number, depth: number) {
      const { width, height } = this.scale;
      const horizon = height * 0.42;
      const playerY = height * 0.87;
      const p = CAM_DEPTH / (CAM_DEPTH + Math.max(0, depth));
      const roadHalf = Math.min(width * 0.34, height * 0.55);
      const x = width / 2 + (laneUnit / 2.2) * roadHalf * 0.62 * p;
      const y = horizon + (playerY - horizon) * p - yUnit * height * 0.2 * p;
      return { x, y, p };
    }

    private applyWorld(index: number) {
      if (index === this.worldIndex) return;
      this.worldIndex = index;
      this.backdrop.setTexture(`sky-${index}`);
      this.layoutStatic();
    }

    private drawRoad(state: RunState) {
      const { width, height } = this.scale;
      const horizon = height * 0.42;
      const colors = WORLD_COLORS[this.worldIndex] ?? WORLD_COLORS[0];

      // Ground fill below the horizon
      this.ground.clear();
      this.ground.fillStyle(colors.ground, 1);
      this.ground.fillRect(0, horizon, width, height - horizon);

      const g = this.roadGfx;
      g.clear();

      const near = this.project(0, 0, 0);
      const far = this.project(0, 0, VIEW_DEPTH);
      const halfAt = (p: number) => Math.min(width * 0.34, height * 0.55) * p;

      // Road body (trapezoid)
      const nearHalf = halfAt(near.p) * 1.06;
      const farHalf = halfAt(far.p) * 1.06;
      g.fillStyle(colors.road, 1);
      g.beginPath();
      g.moveTo(width / 2 - nearHalf, near.y + height * 0.13);
      g.lineTo(width / 2 - farHalf, far.y);
      g.lineTo(width / 2 + farHalf, far.y);
      g.lineTo(width / 2 + nearHalf, near.y + height * 0.13);
      g.closePath();
      g.fillPath();

      // Neon road edges
      for (const side of [-1.06, 1.06]) {
        const a = this.project(side * 3.4, 0, 0);
        const b = this.project(side * 3.4, 0, VIEW_DEPTH);
        g.lineStyle(Math.max(2, 5 * near.p), colors.edge, colors.glowAlpha);
        g.lineBetween(a.x, a.y + height * 0.12, b.x, b.y);
      }

      // Lane divider dashes scrolling with distance
      const dashLen = 6;
      const gap = 7;
      const phase = state.distance % (dashLen + gap);
      for (const lane of [-1.1, 1.1]) {
        for (let z = -phase; z < VIEW_DEPTH; z += dashLen + gap) {
          if (z + dashLen < 0) continue;
          const a = this.project(lane, 0, Math.max(0, z));
          const b = this.project(lane, 0, z + dashLen);
          g.lineStyle(Math.max(1.5, 7 * a.p), colors.dash, 0.75 * a.p + 0.12);
          g.lineBetween(a.x, a.y, b.x, b.y);
        }
      }
    }

    private updatePlayer(state: RunState, dt: number) {
      const { height } = this.scale;
      const p = state.player;
      const pos = this.project(p.x, p.y, 0);
      // All frames live on one bottom-anchored 640x960 canvas, so a single
      // display size keeps the feet planted across every pose.
      const h = height * 0.3;
      const w = h * (640 / 960);

      let key: string;
      if (p.jumping) {
        key = "jump";
      } else if (p.sliding) {
        key = "slide";
      } else {
        const speedFactor = state.phase === "running" ? state.speed / GAME.baseSpeed : 0.45;
        this.runFrameT += dt * speedFactor;
        if (this.runFrameT > 0.085) {
          this.runFrameT = 0;
          this.runFrame = (this.runFrame + 1) % this.runFrames.length;
        }
        key = this.runFrames[this.runFrame];
      }
      if (this.player.texture.key !== key) this.player.setTexture(key);

      this.player.setDisplaySize(w, h);
      this.player.setPosition(pos.x, pos.y + h * 0.045);
      this.player.setAngle((GAME.lanes[p.lane] - p.x) * -4);

      const groundPos = this.project(p.x, 0, 0);
      const airT = Math.min(1, p.y / GAME.jumpHeight);
      this.playerShadow.setPosition(groundPos.x, groundPos.y - 2);
      this.playerShadow.setSize(h * 0.52 * (1 - airT * 0.45), h * 0.1 * (1 - airT * 0.45));
      this.playerShadow.setAlpha(0.42 - airT * 0.22);
    }

    private updateEntities(state: RunState, time: number) {
      const { height } = this.scale;
      const seen = new Set<number>();

      for (const e of state.entities) {
        seen.add(e.id);
        const depth = -e.z; // e.z <= 0 ahead of the player
        if (depth < -2 || depth > VIEW_DEPTH) continue;

        let sprite = this.sprites.get(e.id);
        let shadow = this.shadows.get(e.id);
        if (!sprite) {
          sprite = this.add.image(0, 0, e.kind === "coin" ? "coin" : e.kind);
          this.sprites.set(e.id, sprite);
          shadow = this.add.ellipse(0, 0, 10, 10, 0x000000, 0.32);
          this.shadows.set(e.id, shadow);
        }

        const yUnit = e.kind === "coin" ? (e.y ?? 0.6) : 0;
        const pos = this.project(GAME.lanes[e.lane], yUnit, Math.max(0, depth));
        const ground = this.project(GAME.lanes[e.lane], 0, Math.max(0, depth));

        const baseH =
          e.kind === "coin"
            ? height * 0.085
            : e.kind === "barrier"
              ? height * 0.14
              : e.kind === "gate"
                ? height * 0.34
                : height * 0.3;
        const h = baseH * pos.p;
        const ratio = sprite.width / sprite.height || 1;

        sprite.setDisplaySize(h * ratio, h);
        sprite.setPosition(pos.x, pos.y - h / 2);
        sprite.setDepth(9000 - depth * 40);

        if (e.kind === "coin") {
          // Fake spin
          sprite.setScale(sprite.scaleX * Math.max(0.18, Math.abs(Math.cos(time / 260 + e.id))), sprite.scaleY);
        }

        if (shadow) {
          shadow.setPosition(ground.x, ground.y - 2 * ground.p);
          shadow.setSize(h * ratio * 0.7, h * 0.1);
          shadow.setDepth(sprite.depth - 1);
          shadow.setAlpha(0.3 * ground.p);
        }
      }

      for (const [id, sprite] of this.sprites) {
        if (!seen.has(id)) {
          sprite.destroy();
          this.sprites.delete(id);
          this.shadows.get(id)?.destroy();
          this.shadows.delete(id);
        }
      }
    }

    update(time: number, deltaMs: number) {
      const dt = Math.min(0.05, deltaMs / 1000);
      const state = bridge.state;
      const prevCoins = state.coins;

      const result = tick(state, dt);

      this.applyWorld(state.worldIndex);
      this.drawRoad(state);
      this.updatePlayer(state, dt);
      this.updateEntities(state, time);

      // Backdrop parallax against the player lane
      const { width } = this.scale;
      this.backdrop.x = width / 2 - state.player.x * width * 0.012;

      if (state.coins > prevCoins) {
        this.sparks.setPosition(this.player.x, this.player.y - this.player.displayHeight * 0.3);
        this.sparks.explode(7);
      }

      if (result === "crash") {
        this.cameras.main.shake(260, 0.012);
        this.cameras.main.flash(200, 255, 60, 60);
        bridge.onHud(true);
        return;
      }

      this.hudT += dt;
      if (this.hudT > 0.12) {
        this.hudT = 0;
        bridge.onHud(false);
      }
    }
  };
}
