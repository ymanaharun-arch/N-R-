import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GROUND_Y, solvePose } from '../animation/poseMath';
import type { PrayerPose } from '../types';
import { PrayerFigure } from './PrayerFigure';

export type CameraPreset = 'side' | 'threeQuarter' | 'front' | 'top' | 'secde';

const CAMERA_PRESETS: Record<CameraPreset, { label: string; pos: [number, number, number]; target: [number, number, number] }> = {
  threeQuarter: { label: '3/4 Çapraz', pos: [1.52, 1.44, 2.68], target: [0.05, 0.72, 0] },
  side: { label: 'Yan Profil', pos: [0.05, 0.94, 2.95], target: [0.05, 0.74, 0] },
  front: { label: 'Ön (Kıble)', pos: [2.68, 1.15, 0.0], target: [0.0, 0.72, 0] },
  secde: { label: 'Secde Yakın', pos: [0.95, 0.56, 1.72], target: [0.24, 0.28, 0] },
  top: { label: 'Üstten', pos: [0.0, 3.3, 0.82], target: [0.0, 0.42, 0] },
};

// Map SVG coordinates (px) to Three.js metric coordinates (m)
const PX_TO_M = 1 / 106;
const ORIGIN_X = 236;

// Pre-allocated math helpers (zero GC inside animation / update loops)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/** Generate high-resolution procedural woven emerald & antique gold prayer mat texture */
function createSeccadeTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base woven emerald
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, '#0f4c3c');
  grad.addColorStop(0.5, '#135b49');
  grad.addColorStop(1, '#0e4738');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Fine textile weave grain
  ctx.fillStyle = 'rgba(255, 255, 255, 0.028)';
  for (let x = 0; x < canvas.width; x += 4) {
    ctx.fillRect(x, 0, 1, canvas.height);
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
  for (let y = 0; y < canvas.height; y += 6) {
    ctx.fillRect(0, y, canvas.width, 1);
  }

  // Outer antique gold frame
  ctx.strokeStyle = '#c8a359';
  ctx.lineWidth = 10;
  ctx.strokeRect(22, 22, canvas.width - 44, canvas.height - 44);

  ctx.strokeStyle = 'rgba(232, 207, 148, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

  // Subtle decorative border dots
  ctx.fillStyle = 'rgba(218, 184, 114, 0.45)';
  for (let x = 70; x < canvas.width - 60; x += 28) {
    ctx.beginPath();
    ctx.arc(x, 32, 2.6, 0, Math.PI * 2);
    ctx.arc(x, canvas.height - 32, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mihrab pointed arch oriented toward Qibla (+X = right edge)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(86, 86);
  ctx.lineTo(745, 86);
  ctx.quadraticCurveTo(855, 86, 922, 256);
  ctx.quadraticCurveTo(855, 426, 745, 426);
  ctx.lineTo(86, 426);
  ctx.closePath();
  ctx.fillStyle = '#0d4033';
  ctx.fill();
  ctx.strokeStyle = '#d4ae60';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Inner delicate line
  ctx.beginPath();
  ctx.moveTo(108, 108);
  ctx.lineTo(736, 108);
  ctx.quadraticCurveTo(830, 108, 888, 256);
  ctx.quadraticCurveTo(830, 404, 736, 404);
  ctx.lineTo(108, 404);
  ctx.closePath();
  ctx.strokeStyle = 'rgba(212, 174, 96, 0.48)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle 8-point star medallion centered inside the mat
  const cx = 460;
  const cy = 256;
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(212, 174, 96, 0.4)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 2; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.strokeRect(-72, -72, 144, 144);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(212, 174, 96, 0.28)';
  ctx.fill();
  ctx.restore();

  // Subtle corner diamond ornaments for authentic woven border richness
  const corners: Array<[number, number]> = [
    [66, 66],
    [canvas.width - 66, 66],
    [66, canvas.height - 66],
    [canvas.width - 66, canvas.height - 66],
  ];
  ctx.fillStyle = 'rgba(218, 184, 114, 0.52)';
  for (const [qx, qy] of corners) {
    ctx.save();
    ctx.translate(qx, qy);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-8, -8, 16, 16);
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, anisotropy);
  return texture;
}

/** Generate soft radial contact shadow texture placed directly on the prayer mat */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(8, 22, 18, 0.52)');
  grad.addColorStop(0.55, 'rgba(8, 22, 18, 0.20)');
  grad.addColorStop(1, 'rgba(8, 22, 18, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Generate subtle architectural travertine floor tile texture */
function createFloorTexture(isDark: boolean, anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = isDark ? '#14201c' : '#ebe6dc';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tile grout lines
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(24,38,33,0.055)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 256, 256);
  ctx.strokeRect(256, 0, 256, 256);
  ctx.strokeRect(0, 256, 256, 256);
  ctx.strokeRect(256, 256, 256, 256);

  // Delicate travertine speckle
  for (let i = 0; i < 420; i++) {
    const rx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const ry = (Math.sin(i * 78.233) * 43758.5453) % 1;
    const x = Math.abs(rx) * 512;
    const y = Math.abs(ry) * 512;
    ctx.fillStyle = isDark ? 'rgba(212,174,96,0.03)' : 'rgba(130,115,92,0.05)';
    ctx.fillRect(x, y, 2, 1.5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  texture.anisotropy = Math.min(8, anisotropy);
  return texture;
}

/** Position & orient a cylinder/limb mesh between two 3D points with zero allocation */
function alignSegment(mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, thicknessScale = 1) {
  _dir.subVectors(b, a);
  const len = _dir.length();
  if (len < 0.0001) return;
  mesh.position.addVectors(a, b).multiplyScalar(0.5);
  _dir.multiplyScalar(1 / len);
  _quat.setFromUnitVectors(_up, _dir);
  mesh.quaternion.copy(_quat);
  mesh.scale.set(thicknessScale, len, thicknessScale);
}

interface RigParts {
  root: THREE.Group;
  torso: THREE.Mesh;
  chest: THREE.Mesh;
  robeHem: THREE.Mesh;
  sash: THREE.Mesh;
  neck: THREE.Mesh;
  headGroup: THREE.Group;
  thighR: THREE.Mesh;
  thighL: THREE.Mesh;
  shinR: THREE.Mesh;
  shinL: THREE.Mesh;
  kneeR: THREE.Mesh;
  kneeL: THREE.Mesh;
  footR: THREE.Mesh;
  footL: THREE.Mesh;
  upperArmR: THREE.Mesh;
  upperArmL: THREE.Mesh;
  forearmR: THREE.Mesh;
  forearmL: THREE.Mesh;
  cuffR: THREE.Mesh;
  cuffL: THREE.Mesh;
  elbowR: THREE.Mesh;
  elbowL: THREE.Mesh;
  handR: THREE.Mesh;
  handL: THREE.Mesh;
  shahadahFinger: THREE.Mesh;
  shoulderR: THREE.Mesh;
  shoulderL: THREE.Mesh;
  guideLine: THREE.Line;
  secdeRings: THREE.Group;
  contactShadow: THREE.Mesh;
  shadowTex: THREE.CanvasTexture;
  robeMat: THREE.MeshStandardMaterial;
  robeDarkMat: THREE.MeshStandardMaterial;
  skinMat: THREE.MeshStandardMaterial;
  capMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshStandardMaterial;
}

function createPrayingRig(isSoftwareGl: boolean): RigParts {
  const root = new THREE.Group();

  const robeMat = new THREE.MeshStandardMaterial({
    color: 0x165a48,
    roughness: 0.78,
    metalness: 0.04,
  });
  const robeDarkMat = new THREE.MeshStandardMaterial({
    color: 0x104336,
    roughness: 0.82,
    metalness: 0.03,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xd9b894,
    roughness: 0.56,
    metalness: 0.02,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xf2ede3,
    roughness: 0.88,
    metalness: 0.02,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xc59f54,
    roughness: 0.28,
    metalness: 0.86,
  });

  const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 16);
  const sphereGeo = new THREE.SphereGeometry(1, 16, 14);
  const footGeo = new THREE.BoxGeometry(1, 1, 1);

  const mkLimb = (mat: THREE.Material) => {
    const m = new THREE.Mesh(cylGeo, mat);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = !isSoftwareGl;
    root.add(m);
    return m;
  };
  const mkJoint = (r: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(sphereGeo, mat);
    m.scale.setScalar(r);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = !isSoftwareGl;
    root.add(m);
    return m;
  };

  // Sculpted torso + upper chest + tapered lower robe skirt + antique gold waist sash
  const torso = mkLimb(robeMat);
  const chest = mkJoint(0.19, robeMat);
  chest.scale.set(0.135, 0.148, 0.228);

  const robeHem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.132, 0.178, 0.24, 18),
    robeDarkMat
  );
  robeHem.scale.set(0.95, 1, 1.32);
  robeHem.castShadow = !isSoftwareGl;
  robeHem.receiveShadow = !isSoftwareGl;
  root.add(robeHem);

  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.134, 0.017, 10, 26), goldMat);
  sash.rotation.x = Math.PI / 2;
  sash.castShadow = !isSoftwareGl;
  root.add(sash);

  const neck = mkLimb(skinMat);

  // Respectful faceless sculpted head + takke cap + minimal gaze ridge
  const headGroup = new THREE.Group();
  const cranium = new THREE.Mesh(sphereGeo, skinMat);
  cranium.scale.set(0.115, 0.132, 0.11);
  cranium.castShadow = !isSoftwareGl;
  cranium.receiveShadow = !isSoftwareGl;
  headGroup.add(cranium);

  // Subtle takke cap dome seated over upper crown
  const capDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.118, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    capMat
  );
  capDome.position.set(0, 0.025, 0);
  capDome.scale.set(1.02, 1.04, 0.99);
  capDome.castShadow = !isSoftwareGl;
  headGroup.add(capDome);

  // Gold woven rim band on takke cap
  const capRim = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.008, 8, 24), goldMat);
  capRim.rotation.x = Math.PI / 2;
  capRim.position.set(0, 0.02, 0);
  headGroup.add(capRim);

  // Minimal directional gaze ridge (no eyes/mouth — clear front orientation in 3D!)
  const gazeRidge = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.042, 0.022), skinMat);
  gazeRidge.position.set(0.105, -0.012, 0);
  headGroup.add(gazeRidge);
  // Subtle forehead prayer-direction mark
  const chinTone = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), robeDarkMat);
  chinTone.scale.set(0.55, 0.72, 1.45);
  chinTone.position.set(0.088, -0.072, 0);
  headGroup.add(chinTone);

  root.add(headGroup);

  // Legs (R = +Z closer in side view, L = -Z)
  const thighR = mkLimb(robeMat);
  const thighL = mkLimb(robeDarkMat);
  const shinR = mkLimb(robeMat);
  const shinL = mkLimb(robeDarkMat);
  const kneeR = mkJoint(0.075, robeMat);
  const kneeL = mkJoint(0.075, robeDarkMat);

  const footR = new THREE.Mesh(footGeo, skinMat);
  footR.castShadow = !isSoftwareGl;
  footR.receiveShadow = !isSoftwareGl;
  root.add(footR);

  const footL = new THREE.Mesh(footGeo, skinMat);
  footL.castShadow = !isSoftwareGl;
  footL.receiveShadow = !isSoftwareGl;
  root.add(footL);

  // Arms
  const shoulderR = mkJoint(0.072, robeMat);
  const shoulderL = mkJoint(0.072, robeDarkMat);
  const upperArmR = mkLimb(robeMat);
  const upperArmL = mkLimb(robeDarkMat);
  const forearmR = mkLimb(robeMat);
  const forearmL = mkLimb(robeDarkMat);
  const elbowR = mkJoint(0.055, robeMat);
  const elbowL = mkJoint(0.055, robeDarkMat);

  // Subtle antique gold sleeve cuffs at wrists
  const cuffGeo = new THREE.TorusGeometry(0.052, 0.0085, 8, 18);
  const cuffR = new THREE.Mesh(cuffGeo, goldMat);
  const cuffL = new THREE.Mesh(cuffGeo, goldMat);
  root.add(cuffR, cuffL);

  const handR = mkJoint(0.05, skinMat);
  handR.scale.set(0.072, 0.032, 0.054);
  const handL = mkJoint(0.05, skinMat);
  handL.scale.set(0.072, 0.032, 0.054);

  // Raised right index finger for Tahiyyat Shahadah
  const shahadahFinger = new THREE.Mesh(cylGeo, skinMat);
  shahadahFinger.visible = false;
  root.add(shahadahFinger);

  // 3D Alignment Spine Line (toggled by showGuides)
  const guideGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(),
    new THREE.Vector3(0, 1, 0),
  ]);
  const guideMat = new THREE.LineBasicMaterial({ color: 0xd4ae60, transparent: true, opacity: 0.9 });
  const guideLine = new THREE.Line(guideGeo, guideMat);
  root.add(guideLine);

  // 7-point contact highlight rings on mat during Secde
  const secdeRings = new THREE.Group();
  const ringGeo = new THREE.RingGeometry(0.045, 0.068, 20);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xd4ae60,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.025;
    secdeRings.add(ring);
  }
  secdeRings.visible = false;
  root.add(secdeRings);

  // Soft radial contact shadow grounded on top of prayer mat
  const shadowTex = createContactShadowTexture();
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.68),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, 0.0235, 0);
  root.add(contactShadow);

  return {
    root,
    torso,
    chest,
    robeHem,
    sash,
    neck,
    headGroup,
    thighR,
    thighL,
    shinR,
    shinL,
    kneeR,
    kneeL,
    footR,
    footL,
    upperArmR,
    upperArmL,
    forearmR,
    forearmL,
    cuffR,
    cuffL,
    elbowR,
    elbowL,
    handR,
    handL,
    shahadahFinger,
    shoulderR,
    shoulderL,
    guideLine,
    secdeRings,
    contactShadow,
    shadowTex,
    robeMat,
    robeDarkMat,
    skinMat,
    capMat,
    goldMat,
  };
}

