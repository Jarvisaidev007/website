export type GamePhase = "menu" | "running" | "paused" | "gameover";

export type ObstacleKind = "barrier" | "gate" | "block";

export interface Entity {
  id: number;
  lane: number;
  z: number;
  /** Coins only */
  y?: number;
  kind: "coin" | ObstacleKind;
  collected?: boolean;
}

export interface PlayerState {
  lane: number;
  /** Interpolated x position in world units */
  x: number;
  y: number;
  jumpT: number;
  slideT: number;
  jumping: boolean;
  sliding: boolean;
}

export interface RunState {
  phase: GamePhase;
  speed: number;
  distance: number;
  score: number;
  coins: number;
  boost: number;
  boostActive: boolean;
  boostT: number;
  player: PlayerState;
  entities: Entity[];
  scoreMult: number;
  worldIndex: number;
  best: number;
}

export type GameAction = "left" | "right" | "jump" | "slide" | "pause";
