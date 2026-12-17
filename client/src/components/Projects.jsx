/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, ArrowUpRight, FolderOpen, Sparkles, X } from 'lucide-react';
import '../Theme1/Theme1.css';
import { useGetAllProjectsQuery } from '../redux/api/projectsApi';
import CoverflowStage from '../Theme1/components/CoverflowStage';
import { A3_FALLBACK_BUILDS } from '../Theme1/data/portfolioData';

const classifyProject = (item) => {
    if (item.category) return item.category;
    const text = Array.isArray(item.technology) ? item.technology.join(' ').toLowerCase() : '';
    if (text.includes('native') || text.includes('expo') || text.includes('android')) return 'Mobile';
    if (text.includes('node') || text.includes('express') || text.includes('mongo') || text.includes('api')) {
        return 'Full-Stack';
    }
    return 'Frontend';
};

const CATEGORIES = ['All', 'Full-Stack', 'Mobile', 'Frontend'];

function Projects({ isDark }) {
    const { data, isLoading } = useGetAllProjectsQuery();
    const [filter, setFilter] = useState('All');
    const [viewMode, setViewMode] = useState('carousel'); // 'carousel' | 'folders'
    const [selectedModal, setSelectedModal] = useState(null);
    const modeAttr = isDark ? 'dark' : 'light';

    const resolvedProjects = useMemo(() => {
        const list = Array.isArray(data) && data.length > 0 ? data : A3_FALLBACK_BUILDS;
        return list.map((p) => ({
            ...p,
            category: classifyProject(p),
            technology: Array.isArray(p.technology) ? p.technology : [],
        }));
    }, [data]);

    const visibleProjects = useMemo(() => {
        if (filter === 'All') return resolvedProjects;
        return resolvedProjects.filter((p) => p.category === filter);
    }, [resolvedProjects, filter]);

    return (
        <section
            id="projects"
            data-a3-mode={modeAttr}
            className="a3-root a3-section-clip relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-t"
            style={{ borderColor: 'var(--a3-hair)' }}
        >
            <div className="max-w-7xl mx-auto space-y-10">
                {/* Header + Category Filter + View Mode Toggle */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    <div>
                        <span
                            className="a3-mono text-[11px] uppercase tracking-[0.22em]"
                            style={{ color: 'var(--a3-accent)' }}
                        >
                            Selected Work
                        </span>
                        <h2 className="a3-display text-3xl sm:text-5xl font-black tracking-tight mt-2">
                            MY <span className="a3-text-molten">PROJECTS</span>
                        </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {/* Category Tabs */}
                        <div className="flex flex-wrap items-center gap-1.5">
                            {CATEGORIES.map((cat) => {
                                const active = filter === cat;
                                return (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setFilter(cat)}
                                        className="a3-mech-key px-3.5 py-1.5 a3-mono text-[11px] uppercase tracking-wider"
                                        style={{
                                            borderColor: active ? 'var(--a3-accent)' : 'var(--a3-hair)',
                                            color: active ? 'var(--a3-accent)' : 'var(--a3-ink-soft)',
                                        }}
                                    >
                                        {cat}
                                    </button>
                                );
                            })}
                        </div>

                        {/* View Switcher: 3D Carousel vs Card Folder Grid */}
                        <div
                            className="inline-flex p-1 rounded-full border"
                            style={{ borderColor: 'var(--a3-hair)' }}
                        >
                            <button
                                type="button"
                                onClick={() => setViewMode('carousel')}
                                className="px-3 py-1 rounded-full a3-mono text-[10px] uppercase font-semibold transition-colors cursor-pointer"
                                style={{
                                    background: viewMode === 'carousel' ? 'var(--a3-accent)' : 'transparent',
                                    color: viewMode === 'carousel' ? '#ffffff' : 'var(--a3-ink-soft)',
                                }}
                            >
                                3D View
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('folders')}
                                className="px-3 py-1 rounded-full a3-mono text-[10px] uppercase font-semibold transition-colors cursor-pointer"
                                style={{
                                    background: viewMode === 'folders' ? 'var(--a3-accent)' : 'transparent',
                                    color: viewMode === 'folders' ? '#ffffff' : 'var(--a3-ink-soft)',
                                }}
                            >
                                Folder Cards
                            </button>
                        </div>
                    </div>
                </div>

                {/* Loading / Content Views */}
                {isLoading ? (
                    <div className="a3-chassis rounded-[28px] h-[380px] animate-pulse" />
                ) : visibleProjects.length === 0 ? (
                    <div className="a3-chassis rounded-[28px] p-12 text-center space-y-4">
                        <Layers size={28} className="mx-auto opacity-50" />
                        <p className="a3-display text-xl font-bold">
                            No projects under &quot;{filter}&quot; yet.
                        </p>
                        <button
                            type="button"
                            onClick={() => setFilter('All')}
                            className="a3-hardware-btn"
                        >
                            Show All Projects
                        </button>
                    </div>
                ) : viewMode === 'carousel' ? (
                    <CoverflowStage projects={visibleProjects} isDark={isDark} />
                ) : (
                    /* Thinking Gods Card Folder / Card Bookmark Grid View */
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {visibleProjects.map((project, idx) => (
                            <motion.article
                                key={project._id || `${project.name}-${idx}`}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ duration: 0.45, delay: idx * 0.06 }}
                                className="tg-folder-card flex flex-col justify-between group"
                            >
                                <div>
                                    {/* Folder Tab Strip */}
                                    <div
                                        className="px-5 py-3 flex items-center justify-between border-b"
                                        style={{ borderColor: 'var(--a3-hair)' }}
                                    >
                                        <span className="a3-mono text-[11px] font-bold" style={{ color: 'var(--a3-accent)' }}>
                                            {String(idx + 1).padStart(2, '0')} · {project.category}
                                        </span>
                                        <Sparkles size={13} className="opacity-45" />
                                    </div>

                                    <div
                                        onClick={() => setSelectedModal(project)}
                                        className="relative h-48 overflow-hidden cursor-pointer"
                                    >
                                        <img
                                            src={project.hero}
                                            alt={project.name}
                                            className="tg-folder-img w-full h-full object-cover"
                                        />
                                        <div
                                            className="absolute inset-0"
                                            style={{
                                                background:
                                                    'linear-gradient(180deg, rgba(10,12,18,0.08) 0%, rgba(10,12,18,0.72) 100%)',
                                            }}
                                        />
                                        <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/55 text-white a3-mono text-[10px] inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <FolderOpen size={11} />
                                            Details
                                        </span>
                                    </div>

                                    <div className="p-5 space-y-2.5">
                                        <h3 className="a3-display text-xl font-bold">{project.name}</h3>
                                        <p className="text-sm line-clamp-3" style={{ color: 'var(--a3-ink-soft)' }}>
                                            {project.desc}
                                        </p>
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                            {project.technology.slice(0, 4).map((t, ti) => (
                                                <span
                                                    key={`${t}-${ti}`}
                                                    className="a3-mono text-[10px] px-2.5 py-0.5 rounded-full border"
                                                    style={{
                                                        borderColor: 'var(--a3-hair)',
                                                        color: 'var(--a3-ink-soft)',
                                                    }}
                                                >
                                                    {t}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div
                                    className="px-5 py-3.5 border-t flex items-center justify-between gap-2"
                                    style={{ borderColor: 'var(--a3-hair)' }}
                                >
                                    <button
                                        type="button"
                                        onClick={() => setSelectedModal(project)}
                                        className="text-xs font-semibold cursor-pointer"
                                        style={{ color: 'var(--a3-accent)' }}
                                    >
                                        View Details →
                                    </button>
                                    {project.onlineLink && (
                                        <a
                                            href={project.onlineLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="a3-chrome-btn !py-1.5 !px-3 !text-[10px]"
                                        >
                                            <span>Visit</span>
                                            <ArrowUpRight size={12} />
                                        </a>
                                    )}
                                </div>
                            </motion.article>
                        ))}
                    </div>
                )}
            </div>

            {/* Project Details Modal */}
            <AnimatePresence>
                {selectedModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedModal(null)}
                        className="fixed inset-0 z-[125] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.96, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="a3-chassis max-w-2xl w-full rounded-3xl overflow-hidden max-h-[90vh] flex flex-col relative"
                            style={{ background: isDark ? '#121622' : '#ffffff' }}
                        >
                            <div className="relative h-56 overflow-hidden">
                                <img
                                    src={selectedModal.hero}
                                    alt={selectedModal.name}
                                    className="w-full h-full object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={() => setSelectedModal(null)}
                                    aria-label="Close modal"
                                    className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center border border-white/25 cursor-pointer"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                            <div className="p-6 overflow-y-auto space-y-4">
                                <span className="a3-mono text-[10px] uppercase tracking-widest" style={{ color: 'var(--a3-accent)' }}>
                                    {selectedModal.category}
                                </span>
                                <h3 className="a3-display text-2xl font-bold">{selectedModal.name}</h3>
                                <p className="text-sm leading-relaxed" style={{ color: 'var(--a3-ink-soft)' }}>
                                    {selectedModal.desc}
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {selectedModal.technology.map((t, i) => (
                                        <span
                                            key={`${t}-${i}`}
                                            className="a3-mono text-[11px] px-2.5 py-1 rounded-full border"
                                            style={{ borderColor: 'var(--a3-hair)' }}
                                        >
                                            {t}
                                        </span>
                                    ))}
                                </div>
                                {selectedModal.onlineLink && (
                                    <div className="pt-2">
                                        <a
                                            href={selectedModal.onlineLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="a3-hardware-btn"
                                        >
                                            <span>Visit Project</span>
                                            <ArrowUpRight size={14} />
                                        </a>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}

export default Projects;
