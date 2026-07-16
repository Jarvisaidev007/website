import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as skeletonClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { GAME } from "./config";
import type { Entity, RunState } from "./types";

/* World geometry in engine units (lanes at ±2.2, ground at y=0). */
const SEGMENT_LENGTH = 112;
const ROAD_WIDTH = 9.8;
const WALL_X = 13.5;
const WALL_HEIGHT = 13.5;
const PLAYER_HEIGHT = 1.9;

type WorldKey = "city" | "desert" | "moon";
const WORLDS: WorldKey[] = ["city", "desert", "moon"];

const THEMES: Record<WorldKey, { road: string; wall: string; sky: string; ground: number; edge: number; lamp: number; fog: number }> = {
  city: { road: "/game/world/city-road.png", wall: "/game/world/city-skyline.png", sky: "/game/world/city-sky.png", ground: 0x0b0f16, edge: 0x4ade80, lamp: 0xa78bfa, fog: 0x05070b },
  desert: { road: "/game/world/desert-road.png", wall: "/game/world/desert-skyline.png", sky: "/game/world/desert-sky.png", ground: 0x8a5a2b, edge: 0xfbbf24, lamp: 0xffd27a, fog: 0x2a1708 },
  moon: { road: "/game/world/moon-road.png", wall: "/game/world/moon-skyline.png", sky: "/game/world/moon-sky.png", ground: 0x3a3d46, edge: 0x4ade80, lamp: 0xa78bfa, fog: 0x04040a },
};

const ASSET_V = "?v=5"; // bump when regenerating assets — busts the browser cache

// Sprinter arm pump layered on top of the Tripo run clip (its arms barely move).
// Tunable live via `window.__armCfg = {out, swing, elbow, ax, phase, scale}`.
const ARM_DEFAULTS = { out: 0.3, swing: 0.75, elbow: 0.55, bias: -0.1, ax: "x", phase: 0, scale: 1.12 };
const armEuler = new THREE.Euler();
const armQuat = new THREE.Quaternion();
function applyArmPose(bone: THREE.Bone, angle: number, out: number, ax: string) {
  const x = ax === "x" ? angle : 0;
  const y = ax === "y" ? angle : 0;
  const z = (ax === "z" ? angle : 0) + out;
  armEuler.set(x, y, z);
  bone.quaternion.multiply(armQuat.setFromEuler(armEuler));
}

const gltfLoader = new GLTFLoader();
const textureLoader = new THREE.TextureLoader();

function loadTexture(url: string, repeatX = 1, repeatY = 1) {
  const texture = textureLoader.load(url + ASSET_V);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  return texture;
}

