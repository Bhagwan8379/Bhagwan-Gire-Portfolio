/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useState } from 'react';
import {
  Award,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  Quote,
  Star,
  X,
} from 'lucide-react';
import { safeUrl } from '../utils/safeUrl';
import { useInk } from './InkContext';
import InkHeading from './InkHeading';

const CARD_TILTS = ['-1.6deg', '1.2deg', '-0.6deg'];
const TAPE_TILTS = ['-2.5deg', '2deg', '-1.2deg'];

const SafeMarkdownContent = ({ content = '', inkHex }) => {
  const lines = String(content).split(/\r?\n/);
  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-[#16161a]/90">
      {lines.map((line, i) => {
        if (line.startsWith('### ')) {
          return (
            <h4 key={i} className="ink-serif text-xl font-normal pt-2">
              {line.slice(4)}
            </h4>
          );
        }
        if (line.startsWith('## ')) {
          return (
            <h3 key={i} className="ink-hand text-3xl font-bold pt-2" style={{ color: inkHex }}>
              {line.slice(3)}
            </h3>
          );
        }
        if (line.startsWith('# ')) {
          return (
            <h2 key={i} className="ink-serif text-3xl pt-2">
              {line.slice(2)}
            </h2>
          );
        }
        if (line.startsWith('> ')) {
          return (
            <blockquote
              key={i}
              className="border-l-2 pl-4 italic text-[#6c675d]"
              style={{ borderColor: inkHex }}
            >
              {line.slice(2)}
            </blockquote>
          );
        }
        if (line.startsWith('- ')) {
          return (
            <div key={i} className="flex gap-2 pl-2">
              <span style={{ color: inkHex }}>•</span>
              <span>{line.slice(2)}</span>
            </div>
          );
        }
        if (!line.trim()) return <div key={i} className="h-1.5" />;
        return <p key={i}>{line}</p>;
      })}
    </div>
  );
};

