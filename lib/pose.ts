/** Press figurine poses. +X right, +Y up, +Z viewer. lift absolute, rest 0.2; other channels are neutral offsets. */
export type Action = "hello" | "print" | "point" | "cheer";

export type Pose = {
  lift: number;
  bend: number;
  swing: number;
  nod: number;
  lean: number;
  hop: number;
  gaze: number;
  done: boolean;
};

/** Even-length t,v pairs. Order: lift, bend, swing, nod, lean, hop, gaze. */
type Track = number[];

const CLIPS: Record<Action, { dur: number; tr: Track[] }> = {
  hello: {
    dur: 2,
    tr: [
      [0, 0.2, 0.3, 2.1, 0.48, 2.25, 1.22, 2.2, 1.52, 1.25, 1.76, 0.48, 2, 0.2],
      [0, 0, 0.3, 0.72, 0.48, 0.9, 1.22, 0.84, 1.55, 0.32, 2, 0],
      [0, 0, 0.26, 0, 0.41, -0.5, 0.63, 0.5, 0.86, -0.5, 1.08, 0.5, 1.32, 0, 2, 0],
      [0, 0, 0.42, 0.1, 0.9, 0.06, 1.35, 0.04, 2, 0],
      [0, 0, 0.36, 0.08, 0.7, 0.12, 1.08, 0.05, 1.5, 0.02, 2, 0],
      [0, 0, 2, 0],
      [0, 0, 0.36, 0.2, 0.95, 0.3, 1.4, 0.08, 2, 0],
    ],
  },
  print: {
    dur: 1.5,
    tr: [
      [0, 0.2, 0.2, 0.62, 0.38, 1.12, 0.56, 0.58, 0.76, 1.08, 1.02, 0.42, 1.28, 0.28, 1.5, 0.2],
      [0, 0, 0.2, 0.28, 0.38, 0.6, 0.56, 0.22, 0.76, 0.56, 1.02, 0.16, 1.5, 0],
      [0, 0, 0.28, 0.16, 0.46, -0.2, 0.64, 0.18, 0.86, -0.08, 1.5, 0],
      [0, 0, 0.22, 0.28, 0.46, 0.46, 0.78, 0.32, 1.02, -0.26, 1.26, -0.06, 1.5, 0],
      [0, 0, 0.28, 0.06, 0.55, 0.1, 1.02, -0.04, 1.5, 0],
      [0, 0, 1.5, 0],
      [0, 0, 0.32, -0.16, 0.7, -0.1, 1.08, 0.2, 1.5, 0],
    ],
  },
  point: {
    dur: 1.7,
    tr: [
      [0, 0.2, 0.3, 1.35, 0.52, 2.18, 1.08, 2.25, 1.3, 1.45, 1.5, 0.55, 1.7, 0.2],
      [0, 0, 0.4, 0.16, 0.85, 0.26, 1.25, 0.1, 1.7, 0],
      [0, 0, 0.45, 0.06, 0.9, 0, 1.7, 0],
      [0, 0, 0.32, -0.14, 0.58, -0.34, 1.12, -0.28, 1.4, -0.06, 1.7, 0],
      [0, 0, 0.42, -0.04, 0.9, -0.08, 1.32, -0.02, 1.7, 0],
      [0, 0, 1.7, 0],
      [0, 0, 0.36, 0.14, 0.7, 0.32, 1.15, 0.18, 1.7, 0],
    ],
  },
  cheer: {
    dur: 1.8,
    tr: [
      [0, 0.2, 0.22, 1.3, 0.4, 2.18, 1.08, 2.12, 1.36, 0.78, 1.58, 0.36, 1.8, 0.2],
      [0, 0, 0.24, 0.4, 0.48, 0.8, 1.05, 0.58, 1.38, 0.16, 1.8, 0],
      [0, 0, 0.24, 0, 0.35, -0.42, 0.54, 0.48, 0.73, -0.44, 0.93, 0.42, 1.18, 0, 1.8, 0],
      [0, 0, 0.32, -0.08, 0.68, 0.06, 1.08, -0.03, 1.8, 0],
      [0, 0, 0.28, 0.06, 0.52, 0.12, 0.82, 0.04, 1.16, 0.02, 1.8, 0],
      [0, 0, 0.27, 0, 0.43, 0.05, 0.58, 0.006, 0.76, 0.045, 1.02, 0.008, 1.32, 0, 1.8, 0],
      [0, 0, 0.32, 0.12, 0.68, 0.24, 1.08, 0.06, 1.8, 0],
    ],
  },
};

function ease(u: number): number {
  const t = u < 0 ? 0 : u > 1 ? 1 : u;
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function sample(track: Track, time: number): number {
  if (time <= track[0]) return track[1];
  for (let i = 2; i < track.length; i += 2) {
    const t1 = track[i];
    if (time < t1) {
      const t0 = track[i - 2];
      const u = ease((time - t0) / (t1 - t0));
      const v0 = track[i - 1];
      return v0 + (track[i + 1] - v0) * u;
    }
    if (time === t1) return track[i + 1];
  }
  return track[track.length - 1];
}

function rest(done: boolean): Pose {
  return { lift: 0.2, bend: 0, swing: 0, nod: 0, lean: 0, hop: 0, gaze: 0, done };
}

export function poseAt(action: Action, seconds: number): Pose {
  const clip = CLIPS[action];
  if (!(seconds > 0)) return rest(false);
  if (seconds >= clip.dur) return rest(true);
  const tr = clip.tr;
  return {
    lift: sample(tr[0], seconds),
    bend: sample(tr[1], seconds),
    swing: sample(tr[2], seconds),
    nod: sample(tr[3], seconds),
    lean: sample(tr[4], seconds),
    hop: sample(tr[5], seconds),
    gaze: sample(tr[6], seconds),
    done: false,
  };
}