function makeRng(seedStart: number) {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function buildSegment(world: WorldKey): THREE.Group {
  const theme = THEMES[world];
  const group = new THREE.Group();

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(ROAD_WIDTH, SEGMENT_LENGTH),
    new THREE.MeshBasicMaterial({ map: loadTexture(theme.road, 1, 9) }),
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, -SEGMENT_LENGTH / 2);
  group.add(road);

  for (const side of [-1, 1]) {
    const walk = new THREE.Mesh(
      new THREE.PlaneGeometry(5, SEGMENT_LENGTH),
      new THREE.MeshBasicMaterial({ color: theme.ground }),
    );
    walk.rotation.x = -Math.PI / 2;
    walk.position.set(side * (ROAD_WIDTH / 2 + 2.5), -0.01, -SEGMENT_LENGTH / 2);
    group.add(walk);

    const edge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.2, SEGMENT_LENGTH),
      new THREE.MeshBasicMaterial({ color: theme.edge }),
    );
    edge.rotation.x = -Math.PI / 2;
    edge.position.set(side * (ROAD_WIDTH / 2 + 0.1), 0.01, -SEGMENT_LENGTH / 2);
    group.add(edge);

    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(SEGMENT_LENGTH, WALL_HEIGHT),
      new THREE.MeshBasicMaterial({ map: loadTexture(theme.wall, 4, 1), side: THREE.DoubleSide }),
    );
    wall.position.set(side * WALL_X, WALL_HEIGHT / 2, -SEGMENT_LENGTH / 2);
    wall.rotation.y = side * -Math.PI / 2;
    group.add(wall);
  }

  if (world === "city") {
    const rand = makeRng(7);
    // Neon crypto billboards along the road (BTC / ETH / HODL — like the brand visuals)
    const screens = ["/game/billboard/bb-btc.png", "/game/billboard/bb-eth.png", "/game/billboard/bb-hodl.png"];
    let screenIndex = 0;
    for (const side of [-1, 1]) {
      for (let z = -16; z > -SEGMENT_LENGTH + 10; z -= 34) {
        const panel = new THREE.Group();
        const frame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 3.6, 0.18), new THREE.MeshBasicMaterial({ color: 0x0a0e14 }));
        frame.position.y = 4.4;
        const screen = new THREE.Mesh(
          new THREE.PlaneGeometry(2.3, 3.4),
          new THREE.MeshBasicMaterial({ map: loadTexture(screens[screenIndex % screens.length]) }),
        );
        screenIndex += 1;
        screen.position.set(0, 4.4, 0.1);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.8, 8), new THREE.MeshBasicMaterial({ color: 0x141a24 }));
        pole.position.y = 1.4;
        panel.add(frame, screen, pole);
        panel.position.set(side * (ROAD_WIDTH / 2 + 1.6), 0, z);
        panel.rotation.y = side * -0.35;
        group.add(panel);
      }
    }
    const facadeTexture = () => loadTexture("/game/world/city-skyline.png", 0.42, 0.9);
    for (const side of [-1, 1]) {
      for (let z = -6; z > -SEGMENT_LENGTH + 6; z -= 12 + rand() * 8) {
        const w = 7 + rand() * 6;
        const h = 11 + rand() * 14;
        const d = 7 + rand() * 4;
        const building = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ map: facadeTexture() }));
        building.position.set(side * (WALL_X + 1 + rand() * 3.4), h / 2, z - d / 2);
        group.add(building);
        const trim = new THREE.Mesh(
          new THREE.BoxGeometry(w + 0.2, 0.18, d + 0.2),
          new THREE.MeshBasicMaterial({ color: rand() > 0.5 ? 0x4ade80 : 0xa78bfa }),
        );
        trim.position.set(building.position.x, h + 0.09, building.position.z);
        group.add(trim);
      }
    }
  }

  if (world === "desert") {
    const rand = makeRng(13);
    const rockMat = new THREE.MeshBasicMaterial({ color: 0xa9713d });
    // Giant carved Doge monuments framing the road (signature of the brand visual)
    for (const side of [-1, 1]) {
      for (let z = -34; z > -SEGMENT_LENGTH + 20; z -= 88) {
        const slot = new THREE.Group();
        slot.userData.propSlot = { name: "doge-monument", h: 10 + rand() * 3 };
        slot.position.set(side * (ROAD_WIDTH / 2 + 6.5), 0, z);
        slot.rotation.y = side * -0.9;
        group.add(slot);
      }
    }
    for (const side of [-1, 1]) {
      for (let z = -5; z > -SEGMENT_LENGTH + 6; z -= 9 + rand() * 9) {
        const x = side * (ROAD_WIDTH / 2 + 1.8 + rand() * 3.4);
        if (rand() > 0.45) {
          const slot = new THREE.Group();
          slot.userData.propSlot = { name: "cactus-toon", h: 1.8 + rand() * 1.6 };
          slot.position.set(x, 0, z);
          slot.rotation.y = rand() * Math.PI * 2;
          group.add(slot);
        } else {
          const size = 0.6 + rand() * 1.5;
          const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 0), rockMat);
          rock.position.set(x, size * 0.55, z);
          rock.rotation.set(rand() * 3, rand() * 3, rand() * 3);
          group.add(rock);
        }
      }
    }
  }

  if (world === "moon") {
    const rand = makeRng(29);
    const crystalMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
    const rockMat = new THREE.MeshBasicMaterial({ color: 0x6a6e78 });
    const domeMat = new THREE.MeshBasicMaterial({ color: 0x1a2430 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6 });
    for (const side of [-1, 1]) {
      for (let z = -7; z > -SEGMENT_LENGTH + 6; z -= 11 + rand() * 10) {
        const x = side * (ROAD_WIDTH / 2 + 2 + rand() * 3);
        const roll = rand();
        if (roll > 0.6) {
          const radius = 1.5 + rand() * 1.8;
          const dome = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
          dome.position.set(x, 0, z);
          group.add(dome);
          const ring = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.98, radius, 0.15, 14), glowMat);
          ring.position.set(x, 0.08, z);
          group.add(ring);
        } else if (roll > 0.3) {
          const height = 1.1 + rand() * 1.9;
          const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.35 + rand() * 0.25, height, 5), crystalMat);
          crystal.position.set(x, height / 2, z);
          crystal.rotation.z = (rand() - 0.5) * 0.5;
          group.add(crystal);
        } else {
          const size = 0.5 + rand() * 1.1;
          const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 0), rockMat);
          rock.position.set(x, size * 0.5, z);
          group.add(rock);
        }
      }
    }
    for (let i = 0; i < 6; i += 1) {
      const size = 0.4 + rand() * 0.8;
      const asteroid = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 0), rockMat);
      asteroid.position.set((rand() - 0.5) * 24, 11 + rand() * 9, -rand() * SEGMENT_LENGTH);
      group.add(asteroid);
    }
    // Landed meme rockets + TO THE MOON billboards
    for (const side of [-1, 1]) {
      const slot = new THREE.Group();
      slot.userData.propSlot = { name: "rocket-toon", h: 7 };
      slot.position.set(side * (ROAD_WIDTH / 2 + 8), 0, -40 - (side > 0 ? 46 : 0));
      group.add(slot);

      const panel = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 3.6, 0.18), new THREE.MeshBasicMaterial({ color: 0x0a0e14 }));
      frame.position.y = 4.2;
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(2.3, 3.4),
        new THREE.MeshBasicMaterial({ map: loadTexture("/game/billboard/bb-moon.png") }),
      );
      screen.position.set(0, 4.2, 0.1);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.6, 8), new THREE.MeshBasicMaterial({ color: 0x141a24 }));
      pole.position.y = 1.3;
      panel.add(frame, screen, pole);
      panel.position.set(side * (ROAD_WIDTH / 2 + 1.8), 0, -70 - (side > 0 ? 30 : 0));
      panel.rotation.y = side * -0.35;
      group.add(panel);
    }
  }

  // Road lighting — per-world: neon street lights in the city, generated
  // props elsewhere (Egyptian torch pillars / sci-fi pylons)
  if (world === "city") {
    const poleMat = new THREE.MeshBasicMaterial({ color: 0x141a24 });
    const lampMat = new THREE.MeshBasicMaterial({ color: theme.lamp });
    for (let z = -8; z > -SEGMENT_LENGTH; z -= 18) {
      for (const side of [-1, 1]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 5.2, 8), poleMat);
        pole.position.set(side * (ROAD_WIDTH / 2 + 0.8), 2.6, z);
        group.add(pole);
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 0.2), lampMat);
        lamp.position.set(side * (ROAD_WIDTH / 2 + 0.45), 5.2, z);
        group.add(lamp);
      }
    }
  } else {
    const name = world === "desert" ? "desert-torch" : "moon-pylon";
    for (let z = -12; z > -SEGMENT_LENGTH; z -= 26) {
      for (const side of [-1, 1]) {
        const slot = new THREE.Group();
        slot.userData.propSlot = { name, h: world === "desert" ? 4.4 : 5.0 };
        slot.position.set(side * (ROAD_WIDTH / 2 + 0.9), 0, z);
        slot.rotation.y = side > 0 ? Math.PI : 0;
        group.add(slot);
      }
    }
  }

  return group;
}

