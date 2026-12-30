// eslint-disable-next-line no-unused-vars
import React from 'react';
import { AdminPageHeader } from './components/AdminPrimitives';
import ResumeManager from './components/ResumeManager';

const Resume = () => {
    return (
        <div className="space-y-6">
            <AdminPageHeader
                eyebrow="Portfolio Document"
                title="Resume Manager"
                subtitle="Update your live resume PDF. Every update removes your previous uploaded resume and immediately replaces it across all portfolio themes."
            />
            <ResumeManager showPreview />
        </div>
    );
};

export default Resume;
