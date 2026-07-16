/** Looped per-world music + one-shot SFX (fal-generated, /public/game/audio). */
const sfxCache = new Map<string, HTMLAudioElement>();
let music: HTMLAudioElement | null = null;
let currentTrack = "";

const WORLD_TRACKS = ["/game/audio/music-city.mp3", "/game/audio/music-desert.mp3", "/game/audio/music-moon.mp3"];

export function playMusic(worldIndex = 0) {
  const track = WORLD_TRACKS[worldIndex] ?? WORLD_TRACKS[0];
  if (music && currentTrack === track) {
    music.currentTime = 0;
    music.play().catch(() => {});
    return;
  }
  music?.pause();
  music = new Audio(track);
  music.loop = true;
  music.volume = 0.4;
  currentTrack = track;
  music.play().catch(() => {
    // First-gen fallback track
    if (track !== "/game/audio/bgmusic.mp3") {
      music = new Audio("/game/audio/bgmusic.mp3");
      music.loop = true;
      music.volume = 0.4;
      currentTrack = "/game/audio/bgmusic.mp3";
      music.play().catch(() => {});
    }
  });
}

export function stopMusic() {
  music?.pause();
}

export function playSfx(name: "coin" | "jump" | "slide" | "crash" | "powerup", volume = 0.75) {
  let base = sfxCache.get(name);
  if (!base) {
    base = new Audio(`/game/audio/${name}.mp3`);
    sfxCache.set(name, base);
  }
  const sound = base.cloneNode() as HTMLAudioElement;
  sound.volume = volume;
  sound.play().catch(() => {});
}