function buildSky(world: WorldKey): THREE.Mesh {
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(420, 170),
    new THREE.MeshBasicMaterial({ map: loadTexture(THEMES[world].sky), fog: false, depthWrite: false }),
  );
  sky.position.set(0, 40, -118);
  sky.renderOrder = -10;
  return sky;
}

/** Obstacles are stretched per-axis to exactly match the gameplay hitboxes. */
const OBSTACLE_SIZE: Record<string, { w: number; h: number; d: number }> = {
  barrier: { w: 2.1, h: 0.95, d: 0.55 },
  gate: { w: 2.15, h: 2.75, d: 0.6 },
  block: { w: 2.0, h: 2.45, d: 1.3 },
};


/** Remove root-bone translation/rotation tracks so a clip plays in place. */
function stripRootMotion(clip: THREE.AnimationClip, position: boolean, rotation: boolean): THREE.AnimationClip {
  const rootTrack = clip.tracks.find((t) => t.name.endsWith(".position"));
  if (!rootTrack) return clip;
  const rootName = rootTrack.name.split(".")[0];
  const tracks = clip.tracks.filter((t) => {
    const parts = t.name.split(".");
    const node = parts[0];
    const prop = parts[parts.length - 1];
    if (node !== rootName) return true;
    if (prop === "position" && position) return false;
    if ((prop === "quaternion" || prop === "rotation") && rotation) return false;
    return true;
  });
  return new THREE.AnimationClip(clip.name, clip.duration, tracks);
}

