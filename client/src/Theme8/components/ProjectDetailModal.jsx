/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Studio Project Detail Modal (Thinking Gods rounded #fafafa card aesthetic).
 */
const ProjectDetailModal = ({ project, onClose }) => {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  const techStack = Array.isArray(project?.techStack)
    ? project.techStack
    : project?.category
    ? [project.category]
    : ['React.js', 'Full-Stack'];

  const liveUrl = project?.onlineLink || '#';
  const githubUrl = project?.githubLink || 'https://github.com/Bhagwan8379';

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="tg-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 bg-black/45 backdrop-blur-sm"
        >
          <motion.article
            key={project._id || project.name}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
            transition={{
              duration: reducedMotion ? 0 : 0.4,
              ease: [0.22, 1, 0.36, 1],
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-[26px] bg-[#fafafa] text-[#2b2b2b] border border-[rgba(43,43,43,0.14)] shadow-[0_30px_80px_rgba(0,0,0,0.22)] overflow-hidden max-h-[90vh] overflow-y-auto"
          >
            {project.hero && (
              <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[rgba(43,43,43,0.12)] bg-[#e5e4e0]">
                <img
                  src={project.hero}
                  alt={project.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />
                <button
                  type="button"
                  data-magnetic
                  onClick={onClose}
                  aria-label="Close project details"
                  className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center bg-white/90 backdrop-blur-md text-[#141414] border border-[rgba(43,43,43,0.14)] hover:bg-[#fc4778] hover:text-white hover:border-[#fc4778] transition-colors cursor-pointer shadow-sm"
                >
                  <X size={16} />
                </button>
                <span className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[11px] tg-mono uppercase tracking-[0.14em] text-[#141414]">
                  {project.year || '2025'}
                </span>
              </div>
            )}

            <div className="p-6 sm:p-9 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs tg-mono uppercase tracking-[0.14em] text-[#555555] border-b border-[rgba(43,43,43,0.1)] pb-4">
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#fc4778]" />
                  {project.role || project.category || 'Engineering'}
                </span>
                <span>{project.client || project.category || 'Production Build'}</span>
              </div>

              <div>
                <h3 className="tg-display text-3xl sm:text-5xl text-[#141414] mb-3 font-medium">
                  {project.name}
                </h3>
                <p className="text-sm sm:text-base text-[#4a4a4a] leading-relaxed">
                  {project.desc}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {techStack.map((tech) => (
                  <span
                    key={tech}
                    className="px-3.5 py-1.5 rounded-full text-xs tg-mono tracking-wider text-[#2b2b2b] bg-white border border-[rgba(43,43,43,0.12)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[rgba(43,43,43,0.1)]">
                {liveUrl && liveUrl !== '#' && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-magnetic
                    className="tg-glow-btn"
                  >
                    <span className="tg-glow-disc">
                      <i className="tg-glow-ring" />
                      <ArrowRight size={15} className="relative z-10 tg-arrow" />
                    </span>
                    <span>Live Preview</span>
                  </a>
                )}

                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-magnetic
                  className="tg-btn-outline"
                >
                  Source Code
                  <ArrowUpRight size={15} className="tg-arrow" />
                </a>
              </div>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProjectDetailModal;
