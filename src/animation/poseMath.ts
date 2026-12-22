import type { PrayerPose, TransitionKeyframe } from '../types';

export const STAGE_WIDTH = 560;
export const STAGE_HEIGHT = 320;
export const GROUND_Y = 272;

// Anatomical segment lengths (balanced adult modest silhouette)
export const SEG = {
  torso: 58,
  neck: 10,
  headRadius: 13.5,
  thigh: 46,
  shin: 46,
  foot: 22,
  upperArm: 31,
  forearm: 30,
};

export interface Vec2 {
  x: number;
  y: number;
}

export interface SolvedSkeleton {
  hip: Vec2;
  shoulder: Vec2;
  neckBase: Vec2;
  headCenter: Vec2;
  headTop: Vec2;
  kneeFront: Vec2;
  ankleFront: Vec2;
  toeFront: Vec2;
  heelFront: Vec2;
  kneeBack: Vec2;
  ankleBack: Vec2;
  toeBack: Vec2;
  heelBack: Vec2;
  elbowFront: Vec2;
  handFront: Vec2;
  elbowBack: Vec2;
  handBack: Vec2;
  lowestY: number;
  backAngleDeg: number;
  kneeFrontAngleDeg: number;
  headYaw: number;
  headDeg: number;
  torsoDeg: number;
  handState: NonNullable<PrayerPose['handState']>;
  shahadahFinger: boolean;
}

const D2R = Math.PI / 180;

/** Unit vector starting from straight UP (0, -1), rotating clockwise toward Qibla (+x) */
function upVec(deg: number): Vec2 {
  const r = deg * D2R;
  return { x: Math.sin(r), y: -Math.cos(r) };
}

/** Unit vector starting from straight DOWN (0, +1), rotating counter-clockwise toward Qibla (+x) */
function downVec(deg: number): Vec2 {
  const r = deg * D2R;
  return { x: Math.sin(r), y: Math.cos(r) };
}

function add(a: Vec2, b: Vec2, scale = 1): Vec2 {
  return { x: a.x + b.x * scale, y: a.y + b.y * scale };
}

/**
 * Forward-kinematics solver with strict ground clamping so feet, knees, hands,
 * and forehead never sink below or awkwardly float above the prayer mat.
 */
