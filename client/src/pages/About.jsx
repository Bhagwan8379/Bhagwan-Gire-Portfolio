/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React from 'react';
import '../Theme1/Theme1.css';
import { useGetAllEducationQuery } from '../redux/api/educationApi';
import ExpandedHighlightCards from '../Theme1/components/ExpandedHighlightCards';
import MechanicalSkillDeck from '../Theme1/components/MechanicalSkillDeck';

const About = ({ isDark }) => {
    const { data: eduData } = useGetAllEducationQuery();
    const modeAttr = isDark ? 'dark' : 'light';

    return (
        <section
            id="about"
            data-a3-mode={modeAttr}
            className="a3-root a3-section-clip relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-t"
            style={{ borderColor: 'var(--a3-hair)' }}
        >
            <div className="max-w-7xl mx-auto space-y-12">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <span
                            className="a3-mono text-[11px] uppercase tracking-[0.22em]"
                            style={{ color: 'var(--a3-accent)' }}
                        >
                            About Me &amp; Skills
                        </span>
                        <h2 className="a3-display text-3xl sm:text-5xl font-black tracking-tight mt-2">
                            EXPERIENCE &amp; <span className="a3-text-molten">SKILLS</span>
                        </h2>
                    </div>

                    <p className="max-w-md text-sm sm:text-base" style={{ color: 'var(--a3-ink-soft)' }}>
                        Hover or tap a story card to expand my internship, project &amp; education highlights, or click any skill key below.
                    </p>
                </div>

                {/* Thinking Gods Expanded Cards for Experience, Projects, Education & Security */}
                <ExpandedHighlightCards eduData={eduData} isDark={isDark} />

                {/* Interactive 15-Key Skills Console + Live Oscilloscope */}
                <MechanicalSkillDeck isDark={isDark} />
            </div>
        </section>
    );
};

export default About;