export class GameRenderer {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;

  private segments: THREE.Object3D[] = [];
  private segmentWorld: WorldKey = "city";
  private sky!: THREE.Mesh;
  private fogColor = new THREE.Color(THEMES.city.fog);
  private targetFog = new THREE.Color(THEMES.city.fog);

  private playerRoot = new THREE.Group();
  private mixer: THREE.AnimationMixer | null = null;
  private actions: THREE.AnimationAction[] = [];
  private currentAction = -1;
  private armBones: THREE.Bone[] = [];
  private playerShadow!: THREE.Mesh;

  private obstacleProtos = new Map<string, THREE.Object3D>();
  private propProtos = new Map<string, THREE.Object3D>();
  private propsReady = false;
  private coinProto!: THREE.Object3D;
  private entityMeshes = new Map<number, THREE.Object3D>();
  private pool: Record<string, THREE.Object3D[]> = { coin: [], barrier: [], gate: [], block: [] };

  private shakeT = 0;
  private clockT = 0;
  private lastWorldIndex = -1;

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.scene.background = this.fogColor;
    this.scene.fog = new THREE.Fog(THEMES.city.fog, 26, 105);

    this.camera = new THREE.PerspectiveCamera(58, 1, 0.1, 500);
    this.camera.position.set(0, 3.3, 6.9);
    this.camera.lookAt(0, 1.3, -10);

