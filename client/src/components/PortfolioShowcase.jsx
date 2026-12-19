/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useMemo, useState } from 'react';
import {
    Award,
    Briefcase,
    Calendar,
    CheckCircle2,
    Clock,
    Cpu,
    Download,
    ExternalLink,
    FileText,
    GraduationCap,
    MapPin,
    Quote,
    Star,
    X,
} from 'lucide-react';
import { safeUrl } from '../utils/safeUrl';
import './PortfolioShowcase.css';

const SafeMarkdownContent = ({ content = '' }) => {
    const lines = String(content).split(/\r?\n/);
    return (
        <div className="space-y-3 text-sm sm:text-base leading-relaxed">
            {lines.map((line, i) => {
                if (line.startsWith('### ')) {
                    return <h4 key={i} className="ps-display text-lg font-bold pt-2">{line.slice(4)}</h4>;
                }
                if (line.startsWith('## ')) {
                    return <h3 key={i} className="ps-display text-xl sm:text-2xl font-bold pt-2" style={{ color: 'var(--ps-accent)' }}>{line.slice(3)}</h3>;
                }
                if (line.startsWith('# ')) {
                    return <h2 key={i} className="ps-display text-2xl sm:text-3xl font-bold pt-2">{line.slice(2)}</h2>;
                }
                if (line.startsWith('> ')) {
                    return (
                        <blockquote
                            key={i}
                            className="border-l-2 pl-4 italic opacity-90"
                            style={{ borderColor: 'var(--ps-accent)', color: 'var(--ps-muted)' }}
                        >
                            {line.slice(2)}
                        </blockquote>
                    );
                }
                if (line.startsWith('- ')) {
                    return (
                        <div key={i} className="flex gap-2.5 pl-2">
                            <span style={{ color: 'var(--ps-accent)' }}>•</span>
                            <span>{line.slice(2)}</span>
                        </div>
                    );
                }
                if (!line.trim()) return <div key={i} className="h-1.5" />;
                return <p key={i} style={{ color: 'var(--ps-ink)' }}>{line}</p>;
            })}
        </div>
    );
};

const SectionHeading = ({ eyebrow, title, subtitle }) => (
    <div className="space-y-2 mb-8">
        <div className="ps-mono text-[10.5px] uppercase tracking-[0.22em] font-bold" style={{ color: 'var(--ps-accent)' }}>
            {eyebrow}
        </div>
        <h2 className="ps-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight" style={{ color: 'var(--ps-ink)' }}>
            {title}
        </h2>
        {subtitle && (
            <p className="text-sm sm:text-base max-w-2xl" style={{ color: 'var(--ps-muted)' }}>
                {subtitle}
            </p>
        )}
    </div>
);