function updateRigFromPose(rig: RigParts, pose: PrayerPose, showGuides: boolean) {
  const s = solvePose(pose);

  const toW = (p: { x: number; y: number }, z = 0, out: THREE.Vector3) => {
    out.set((p.x - ORIGIN_X) * PX_TO_M, Math.max(0.02, (GROUND_Y - p.y) * PX_TO_M), z);
    return out;
  };

  // Dynamic lateral widths per posture
  const isSeated = s.torsoDeg < 25 && s.kneeFront.y > 235;
  const isSecde = s.torsoDeg > 94;
  const isFolded = s.handState === 'folded';
  const isGripKnee = s.handState === 'grip-knee';
  const isRaised = s.handState === 'raised';
  const isOpenFloor = s.handState === 'open-floor';
  const isThighRest = s.handState === 'thigh-rest';

  const hipZ = isSeated ? 0.115 : 0.105;
  const kneeZ = isSeated ? 0.138 : 0.115;
  const ankleZ = isSeated ? 0.085 : 0.108;
  const shoulderZ = 0.21;
  const elbowZ = isSecde ? 0.29 : isFolded ? 0.22 : isRaised ? 0.26 : 0.225;
  const handZ = isFolded
    ? 0.025
    : isGripKnee
      ? 0.12
      : isOpenFloor
        ? 0.23
        : isRaised
          ? 0.20
          : isThighRest
            ? 0.138
            : 0.215;

  // Torso core
  const hipCenter = toW(s.hip, 0, new THREE.Vector3());
  const shoulderCenter = toW(s.shoulder, 0, new THREE.Vector3());
  alignSegment(rig.torso, hipCenter, shoulderCenter, 0.135);
  rig.chest.position.copy(shoulderCenter);
  rig.chest.rotation.set(0, 0, -(s.torsoDeg * Math.PI) / 180);

  // Waist sash & tapered tunic hem seated cleanly near hip and aligned to spine
  rig.sash.position.lerpVectors(hipCenter, shoulderCenter, 0.28);
  rig.sash.rotation.order = 'ZYX';
  rig.sash.rotation.set(Math.PI / 2, 0, -(s.torsoDeg * Math.PI) / 180);

  rig.robeHem.position.lerpVectors(hipCenter, shoulderCenter, 0.04);
  rig.robeHem.position.y = Math.max(0.14, rig.robeHem.position.y);
  rig.robeHem.rotation.order = 'ZYX';
  rig.robeHem.rotation.set(0, 0, -(s.torsoDeg * Math.PI) / 180 * 0.72);
  rig.robeHem.visible = !isSecde;

  // Neck & Head with true 3D yaw turn for Sağa / Sola Selam!
  const neckBase = toW(s.neckBase, 0, new THREE.Vector3());
  const headCenter = toW(s.headCenter, 0, new THREE.Vector3());
  alignSegment(rig.neck, neckBase, headCenter, 0.052);
  rig.headGroup.position.copy(headCenter);
  const pitchRad = -((s.torsoDeg + s.headDeg) * Math.PI) / 180;
  // Right-handed Y rotation: negative Y turns +X (Qibla) toward +Z (RIGHT shoulder)
  const yawRad = -s.headYaw * 1.24;
  rig.headGroup.rotation.order = 'YXZ';
  rig.headGroup.rotation.set(0, yawRad, pitchRad);

  // Legs (Front = Right +Z, Back = Left -Z)
  const hipR = toW(s.hip, hipZ, _vA);
  const kneeR = toW(s.kneeFront, kneeZ, _vB);
  alignSegment(rig.thighR, hipR, kneeR, 0.088);
  rig.kneeR.position.copy(kneeR);

  const ankleR = toW(s.ankleFront, ankleZ, _vA);
  alignSegment(rig.shinR, kneeR, ankleR, 0.072);

  const toeR = toW(s.toeFront, ankleZ, _vB);
  const heelR = toW(s.heelFront, ankleZ, new THREE.Vector3());
  const footCenterR = new THREE.Vector3().addVectors(heelR, toeR).multiplyScalar(0.5);
  rig.footR.position.set(footCenterR.x, Math.max(0.036, footCenterR.y), ankleZ);
  rig.footR.scale.set(0.24, 0.055, 0.095);
  rig.footR.rotation.set(0, 0, -(pose.footFrontDeg * Math.PI) / 180);

  // Left Leg (-Z) — in Hanefi sitting (iftiraş), left foot tucks inward under hip
  const leftAnkleZ = isSeated ? -0.025 : -ankleZ;
  const hipL = toW(s.hip, -hipZ, _vA);
  const kneeL = toW(s.kneeBack, -kneeZ, _vB);
  alignSegment(rig.thighL, hipL, kneeL, 0.088);
  rig.kneeL.position.copy(kneeL);

  const ankleL = toW(s.ankleBack, leftAnkleZ, _vA);
  alignSegment(rig.shinL, kneeL, ankleL, 0.072);

  const toeL = toW(s.toeBack, leftAnkleZ, _vB);
  const heelL = toW(s.heelBack, leftAnkleZ, new THREE.Vector3());
  const footCenterL = new THREE.Vector3().addVectors(heelL, toeL).multiplyScalar(0.5);
  rig.footL.position.set(footCenterL.x, Math.max(0.036, footCenterL.y), leftAnkleZ);
  rig.footL.scale.set(0.24, 0.055, 0.095);
  rig.footL.rotation.set(0, 0, -(pose.footBackDeg * Math.PI) / 180);

  // Arms
  const shR = toW(s.shoulder, shoulderZ, _vA);
  const elR = toW(s.elbowFront, elbowZ, _vB);
  const haR = toW(s.handFront, handZ, new THREE.Vector3());
  rig.shoulderR.position.copy(shR);
  alignSegment(rig.upperArmR, shR, elR, 0.064);
  rig.elbowR.position.copy(elR);
  alignSegment(rig.forearmR, elR, haR, 0.052);
  rig.handR.position.copy(haR);
  if (isOpenFloor) {
    rig.handR.position.y = Math.max(0.036, rig.handR.position.y);
  }
  rig.cuffR.position.lerpVectors(elR, haR, 0.86);
  rig.cuffR.quaternion.copy(rig.forearmR.quaternion);
  rig.cuffR.rotateX(Math.PI / 2);

  // Left hand sits slightly underneath right hand when folded in Kıyam
  const leftHandXOffset = isFolded ? -0.015 : 0;
  const shL = toW(s.shoulder, -shoulderZ, _vA);
  const elL = toW(s.elbowBack, -elbowZ, _vB);
  const haL = toW(s.handBack, isFolded ? -0.012 : -handZ, new THREE.Vector3());
  haL.x += leftHandXOffset;
  rig.shoulderL.position.copy(shL);
  alignSegment(rig.upperArmL, shL, elL, 0.064);
  rig.elbowL.position.copy(elL);
  alignSegment(rig.forearmL, elL, haL, 0.052);
  rig.handL.position.copy(haL);
  if (isOpenFloor) {
    rig.handL.position.y = Math.max(0.036, rig.handL.position.y);
  }
  rig.cuffL.position.lerpVectors(elL, haL, 0.86);
  rig.cuffL.quaternion.copy(rig.forearmL.quaternion);
  rig.cuffL.rotateX(Math.PI / 2);

  // Grounded contact shadow tracks center of body mass across mat
  const shadowScaleX = isSecde ? 1.55 : isSeated ? 1.15 : s.torsoDeg > 60 ? 1.32 : 0.88;
  rig.contactShadow.position.set(
    (hipCenter.x + headCenter.x) * 0.45 + (isSecde ? 0.06 : 0),
    0.0235,
    0
  );
  rig.contactShadow.scale.set(shadowScaleX, isSecde ? 1.2 : 1.0, 1);

  // Shahadah index finger
  rig.shahadahFinger.visible = s.shahadahFinger;
  if (s.shahadahFinger) {
    _vA.copy(rig.handR.position);
    _vB.set(_vA.x + 0.085, _vA.y + 0.075, _vA.z);
    alignSegment(rig.shahadahFinger, _vA, _vB, 0.011);
  }

  // Alignment Spine Line
  rig.guideLine.visible = showGuides;
  if (showGuides) {
    const posAttr = rig.guideLine.geometry.getAttribute('position') as THREE.BufferAttribute;
    posAttr.setXYZ(0, hipCenter.x, hipCenter.y + 0.02, 0.25);
    posAttr.setXYZ(1, shoulderCenter.x, shoulderCenter.y + 0.02, 0.25);
    posAttr.needsUpdate = true;
  }

  // 7-point contact highlight rings on prayer mat during Secde
  rig.secdeRings.visible = showGuides && isSecde;
  if (rig.secdeRings.visible) {
    const kids = rig.secdeRings.children;
    kids[0].position.set(headCenter.x, 0.026, 0); // Alın / burun
    kids[1].position.set(rig.handR.position.x, 0.026, rig.handR.position.z); // Sağ el
    kids[2].position.set(rig.handL.position.x, 0.026, rig.handL.position.z); // Sol el
    kids[3].position.set(kneeR.x, 0.026, kneeR.z); // Sağ diz
    kids[4].position.set(kneeL.x, 0.026, kneeL.z); // Sol diz
  }
}

