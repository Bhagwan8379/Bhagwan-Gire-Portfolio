export const ALL_THEME_IDS = ['Layout1', 'Layout6', 'Layout7', 'Layout8'];

export const THEME_CATALOG = [
    {
        id: 'Layout1',
        label: 'Motion Studio',
        shortTag: 'Light & Dark',
        desc: 'Interactive 3D atelier with dark & light modes.',
    },
    {
        id: 'Layout6',
        label: 'Obsidian Codex',
        shortTag: 'Dark Gold',
        desc: 'Luxury dark sanctuary with gold accents.',
    },
    {
        id: 'Layout7',
        label: 'Ink Portfolio',
        shortTag: 'Paper & Nib',
        desc: 'Handwritten dotted notebook with live fountain pen.',
    },
    {
        id: 'Layout8',
        label: 'Editorial Studio',
        shortTag: 'Clean Light',
        desc: 'Crisp editorial layout with playful highlights.',
    },
];

export const getEnabledThemeIds = (features) => {
    const raw = features?.enabledThemes;
    if (!Array.isArray(raw) || raw.length === 0) return ALL_THEME_IDS;
    const valid = Array.from(new Set(raw.filter((id) => ALL_THEME_IDS.includes(id))));
    return valid.length > 0 ? valid : ALL_THEME_IDS;
};

export const resolveAllowedLayout = (currentLayout, features) => {
    const enabled = getEnabledThemeIds(features);
    const defaultId = enabled.includes(features?.defaultLayout)
        ? features.defaultLayout
        : enabled[0];
    if (currentLayout && enabled.includes(currentLayout)) return currentLayout;
    return defaultId;
};
