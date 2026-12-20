// eslint-disable-next-line no-unused-vars
import React, { useMemo } from 'react';
import { Briefcase, Calendar, CheckCircle2, MapPin } from 'lucide-react';
import { useInk } from './InkContext';
import InkHeading from './InkHeading';

const STEP_ICON_CYCLE = ['talk', 'sketch', 'build', 'launch'];

const AboutTheme7 = () => {
  const { portfolioData, inkHex } = useInk();
  const { profile, skills, experience, features } = portfolioData;

  const groupedSkills = useMemo(() => {
    const map = new Map();
    skills.forEach((sk) => {
      const cat = sk.category || 'Core';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(sk);
    });
    return Array.from(map.entries());
  }, [skills]);

  return (
    <>
      {/* ── ABOUT ME + SKILLS (from Admin SiteSettings & Skills) ── */}
      <section
        id="ink-about"
        className="relative py-[100px] sm:py-[140px] lg:py-[160px] px-5 sm:px-8"
      >
        <div className="max-w-4xl mx-auto">
          <p
            className="ink-kicker mb-4 ink-fade-with-heading"
            data-ink-fade-target="about"
          >
            ABOUT ME
          </p>

          <InkHeading
            as="h2"
            pieceId="about-heading"
            fadeGroup="about"
            text="A bit about me and what I build."
            className="ink-hand font-bold leading-[1.06] tracking-[-0.01em]"
            style={{
              fontSize: 'clamp(42px, 6.2vw, 66px)',
              color: inkHex,
            }}
          />

          <div
            className="mt-7 space-y-6 ink-fade-with-heading"
            data-ink-fade-target="about"
          >
            {profile.bio && (
              <p className="ink-sans text-[17px] sm:text-[19px] leading-[1.7] text-[#16161a]/90 max-w-2xl">
                {profile.bio}
              </p>
            )}

            {(profile.city || profile.availabilityText) && (
              <div className="flex flex-wrap items-center gap-3 text-sm text-[#6c675d]">
                {profile.city && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={14} style={{ color: inkHex }} />
                    {profile.city}
                  </span>
                )}
                {profile.availabilityText && (
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#16161a]/15 bg-[#fffdf8]/80 text-xs font-medium text-[#16161a]">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor:
                          profile.availabilityStatus === 'busy'
                            ? '#ef4444'
                            : profile.availabilityStatus === 'freelance'
                              ? '#f59e0b'
                              : '#10b981',
                      }}
                    />
                    {profile.availabilityText}
                  </span>
                )}
              </div>
            )}

            {/* Admin Skills rendered as calm outlined ink pills */}
            {features.showSkills !== false && skills.length > 0 && (
              <div className="pt-4 space-y-5">
                {groupedSkills.map(([category, items]) => (
                  <div key={category} className="space-y-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6c675d]">
                      {category}
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {items.map((sk) => (
                        <span
                          key={sk._id || sk.name}
                          className="ink-skill-pill"
                          title={
                            sk.level
                              ? `${sk.name} — ${sk.level}${sk.proficiency ? ` (${sk.proficiency}%)` : ''}`
                              : sk.name
                          }
                        >
                          <span>{sk.name}</span>
                          {typeof sk.proficiency === 'number' && sk.proficiency > 0 && (
                            <span
                              className="text-[11px] font-semibold opacity-60"
                              style={{ color: inkHex }}
                            >
                              {sk.proficiency}%
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── EXPERIENCE (Zigzag notebook steps with pen circles + line icons) ── */}
      {features.showExperience !== false && experience.length > 0 && (
        <section
          id="ink-experience"
          className="relative py-[100px] sm:py-[140px] lg:py-[160px] px-5 sm:px-8"
        >
          <div className="max-w-5xl mx-auto">
            <div className="max-w-3xl mb-16 sm:mb-24">
              <p
                className="ink-kicker mb-4 ink-fade-with-heading"
                data-ink-fade-target="experience"
              >
                EXPERIENCE
              </p>
              <InkHeading
                as="h2"
                pieceId="exp-heading"
                fadeGroup="experience"
                text="Where I've built & shipped."
                className="ink-hand font-bold leading-[1.06]"
                style={{
                  fontSize: 'clamp(40px, 5.8vw, 62px)',
                  color: inkHex,
                }}
              />
            </div>

            <div className="space-y-20 sm:space-y-28">
              {experience.map((exp, idx) => {
                const isRight = idx % 2 === 1;
                const iconKey = STEP_ICON_CYCLE[idx % STEP_ICON_CYCLE.length];
                const stepNum = idx + 1;
                const fadeKey = `exp-${idx}`;

                return (
                  <article
                    key={exp._id || `${exp.company}-${idx}`}
                    className={`flex flex-col md:flex-row items-start md:items-center gap-8 md:gap-12 ${
                      isRight ? 'md:flex-row-reverse md:pl-12' : 'md:pr-12'
                    }`}
                  >
                    {/* Content Block */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-5 mb-4">
                        {/* Big Instrument Serif number circled by the pen */}
                        <div
                          data-ink-piece="circle"
                          data-ink-id={`exp-num-${idx}`}
                          className="w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0 flex items-center justify-center ink-serif text-4xl sm:text-5xl text-[#16161a] leading-none"
                        >
                          {stepNum}
                        </div>

                        <div className="min-w-0">
                          <InkHeading
                            as="h3"
                            pieceId={`exp-role-${idx}`}
                            fadeGroup={fadeKey}
                            text={exp.role || 'Developer'}
                            className="ink-hand font-bold leading-[1.05]"
                            style={{
                              fontSize: 'clamp(30px, 4vw, 40px)',
                              color: inkHex,
                            }}
                          />
                        </div>
                      </div>

                      <div
                        className="pl-1 sm:pl-[88px] space-y-3 ink-fade-with-heading"
                        data-ink-fade-target={fadeKey}
                      >
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                          <span className="font-semibold text-[#16161a] inline-flex items-center gap-1.5">
                            <Briefcase size={13} style={{ color: inkHex }} />
                            {exp.company}
                          </span>
                          <span className="text-[#6c675d] inline-flex items-center gap-1">
                            <Calendar size={13} />
                            {exp.startDate} — {exp.current ? 'Present' : exp.endDate}
                          </span>
                          {exp.type && (
                            <span className="px-2.5 py-0.5 rounded-full border border-[#16161a]/15 text-[11px] font-medium text-[#6c675d]">
                              {exp.type}
                            </span>
                          )}
                          {exp.location && (
                            <span className="text-[#6c675d] inline-flex items-center gap-1 text-xs">
                              <MapPin size={12} />
                              {exp.location}
                            </span>
                          )}
                        </div>

                        {exp.description && (
                          <p className="text-[15.5px] leading-[1.65] text-[#6c675d] max-w-xl">
                            {exp.description}
                          </p>
                        )}

                        {Array.isArray(exp.highlights) && exp.highlights.length > 0 && (
                          <ul className="space-y-1.5 pt-1 text-sm text-[#16161a]/85">
                            {exp.highlights.map((h, hi) => (
                              <li key={hi} className="flex items-start gap-2">
                                <CheckCircle2
                                  size={14}
                                  className="mt-0.5 shrink-0"
                                  style={{ color: inkHex }}
                                />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {Array.isArray(exp.technologies) && exp.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {exp.technologies.map((tech, ti) => (
                              <span
                                key={ti}
                                className="px-2.5 py-0.5 rounded-full border border-[#16161a]/12 bg-[#fffdf8]/75 text-[11px] text-[#6c675d]"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Hand-drawn icon slot (140 x 120) drawn stroke-by-stroke by InkEngine */}
                    <div
                      data-ink-piece="icon"
                      data-ink-id={`exp-icon-${idx}`}
                      data-ink-icon={iconKey}
                      aria-hidden="true"
                      className="w-[140px] h-[120px] shrink-0 self-center md:self-auto"
                    />
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export default AboutTheme7;
