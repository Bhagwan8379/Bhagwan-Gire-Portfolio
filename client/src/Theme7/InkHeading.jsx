/* eslint-disable react/prop-types */
import React, { useMemo } from 'react';

/**
 * Splits text into word-grouped per-character spans so lines never break mid-word
 * while InkEngine reveals each character as the fountain pen glides across it.
 */
const InkHeading = ({
  as: Tag = 'h2',
  text = '',
  className = '',
  style,
  pieceId,
  fadeGroup,
  underline = false,
  id,
}) => {
  const words = useMemo(() => {
    const clean = String(text || '').trim();
    if (!clean) return [];
    return clean.split(/\s+/);
  }, [text]);

  return (
    <Tag
      id={id}
      className={className}
      style={style}
      aria-label={String(text || '').trim()}
      data-ink-piece="heading"
      data-ink-id={pieceId}
      data-ink-fade-group={fadeGroup}
      data-ink-underline={underline ? 'true' : undefined}
    >
      {words.map((word, wIdx) => (
        <React.Fragment key={`${word}-${wIdx}`}>
          <span className="ink-char-word" aria-hidden="true">
            {Array.from(word).map((ch, cIdx) => (
              <span key={`${wIdx}-${cIdx}`} className="ink-char">
                {ch}
              </span>
            ))}
          </span>
          {wIdx < words.length - 1 && (
            <span className="ink-char ink-char-space" aria-hidden="true">
              {'\u00A0'}
            </span>
          )}
        </React.Fragment>
      ))}
    </Tag>
  );
};

export default InkHeading;
