import React, { useMemo } from 'react';
import { GROUND_Y, solvePose, STAGE_HEIGHT, STAGE_WIDTH, type SolvedSkeleton } from '../animation/poseMath';
import type { MotionArrow, PrayerPose } from '../types';

interface FigureDrawProps {
  skel: SolvedSkeleton;
  variant: 'primary' | 'ghost-start' | 'ghost-end';
}

function drawCapsuleLimb(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  color: string,
  opacity = 1,
  dashed = false
) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      opacity={opacity}
      strokeDasharray={dashed ? '5 4' : undefined}
    />
  );
}

const ArticulatedBody: React.FC<FigureDrawProps> = ({ skel, variant }) => {
  const isGhost = variant !== 'primary';
  const isStart = variant === 'ghost-start';

  // Tonal depth palette (css variables adapt cleanly to light & dark modes)
  const frontColor =
    variant === 'primary'
      ? 'var(--figure-front, #164f40)'
      : isStart
        ? 'var(--text-muted)'
        : 'var(--accent-gold)';
  const backColor =
    variant === 'primary'
      ? 'var(--figure-back, #0e382d)'
      : isStart
        ? 'var(--text-muted)'
        : 'var(--accent-gold)';
  const skinColor =
    variant === 'primary'
      ? 'var(--figure-skin, #d8c0a2)'
      : isStart
        ? 'var(--text-muted)'
        : 'var(--accent-gold)';
  const capColor =
    variant === 'primary'
      ? 'var(--figure-cap, #efeae0)'
      : isStart
        ? 'var(--text-muted)'
        : 'var(--accent-gold)';

  const opacity = variant === 'primary' ? 1 : isStart ? 0.2 : 0.24;
  const dashed = variant === 'ghost-end';

  // Directional face orientation marker (minimal respectful indicator)
  const headAngleRad = ((skel.torsoDeg + skel.headDeg) * Math.PI) / 180;
  const headDirX = Math.sin(headAngleRad);
  const headDirY = -Math.cos(headAngleRad);
  // Nose/front direction perpendicular to head up-axis facing right (Qibla)
  const frontX = -headDirY;
  const frontY = headDirX;

  // Yaw squeeze visually rotates the profile silhouette when giving Selam
  const yawOffset = skel.headYaw * 5.2;

  return (
    <g opacity={opacity} pointerEvents="none">
      {/* Back Arm */}
      {drawCapsuleLimb(skel.shoulder.x, skel.shoulder.y, skel.elbowBack.x, skel.elbowBack.y, 11.5, backColor, 1, dashed)}
      {drawCapsuleLimb(skel.elbowBack.x, skel.elbowBack.y, skel.handBack.x, skel.handBack.y, 9.5, backColor, 1, dashed)}
      <circle cx={skel.handBack.x} cy={skel.handBack.y} r={4.4} fill={skinColor} />

      {/* Back Leg */}
      {drawCapsuleLimb(skel.hip.x, skel.hip.y, skel.kneeBack.x, skel.kneeBack.y, 15, backColor, 1, dashed)}
      {drawCapsuleLimb(skel.kneeBack.x, skel.kneeBack.y, skel.ankleBack.x, skel.ankleBack.y, 12.5, backColor, 1, dashed)}
      {drawCapsuleLimb(skel.heelBack.x, skel.heelBack.y, skel.toeBack.x, skel.toeBack.y, 7.5, skinColor, 1, dashed)}

      {/* Torso (modest clean tunic silhouette) */}
      {drawCapsuleLimb(skel.hip.x, skel.hip.y, skel.shoulder.x, skel.shoulder.y, 26, frontColor, 1, dashed)}

      {/* Front Leg */}
      {drawCapsuleLimb(skel.hip.x, skel.hip.y, skel.kneeFront.x, skel.kneeFront.y, 16, frontColor, 1, dashed)}
      {drawCapsuleLimb(skel.kneeFront.x, skel.kneeFront.y, skel.ankleFront.x, skel.ankleFront.y, 13, frontColor, 1, dashed)}
      {drawCapsuleLimb(skel.heelFront.x, skel.heelFront.y, skel.toeFront.x, skel.toeFront.y, 8, skinColor, 1, dashed)}

      {/* Subtle gold belt / waist accent strictly on primary figure */}
      {!isGhost && (
        <circle
          cx={skel.hip.x}
          cy={skel.hip.y}
          r={11}
          fill="none"
          stroke="var(--accent-gold)"
          strokeWidth={1.2}
          opacity={0.38}
        />
      )}

      {/* Neck & Head */}
      {drawCapsuleLimb(skel.neckBase.x, skel.neckBase.y, skel.headCenter.x, skel.headCenter.y, 10, skinColor, 1, dashed)}
      <circle
        cx={skel.headCenter.x}
        cy={skel.headCenter.y}
        r={13.5}
        fill={skinColor}
        stroke={isGhost ? (isStart ? 'var(--text-muted)' : 'var(--accent-gold)') : 'rgba(24,38,33,0.12)'}
        strokeWidth={isGhost ? 1.4 : 1}
        strokeDasharray={dashed ? '4 3' : undefined}
      />

      {/* Respectful modest cap (takke) silhouette oriented with head */}
      {!isGhost && (
        <g
          transform={`translate(${skel.headCenter.x}, ${skel.headCenter.y}) rotate(${skel.torsoDeg + skel.headDeg})`}
        >
          <path
            d="M -12.6 -2.5 A 13 13 0 0 1 12.6 -2.5 L 12.2 -6.5 A 13.4 13.4 0 0 0 -12.2 -6.5 Z"
            fill={capColor}
            stroke="rgba(24,38,33,0.18)"
            strokeWidth={0.8}
          />
          <path d="M -11.5 -5.8 Q 0 -16 11.5 -5.8 Z" fill={capColor} />
          {/* Gentle gaze/direction tick (no eyes/mouth features) */}
          <path
            d={`M ${6.5 - Math.abs(yawOffset) * 0.4} -1.2 L ${13.2 - Math.abs(yawOffset) * 0.65} 1.4`}
            stroke="rgba(24,38,33,0.28)"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Slight direction dot on ghost heads so user sees facing side */}
      {isGhost && (
        <circle
          cx={skel.headCenter.x + frontX * 11}
          cy={skel.headCenter.y + frontY * 11}
          r={2}
          fill={frontColor}
        />
      )}

      {/* Front Arm */}
      {drawCapsuleLimb(skel.shoulder.x, skel.shoulder.y, skel.elbowFront.x, skel.elbowFront.y, 12.5, frontColor, 1, dashed)}
      {!isGhost && (
        <circle
          cx={skel.shoulder.x}
          cy={skel.shoulder.y}
          r={6}
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth={1}
        />
      )}
      {drawCapsuleLimb(skel.elbowFront.x, skel.elbowFront.y, skel.handFront.x, skel.handFront.y, 10, frontColor, 1, dashed)}

      {/* Hand palm */}
      <circle
        cx={skel.handFront.x}
        cy={skel.handFront.y}
        r={5}
        fill={skinColor}
        stroke={isGhost ? 'none' : 'rgba(24,38,33,0.15)'}
        strokeWidth={0.8}
      />

      {/* Index finger indicator for Tahiyyat Shahadah */}
      {!isGhost && skel.shahadahFinger && (
        <line
          x1={skel.handFront.x + 2}
          y1={skel.handFront.y - 2}
          x2={skel.handFront.x + 11}
          y2={skel.handFront.y - 10}
          stroke={skinColor}
          strokeWidth={2.8}
          strokeLinecap="round"
        />
      )}

      {/* Subtle elbow articulation marker on primary figure */}
      {!isGhost && (
        <circle cx={skel.elbowFront.x} cy={skel.elbowFront.y} r={2.2} fill="rgba(255,255,255,0.28)" />
      )}
      {!isGhost && (
        <circle cx={skel.kneeFront.x} cy={skel.kneeFront.y} r={2.4} fill="rgba(255,255,255,0.25)" />
      )}
    </g>
  );
};

interface SelamDialProps {
  headYaw: number;
}

/** Synchronized top-down head orientation dial used exclusively during Selam */
const SelamHeadDial: React.FC<SelamDialProps> = ({ headYaw }) => {
  const angleDeg = headYaw * 78; // -78° (left) .. 0° (Qibla) .. +78° (right)
  const label =
    headYaw > 0.35 ? 'Sağa Selam' : headYaw < -0.35 ? 'Sola Selam' : 'Kıbleye Bakış';

  return (
    <g transform="translate(88, 72)">
      <rect
        x={-62}
        y={-50}
        width={124}
        height={104}
        rx={12}
        fill="var(--bg-surface)"
        stroke="var(--border-hairline)"
        strokeWidth={1.2}
        opacity={0.96}
      />
      <text
        x={0}
        y={-34}
        textAnchor="middle"
        fontSize={9.5}
        fontWeight={600}
        fill="var(--text-secondary)"
      >
        ÜSTTEN BAŞ AÇISI
      </text>
      {/* Qibla marker at top */}
      <text x={0} y={-20} textAnchor="middle" fontSize={8.5} fill="var(--accent-gold)" fontWeight={600}>
        ▲ Kıble
      </text>
      {/* Fixed shoulders facing Qibla */}
      <ellipse cx={0} cy={8} rx={30} ry={11} fill="var(--accent-emerald-soft)" stroke="var(--accent-emerald)" strokeWidth={1.5} />
      {/* Rotating head marker */}
      <g transform={`translate(0, 8) rotate(${angleDeg})`}>
        <circle cx={0} cy={0} r={11.5} fill="var(--figure-skin, #d8c0a2)" stroke="var(--text-primary)" strokeWidth={1} opacity={0.95} />
        {/* Gaze direction arrow */}
        <line x1={0} y1={-11} x2={0} y2={-22} stroke="var(--accent-gold)" strokeWidth={2.2} strokeLinecap="round" />
        <polygon points="0,-26 -3.8,-19.5 3.8,-19.5" fill="var(--accent-gold)" />
      </g>
      <text x={-40} y={11} textAnchor="middle" fontSize={8.5} fill="var(--text-muted)">
        Sol
      </text>
      <text x={40} y={11} textAnchor="middle" fontSize={8.5} fill="var(--text-muted)">
        Sağ
      </text>
      <text
        x={0}
        y={42}
        textAnchor="middle"
        fontSize={10}
        fontWeight={600}
        fill={Math.abs(headYaw) > 0.35 ? 'var(--accent-emerald)' : 'var(--text-secondary)'}
      >
        {label}
      </text>
    </g>
  );
};

export interface PrayerFigureProps {
  pose: PrayerPose;
  startPose?: PrayerPose;
  endPose?: PrayerPose;
  showGhosts?: boolean;
  showGuides?: boolean;
  showArrows?: boolean;
  arrows?: MotionArrow[];
  hasSelamDial?: boolean;
  caption?: string;
  compact?: boolean;
  className?: string;
  ariaLabel?: string;
}

export const PrayerFigure: React.FC<PrayerFigureProps> = ({
  pose,
  startPose,
  endPose,
  showGhosts = false,
  showGuides = true,
  showArrows = true,
  arrows = [],
  hasSelamDial = false,
  className = '',
  ariaLabel = '2D eklemli namaz hareketi animasyonu',
}) => {
  const skel = useMemo(() => solvePose(pose), [pose]);
  const startSkel = useMemo(() => (startPose ? solvePose(startPose) : null), [startPose]);
  const endSkel = useMemo(() => (endPose ? solvePose(endPose) : null), [endPose]);

  const contactSpanLeft = Math.min(skel.ankleFront.x, skel.toeFront.x, skel.heelFront.x, skel.kneeFront.x, skel.headCenter.x - 10) - 18;
  const contactSpanRight = Math.max(skel.ankleFront.x, skel.toeFront.x, skel.heelFront.x, skel.kneeFront.x, skel.headCenter.x + 12) + 18;
  const shadowCx = (contactSpanLeft + contactSpanRight) / 2;
  const shadowRx = Math.max(24, (contactSpanRight - contactSpanLeft) / 2);

  // Detect near-secde for subtle 7-point contact highlight dots
  const isNearSecde = skel.torsoDeg > 96;

  return (
    <svg
      viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
      role="img"
      aria-label={ariaLabel}
      className={`w-full h-auto block select-none ${className}`}
    >
      <defs>
        <linearGradient id="nura-mat-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--accent-emerald)" stopOpacity="0.88" />
          <stop offset="50%" stopColor="var(--accent-emerald)" stopOpacity="1" />
          <stop offset="100%" stopColor="var(--accent-emerald)" stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id="nura-sky-glow" x1="0.85" y1="0.1" x2="0.2" y2="1">
          <stop offset="0%" stopColor="var(--accent-gold)" stopOpacity="0.14" />
          <stop offset="100%" stopColor="var(--accent-emerald)" stopOpacity="0.02" />
        </linearGradient>
        <marker id="nura-arrow-head" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
          <path d="M 0 0 L 7 3.5 L 0 7 Z" fill="var(--accent-gold)" />
        </marker>
      </defs>

      {/* Calm architectural ambient wash */}
      <rect x="0" y="0" width={STAGE_WIDTH} height={STAGE_HEIGHT} fill="url(#nura-sky-glow)" />

      {/* Subtle Mihrab / Qibla arch indicator on right edge */}
      <g opacity={0.52}>
        <path
          d="M 480 272 L 480 112 Q 480 48 530 34 Q 558 46 560 72"
          fill="none"
          stroke="var(--accent-gold)"
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
        <line x1={492} y1={272} x2={492} y2={68} stroke="var(--accent-gold)" strokeWidth={0.8} opacity={0.4} />
        <text x={472} y={54} textAnchor="end" fontSize={10.5} fontWeight={600} fill="var(--accent-gold)">
          Kıble Yönü →
        </text>
      </g>

      {/* Subtle horizon/floor baseline */}
      <line x1="20" y1={GROUND_Y + 9} x2="540" y2={GROUND_Y + 9} stroke="var(--border-hairline)" strokeWidth={1} />

      {/* Seccade (Prayer Mat) */}
      <g>
        <rect x="76" y={GROUND_Y} width="396" height="12" rx="4" fill="url(#nura-mat-grad)" />
        {/* Inner gold woven stripe */}
        <rect x="92" y={GROUND_Y + 3.5} width="364" height="5" rx="1.5" fill="none" stroke="var(--accent-gold)" strokeWidth={0.9} opacity={0.7} />
        {/* Small mihrab point accent at right edge of mat */}
        <polygon points="444,272 464,278 444,284" fill="var(--accent-gold)" opacity={0.55} />
        {/* Tassels on left end */}
        <g stroke="var(--accent-gold)" strokeWidth={1.2} opacity={0.65}>
          <line x1="76" y1={GROUND_Y + 2} x2="66" y2={GROUND_Y + 2} />
          <line x1="76" y1={GROUND_Y + 6} x2="64" y2={GROUND_Y + 6} />
          <line x1="76" y1={GROUND_Y + 10} x2="66" y2={GROUND_Y + 10} />
        </g>
      </g>

      {/* Dynamic floor contact shadow */}
      <ellipse cx={shadowCx} cy={GROUND_Y + 1.5} rx={shadowRx} ry={3.8} fill="rgba(0,0,0,0.22)" />

      {/* Optional start & end ghost silhouettes */}
      {showGhosts && startSkel && <ArticulatedBody skel={startSkel} variant="ghost-start" />}
      {showGhosts && endSkel && <ArticulatedBody skel={endSkel} variant="ghost-end" />}

      {/* Motion trajectory arrows */}
      {showArrows &&
        arrows.map((a, idx) => (
          <g key={idx} opacity={0.85}>
            <path
              d={`M ${a.fromX} ${a.fromY} Q ${a.ctrlX} ${a.ctrlY} ${a.toX} ${a.toY}`}
              fill="none"
              stroke="var(--accent-gold)"
              strokeWidth={1.8}
              strokeDasharray="5 4"
              markerEnd="url(#nura-arrow-head)"
            />
          </g>
        ))}

      {/* Alignment guides (behind/over figure) */}
      {showGuides && (
        <g pointerEvents="none">
          {/* Spine angle guide line */}
          <line
            x1={skel.hip.x}
            y1={skel.hip.y}
            x2={skel.shoulder.x + Math.sin((skel.torsoDeg * Math.PI) / 180) * 18}
            y2={skel.shoulder.y - Math.cos((skel.torsoDeg * Math.PI) / 180) * 18}
            stroke="var(--accent-gold)"
            strokeWidth={1.4}
            strokeDasharray="3 3"
            opacity={0.78}
          />
          {/* Live spine angle readout chip */}
          <g transform={`translate(${Math.min(440, Math.max(96, skel.hip.x - 42))}, ${Math.max(40, skel.hip.y - 20)})`}>
            <rect
              x={-34}
              y={-11}
              width={68}
              height={20}
              rx={5}
              fill="var(--bg-surface)"
              stroke="var(--border-hairline)"
              strokeWidth={1}
              opacity={0.92}
            />
            <text
              x={0}
              y={2.5}
              textAnchor="middle"
              fontSize={9.5}
              fontFamily="var(--font-mono)"
              fontWeight={600}
              fill="var(--text-primary)"
            >
              Sırt {Math.abs(skel.backAngleDeg)}°
            </text>
          </g>

          {/* Contact dots on mat during Secde */}
          {isNearSecde && (
            <g>
              {[
                { x: skel.headCenter.x + 2, y: GROUND_Y, label: 'Alın' },
                { x: skel.handFront.x, y: GROUND_Y, label: 'Eller' },
                { x: skel.kneeFront.x, y: GROUND_Y, label: 'Dizler' },
                { x: skel.toeFront.x, y: GROUND_Y, label: 'Ayaklar' },
              ].map((pt, i) => (
                <g key={i}>
                  <circle cx={pt.x} cy={pt.y} r={3.6} fill="var(--accent-gold)" />
                  <text
                    x={pt.x}
                    y={GROUND_Y + 26}
                    textAnchor="middle"
                    fontSize={9.5}
                    fontWeight={600}
                    fill="var(--accent-gold)"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </g>
          )}
        </g>
      )}

      {/* Primary Live Articulated Figure */}
      <ArticulatedBody skel={skel} variant="primary" />

      {/* Synchronized Top-Down Selam Dial */}
      {hasSelamDial && <SelamHeadDial headYaw={skel.headYaw} />}
    </svg>
  );
};

interface MiniPoseSnapshotProps {
  pose: PrayerPose;
  label: string;
  accent?: 'neutral' | 'gold' | 'emerald';
}

export const MiniPoseSnapshot: React.FC<MiniPoseSnapshotProps> = ({
  pose,
  label,
  accent = 'neutral',
}) => {
  const skel = useMemo(() => solvePose(pose), [pose]);
  const labelColor =
    accent === 'gold'
      ? 'text-[var(--accent-gold)]'
      : accent === 'emerald'
        ? 'text-[var(--accent-emerald)]'
        : 'text-[var(--text-muted)]';

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] p-2">
      <svg
        viewBox="120 60 245 232"
        className="w-full h-24 sm:h-28 block select-none"
        aria-label={label}
      >
        <rect x="128" y={GROUND_Y} width="228" height="8" rx="3" fill="var(--accent-emerald)" opacity={0.85} />
        <ArticulatedBody skel={skel} variant="primary" />
      </svg>
      <div className="mt-1 flex items-center justify-between gap-1 px-1">
        <span className={`text-[11px] font-semibold tracking-tight ${labelColor}`}>{label}</span>
        {pose.label && (
          <span className="text-[11px] text-[var(--text-secondary)] truncate">{pose.label}</span>
        )}
      </div>
    </div>
  );
};