const PortfolioShowcase = ({ layout = 'Layout1', isDark = true, data }) => {
    const [activeBlog, setActiveBlog] = useState(null);
    const [activeCert, setActiveCert] = useState(null);

    const activeTheme = ['Layout1', 'Layout6', 'Layout7', 'Layout8'].includes(layout) ? layout : 'Layout1';
    const mode = activeTheme === 'Layout8' ? 'light' : activeTheme === 'Layout6' || activeTheme === 'Layout7' ? 'dark' : isDark ? 'dark' : 'light';

    const settings = data?.settings || {};
    const features = settings.features || {};
    const profile = settings.profile || {};

    const skills = useMemo(
        () => (features.showSkills === false ? [] : (data?.skills || []).filter((s) => s.visible !== false)),
        [data?.skills, features.showSkills]
    );
    const experience = useMemo(
        () => (features.showExperience === false ? [] : (data?.experience || []).filter((e) => e.visible !== false)),
        [data?.experience, features.showExperience]
    );
    const education = useMemo(
        () => (features.showEducation === false ? [] : (data?.education || [])),
        [data?.education, features.showEducation]
    );
    const certifications = useMemo(
        () => (data?.certifications || []).filter((c) => c.visible !== false),
        [data?.certifications]
    );
    const blogs = useMemo(
        () => (features.showBlog === false ? [] : (data?.blogs || []).filter((b) => b.status === 'Published')),
        [data?.blogs, features.showBlog]
    );
    const testimonials = useMemo(
        () => (features.showTestimonials === false ? [] : (data?.testimonials || []).filter((t) => t.visible !== false)),
        [data?.testimonials, features.showTestimonials]
    );

    const groupedSkills = useMemo(() => {
        const map = {};
        skills.forEach((sk) => {
            const cat = sk.category || 'Other';
            if (!map[cat]) map[cat] = [];
            map[cat].push(sk);
        });
        return Object.entries(map);
    }, [skills]);

    const sections = useMemo(() => {
        const list = [];
        if (skills.length > 0) list.push({ id: 'ps-skills', label: 'Skills' });
        if (experience.length > 0) list.push({ id: 'ps-experience', label: 'Experience' });
        if (education.length > 0) list.push({ id: 'ps-education', label: 'Education' });
        if (certifications.length > 0) list.push({ id: 'ps-certifications', label: 'Certifications' });
        if (blogs.length > 0) list.push({ id: 'ps-writing', label: 'Writing' });
        if (testimonials.length > 0) list.push({ id: 'ps-testimonials', label: 'Testimonials' });
        return list;
    }, [skills.length, experience.length, education.length, certifications.length, blogs.length, testimonials.length]);

    // Nothing to render if server returned no public CMS data or all sections are hidden
    if (!data || sections.length === 0) return null;

    const availStatus = profile.availabilityStatus || 'available';
    const availColor = availStatus === 'available' ? '#10b981' : availStatus === 'freelance' ? '#f59e0b' : '#ef4444';

    const jumpTo = (id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <div
            className="ps-root py-16 sm:py-24 px-4 sm:px-6 lg:px-8"
            data-ps-theme={activeTheme}
            data-ps-mode={mode}
        >
            <div className="max-w-7xl mx-auto space-y-20 sm:space-y-24">
                {/* Compact Index + Live Availability Strip */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b" style={{ borderColor: 'var(--ps-border)' }}>
                    <div className="flex flex-wrap items-center gap-2">
                        {sections.map((sec) => (
                            <button
                                key={sec.id}
                                type="button"
                                onClick={() => jumpTo(sec.id)}
                                className="ps-pill px-3.5 py-1.5 ps-mono text-[10.5px] uppercase tracking-wider font-semibold cursor-pointer transition-colors hover:border-[var(--ps-accent)]"
                            >
                                {sec.label}
                            </button>
                        ))}
                    </div>

                    {profile.availabilityText && (
                        <div className="ps-pill px-3.5 py-1.5 inline-flex items-center gap-2 ps-mono text-[10.5px] uppercase tracking-wider">
                            <span className="w-2 h-2 rounded-full" style={{ background: availColor }} />
                            <span style={{ color: 'var(--ps-ink)' }}>{profile.availabilityText}</span>
                        </div>
                    )}
                </div>

                {/* 1. Skills & Tech Stack */}
                {skills.length > 0 && (
                    <section id="ps-skills">
                        <SectionHeading
                            eyebrow="Technical Matrix"
                            title="Skills & Stack"
                            subtitle="Core languages, frameworks, databases, and engineering capabilities."
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {groupedSkills.map(([category, items]) => (
                                <div key={category} className="ps-card p-5 sm:p-6 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="ps-mono text-[11px] uppercase tracking-wider font-bold inline-flex items-center gap-1.5" style={{ color: 'var(--ps-accent)' }}>
                                            <Cpu size={13} />
                                            {category}
                                        </span>
                                        <span className="ps-mono text-[10px]" style={{ color: 'var(--ps-muted)' }}>
                                            {items.length}
                                        </span>
                                    </div>
                                    <div className="space-y-3.5">
                                        {items.map((sk) => (
                                            <div key={sk._id} className="space-y-1.5">
                                                <div className="flex items-center justify-between text-xs sm:text-sm gap-2">
                                                    <span className="font-bold truncate">{sk.name}</span>
                                                    <span className="ps-mono text-[11px] shrink-0" style={{ color: 'var(--ps-muted)' }}>
                                                        {sk.proficiency}%
                                                    </span>
                                                </div>
                                                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--ps-surface-2)' }}>
                                                    <div
                                                        className="h-full rounded-full"
                                                        style={{ width: `${Math.min(100, Math.max(5, sk.proficiency || 80))}%`, background: 'var(--ps-accent)' }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* 2. Experience Timeline */}
                {experience.length > 0 && (
                    <section id="ps-experience">
                        <SectionHeading
                            eyebrow="Career & Milestones"
                            title="Experience"
                            subtitle="Internships, freelance engagements, and production engineering work."
                        />
                        <div className="space-y-5">
                            {experience.map((exp, idx) => (
                                <article key={exp._id} className="flex gap-4 sm:gap-6">
                                    <div className="hidden sm:flex flex-col items-center pt-6">
                                        <span
                                            className="w-3 h-3 rounded-full border-2 shrink-0"
                                            style={{
                                                borderColor: 'var(--ps-accent)',
                                                background: exp.current || idx === 0 ? 'var(--ps-accent)' : 'var(--ps-bg)',
                                            }}
                                        />
                                        {idx < experience.length - 1 && (
                                            <span className="w-px flex-1 mt-2" style={{ background: 'var(--ps-border)' }} />
                                        )}
                                    </div>

                                    <div className="ps-card p-5 sm:p-7 flex-1 space-y-3.5">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="ps-pill px-2.5 py-0.5 ps-mono text-[10px] uppercase tracking-wider font-bold" style={{ color: 'var(--ps-accent)' }}>
                                                    {exp.type}
                                                </span>
                                                <span className="ps-mono text-xs inline-flex items-center gap-1" style={{ color: 'var(--ps-muted)' }}>
                                                    <Calendar size={12} />
                                                    {exp.startDate} — {exp.current ? 'Present' : exp.endDate}
                                                </span>
                                            </div>
                                            {exp.location && (
                                                <span className="text-xs inline-flex items-center gap-1" style={{ color: 'var(--ps-muted)' }}>
                                                    <MapPin size={12} />
                                                    {exp.location}
                                                </span>
                                            )}
                                        </div>

                                        <div>
                                            <h3 className="ps-display text-xl sm:text-2xl font-bold">{exp.role}</h3>
                                            <div className="text-sm font-semibold inline-flex items-center gap-1.5 mt-0.5" style={{ color: 'var(--ps-accent)' }}>
                                                <Briefcase size={13} />
                                                {exp.company}
                                            </div>
                                        </div>

                                        {exp.description && (
                                            <p className="text-sm leading-relaxed" style={{ color: 'var(--ps-muted)' }}>
                                                {exp.description}
                                            </p>
                                        )}

                                        {Array.isArray(exp.highlights) && exp.highlights.length > 0 && (
                                            <ul className="space-y-1.5 text-xs sm:text-sm">
                                                {exp.highlights.map((h, hi) => (
                                                    <li key={hi} className="flex items-start gap-2">
                                                        <CheckCircle2 size={14} className="mt-0.5 shrink-0" style={{ color: 'var(--ps-accent)' }} />
                                                        <span>{h}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}

                                        {Array.isArray(exp.technologies) && exp.technologies.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 pt-1">
                                                {exp.technologies.map((t, ti) => (
                                                    <span key={ti} className="ps-pill px-2.5 py-0.5 ps-mono text-[10px]">
                                                        {t}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                )}

                {/* 3. Education */}
                {education.length > 0 && (
                    <section id="ps-education">
                        <SectionHeading
                            eyebrow="Academic Background"
                            title="Education"
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {education.map((edu) => (
                                <article key={edu._id} className="ps-card p-5 sm:p-6 space-y-2.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="ps-mono text-[10.5px] uppercase tracking-wider font-bold inline-flex items-center gap-1.5" style={{ color: 'var(--ps-accent)' }}>
                                            <GraduationCap size={14} />
                                            {edu.year}
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                            {edu.grade && (
                                                <span className="ps-pill px-2.5 py-0.5 ps-mono text-[10px]" style={{ color: 'var(--ps-ink)' }}>
                                                    {edu.grade}
                                                </span>
                                            )}
                                            {edu.status && (
                                                <span className="ps-pill px-2.5 py-0.5 ps-mono text-[10px]">
                                                    {edu.status}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <h3 className="ps-display text-xl font-bold">{edu.degree}</h3>
                                    <p className="text-sm font-medium" style={{ color: 'var(--ps-ink)' }}>{edu.stream}</p>
                                    <p className="text-xs" style={{ color: 'var(--ps-muted)' }}>
                                        {edu.institute}
                                        {edu.college && edu.college !== edu.institute ? ` · ${edu.college}` : ''}
                                        {edu.location ? ` · ${edu.location}` : ''}
                                    </p>
                                    {edu.description && (
                                        <p className="text-xs leading-relaxed pt-1" style={{ color: 'var(--ps-muted)' }}>
                                            {edu.description}
                                        </p>
                                    )}
                                </article>
                            ))}
                        </div>
                    </section>
                )}

                {/* 4. Certifications & Licenses */}
                {certifications.length > 0 && (
                    <section id="ps-certifications">
                        <SectionHeading
                            eyebrow="Verified Credentials"
                            title="Certifications"
                            subtitle="Licenses, courses, and verified technical credentials."
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {certifications.map((cert) => {
                                const verifyHref = safeUrl(cert.credentialUrl);
                                const fileHref = safeUrl(cert.certificateFileUrl);
                                const badgeSrc = safeUrl(cert.badgeImage);
                                return (
                                    <article key={cert._id} className="ps-card p-5 sm:p-6 flex flex-col justify-between space-y-4">
                                        <div className="space-y-3">
                                            <div className="flex items-start gap-3">
                                                {badgeSrc ? (
                                                    <img
                                                        src={badgeSrc}
                                                        alt={cert.title}
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="w-12 h-12 rounded-xl object-cover border shrink-0"
                                                        style={{ borderColor: 'var(--ps-border)' }}
                                                    />
                                                ) : (
                                                    <div
                                                        className="w-12 h-12 rounded-xl flex items-center justify-center border shrink-0"
                                                        style={{ background: 'var(--ps-accent-soft)', borderColor: 'var(--ps-border)', color: 'var(--ps-accent)' }}
                                                    >
                                                        <Award size={22} />
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <span className="ps-mono text-[10px] uppercase tracking-wider font-bold" style={{ color: 'var(--ps-accent)' }}>
                                                        {cert.category || 'Credential'}
                                                    </span>
                                                    <h3 className="ps-display text-lg font-bold leading-snug line-clamp-2">{cert.title}</h3>
                                                </div>
                                            </div>

                                            <div className="space-y-1 text-xs" style={{ color: 'var(--ps-muted)' }}>
                                                <div className="font-semibold" style={{ color: 'var(--ps-ink)' }}>{cert.issuer}</div>
                                                <div>Issued {cert.issueDate}{cert.expiryDate ? ` · ${cert.expiryDate}` : ''}</div>
                                                {cert.credentialId && (
                                                    <div className="ps-mono text-[10.5px] truncate">ID: {cert.credentialId}</div>
                                                )}
                                            </div>

                                            {cert.description && (
                                                <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--ps-muted)' }}>
                                                    {cert.description}
                                                </p>
                                            )}

                                            {Array.isArray(cert.skills) && cert.skills.length > 0 && (
                                                <div className="flex flex-wrap gap-1.5">
                                                    {cert.skills.slice(0, 4).map((s, i) => (
                                                        <span key={i} className="ps-pill px-2 py-0.5 ps-mono text-[10px]">
                                                            {s}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {(fileHref || verifyHref) && (
                                            <div className="flex flex-wrap items-center gap-2 pt-3 border-t" style={{ borderColor: 'var(--ps-border)' }}>
                                                {fileHref && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setActiveCert({ ...cert, safeFileUrl: fileHref })}
                                                        className="ps-btn-primary"
                                                    >
                                                        <FileText size={12} />
                                                        <span>View Certificate</span>
                                                    </button>
                                                )}
                                                {verifyHref && (
                                                    <a
                                                        href={verifyHref}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="ps-btn-ghost"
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

                {/* 5. Blog & Case Studies (Published ONLY) */}
                {blogs.length > 0 && (
                    <section id="ps-writing">
                        <SectionHeading
                            eyebrow="Articles & Case Studies"
                            title="Writing"
                            subtitle="Technical notes, engineering decisions, and architecture writeups."
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {blogs.map((blog) => {
                                const coverSrc = safeUrl(blog.coverImage);
                                return (
                                    <article
                                        key={blog._id}
                                        onClick={() => setActiveBlog(blog)}
                                        className="ps-card overflow-hidden flex flex-col justify-between cursor-pointer"
                                    >
                                        <div>
                                            {coverSrc && (
                                                <img
                                                    src={coverSrc}
                                                    alt={blog.title}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="w-full h-44 object-cover border-b"
                                                    style={{ borderColor: 'var(--ps-border)' }}
                                                />
                                            )}
                                            <div className="p-5 sm:p-6 space-y-2.5">
                                                <div className="flex items-center justify-between gap-2 ps-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--ps-muted)' }}>
                                                    <span style={{ color: 'var(--ps-accent)' }}>{blog.category || 'Article'}</span>
                                                    <span className="inline-flex items-center gap-1">
                                                        <Clock size={11} /> {blog.readTime || 2} min read
                                                    </span>
                                                </div>
                                                <h3 className="ps-display text-xl font-bold leading-snug">{blog.title}</h3>
                                                {blog.excerpt && (
                                                    <p className="text-xs sm:text-sm line-clamp-3 leading-relaxed" style={{ color: 'var(--ps-muted)' }}>
                                                        {blog.excerpt}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="px-5 sm:px-6 pb-5 flex items-center justify-between gap-2">
                                            <div className="flex flex-wrap gap-1.5">
                                                {(blog.tags || []).slice(0, 3).map((t, i) => (
                                                    <span key={i} className="ps-pill px-2 py-0.5 ps-mono text-[10px]">
                                                        #{t}
                                                    </span>
                                                ))}
                                            </div>
                                            <span className="text-xs font-bold shrink-0" style={{ color: 'var(--ps-accent)' }}>
                                                Read →
                                            </span>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* 6. Testimonials */}
                {testimonials.length > 0 && (
                    <section id="ps-testimonials">
                        <SectionHeading
                            eyebrow="Social Proof"
                            title="Testimonials"
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {testimonials.map((item) => (
                                <article key={item._id} className="ps-card p-6 sm:p-7 flex flex-col justify-between space-y-5">
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-1">
                                                {Array.from({ length: 5 }, (_, i) => (
                                                    <Star
                                                        key={i}
                                                        size={14}
                                                        className={i < (item.rating || 5) ? 'text-amber-400 fill-amber-400' : 'opacity-25'}
                                                    />
                                                ))}
                                            </div>
                                            <Quote size={18} className="opacity-30" style={{ color: 'var(--ps-accent)' }} />
                                        </div>
                                        <p className="text-sm sm:text-base italic leading-relaxed" style={{ color: 'var(--ps-ink)' }}>
                                            &ldquo;{item.quote}&rdquo;
                                        </p>
                                    </div>

                                    <div className="pt-4 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--ps-border)' }}>
                                        <div>
                                            <div className="text-sm font-bold">{item.name}</div>
                                            <div className="text-xs" style={{ color: 'var(--ps-muted)' }}>
                                                {item.role}{item.company ? ` · ${item.company}` : ''}
                                            </div>
                                        </div>
                                        {item.projectRef && (
                                            <span className="ps-pill px-2.5 py-1 ps-mono text-[10px]">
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

            {/* Safe Blog Reader Modal */}
            {activeBlog && (
                <div
                    className="fixed inset-0 z-[140] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setActiveBlog(null)}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-2xl max-h-[88vh] overflow-hidden flex flex-col border shadow-2xl"
                        style={{
                            background: 'var(--ps-card-solid)',
                            borderColor: 'var(--ps-border)',
                            borderRadius: 'var(--ps-radius)',
                        }}
                    >
                        <div className="px-6 py-4 border-b flex items-center justify-between gap-3" style={{ borderColor: 'var(--ps-border)' }}>
                            <span className="ps-mono text-[10.5px] uppercase tracking-wider font-bold" style={{ color: 'var(--ps-accent)' }}>
                                {activeBlog.category || 'Article'} · {activeBlog.readTime || 2} min read
                            </span>
                            <button type="button" onClick={() => setActiveBlog(null)} className="p-1.5 cursor-pointer" aria-label="Close article">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto space-y-4">
                            {safeUrl(activeBlog.coverImage) && (
                                <img
                                    src={safeUrl(activeBlog.coverImage)}
                                    alt={activeBlog.title}
                                    className="w-full h-52 object-cover rounded-xl"
                                />
                            )}
                            <h2 className="ps-display text-2xl sm:text-3xl font-bold">{activeBlog.title}</h2>
                            <SafeMarkdownContent content={activeBlog.content} />
                        </div>
                    </div>
                </div>
            )}

            {/* Safe Certificate Viewer Modal */}
            {activeCert && (
                <div
                    className="fixed inset-0 z-[140] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setActiveCert(null)}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col border shadow-2xl"
                        style={{
                            background: 'var(--ps-card-solid)',
                            borderColor: 'var(--ps-border)',
                            borderRadius: 'var(--ps-radius)',
                        }}
                    >
                        <div className="px-6 py-4 border-b flex items-center justify-between gap-3" style={{ borderColor: 'var(--ps-border)' }}>
                            <div className="min-w-0">
                                <h3 className="ps-display text-lg font-bold truncate">{activeCert.title}</h3>
                                <p className="text-xs truncate" style={{ color: 'var(--ps-muted)' }}>{activeCert.issuer}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <a
                                    href={activeCert.safeFileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="ps-btn-ghost"
                                >
                                    <ExternalLink size={12} /> Open
                                </a>
                                <a
                                    href={activeCert.safeFileUrl}
                                    download={activeCert.certificateFileName || undefined}
                                    className="ps-btn-primary"
                                >
                                    <Download size={12} /> Download
                                </a>
                                <button type="button" onClick={() => setActiveCert(null)} className="p-1.5 cursor-pointer" aria-label="Close certificate">
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="p-4 flex-1 overflow-auto flex items-center justify-center min-h-[360px]" style={{ background: 'var(--ps-surface-2)' }}>
                            {activeCert.certificateFileType === 'image' ? (
                                <img
                                    src={activeCert.safeFileUrl}
                                    alt={activeCert.title}
                                    className="max-w-full max-h-[70vh] rounded-xl object-contain"
                                />
                            ) : activeCert.certificateFileType === 'pdf' ? (
                                <iframe
                                    title={activeCert.title}
                                    src={activeCert.safeFileUrl}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-[68vh] rounded-xl bg-white border"
                                    style={{ borderColor: 'var(--ps-border)' }}
                                />
                            ) : (
                                <div className="text-center space-y-3 py-10">
                                    <FileText size={32} className="mx-auto" style={{ color: 'var(--ps-accent)' }} />
                                    <p className="text-sm font-bold">{activeCert.certificateFileName || 'Certificate Document'}</p>
                                    <p className="text-xs" style={{ color: 'var(--ps-muted)' }}>
                                        Use the Open or Download buttons above to view this document.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PortfolioShowcase;
