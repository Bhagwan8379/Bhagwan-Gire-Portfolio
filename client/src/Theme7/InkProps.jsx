/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React from 'react';

// Exact nib geometry inside FountainPenProp's 56 x 320 viewBox
export const PEN_VIEW_W = 56;
export const PEN_VIEW_H = 320;
export const PEN_TIP_X = 28;
export const PEN_TIP_Y = 316;
export const PEN_BASE_ANGLE = 35; // Nib points bottom-left, end points top-right

/**
 * Luxury uncapped fountain pen SVG (navy lacquer barrel, gold clip + ring, brushed steel nib).
 * Exact nib tip sits at (28, 316) in local viewBox so transform-origin keeps it dead-on the ink.
 */
export const FountainPenProp = ({ inkHex = '#1b2560', className = '', style }) => (
  <svg
    viewBox={`0 0 ${PEN_VIEW_W} ${PEN_VIEW_H}`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    <defs>
      {/* Glossy deep navy lacquer barrel with specular band a third across */}
      <linearGradient id="inkPenBarrel" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#070d1e" />
        <stop offset="16%" stopColor="#12214b" />
        <stop offset="32%" stopColor="#355196" />
        <stop offset="40%" stopColor="#5676c2" />
        <stop offset="49%" stopColor="#182c61" />
        <stop offset="78%" stopColor="#0d1838" />
        <stop offset="100%" stopColor="#040814" />
      </linearGradient>

      {/* Barrel vertical subtle depth */}
      <linearGradient id="inkPenBarrelSheen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
        <stop offset="22%" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="85%" stopColor="#000000" stopOpacity="0.12" />
        <stop offset="100%" stopColor="#000000" stopOpacity="0.32" />
      </linearGradient>

      {/* Polished gold trim */}
      <linearGradient id="inkPenGold" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#6f4f16" />
        <stop offset="25%" stopColor="#d8b25a" />
        <stop offset="40%" stopColor="#fff0b3" />
        <stop offset="56%" stopColor="#c59736" />
        <stop offset="84%" stopColor="#8b641e" />
        <stop offset="100%" stopColor="#4f360d" />
      </linearGradient>

      {/* Section grip */}
      <linearGradient id="inkPenGrip" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#050811" />
        <stop offset="30%" stopColor="#1b2a4d" />
        <stop offset="42%" stopColor="#324675" />
        <stop offset="68%" stopColor="#0d1426" />
        <stop offset="100%" stopColor="#04060d" />
      </linearGradient>

      {/* Polished steel nib */}
      <linearGradient id="inkPenNib" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#667080" />
        <stop offset="24%" stopColor="#c9d1dc" />
        <stop offset="38%" stopColor="#f5f8fc" />
        <stop offset="52%" stopColor="#aeb8c7" />
        <stop offset="76%" stopColor="#778294" />
        <stop offset="100%" stopColor="#4a5363" />
      </linearGradient>

      <linearGradient id="inkPenNibTipFade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
        <stop offset="75%" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="100%" stopColor={inkHex} stopOpacity="0.65" />
      </linearGradient>
    </defs>

    {/* End finial rounded cap */}
    <path
      d="M17 30 C17 13, 21.5 6, 28 6 C34.5 6, 39 13, 39 30 Z"
      fill="url(#inkPenBarrel)"
    />
    {/* Tiny gold crown ring */}
    <rect x="17" y="27" width="22" height="5" rx="1" fill="url(#inkPenGold)" />
    <path
      d="M21 15 C23 11, 26 9, 28 9"
      stroke="#b7cdf7"
      strokeWidth="1.2"
      strokeOpacity="0.55"
      strokeLinecap="round"
    />

    {/* Main deep navy lacquer barrel */}
    <path
      d="M16.5 32 L39.5 32 L38 206 L18 206 Z"
      fill="url(#inkPenBarrel)"
    />
    <path
      d="M16.5 32 L39.5 32 L38 206 L18 206 Z"
      fill="url(#inkPenBarrelSheen)"
    />
    {/* Crisp specular streak along barrel */}
    <path
      d="M23.5 36 L24.5 202"
      stroke="#d6e4ff"
      strokeWidth="1.4"
      strokeOpacity="0.32"
      strokeLinecap="round"
    />

    {/* Signature gold clip on right edge with classic ball finial */}
    <rect x="35.6" y="32" width="4.4" height="62" rx="2.1" fill="url(#inkPenGold)" />
    <circle cx="37.8" cy="96" r="3.4" fill="url(#inkPenGold)" />
    <path
      d="M37 36 L37 91"
      stroke="#fff9dc"
      strokeWidth="0.9"
      strokeOpacity="0.7"
      strokeLinecap="round"
    />

    {/* Main waist gold collar rings */}
    <rect x="16.8" y="203" width="22.4" height="7" rx="1.2" fill="url(#inkPenGold)" />
    <rect x="17.5" y="210" width="21" height="2.4" rx="0.6" fill="#5e4313" />
    <rect x="18" y="212.4" width="20" height="4.2" rx="0.8" fill="url(#inkPenGold)" />

    {/* Tapered ergonomic grip section */}
    <path
      d="M18.4 216.6 L37.6 216.6 L35.6 244 C35.5 247, 34 250, 34 253 L22 253 C22 250, 20.5 247, 20.4 244 Z"
      fill="url(#inkPenGrip)"
    />
    {/* Fine section lip ring */}
    <rect x="20.6" y="250.5" width="14.8" height="3.2" rx="1" fill="url(#inkPenGold)" />
    <path
      d="M23.2 220 L24 248"
      stroke="#9bb4ea"
      strokeWidth="1"
      strokeOpacity="0.28"
      strokeLinecap="round"
    />

    {/* Nib base dark feed shadow */}
    <path
      d="M21.2 253.6 L34.8 253.6 L33.2 268 L22.8 268 Z"
      fill="#101319"
    />

    {/* Sculpted polished steel fountain pen nib */}
    <path
      d="M21.8 253.7 L34.2 253.7 L34.5 268 C37.2 273.5, 38.6 277.8, 37.8 282.8 C35.6 294.2, 31.4 306.8, 28 316 C24.6 306.8, 20.4 294.2, 18.2 282.8 C17.4 277.8, 18.8 273.5, 21.5 268 Z"
      fill="url(#inkPenNib)"
      stroke="#363f4e"
      strokeWidth="0.6"
    />
    <path
      d="M21.8 253.7 L34.2 253.7 L34.5 268 C37.2 273.5, 38.6 277.8, 37.8 282.8 C35.6 294.2, 31.4 306.8, 28 316 C24.6 306.8, 20.4 294.2, 18.2 282.8 C17.4 277.8, 18.8 273.5, 21.5 268 Z"
      fill="url(#inkPenNibTipFade)"
    />

    {/* Nib engraved shoulder scroll lines */}
    <path
      d="M23.5 258 L23 272 C21.2 275.5, 20.2 278.5, 21 282.2 C22.5 289, 25 296.5, 26.6 304"
      stroke="#4b5566"
      strokeWidth="0.6"
      strokeOpacity="0.55"
      fill="none"
    />
    <path
      d="M32.5 258 L33 272 C34.8 275.5, 35.8 278.5, 35 282.2 C33.5 289, 31 296.5, 29.4 304"
      stroke="#4b5566"
      strokeWidth="0.6"
      strokeOpacity="0.55"
      fill="none"
    />
    {/* Crisp left facet highlight */}
    <path
      d="M21.2 276 C22.5 284, 24.8 295, 27.1 307"
      stroke="#ffffff"
      strokeWidth="1"
      strokeOpacity="0.62"
      strokeLinecap="round"
    />

    {/* Nib slit & central breather hole */}
    <line
      x1="28"
      y1="283.5"
      x2="28"
      y2="316"
      stroke="#141923"
      strokeWidth="0.85"
      strokeLinecap="round"
    />
    <circle cx="28" cy="282.5" r="2.1" fill="#181f2c" />
    <circle cx="27.4" cy="281.9" r="0.55" fill="#9fb0ca" opacity="0.65" />

    {/* Tiny live wet ink glint right at the iridium tip */}
    <ellipse cx="28" cy="314.8" rx="1.4" ry="1.9" fill={inkHex} />
    <circle cx="27.5" cy="314.1" r="0.5" fill="#ffffff" opacity="0.65" />
  </svg>
);

/**
 * Matching luxury fountain pen cap (resting prop on desk paper corner).
 */
export const PenCapProp = ({ className = '', style }) => (
  <svg
    viewBox="0 0 44 150"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="inkCapBarrel" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#070d1e" />
        <stop offset="18%" stopColor="#12214b" />
        <stop offset="34%" stopColor="#3c5ba6" />
        <stop offset="44%" stopColor="#1a2f66" />
        <stop offset="78%" stopColor="#0c1736" />
        <stop offset="100%" stopColor="#040814" />
      </linearGradient>
      <linearGradient id="inkCapGold" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#6f4f16" />
        <stop offset="28%" stopColor="#e2be68" />
        <stop offset="44%" stopColor="#fff1b8" />
        <stop offset="68%" stopColor="#a77c25" />
        <stop offset="100%" stopColor="#4f360d" />
      </linearGradient>
    </defs>

    {/* Top finial dome */}
    <path
      d="M11 26 C11 11, 15.5 6, 22 6 C28.5 6, 33 11, 33 26 Z"
      fill="url(#inkCapBarrel)"
    />
    <rect x="11" y="23" width="22" height="5" rx="1" fill="url(#inkCapGold)" />
    {/* Cap body */}
    <path
      d="M10.5 28 L33.5 28 L35 132 L9 132 Z"
      fill="url(#inkCapBarrel)"
    />
    {/* Specular sheen */}
    <path
      d="M17.5 32 L16.8 128"
      stroke="#d6e4ff"
      strokeWidth="1.5"
      strokeOpacity="0.3"
      strokeLinecap="round"
    />
    {/* Gold wide lower band */}
    <rect x="8.8" y="122" width="26.4" height="10" rx="1.4" fill="url(#inkCapGold)" />
    <rect x="8.8" y="132" width="26.4" height="2.4" rx="0.8" fill="#4f360d" />
    {/* Gold pocket clip */}
    <rect x="30" y="27" width="4.6" height="72" rx="2.2" fill="url(#inkCapGold)" />
    <circle cx="32.3" cy="100" r="3.6" fill="url(#inkCapGold)" />
    <path
      d="M31.4 31 L31.4 95"
      stroke="#fff8da"
      strokeWidth="0.9"
      strokeOpacity="0.7"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * 3/4 view open square glass ink bottle with live-updating ink liquid surface & ripple ring.
 * Mouth center inside viewBox (120 x 128) is (60, 31), rx=25, ry=10.
 */
export const BOTTLE_VIEW_W = 120;
export const BOTTLE_VIEW_H = 128;
export const BOTTLE_MOUTH_CX = 60;
export const BOTTLE_MOUTH_CY = 31;

export const InkBottleProp = ({
  inkColor,
  rippling = false,
  className = '',
  style,
}) => {
  const hex = inkColor?.hex || '#1b2560';
  const surface = inkColor?.surface || '#111842';
  const surfaceDeep = inkColor?.surfaceDeep || '#090d26';
  const rim = inkColor?.rim || '#4153a8';

  return (
    <svg
      viewBox={`0 0 ${BOTTLE_VIEW_W} ${BOTTLE_VIEW_H}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="inkBottleLiquid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={hex} />
          <stop offset="55%" stopColor={surface} />
          <stop offset="100%" stopColor={surfaceDeep} />
        </linearGradient>
        <linearGradient id="inkBottleGlassFront" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.58" />
          <stop offset="16%" stopColor="#d8dee8" stopOpacity="0.22" />
          <stop offset="50%" stopColor="#f5f8fc" stopOpacity="0.14" />
          <stop offset="86%" stopColor="#cfd7e3" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.62" />
        </linearGradient>
        <linearGradient id="inkBottleShoulder" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.68" />
          <stop offset="45%" stopColor="#e5ebf4" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#b8c4d6" stopOpacity="0.32" />
        </linearGradient>
        <radialGradient id="inkBottleSurface" cx="42%" cy="38%" r="60%">
          <stop offset="0%" stopColor={rim} />
          <stop offset="42%" stopColor={hex} />
          <stop offset="100%" stopColor={surfaceDeep} />
        </radialGradient>
        <radialGradient id="inkBottleShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#16161a" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#16161a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft grounded desk contact shadow */}
      <ellipse cx="62" cy="112" rx="46" ry="11" fill="url(#inkBottleShadow)" />

      {/* Thick square cut-glass body outer silhouette */}
      <path
        d="M16 54 L60 40 L104 54 L104 97 L60 114 L16 97 Z"
        fill="#eaf0f7"
        fillOpacity="0.72"
        stroke="#8d99ac"
        strokeWidth="1.2"
        strokeOpacity="0.55"
      />

      {/* Rich ink volume visible inside lower half of square bottle */}
      <path
        d="M21 63 L60 51 L99 63 L99 91 L60 105 L21 91 Z"
        fill="url(#inkBottleLiquid)"
      />
      {/* Top surface of ink inside main body */}
      <path
        d="M21 63 L60 51 L99 63 L60 75 Z"
        fill={rim}
        fillOpacity="0.48"
      />

      {/* Facet shadows & refractions */}
      <path
        d="M16 54 L60 69 L60 114 L16 97 Z"
        fill="url(#inkBottleGlassFront)"
      />
      <path
        d="M104 54 L60 69 L60 114 L104 97 Z"
        fill="#1e2940"
        fillOpacity="0.16"
      />
      {/* Heavy clear glass base rim */}
      <path
        d="M18 93 L60 109 L102 93 L102 97 L60 114 L18 97 Z"
        fill="#dce4ef"
        fillOpacity="0.6"
      />

      {/* Sloped glass shoulders */}
      <path
        d="M16 54 L34 39 L86 39 L104 54 L60 69 Z"
        fill="url(#inkBottleShoulder)"
        stroke="#8d99ac"
        strokeWidth="1"
        strokeOpacity="0.45"
      />

      {/* Glass crisp edge highlight lines */}
      <path d="M16 54 L60 69 L104 54" stroke="#ffffff" strokeWidth="1.3" strokeOpacity="0.75" />
      <path d="M60 69 L60 113" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.58" />
      <path d="M25 60 L25 94" stroke="#ffffff" strokeWidth="2.2" strokeOpacity="0.55" strokeLinecap="round" />
      <path d="M95 60 L95 94" stroke="#ffffff" strokeWidth="1.4" strokeOpacity="0.42" strokeLinecap="round" />

      {/* Glass open neck cylinder */}
      <path
        d="M32 30 L32 41 C32 48.5, 44.5 53.5, 60 53.5 C75.5 53.5, 88 48.5, 88 41 L88 30 Z"
        fill="#e9eff7"
        fillOpacity="0.76"
        stroke="#8d99ac"
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      {/* Ink visible up inside neck */}
      <path
        d="M36 33 L36 41 C36 46.5, 46.8 50.5, 60 50.5 C73.2 50.5, 84 46.5, 84 41 L84 33 Z"
        fill={surface}
        fillOpacity="0.9"
      />

      {/* Thick rounded glass rim of wide open mouth */}
      <ellipse
        cx="60"
        cy="30"
        rx="28.5"
        ry="12.5"
        fill="#f2f6fb"
        stroke="#92a0b3"
        strokeWidth="1.2"
        strokeOpacity="0.6"
      />
      {/* Inner dark ink surface inside open mouth */}
      <ellipse
        cx={BOTTLE_MOUTH_CX}
        cy={BOTTLE_MOUTH_CY}
        rx="23.5"
        ry="9.4"
        fill="url(#inkBottleSurface)"
      />
      {/* Glossy meniscus crescent on ink surface */}
      <path
        d="M42 29.5 C46 24.5, 61 23, 74 26.8"
        stroke="#ffffff"
        strokeWidth="1.4"
        strokeOpacity="0.42"
        strokeLinecap="round"
        fill="none"
      />
      {/* Glass rim top highlight */}
      <path
        d="M34.5 28 C39 19.5, 73 17, 85 26"
        stroke="#ffffff"
        strokeWidth="2"
        strokeOpacity="0.78"
        strokeLinecap="round"
        fill="none"
      />

      {/* Animated dip ripple ring */}
      {rippling && (
        <>
          <ellipse
            cx={BOTTLE_MOUTH_CX}
            cy={BOTTLE_MOUTH_CY}
            rx="6"
            ry="2.5"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.4"
            className="ink-bottle-ripple"
          />
          <ellipse
            cx={BOTTLE_MOUTH_CX}
            cy={BOTTLE_MOUTH_CY}
            rx="6"
            ry="2.5"
            fill="none"
            stroke={rim}
            strokeWidth="1.2"
            className="ink-bottle-ripple ink-bottle-ripple-delay"
          />
        </>
      )}
    </svg>
  );
};

/**
 * Pressed deep-red blank wax seal with organic uneven perimeter and raised rim.
 */
export const WaxSealProp = ({ className = '', style }) => (
  <svg
    viewBox="0 0 110 110"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="inkWaxOuter" cx="34%" cy="30%" r="72%">
        <stop offset="0%" stopColor="#d9423f" />
        <stop offset="38%" stopColor="#a82023" />
        <stop offset="78%" stopColor="#751215" />
        <stop offset="100%" stopColor="#4f0a0c" />
      </radialGradient>
      <radialGradient id="inkWaxInner" cx="40%" cy="36%" r="65%">
        <stop offset="0%" stopColor="#b92a2c" />
        <stop offset="68%" stopColor="#89181b" />
        <stop offset="100%" stopColor="#5e0d10" />
      </radialGradient>
    </defs>

    {/* Soft uneven organic melted wax silhouette */}
    <path
      d="M54 8 C66 6, 77 12, 85 18 C95 25, 102 36, 101 49 C103 61, 98 73, 91 82 C83 92, 71 99, 57 101 C45 103, 33 98, 23 90 C13 82, 7 69, 9 55 C7 42, 12 29, 22 20 C31 12, 42 8, 54 8 Z"
      fill="url(#inkWaxOuter)"
    />
    {/* Raised glossy lip highlight */}
    <path
      d="M22 36 C25 22, 40 13, 56 14 C69 14, 79 20, 84 28"
      stroke="#ff9e96"
      strokeWidth="2.4"
      strokeOpacity="0.34"
      strokeLinecap="round"
      fill="none"
    />
    {/* Pressed recessed rim */}
    <circle
      cx="55"
      cy="55"
      r="32"
      fill="none"
      stroke="#4b090b"
      strokeWidth="2.8"
      strokeOpacity="0.6"
    />
    <circle
      cx="55"
      cy="55"
      r="30.5"
      fill="none"
      stroke="#df5a55"
      strokeWidth="1.2"
      strokeOpacity="0.38"
    />
    {/* Blank flat circular stamped face */}
    <circle cx="55" cy="55" r="29" fill="url(#inkWaxInner)" />
    {/* Subtle matte bevel gleam */}
    <path
      d="M35 45 C39 34, 52 29, 64 32"
      stroke="#f5a19a"
      strokeWidth="1.5"
      strokeOpacity="0.22"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);