export interface PrayerScene3DProps {
  pose: PrayerPose;
  isDark?: boolean;
  showGuides?: boolean;
  startPose?: PrayerPose;
  endPose?: PrayerPose;
  ariaLabel?: string;
}

export const PrayerScene3D: React.FC<PrayerScene3DProps> = ({
  pose,
  isDark = false,
  showGuides = true,
  startPose,
  endPose,
  ariaLabel = '3D etkileşimli namaz hareketi animasyonu',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const poseRef = useRef<PrayerPose>(pose);
  const showGuidesRef = useRef<boolean>(showGuides);
  const isDarkRef = useRef<boolean>(isDark);

  const [webglFailed, setWebglFailed] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('threeQuarter');

  const presetGoalRef = useRef<{ pos: [number, number, number]; target: [number, number, number] } | null>(null);
  const sceneHooksRef = useRef<{
    applyPose: (p: PrayerPose, guides: boolean) => void;
    applyTheme: (dark: boolean) => void;
    requestRender: () => void;
  } | null>(null);

  poseRef.current = pose;
  showGuidesRef.current = showGuides;
  isDarkRef.current = isDark;

  // Trigger live 3D pose update whenever pose or guides change (no scene teardown!)
  useEffect(() => {
    if (sceneHooksRef.current) {
      sceneHooksRef.current.applyPose(pose, showGuides);
      sceneHooksRef.current.requestRender();
    }
  }, [pose, showGuides]);

  // Trigger theme update without rebuilding WebGL context
  useEffect(() => {
    if (sceneHooksRef.current) {
      sceneHooksRef.current.applyTheme(isDark);
      sceneHooksRef.current.requestRender();
    }
  }, [isDark]);

  // Mount Three.js scene ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initialW = Math.max(container.clientWidth, 300);
    const initialH = Math.max(container.clientHeight, 260);
    renderer.setSize(initialW, initialH);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', ariaLabel);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const bgLight = new THREE.Color(0xefeae0);
    const bgDark = new THREE.Color(0x0f1a16);
    scene.background = isDarkRef.current ? bgDark.clone() : bgLight.clone();
    scene.fog = new THREE.Fog(isDarkRef.current ? 0x0f1a16 : 0xefeae0, 5.5, 14);

    // Mandatory studio RoomEnvironment for realistic gold & stone reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, initialW / initialH, 0.1, 40);
    camera.position.set(...CAMERA_PRESETS.threeQuarter.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.threeQuarter.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.6;
    controls.maxDistance = 6.2;
    controls.minPolarAngle = 0.12;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.enablePan = false;
    controls.update();

    // Lighting rig (warm key + cool hemisphere fill + subtle back rim)
    const hemi = new THREE.HemisphereLight(0xdcebf2, 0x8f7e63, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.55);
    keyLight.position.set(3.2, 4.8, 3.6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.6;
    keyLight.shadow.camera.right = 2.6;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -2.6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88d4bd, 0.55);
    rimLight.position.set(-2.5, 2.4, -3.2);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Floor plane with procedural travertine texture
    let floorTex = createFloorTexture(isDarkRef.current, maxAniso);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.88,
      metalness: 0.04,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = !isSoftwareGl;
    scene.add(floor);

    // Woven Emerald & Gold Prayer Mat (Seccade)
    const matTex = createSeccadeTexture(maxAniso);
    const matTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.022, 1.18),
      new THREE.MeshStandardMaterial({
        map: matTex,
        roughness: 0.92,
        metalness: 0.04,
      })
    );
    matTop.position.set(0.08, 0.011, 0);
    matTop.receiveShadow = !isSoftwareGl;
    scene.add(matTop);

    // Gold fringe tassels on left (-X) edge of mat
    const tasselGeo = new THREE.CylinderGeometry(0.005, 0.004, 0.11, 6);
    tasselGeo.rotateZ(Math.PI / 2);
    const tasselMat = new THREE.MeshStandardMaterial({ color: 0xc9a65d, roughness: 0.72, metalness: 0.25 });
    const tasselCount = 18;
    const tassels = new THREE.InstancedMesh(tasselGeo, tasselMat, tasselCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < tasselCount; i++) {
      const z = -0.52 + (i / (tasselCount - 1)) * 1.04;
      dummy.position.set(-1.14, 0.012, z);
      dummy.updateMatrix();
      tassels.setMatrixAt(i, dummy.matrix);
    }
    tassels.computeBoundingSphere();
    scene.add(tassels);

    // Subtle Mihrab Archway at Qibla (+X) giving serene spatial direction
    const mihrabGroup = new THREE.Group();
    mihrabGroup.position.set(1.88, 0, 0);
    const stoneMat = new THREE.MeshStandardMaterial({
      color: isDarkRef.current ? 0x1d2d27 : 0xe2dcd0,
      roughness: 0.85,
      metalness: 0.05,
    });
    const nicheMat = new THREE.MeshStandardMaterial({
      color: isDarkRef.current ? 0x102821 : 0x134e3e,
      roughness: 0.78,
      metalness: 0.08,
    });
    const archGoldMat = new THREE.MeshStandardMaterial({
      color: 0xc8a359,
      roughness: 0.26,
      metalness: 0.88,
    });

    // Twin side pilasters
    const pillarGeo = new THREE.BoxGeometry(0.14, 1.95, 0.16);
    const pLeft = new THREE.Mesh(pillarGeo, stoneMat);
    pLeft.position.set(0, 0.975, -0.56);
    pLeft.castShadow = !isSoftwareGl;
    pLeft.receiveShadow = !isSoftwareGl;
    const pRight = pLeft.clone();
    pRight.position.z = 0.56;
    mihrabGroup.add(pLeft, pRight);

    // Decorative gold finial caps
    const finialGeo = new THREE.SphereGeometry(0.055, 14, 12);
    const fL = new THREE.Mesh(finialGeo, archGoldMat);
    fL.position.set(0, 2.02, -0.56);
    const fR = fL.clone();
    fR.position.z = 0.56;
    mihrabGroup.add(fL, fR);

    // Archway header beam + golden crescent band
    const archBeam = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.075, 12, 32, Math.PI), stoneMat);
    archBeam.rotation.y = Math.PI / 2;
    archBeam.position.set(0, 1.94, 0);
    archBeam.castShadow = !isSoftwareGl;
    mihrabGroup.add(archBeam);

    const archTrim = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.018, 10, 32, Math.PI), archGoldMat);
    archTrim.rotation.y = Math.PI / 2;
    archTrim.position.set(-0.02, 1.94, 0);
    mihrabGroup.add(archTrim);

    // Recessed back panel indicating Qibla
    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.94, 0.96), nicheMat);
    backPanel.position.set(0.08, 0.97, 0);
    backPanel.receiveShadow = !isSoftwareGl;
    mihrabGroup.add(backPanel);

    const backTop = new THREE.Mesh(new THREE.CircleGeometry(0.48, 28, 0, Math.PI), nicheMat);
    backTop.rotation.y = -Math.PI / 2;
    backTop.position.set(0.06, 1.94, 0);
    mihrabGroup.add(backTop);

    // Gold diamond keystone inlay inside arch apex
    const keystone = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), archGoldMat);
    keystone.scale.set(0.35, 1.15, 0.85);
    keystone.position.set(-0.04, 2.48, 0);
    mihrabGroup.add(keystone);

    // Hanging brass kandil lantern adding warm sanctuary atmosphere
    const lanternGroup = new THREE.Group();
    lanternGroup.position.set(-0.22, 1.88, 0);
    const chainMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.56, 6), archGoldMat);
    chainMesh.position.y = 0.28;
    const lampBodyMat = new THREE.MeshStandardMaterial({
      color: 0xffe4a0,
      emissive: 0xdca144,
      emissiveIntensity: isDarkRef.current ? 1.15 : 0.65,
      roughness: 0.28,
      metalness: 0.15,
    });
    const lampCap = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.09, 8), archGoldMat);
    lampCap.position.y = -0.02;
    const lampGlobe = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 1), lampBodyMat);
    lampGlobe.scale.set(0.9, 1.15, 0.9);
    lampGlobe.position.y = -0.11;
    const lampFinial = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 6), archGoldMat);
    lampFinial.rotation.x = Math.PI;
    lampFinial.position.y = -0.22;
    lanternGroup.add(chainMesh, lampCap, lampGlobe, lampFinial);
    const lanternLight = new THREE.PointLight(0xffcf7a, isDarkRef.current ? 1.45 : 0.72, 4.2, 2);
    lanternLight.position.set(0, -0.12, 0);
    lanternGroup.add(lanternLight);
    mihrabGroup.add(lanternGroup);

    scene.add(mihrabGroup);

    // Build Articulated 3D Figure Rig
    const rig = createPrayingRig(isSoftwareGl);
    if (isDarkRef.current) {
      rig.robeMat.color.setHex(0x2c8b71);
      rig.robeDarkMat.color.setHex(0x1e6652);
    }
    scene.add(rig.root);
    updateRigFromPose(rig, poseRef.current, showGuidesRef.current);

    // Coalesced on-demand rendering loop with smooth software-GL pacing
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastClock = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 65);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } else {
        frameId = window.setTimeout(cb, 65);
      }
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastClock) / 1000));
        lastClock = now;

        // Smooth camera preset damping
        if (presetGoalRef.current) {
          const g = presetGoalRef.current;
          _camGoalPos.set(g.pos[0], g.pos[1], g.pos[2]);
          _camGoalTarget.set(g.target[0], g.target[1], g.target[2]);
          if (isSoftwareGl) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            presetGoalRef.current = null;
          } else {
            camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoalPos.x, 7, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoalPos.y, 7, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoalPos.z, 7, dt);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, _camGoalTarget.x, 7, dt);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, _camGoalTarget.y, 7, dt);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, _camGoalTarget.z, 7, dt);
            if (camera.position.distanceTo(_camGoalPos) < 0.015) {
              presetGoalRef.current = null;
            } else {
              renderDirty = true;
            }
          }
        }

        const changed = controls.update();
        if (changed && !isSoftwareGl) {
          renderDirty = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    // Cancel camera preset lerp if user manually drags/zooms
    controls.addEventListener('start', () => {
      presetGoalRef.current = null;
    });
    controls.addEventListener('change', requestRender);

    // Pre-warm shaders once on real GPU
    if (!isSoftwareGl) {
      try {
        renderer.compile(scene, camera);
      } catch {
        // Ignore shader compile hints
      }
    }

    sceneHooksRef.current = {
      applyPose: (p, guides) => updateRigFromPose(rig, p, guides),
      applyTheme: (dark) => {
        const bg = dark ? bgDark : bgLight;
        scene.background = bg.clone();
        if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(bg);
        stoneMat.color.setHex(dark ? 0x1d2d27 : 0xe2dcd0);
        nicheMat.color.setHex(dark ? 0x102821 : 0x134e3e);
        rig.robeMat.color.setHex(dark ? 0x2c8b71 : 0x165a48);
        rig.robeDarkMat.color.setHex(dark ? 0x1e6652 : 0x104336);
        lampBodyMat.emissiveIntensity = dark ? 1.15 : 0.65;
        lanternLight.intensity = dark ? 1.45 : 0.72;
        const nextFloorTex = createFloorTexture(dark, maxAniso);
        floorMat.map = nextFloorTex;
        floorMat.needsUpdate = true;
        floorTex.dispose();
        floorTex = nextFloorTex;
      },
      requestRender,
    };

    // Handle responsive resize
    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 200);
        const h = Math.max(entry.contentRect.height, 200);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    requestRender();

    return () => {
      disposed = true;
      sceneHooksRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
          obj.geometry?.dispose();
          const m = obj.material;
          if (Array.isArray(m)) m.forEach((mat) => mat.dispose());
          else m?.dispose();
        }
      });
      rig.shadowTex.dispose();
      matTex.dispose();
      floorTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const selectPreset = (key: CameraPreset) => {
    setCameraPreset(key);
    presetGoalRef.current = CAMERA_PRESETS[key];
    sceneHooksRef.current?.requestRender();
  };

  if (webglFailed) {
    return (
      <div className="space-y-2">
        <PrayerFigure
          pose={pose}
          startPose={startPose}
          endPose={endPose}
          showGuides={showGuides}
          ariaLabel={ariaLabel}
        />
        <p className="text-[11px] text-[var(--text-muted)] text-center pb-2">
          Cihazınızda 3D WebGL kullanılamadığı için 2D vektör görünüm gösteriliyor.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[320px] sm:h-[380px] lg:h-[420px] overflow-hidden">
      {/* Isolated empty WebGL mount div */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Lightweight solid camera preset bar (no backdrop-blur over WebGL) */}
      <div
        className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 shadow-sm max-w-[95%] overflow-x-auto"
        role="group"
        aria-label="3D kamera açıları"
      >
        {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => {
          const active = cameraPreset === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => selectPreset(key)}
              className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--accent-emerald)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {CAMERA_PRESETS[key].label}
            </button>
          );
        })}
      </div>

      {/* Subtle corner drag hint */}
      <div className="pointer-events-none absolute top-2.5 right-3 z-10 rounded-md bg-[var(--bg-surface)]/90 border border-[var(--border-hairline)] px-2 py-1 text-[10px] font-medium text-[var(--text-muted)]">
        Sürükle: Döndür · Kaydır: Yaklaş
      </div>
    </div>
  );
};
