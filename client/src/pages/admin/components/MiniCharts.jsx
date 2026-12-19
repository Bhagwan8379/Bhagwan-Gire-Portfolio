/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useState } from 'react';

export const AreaTrendChart = ({ data = [], height = 180 }) => {
    const [hoverIdx, setHoverIdx] = useState(null);

    if (!data || data.length === 0) {
        return (
            <div className="h-[180px] flex items-center justify-center text-xs" style={{ color: 'var(--adm-muted)' }}>
                No trend data available yet.
            </div>
        );
    }

    const width = 620;
    const padX = 16;
    const padY = 18;
    const maxVal = Math.max(4, ...data.map((d) => Math.max(d.views || 0, (d.views || 0) + (d.interactions || 0))));

    const getPoint = (val, idx) => {
        const x = data.length === 1 ? width / 2 : padX + (idx / (data.length - 1)) * (width - padX * 2);
        const y = height - padY - ((val || 0) / maxVal) * (height - padY * 2);
        return { x, y };
    };

    const viewPts = data.map((d, i) => getPoint(d.views || 0, i));
    const totalPts = data.map((d, i) => getPoint((d.views || 0) + (d.interactions || 0), i));

    const toPolyline = (pts) => pts.map((p) => `${p.x},${p.y}`).join(' ');
    const toArea = (pts) =>
        `${pts[0].x},${height - padY} ` + toPolyline(pts) + ` ${pts[pts.length - 1].x},${height - padY}`;

    return (
        <div className="relative w-full">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible" style={{ height }}>
                <defs>
                    <linearGradient id="admViewsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--adm-accent)" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="var(--adm-accent)" stopOpacity="0.02" />
                    </linearGradient>
                    <linearGradient id="admInterGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.01" />
                    </linearGradient>
                </defs>

                {/* Grid lines */}
                {[0.25, 0.5, 0.75, 1].map((r) => {
                    const y = height - padY - r * (height - padY * 2);
                    return (
                        <line
                            key={r}
                            x1={padX}
                            y1={y}
                            x2={width - padX}
                            y2={y}
                            stroke="var(--adm-border)"
                            strokeDasharray="4 4"
                            strokeWidth="1"
                        />
                    );
                })}

                {/* Total interactions area */}
                <polygon points={toArea(totalPts)} fill="url(#admInterGrad)" />
                <polyline fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinejoin="round" points={toPolyline(totalPts)} />

                {/* Views area */}
                <polygon points={toArea(viewPts)} fill="url(#admViewsGrad)" />
                <polyline fill="none" stroke="var(--adm-accent)" strokeWidth="2.5" strokeLinejoin="round" points={toPolyline(viewPts)} />

                {/* Interactive hit points */}
                {data.map((d, i) => {
                    const pt = totalPts[i];
                    const vpt = viewPts[i];
                    const active = hoverIdx === i;
                    return (
                        <g key={d.date || i}>
                            {active && (
                                <line
                                    x1={pt.x}
                                    y1={padY}
                                    x2={pt.x}
                                    y2={height - padY}
                                    stroke="var(--adm-accent)"
                                    strokeOpacity="0.4"
                                    strokeDasharray="3 3"
                                />
                            )}
                            <circle
                                cx={vpt.x}
                                cy={vpt.y}
                                r={active ? 5 : 3}
                                fill="var(--adm-accent)"
                                stroke="var(--adm-surface-solid)"
                                strokeWidth="1.5"
                            />
                            <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={active ? 4.5 : 2.5}
                                fill="#38bdf8"
                                stroke="var(--adm-surface-solid)"
                                strokeWidth="1.2"
                            />
                            <rect
                                x={pt.x - (width / data.length) / 2}
                                y={0}
                                width={width / data.length}
                                height={height}
                                fill="transparent"
                                className="cursor-pointer"
                                onMouseEnter={() => setHoverIdx(i)}
                                onMouseLeave={() => setHoverIdx(null)}
                            />
                        </g>
                    );
                })}
            </svg>

            {/* X Labels */}
            <div className="flex justify-between px-2 mt-1 adm-mono text-[10px]" style={{ color: 'var(--adm-muted)' }}>
                <span>{data[0]?.label}</span>
                {data.length > 4 && <span>{data[Math.floor(data.length / 2)]?.label}</span>}
                <span>{data[data.length - 1]?.label}</span>
            </div>

            {/* Hover readout */}
            {hoverIdx !== null && data[hoverIdx] && (
                <div
                    className="mt-2 inline-flex items-center gap-3 px-3 py-1.5 rounded-xl border text-xs"
                    style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}
                >
                    <span className="font-bold">{data[hoverIdx].label}</span>
                    <span style={{ color: 'var(--adm-accent)' }}>Views: {data[hoverIdx].views}</span>
                    <span className="text-sky-400">Clicks/Actions: {data[hoverIdx].interactions}</span>
                </div>
            )}
        </div>
    );
};

export const HorizontalBarList = ({ items = [], emptyText = 'No data yet' }) => {
    if (!items || items.length === 0) {
        return <p className="text-xs italic py-4" style={{ color: 'var(--adm-muted)' }}>{emptyText}</p>;
    }
    const max = Math.max(1, ...items.map((i) => i.value || 0));
    return (
        <div className="space-y-3">
            {items.map((item, idx) => {
                const pct = Math.round(((item.value || 0) / max) * 100);
                return (
                    <div key={`${item.label}-${idx}`} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold truncate pr-2" style={{ color: 'var(--adm-ink)' }}>
                                {item.label}
                            </span>
                            <span className="adm-mono text-[11px] shrink-0" style={{ color: 'var(--adm-muted)' }}>
                                {item.displayValue ?? item.value}
                            </span>
                        </div>
                        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--adm-surface-2)' }}>
                            <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                    width: `${Math.max(4, pct)}%`,
                                    background: item.color || 'var(--adm-accent)',
                                }}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
