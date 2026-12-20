/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React from 'react';
import { InkProvider, useInk } from './InkContext';
import InkEngine from './InkEngine';
import './Theme7.css';

const InkPaperGrain = () => (
  <svg
    className="ink-paper-grain"
    width="100%"
    height="100%"
    aria-hidden="true"
  >
    <filter id="inkPaperNoise">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.72"
        numOctaves="3"
        stitchTiles="stitch"
      />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#inkPaperNoise)" opacity="0.48" />
  </svg>
);

const InkPageInner = ({ children }) => {
  const { pageRef } = useInk();
  return (
    <div ref={pageRef} className="theme-ink-page">
      <InkPaperGrain />
      <InkEngine />
      <div className="relative z-[10]">{children}</div>
    </div>
  );
};

export const InkShell = ({ children }) => (
  <InkProvider>
    <InkPageInner>{children}</InkPageInner>
  </InkProvider>
);

export default InkShell;
