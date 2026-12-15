/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

/**
 * Expanded Craft Rail (inspired by Thinking Gods' Expanded Cards component):
 * Horizontal rail where hovering or selecting a pillar expands it smoothly
 * while its neighbors compress aside without text rewrapping.
 */
const ExpandedCraftRail = ({ items = [] }) => {
  const [activeId, setActiveId] = useState(items[0]?.id || 'frontend');

  if (!items.length) return null;

  return (
    <div className="flex flex-col md:flex-row gap-3 w-full">
      {items.map((item) => {
        const isOpen = activeId === item.id;
        return (
          <div
            key={item.id}
            role="button"
            tabIndex={0}
            onMouseEnter={() => setActiveId(item.id)}
            onFocus={() => setActiveId(item.id)}
            onClick={() => setActiveId(item.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveId(item.id);
              }
            }}
            className={`relative overflow-hidden rounded-[22px] border border-[rgba(43,43,43,0.12)] cursor-pointer transition-[flex,min-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen
                ? 'md:flex-[3.2] min-h-[250px] md:min-h-[300px]'
                : 'md:flex-[1] min-h-[84px] md:min-h-[300px]'
            }`}
            style={{ background: item.gradient }}
          >
            {/* Subtle luminous glass sheen */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10 transition-opacity duration-500"
              style={{ opacity: isOpen ? 0.92 : 0.72 }}
            />

            {/* Top bar: Number + Action Icon */}
            <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between text-white">
              <span className="tg-mono text-xs tracking-[0.16em] px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20">
                {item.num}
              </span>
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center bg-white/15 backdrop-blur-md border border-white/20 transition-all duration-300 ${
                  isOpen ? 'opacity-100 scale-100' : 'opacity-60 scale-90'
                }`}
              >
                <ArrowUpRight size={14} />
              </span>
            </div>

            {/* Bottom Content — fixed width inside inner container to avoid rewrapping */}
            <div className="relative z-10 p-5 sm:p-6 pt-8 md:pt-16 text-white">
              <div className="w-full md:min-w-[270px]">
                <h3 className="tg-display text-2xl sm:text-3xl text-white leading-tight">
                  {item.title}
                </h3>

                <div
                  className={`transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden ${
                    isOpen ? 'max-h-64 opacity-100 mt-3' : 'max-h-0 opacity-0 mt-0'
                  }`}
                >
                  <p className="text-xs uppercase tracking-[0.12em] text-white/75 tg-mono mb-2">
                    {item.subtitle}
                  </p>
                  <p className="text-sm text-white/90 leading-relaxed max-w-sm mb-4">
                    {item.detail}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {item.pills.map((pill) => (
                      <span
                        key={pill}
                        className="px-2.5 py-1 rounded-full text-[11px] tg-mono bg-white/15 backdrop-blur-md border border-white/20 text-white"
                      >
                        {pill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ExpandedCraftRail;