const ProjectsTheme7 = () => {
  const { portfolioData, inkHex } = useInk();
  const {
    projects,
    education,
    certifications,
    blogs,
    testimonials,
    features,
  } = portfolioData;

  const [activeBlog, setActiveBlog] = useState(null);
  const [activeCert, setActiveCert] = useState(null);

  const hasMoreSections =
    (features.showEducation !== false && education.length > 0) ||
    certifications.length > 0 ||
    (features.showBlog !== false && blogs.length > 0) ||
    (features.showTestimonials !== false && testimonials.length > 0);

  return (
    <>
      {/* ── SELECTED WORK (Taped Polaroid project cards from Admin DB) ── */}
      {features.showProjects !== false && (
        <section
          id="ink-work"
          className="relative py-[100px] sm:py-[140px] lg:py-[160px] px-5 sm:px-8"
        >
          <div className="max-w-6xl mx-auto">
            <div className="max-w-3xl mb-14 sm:mb-20">
              <p
                className="ink-kicker mb-4 ink-fade-with-heading"
                data-ink-fade-target="work"
              >
                SELECTED WORK
              </p>
              <InkHeading
                as="h2"
                pieceId="work-heading"
                fadeGroup="work"
                underline={true}
                text="Things I've made."
                className="ink-hand font-bold leading-[1.06]"
                style={{
                  fontSize: 'clamp(42px, 6.2vw, 66px)',
                  color: inkHex,
                }}
              />
            </div>

            {projects.length === 0 ? (
              <div
                className="ink-note-card p-8 max-w-lg text-center mx-auto ink-fade-with-heading"
                data-ink-fade-target="work"
              >
                <p className="ink-hand text-3xl" style={{ color: inkHex }}>
                  Fresh pages ready.
                </p>
                <p className="text-sm text-[#6c675d] mt-2">
                  Published projects added in the Admin Panel will appear right here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
                {projects.map((proj, idx) => {
                  const liveHref = safeUrl(proj.onlineLink);
                  const gitHref = safeUrl(proj.githubLink);
                  const imgSrc = safeUrl(proj.hero);
                  const tilt = CARD_TILTS[idx % CARD_TILTS.length];
                  const tapeTilt = TAPE_TILTS[idx % TAPE_TILTS.length];

                  return (
                    <article
                      key={proj._id || `${proj.name}-${idx}`}
                      data-ink-card="true"
                      className="ink-project-card flex flex-col"
                      style={{
                        '--card-tilt': tilt,
                        '--tape-tilt': tapeTilt,
                      }}
                    >
                      {/* Masking tape strip */}
                      <span className="ink-tape" aria-hidden="true" />

                      {/* Pen checkmark anchor above top-right corner */}
                      <span
                        data-ink-piece="tick"
                        data-ink-id={`proj-tick-${idx}`}
                        aria-hidden="true"
                        className="absolute -top-8 right-2 w-6 h-6 pointer-events-none"
                      />

                      {/* Photo frame */}
                      <a
                        href={liveHref || gitHref || '#'}
                        target={liveHref || gitHref ? '_blank' : undefined}
                        rel={liveHref || gitHref ? 'noopener noreferrer' : undefined}
                        onClick={(e) => {
                          if (!liveHref && !gitHref) e.preventDefault();
                        }}
                        className="block w-full aspect-[16/10] bg-[#ede7d9] overflow-hidden rounded-[2px] relative group"
                      >
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={proj.name}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center ink-hand text-2xl text-[#6c675d]">
                            {proj.name}
                          </div>
                        )}
                        {proj.category && (
                          <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-[#fffdf8]/90 text-[10px] font-bold uppercase tracking-[0.12em] text-[#16161a]">
                            {proj.category}
                          </span>
                        )}
                      </a>

                      {/* Caption under photo */}
                      <div className="pt-4 px-1 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3
                              className="ink-hand text-[28px] font-bold leading-[1.05]"
                              style={{ color: inkHex }}
                            >
                              {proj.name}
                            </h3>
                            <div className="flex items-center gap-1.5 pt-1 shrink-0">
                              {gitHref && (
                                <a
                                  href={gitHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`${proj.name} source code`}
                                  className="p-1.5 rounded-full text-[#6c675d] hover:text-[var(--ink-color)] transition-colors"
                                >
                                  <Github size={15} />
                                </a>
                              )}
                              {liveHref && (
                                <a
                                  href={liveHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Open ${proj.name}`}
                                  className="p-1.5 rounded-full text-[#6c675d] hover:text-[var(--ink-color)] transition-colors"
                                >
                                  <ExternalLink size={15} />
                                </a>
                              )}
                            </div>
                          </div>
                          {proj.desc && (
                            <p className="text-[13.5px] leading-relaxed text-[#6c675d] mt-1.5 line-clamp-2">
                              {proj.desc}
                            </p>
                          )}
                        </div>

                        {Array.isArray(proj.technology) && proj.technology.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {proj.technology.slice(0, 4).map((t, ti) => (
                              <span
                                key={ti}
                                className="px-2 py-0.5 rounded-full border border-[#16161a]/12 text-[10.5px] text-[#6c675d]"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── ADDITIONAL ADMIN SECTIONS (Education, Certifications, Writing, Testimonials) ── */}
      {hasMoreSections && (
        <div id="ink-more" className="space-y-[110px] sm:space-y-[140px] py-[40px] px-5 sm:px-8">
          {/* Education */}
          {features.showEducation !== false && education.length > 0 && (
            <section className="max-w-5xl mx-auto">
              <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
                <div>
                  <p
                    className="ink-kicker mb-3 ink-fade-with-heading"
                    data-ink-fade-target="edu"
                  >
                    ACADEMIC BACKGROUND
                  </p>
                  <InkHeading
                    as="h2"
                    pieceId="edu-heading"
                    fadeGroup="edu"
                    text="Education."
                    className="ink-hand font-bold leading-[1.06]"
                    style={{ fontSize: 'clamp(38px, 5.4vw, 56px)', color: inkHex }}
                  />
                </div>
                <div
                  data-ink-piece="icon"
                  data-ink-id="edu-icon"
                  data-ink-icon="degree"
                  aria-hidden="true"
                  className="w-[112px] h-[96px] shrink-0 hidden sm:block"
                />
              </div>

              <div
                className="grid grid-cols-1 md:grid-cols-2 gap-6 ink-fade-with-heading"
                data-ink-fade-target="edu"
              >
                {education.map((edu, idx) => (
                  <article key={edu._id || idx} className="ink-note-card p-6 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span
                        className="font-bold uppercase tracking-[0.12em] inline-flex items-center gap-1.5"
                        style={{ color: inkHex }}
                      >
                        <GraduationCap size={14} />
                        {edu.year}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {edu.grade && (
                          <span className="px-2.5 py-0.5 rounded-full border border-[#16161a]/15 text-[11px] font-medium">
                            {edu.grade}
                          </span>
                        )}
                        {edu.status && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#16161a]/5 text-[11px] text-[#6c675d]">
                            {edu.status}
                          </span>
                        )}
                      </div>
                    </div>
                    <h3 className="ink-serif text-2xl text-[#16161a] leading-snug">
                      {edu.degree}
                    </h3>
                    {edu.stream && <p className="text-sm font-medium text-[#16161a]">{edu.stream}</p>}
                    <p className="text-xs text-[#6c675d]">
                      {edu.institute}
                      {edu.college && edu.college !== edu.institute ? ` · ${edu.college}` : ''}
                      {edu.location ? ` · ${edu.location}` : ''}
                    </p>
                    {edu.description && (
                      <p className="text-xs leading-relaxed text-[#6c675d] pt-1">
                        {edu.description}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Certifications */}
          {certifications.length > 0 && (
            <section className="max-w-6xl mx-auto">
              <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
                <div>
                  <p
                    className="ink-kicker mb-3 ink-fade-with-heading"
                    data-ink-fade-target="cert"
                  >
                    VERIFIED CREDENTIALS
                  </p>
                  <InkHeading
                    as="h2"
                    pieceId="cert-heading"
                    fadeGroup="cert"
                    text="Certifications."
                    className="ink-hand font-bold leading-[1.06]"
                    style={{ fontSize: 'clamp(38px, 5.4vw, 56px)', color: inkHex }}
                  />
                </div>
                <div
                  data-ink-piece="icon"
                  data-ink-id="cert-icon"
                  data-ink-icon="award"
                  aria-hidden="true"
                  className="w-[105px] h-[90px] shrink-0 hidden sm:block"
                />
              </div>

              <div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ink-fade-with-heading"
                data-ink-fade-target="cert"
              >
                {certifications.map((cert, idx) => {
                  const verifyHref = safeUrl(cert.credentialUrl);
                  const fileHref = safeUrl(cert.certificateFileUrl);
                  const badgeSrc = safeUrl(cert.badgeImage);
                  return (
                    <article
                      key={cert._id || idx}
                      className="ink-note-card p-6 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          {badgeSrc ? (
                            <img
                              src={badgeSrc}
                              alt={cert.title}
                              loading="lazy"
                              decoding="async"
                              className="w-11 h-11 rounded-lg object-cover border border-[#16161a]/12 shrink-0"
                            />
                          ) : (
                            <div
                              className="w-11 h-11 rounded-lg flex items-center justify-center border border-[#16161a]/12 shrink-0"
                              style={{ color: inkHex }}
                            >
                              <Award size={20} />
                            </div>
                          )}
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6c675d]">
                              {cert.category || 'Credential'}
                            </span>
                            <h3 className="ink-serif text-xl leading-snug text-[#16161a] line-clamp-2">
                              {cert.title}
                            </h3>
                          </div>
                        </div>

                        <div className="text-xs text-[#6c675d] space-y-1">
                          <div className="font-semibold text-[#16161a]">{cert.issuer}</div>
                          <div>
                            Issued {cert.issueDate}
                            {cert.expiryDate ? ` · ${cert.expiryDate}` : ''}
                          </div>
                          {cert.credentialId && (
                            <div className="truncate opacity-80">ID: {cert.credentialId}</div>
                          )}
                        </div>
                      </div>

                      {(fileHref || verifyHref) && (
                        <div className="flex flex-wrap gap-2 pt-3 border-t border-[#16161a]/10">
                          {fileHref && (
                            <button
                              type="button"
                              onClick={() => setActiveCert({ ...cert, safeFileUrl: fileHref })}
                              className="ink-btn-primary !py-2 !px-3.5 !text-xs"
                            >
                              <FileText size={12} />
                              <span>View</span>
                            </button>
                          )}
                          {verifyHref && (
                            <a
                              href={verifyHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ink-btn-ghost !py-2 !px-3.5 !text-xs"
                            >
                              <span>Verify</span>
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Published Blogs / Writing */}
          {features.showBlog !== false && blogs.length > 0 && (
            <section className="max-w-6xl mx-auto">
              <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
                <div>
                  <p
                    className="ink-kicker mb-3 ink-fade-with-heading"
                    data-ink-fade-target="blog"
                  >
                    ARTICLES &amp; NOTES
                  </p>
                  <InkHeading
                    as="h2"
                    pieceId="blog-heading"
                    fadeGroup="blog"
                    text="Notes & writing."
                    className="ink-hand font-bold leading-[1.06]"
                    style={{ fontSize: 'clamp(38px, 5.4vw, 56px)', color: inkHex }}
                  />
                </div>
                <div
                  data-ink-piece="icon"
                  data-ink-id="blog-icon"
                  data-ink-icon="article"
                  aria-hidden="true"
                  className="w-[105px] h-[90px] shrink-0 hidden sm:block"
                />
              </div>

              <div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ink-fade-with-heading"
                data-ink-fade-target="blog"
              >
                {blogs.map((blog, idx) => {
                  const coverSrc = safeUrl(blog.coverImage);
                  return (
                    <article
                      key={blog._id || idx}
                      onClick={() => setActiveBlog(blog)}
                      className="ink-note-card overflow-hidden flex flex-col justify-between cursor-pointer"
                    >
                      <div>
                        {coverSrc && (
                          <img
                            src={coverSrc}
                            alt={blog.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-44 object-cover border-b border-[#16161a]/10"
                          />
                        )}
                        <div className="p-6 space-y-2.5">
                          <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#6c675d]">
                            <span style={{ color: inkHex }}>{blog.category || 'Note'}</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock size={11} /> {blog.readTime || 2} min read
                            </span>
                          </div>
                          <h3 className="ink-serif text-2xl leading-snug text-[#16161a]">
                            {blog.title}
                          </h3>
                          {blog.excerpt && (
                            <p className="text-sm text-[#6c675d] leading-relaxed line-clamp-3">
                              {blog.excerpt}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="px-6 pb-5 flex items-center justify-between">
                        <div className="flex flex-wrap gap-1.5">
                          {(blog.tags || []).slice(0, 2).map((t, ti) => (
                            <span
                              key={ti}
                              className="px-2 py-0.5 rounded-full border border-[#16161a]/12 text-[10px] text-[#6c675d]"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                        <span className="ink-hand text-xl font-bold" style={{ color: inkHex }}>
                          read →
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Testimonials */}
          {features.showTestimonials !== false && testimonials.length > 0 && (
            <section className="max-w-5xl mx-auto">
              <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
                <div>
                  <p
                    className="ink-kicker mb-3 ink-fade-with-heading"
                    data-ink-fade-target="testi"
                  >
                    TESTIMONIALS
                  </p>
                  <InkHeading
                    as="h2"
                    pieceId="testi-heading"
                    fadeGroup="testi"
                    text="Kind words."
                    className="ink-hand font-bold leading-[1.06]"
                    style={{ fontSize: 'clamp(38px, 5.4vw, 56px)', color: inkHex }}
                  />
                </div>
                <div
                  data-ink-piece="icon"
                  data-ink-id="testi-icon"
                  data-ink-icon="quote"
                  aria-hidden="true"
                  className="w-[105px] h-[90px] shrink-0 hidden sm:block"
                />
              </div>

              <div
                className="grid grid-cols-1 md:grid-cols-2 gap-6 ink-fade-with-heading"
                data-ink-fade-target="testi"
              >
                {testimonials.map((item, idx) => (
                  <article key={item._id || idx} className="ink-note-card p-6 sm:p-7 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={
                              i < (item.rating || 5)
                                ? 'text-amber-500 fill-amber-500'
                                : 'text-[#16161a]/15'
                            }
                          />
                        ))}
                      </div>
                      <Quote size={18} style={{ color: inkHex, opacity: 0.35 }} />
                    </div>
                    <p className="ink-serif italic text-[21px] leading-[1.45] text-[#16161a]">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                    <div className="pt-3 border-t border-[#16161a]/10 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[#16161a]">{item.name}</div>
                        <div className="text-xs text-[#6c675d]">
                          {item.role}
                          {item.company ? ` · ${item.company}` : ''}
                        </div>
                      </div>
                      {item.projectRef && (
                        <span className="px-2.5 py-0.5 rounded-full border border-[#16161a]/15 text-[10.5px] text-[#6c675d]">
                          {item.projectRef}
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Safe Blog Reader Modal */}
      {activeBlog && (
        <div
          className="fixed inset-0 z-[140] bg-[#16161a]/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveBlog(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] overflow-hidden flex flex-col rounded-2xl bg-[#fffdf8] border border-[#16161a]/15 shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-[#16161a]/10 flex items-center justify-between gap-3">
              <span
                className="text-[11px] font-bold uppercase tracking-[0.14em]"
                style={{ color: inkHex }}
              >
                {activeBlog.category || 'Article'} · {activeBlog.readTime || 2} min read
              </span>
              <button
                type="button"
                onClick={() => setActiveBlog(null)}
                aria-label="Close article"
                className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer bg-transparent border-none text-[#16161a]"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 sm:p-8 overflow-y-auto space-y-5">
              {safeUrl(activeBlog.coverImage) && (
                <img
                  src={safeUrl(activeBlog.coverImage)}
                  alt={activeBlog.title}
                  className="w-full h-52 object-cover rounded-xl"
                />
              )}
              <h2 className="ink-serif text-3xl sm:text-4xl text-[#16161a] leading-tight">
                {activeBlog.title}
              </h2>
              <SafeMarkdownContent content={activeBlog.content} inkHex={inkHex} />
            </div>
          </div>
        </div>
      )}

      {/* Safe Certificate Viewer Modal */}
      {activeCert && (
        <div
          className="fixed inset-0 z-[140] bg-[#16161a]/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveCert(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col rounded-2xl bg-[#fffdf8] border border-[#16161a]/15 shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-[#16161a]/10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="ink-serif text-2xl truncate text-[#16161a]">{activeCert.title}</h3>
                <p className="text-xs text-[#6c675d] truncate">{activeCert.issuer}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activeCert.safeFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ink-btn-ghost !py-2 !px-3.5 !text-xs"
                >
                  <ExternalLink size={12} /> Open
                </a>
                <a
                  href={activeCert.safeFileUrl}
                  download={activeCert.certificateFileName || undefined}
                  className="ink-btn-primary !py-2 !px-3.5 !text-xs"
                >
                  <Download size={12} /> Download
                </a>
                <button
                  type="button"
                  onClick={() => setActiveCert(null)}
                  aria-label="Close certificate"
                  className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer bg-transparent border-none text-[#16161a]"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="p-4 flex-1 overflow-auto flex items-center justify-center min-h-[340px] bg-[#f6f2e9]">
              {activeCert.certificateFileType === 'image' ? (
                <img
                  src={activeCert.safeFileUrl}
                  alt={activeCert.title}
                  className="max-w-full max-h-[70vh] rounded-lg object-contain"
                />
              ) : activeCert.certificateFileType === 'pdf' ? (
                <iframe
                  title={activeCert.title}
                  src={activeCert.safeFileUrl}
                  referrerPolicy="no-referrer"
                  className="w-full h-[68vh] rounded-lg bg-white border border-[#16161a]/12"
                />
              ) : (
                <div className="text-center space-y-3 py-10">
                  <FileText size={32} className="mx-auto" style={{ color: inkHex }} />
                  <p className="text-sm font-semibold text-[#16161a]">
                    {activeCert.certificateFileName || 'Certificate Document'}
                  </p>
                  <p className="text-xs text-[#6c675d]">
                    Use the Open or Download buttons above to inspect this document.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProjectsTheme7;