    // Lights only affect the character and GLB obstacles (world is unlit)
    this.scene.add(new THREE.AmbientLight(0xffffff, 2.3));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4);
    sun.position.set(3, 10, 4);
    this.scene.add(sun);

    this.setWorld("city", true);
    this.buildPlayerPlaceholder();
    this.loadPlayer();
    this.loadObstacles();
    this.loadDecorProps();
    this.buildCoin();
    this.resize();
  }

  /* ---------- world ---------- */

  private setWorld(world: WorldKey, force = false) {
    if (!force && world === this.segmentWorld) return;
    this.segmentWorld = world;

    for (const segment of this.segments) this.scene.remove(segment);
    this.segments = [buildSegment(world), buildSegment(world)];
    this.segments[0].position.z = 30;
    this.segments[1].position.z = 30 - SEGMENT_LENGTH;
    for (const segment of this.segments) this.scene.add(segment);

    if (this.sky) this.scene.remove(this.sky);
    this.sky = buildSky(world);
    this.scene.add(this.sky);

    this.targetFog = new THREE.Color(THEMES[world].fog);
    this.fillPropSlots();
  }

  /* ---------- player ---------- */

  private buildPlayerPlaceholder() {
    this.playerRoot.rotation.y = Math.PI / 2;
    this.playerShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.72, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38 }),
    );
    this.playerShadow.rotation.x = -Math.PI / 2;
    this.playerShadow.position.y = 0.02;
    this.scene.add(this.playerShadow);
    this.scene.add(this.playerRoot);
  }

  private async loadPlayer() {
    try {
      const gltf = await gltfLoader.loadAsync(`/game/3d/pepe-animated.glb${ASSET_V}`);
      const model = skeletonClone(gltf.scene);
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const scale = PLAYER_HEIGHT / Math.max(size.y, 0.0001);
      model.scale.setScalar(scale);
      const scaled = new THREE.Box3().setFromObject(model);
      model.position.y -= scaled.min.y;
      this.playerRoot.add(model);

      // The chunky torso hides the short arms from behind — collect them so the
      // render loop can beef them up and swing them wider every frame.
      model.traverse((node) => {
        if ((node as THREE.Bone).isBone && /^[LR]_(Upperarm|Forearm)$/.test(node.name)) {
          this.armBones.push(node as THREE.Bone);
        }
      });

      this.mixer = new THREE.AnimationMixer(model);
      // Tripo presets bake root motion (jump spins, dive lunges sideways);
      // the engine already moves the player, so strip it from those clips.
      const clips = gltf.animations.map((clip: THREE.AnimationClip, index: number) => {
        if (index === 2) return stripRootMotion(clip, true, true); // jump: no root move, no root spin
        if (index === 3) return stripRootMotion(clip, true, true); // dive/slide: same
        if (index === 4) return stripRootMotion(clip, true, false); // hurt: keep the fall rotation
        return clip;
      });
      this.actions = clips.map((clip: THREE.AnimationClip) => this.mixer!.clipAction(clip));
      // 0 idle · 1 run · 2 jump · 3 dive/slide · 4 hurt
      this.playAction(0);
    } catch {
      // Placeholder capsule if the model is missing
      const capsule = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.45, 0.9, 6, 12),
        new THREE.MeshStandardMaterial({ color: 0x4ade80 }),
      );
      capsule.position.y = 0.95;
      this.playerRoot.add(capsule);
    }
  }

  private playAction(index: number, fade = 0.16, once = false) {
    if (!this.mixer || !this.actions[index] || this.currentAction === index) return;
    const next = this.actions[index];
    next.reset();
    next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    next.clampWhenFinished = once;
    if (this.currentAction >= 0 && this.actions[this.currentAction]) {
      next.crossFadeFrom(this.actions[this.currentAction], fade, false);
    }
    next.play();
    this.currentAction = index;
  }

  /* ---------- entities ---------- */

  private async loadObstacles() {
    for (const kind of ["barrier", "gate", "block"] as const) {
      try {
        const gltf = await gltfLoader.loadAsync(`/game/3d/obstacle-${kind}.glb${ASSET_V}`);
        const model = gltf.scene;
        // Dark PBR albedo reads pitch-black at distance — re-emit the texture as glow
        model.traverse((node) => {
          const mesh = node as THREE.Mesh;
          if (mesh.isMesh && mesh.material) {
            const mat = mesh.material as THREE.MeshStandardMaterial;
            mat.emissiveMap = mat.map;
            mat.emissive = new THREE.Color(0.5, 0.5, 0.5);
          }
        });
        const spec = OBSTACLE_SIZE[kind];
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        model.scale.set(
          spec.w / Math.max(size.x, 0.0001),
          spec.h / Math.max(size.y, 0.0001),
          spec.d / Math.max(size.z, 0.0001),
        );
        const scaled = new THREE.Box3().setFromObject(model);
        const center = scaled.getCenter(new THREE.Vector3());
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= scaled.min.y;
        const wrapper = new THREE.Group();
        wrapper.add(model);
        this.obstacleProtos.set(kind, wrapper);
      } catch {
        // fallback: neon box
        const spec = OBSTACLE_SIZE[kind];
        const geo = new THREE.BoxGeometry(spec.w, spec.h, 0.6);
        const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x1b1430, emissive: 0x7c3aed, emissiveIntensity: 0.5 }));
        mesh.position.y = spec.h / 2;
        const wrapper = new THREE.Group();
        wrapper.add(mesh);
        this.obstacleProtos.set(kind, wrapper);
      }
    }
  }

  private async loadDecorProps() {
    for (const name of ["doge-monument", "cactus-toon", "rocket-toon", "desert-torch", "moon-pylon"]) {
      try {
        const gltf = await gltfLoader.loadAsync(`/game/3d/${name}.glb${ASSET_V}`);
        this.propProtos.set(name, gltf.scene);
      } catch {
        // Prop not generated yet — slots simply stay empty.
      }
    }
    this.propsReady = true;
    this.fillPropSlots();
  }

  /** Populate decor slots (placed by buildSegment) with the loaded 3D props. */
  private fillPropSlots() {
    if (!this.propsReady) return;
    for (const segment of this.segments) {
      segment.traverse((child) => {
        const slot = child.userData.propSlot as { name: string; h: number } | undefined;
        if (!slot || child.userData.filled) return;
        const proto = this.propProtos.get(slot.name);
        if (!proto) return;
        const model = proto.clone();
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const scale = slot.h / Math.max(size.y, 0.0001);
        model.scale.setScalar(scale);
        const scaled = new THREE.Box3().setFromObject(model);
        const center = scaled.getCenter(new THREE.Vector3());
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= scaled.min.y;
        child.add(model);
        child.userData.filled = true;
      });
    }
  }

  private buildCoin() {
    const group = new THREE.Group();
    const texture = loadTexture("/images/generated/gear/peper-coin.png");
    const face = new THREE.Mesh(
      new THREE.CircleGeometry(0.42, 26),
      new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide }),
    );
    group.add(face);
    this.coinProto = group;
  }

  private makeEntityMesh(kind: Entity["kind"]): THREE.Object3D {
    const cached = this.pool[kind].pop();
    if (cached) return cached;
    if (kind === "coin") return this.coinProto.clone();
    const proto = this.obstacleProtos.get(kind);
    if (proto) return proto.clone();
    return new THREE.Group();
  }

  /* ---------- frame ---------- */

  crash() {
    this.shakeT = 0.4;
    this.playAction(4, 0.08, true);
  }

  resize() {
    const { clientWidth, clientHeight } = this.canvas.parentElement ?? this.canvas;
    this.renderer.setSize(clientWidth, clientHeight, false);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
  }

  render(state: RunState, dt: number) {
    this.clockT += dt;
    const p = state.player;
    const running = state.phase === "running";

    // World follows the selected run world
    if (state.worldIndex !== this.lastWorldIndex) {
      this.lastWorldIndex = state.worldIndex;
      this.setWorld(WORLDS[state.worldIndex] ?? "city");
    }

    this.fogColor.lerp(this.targetFog, Math.min(1, 2.4 * dt));
    (this.scene.fog as THREE.Fog).color.copy(this.fogColor);
    (this.scene.background as THREE.Color).copy(this.fogColor);

    // Menu showcase: run facing the camera, close to it; gameplay: chased from behind
    const menuMode = state.phase === "menu";
    const targetYaw = menuMode ? -Math.PI / 2 : Math.PI / 2; // Tripo GLBs face +X
    const targetZ = menuMode ? 1.0 : 0;
    this.playerRoot.rotation.y += (targetYaw - this.playerRoot.rotation.y) * Math.min(1, 7 * dt);
    this.playerRoot.position.z += (targetZ - this.playerRoot.position.z) * Math.min(1, 7 * dt);

    // Animation state machine
    if (this.mixer) {
      if (state.phase === "menu") this.playAction(1, 0.25); // run in place on the menu
      else if (state.phase === "paused") this.playAction(0, 0.25);
      else if (state.phase === "gameover") this.playAction(4, 0.1, true);
      else if (p.jumping) this.playAction(2, 0.09, true);
      else if (p.sliding) this.playAction(3, 0.09, true);
      else this.playAction(1, 0.14);
      const speedFactor = running ? Math.max(1, state.speed / GAME.baseSpeed) : 1;
      this.mixer.timeScale = this.currentAction === 1 ? speedFactor : 1;
      this.mixer.update(dt);
      // Post-mixer: thicken the arms, push them clear of the torso and add a
      // sprinter pump (the retargeted run clip barely moves them)
      const cfg = { ...ARM_DEFAULTS, ...(globalThis as { __armCfg?: object }).__armCfg };
      const runClip = this.actions[1];
      const pumping = this.currentAction === 1 && runClip;
      const cycle = pumping ? (runClip.time / Math.max(runClip.getClip().duration, 0.001)) * Math.PI * 2 + cfg.phase : 0;
      for (const bone of this.armBones) {
        const left = bone.name.startsWith("L");
        const sign = left ? 1 : -1;
        if (bone.name.endsWith("Upperarm")) {
          bone.scale.setScalar(cfg.scale);
          const swing = pumping ? (cfg.bias + Math.sin(cycle) * cfg.swing) * sign : 0;
          applyArmPose(bone, swing, cfg.out * sign, cfg.ax);
        } else if (pumping) {
          // Elbows stay bent like a sprinter
          applyArmPose(bone, cfg.elbow * -sign, 0, cfg.ax);
        }
      }
    }

    // Player transform — the menu ignores the last run's lane and recenters
    if (menuMode) {
      this.playerRoot.position.x += (0 - this.playerRoot.position.x) * Math.min(1, 7 * dt);
      this.playerRoot.position.y = 0;
      this.playerRoot.rotation.z = 0;
    } else {
      this.playerRoot.position.x = p.x;
      this.playerRoot.position.y = p.y;
      this.playerRoot.rotation.z = (GAME.lanes[p.lane] - p.x) * -0.06;
    }
    // Real slide feel: lean back with feet forward + squash toward the low hitbox
    const targetSquash = p.sliding ? 0.72 : 1;
    this.playerRoot.scale.y += (targetSquash - this.playerRoot.scale.y) * Math.min(1, 14 * dt);
    const targetPitch = p.sliding ? -0.72 : 0;
    this.playerRoot.rotation.x += (targetPitch - this.playerRoot.rotation.x) * Math.min(1, 14 * dt);
    const airT = Math.min(1, p.y / GAME.jumpHeight);
    this.playerShadow.position.x = this.playerRoot.position.x;
    this.playerShadow.position.z = this.playerRoot.position.z;
    this.playerShadow.scale.setScalar(1 - airT * 0.4);
    (this.playerShadow.material as THREE.MeshBasicMaterial).opacity = 0.38 - airT * 0.2;

    // Camera chase + shake
    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeT > 0) {
      this.shakeT -= dt;
      const amp = this.shakeT * 0.5;
      shakeX = (Math.random() - 0.5) * amp;
      shakeY = (Math.random() - 0.5) * amp;
    }
    if (menuMode) {
      // Showcase framing: low close camera on the character running toward us
      this.camera.position.x += (0 - this.camera.position.x) * Math.min(1, 5 * dt);
      this.camera.position.y += (1.75 - this.camera.position.y) * Math.min(1, 5 * dt);
      this.camera.position.z += (4.4 - this.camera.position.z) * Math.min(1, 5 * dt);
      this.camera.lookAt(0, 1.05, 1.0);
    } else {
      this.camera.position.x += (p.x * 0.42 - this.camera.position.x) * Math.min(1, 6 * dt) + shakeX;
      this.camera.position.y += (3.3 + shakeY - this.camera.position.y) * Math.min(1, 8 * dt);
      this.camera.position.z += (6.9 - this.camera.position.z) * Math.min(1, 8 * dt);
      this.camera.lookAt(this.camera.position.x * 0.6, 1.3, -10);
    }

    // Scroll world segments
    const dz = running ? state.speed * dt : 1.6 * dt;
    for (const segment of this.segments) {
      segment.position.z += dz;
      if (segment.position.z > 34 + SEGMENT_LENGTH) {
        segment.position.z -= SEGMENT_LENGTH * 2;
      }
    }

    // Entities
    const seen = new Set<number>();
    for (const e of state.entities) {
      seen.add(e.id);
      let mesh = this.entityMeshes.get(e.id);
      if (!mesh) {
        mesh = this.makeEntityMesh(e.kind);
        mesh.userData.kind = e.kind;
        this.entityMeshes.set(e.id, mesh);
        this.scene.add(mesh);
      }
      mesh.position.set(GAME.lanes[e.lane], e.kind === "coin" ? (e.y ?? 0.6) : 0, e.z);
      mesh.visible = !menuMode; // leftover entities from the last run stay hidden on the menu
      if (e.kind === "coin") mesh.rotation.y = this.clockT * 3.2 + e.id * 0.7;
    }
    for (const [id, mesh] of this.entityMeshes) {
      if (!seen.has(id)) {
        this.scene.remove(mesh);
        this.pool[mesh.userData.kind as string]?.push(mesh);
        this.entityMeshes.delete(id);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.renderer.dispose();
  }
}