export function solvePose(pose: PrayerPose): SolvedSkeleton {
  const baseHip: Vec2 = { x: pose.hipX, y: pose.hipY };

  const torsoDir = upVec(pose.torsoDeg);
  const shoulder = add(baseHip, torsoDir, SEG.torso);
  const neckBase = add(shoulder, torsoDir, 2);

  const headWorldDeg = pose.torsoDeg + pose.headDeg;
  const headDir = upVec(headWorldDeg);
  const headCenter = add(neckBase, headDir, SEG.neck + SEG.headRadius * 0.85);
  const headTop = add(headCenter, headDir, SEG.headRadius);

  // Legs (angles in world space relative to straight DOWN for smooth ground transitions)
  const thighFDir = downVec(pose.thighFrontDeg);
  const kneeFront = add(baseHip, thighFDir, SEG.thigh);
  const shinFDir = downVec(pose.shinFrontDeg);
  const ankleFront = add(kneeFront, shinFDir, SEG.shin);
  // Foot orientation: 0 = flat right (+x), +deg = heel lifted / toes planted down-right
  const footFDir = { x: Math.cos(pose.footFrontDeg * D2R), y: Math.sin(pose.footFrontDeg * D2R) };
  const toeFront = add(ankleFront, footFDir, SEG.foot);
  const heelFront = add(ankleFront, footFDir, -7);

  const thighBDir = downVec(pose.thighBackDeg);
  const kneeBack = add(baseHip, thighBDir, SEG.thigh);
  const shinBDir = downVec(pose.shinBackDeg);
  const ankleBack = add(kneeBack, shinBDir, SEG.shin);
  const footBDir = { x: Math.cos(pose.footBackDeg * D2R), y: Math.sin(pose.footBackDeg * D2R) };
  const toeBack = add(ankleBack, footBDir, SEG.foot);
  const heelBack = add(ankleBack, footBDir, -7);

  // Arms (world-space angles from straight DOWN prevent helicopter swings during Ruku/Secde)
  const uArmFDir = downVec(pose.upperArmFrontDeg);
  const elbowFront = add(shoulder, uArmFDir, SEG.upperArm);
  const fArmFDir = downVec(pose.forearmFrontDeg);
  const handFront = add(elbowFront, fArmFDir, SEG.forearm);

  const uArmBDir = downVec(pose.upperArmBackDeg);
  const elbowBack = add(shoulder, uArmBDir, SEG.upperArm);
  const fArmBDir = downVec(pose.forearmBackDeg);
  const handBack = add(elbowBack, fArmBDir, SEG.forearm);

  // Compute lowest anatomical contact point (feet soles, knee caps, or forehead)
  const lowestCandidate = Math.max(
    ankleFront.y + 6,
    toeFront.y + 4,
    heelFront.y + 4,
    ankleBack.y + 6,
    toeBack.y + 4,
    kneeFront.y + 6.5,
    kneeBack.y + 6.5,
    headCenter.y + SEG.headRadius
  );

  // Shift entire rig vertically so lowest contact sits exactly on the mat (GROUND_Y)
  const dy = GROUND_Y - lowestCandidate;
  const shift = (p: Vec2): Vec2 => ({ x: p.x, y: p.y + dy });

  // Clean bend angle of front knee for educational guide readout
  const thighAngle = pose.thighFrontDeg;
  const shinAngle = pose.shinFrontDeg;
  const kneeInterior = Math.max(30, Math.min(180, Math.round(180 - Math.abs(thighAngle - shinAngle))));

  return {
    hip: shift(baseHip),
    shoulder: shift(shoulder),
    neckBase: shift(neckBase),
    headCenter: shift(headCenter),
    headTop: shift(headTop),
    kneeFront: shift(kneeFront),
    ankleFront: shift(ankleFront),
    toeFront: shift(toeFront),
    heelFront: shift(heelFront),
    kneeBack: shift(kneeBack),
    ankleBack: shift(ankleBack),
    toeBack: shift(toeBack),
    heelBack: shift(heelBack),
    elbowFront: shift(elbowFront),
    handFront: shift(handFront),
    elbowBack: shift(elbowBack),
    handBack: shift(handBack),
    lowestY: GROUND_Y,
    backAngleDeg: Math.round(pose.torsoDeg),
    kneeFrontAngleDeg: kneeInterior,
    headYaw: pose.headYaw,
    headDeg: pose.headDeg,
    torsoDeg: pose.torsoDeg,
    handState: pose.handState ?? 'neutral',
    shahadahFinger: Boolean(pose.shahadahFinger),
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Smooth cubic ease-in-out curve for calm, dignified prayer motion */
export function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function interpolatePose(a: PrayerPose, b: PrayerPose, t: number): PrayerPose {
  const e = easeInOutCubic(t);
  return {
    hipX: lerp(a.hipX, b.hipX, e),
    hipY: lerp(a.hipY, b.hipY, e),
    torsoDeg: lerp(a.torsoDeg, b.torsoDeg, e),
    headDeg: lerp(a.headDeg, b.headDeg, e),
    thighFrontDeg: lerp(a.thighFrontDeg, b.thighFrontDeg, e),
    shinFrontDeg: lerp(a.shinFrontDeg, b.shinFrontDeg, e),
    footFrontDeg: lerp(a.footFrontDeg, b.footFrontDeg, e),
    thighBackDeg: lerp(a.thighBackDeg, b.thighBackDeg, e),
    shinBackDeg: lerp(a.shinBackDeg, b.shinBackDeg, e),
    footBackDeg: lerp(a.footBackDeg, b.footBackDeg, e),
    upperArmFrontDeg: lerp(a.upperArmFrontDeg, b.upperArmFrontDeg, e),
    forearmFrontDeg: lerp(a.forearmFrontDeg, b.forearmFrontDeg, e),
    upperArmBackDeg: lerp(a.upperArmBackDeg, b.upperArmBackDeg, e),
    forearmBackDeg: lerp(a.forearmBackDeg, b.forearmBackDeg, e),
    headYaw: lerp(a.headYaw, b.headYaw, e),
    handState: e < 0.5 ? a.handState : b.handState,
    shahadahFinger: e < 0.5 ? a.shahadahFinger : b.shahadahFinger,
  };
}

export function sampleKeyframes(
  keyframes: TransitionKeyframe[],
  progress: number
): { pose: PrayerPose; caption: string } {
  const p = Math.max(0, Math.min(1, progress));
  if (keyframes.length === 0) {
    throw new Error('Keyframe list cannot be empty');
  }
  if (keyframes.length === 1 || p <= keyframes[0].t) {
    return { pose: keyframes[0].pose, caption: keyframes[0].caption };
  }
  const last = keyframes[keyframes.length - 1];
  if (p >= last.t) {
    return { pose: last.pose, caption: last.caption };
  }

  for (let i = 0; i < keyframes.length - 1; i++) {
    const start = keyframes[i];
    const end = keyframes[i + 1];
    if (p >= start.t && p <= end.t) {
      const span = end.t - start.t;
      const localT = span <= 0 ? 1 : (p - start.t) / span;
      return {
        pose: interpolatePose(start.pose, end.pose, localT),
        caption: localT < 0.55 ? start.caption : end.caption,
      };
    }
  }
  return { pose: last.pose, caption: last.caption };
}

/**
 * Samples keyframes with gentle stillness (tuma'nîne / tadîl-i erkân) at the
 * beginning and end of each transition so movements feel calm and unhurried.
 */
export function sampleKeyframesWithHold(
  keyframes: TransitionKeyframe[],
  progress: number,
  startHold = 0.08,
  endHold = 0.14
): { pose: PrayerPose; caption: string; phase: 'start' | 'move' | 'hold' } {
  const p = Math.max(0, Math.min(1, progress));
  if (p <= startHold) {
    const s = sampleKeyframes(keyframes, 0);
    return { ...s, phase: 'start' };
  }
  if (p >= 1 - endHold) {
    const s = sampleKeyframes(keyframes, 1);
    return { ...s, phase: 'hold' };
  }
  const remapped = (p - startHold) / Math.max(0.01, 1 - startHold - endHold);
  const s = sampleKeyframes(keyframes, remapped);
  return { ...s, phase: 'move' };
}
