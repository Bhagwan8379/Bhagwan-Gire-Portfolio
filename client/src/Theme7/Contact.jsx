// eslint-disable-next-line no-unused-vars
import React, { useState } from 'react';
import { ArrowUpRight, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useSendMessageMutation } from '../redux/api/contactApi';
import { safeUrl } from '../utils/safeUrl';
import { useInk } from './InkContext';
import InkHeading from './InkHeading';
import { WaxSealProp } from './InkProps';
import { getDisplayFirstName } from './inkData';

const ContactTheme7 = () => {
  const { portfolioData, inkHex, sealStamped, sealRef } = useInk();
  const { profile, socials, features } = portfolioData;
  const firstName = getDisplayFirstName(profile.displayName);

  const [sendMessage, { isLoading }] = useSendMessageMutation();
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  // Only show social links that actually exist in Admin SiteSettings
  const socialLinks = [
    { label: 'Instagram', url: safeUrl(socials.instagram) },
    { label: 'GitHub', url: safeUrl(socials.github) },
    { label: 'LinkedIn', url: safeUrl(socials.linkedin) },
    { label: 'LeetCode', url: safeUrl(socials.leetcode) },
    { label: 'Twitter', url: safeUrl(socials.twitter) },
    { label: 'Website', url: safeUrl(socials.website) },
  ].filter((item) => Boolean(item.url));

  const mailHref = profile.email
    ? `mailto:${profile.email}?subject=${encodeURIComponent(`Hi ${firstName}`)}`
    : '#';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }
    try {
      await sendMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
      }).unwrap();
      toast.success('Note delivered straight to my inbox!');
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      toast.error(err?.data?.message || 'Could not send message. Please try again.');
    }
  };

  return (
    <section
      id="ink-contact"
      className="relative py-[120px] sm:py-[160px] lg:py-[180px] px-5 sm:px-8 text-center"
    >
      <div className="max-w-3xl mx-auto flex flex-col items-center">
        <p
          className="ink-kicker mb-4 ink-fade-with-heading"
          data-ink-fade-target="contact"
        >
          CONTACT
        </p>

        <InkHeading
          as="h2"
          pieceId="contact-heading"
          fadeGroup="contact"
          text="Let's make something people want to touch."
          className="ink-hand font-bold leading-[1.06] max-w-2xl"
          style={{
            fontSize: 'clamp(40px, 6vw, 64px)',
            color: inkHex,
          }}
        />

        {/* Signature CTA circled by pen + heart + bouncing red wax seal */}
        <div className="relative inline-flex items-center justify-center mt-16 sm:mt-20 mb-10">
          <a
            href={mailHref}
            data-ink-piece="contact-btn"
            data-ink-id="contact-cta"
            className="ink-btn-primary !px-8 !py-4 !text-base sm:!text-lg shadow-[0_12px_28px_rgba(22,22,26,0.16)] relative z-[2]"
          >
            <span>say hi to {firstName.toLowerCase()}</span>
            <ArrowUpRight size={17} />
          </a>

          {/* Wax seal pressed beside the hand-drawn heart once pen reaches end */}
          <div
            ref={sealRef}
            aria-hidden="true"
            className="absolute -right-2 -bottom-16 sm:bottom-auto sm:top-1/2 sm:-right-[138px] sm:-mt-8 pointer-events-none z-[3]"
          >
            <div
              className={`ink-wax-seal w-14 h-14 sm:w-[68px] sm:h-[68px] ${
                sealStamped ? 'is-stamped' : ''
              }`}
            >
              <WaxSealProp className="w-full h-full block" />
            </div>
          </div>
        </div>

        {/* Handwritten Caveat links (strictly from Admin SiteSettings) */}
        <div
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-4 ink-fade-with-heading"
          data-ink-fade-target="contact"
        >
          {profile.email && (
            <a
              href={mailHref}
              className="ink-hand text-2xl sm:text-[26px] font-semibold hover:opacity-75 transition-opacity underline underline-offset-4 decoration-1"
              style={{ color: inkHex }}
            >
              {profile.email}
            </a>
          )}
          {profile.phone && (
            <a
              href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`}
              className="ink-hand text-2xl sm:text-[26px] font-semibold text-[#6c675d] hover:text-[var(--ink-color)] transition-colors"
            >
              {profile.phone}
            </a>
          )}
        </div>

        {socialLinks.length > 0 && (
          <div
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-3 ink-fade-with-heading"
            data-ink-fade-target="contact"
          >
            {socialLinks.map((soc) => (
              <a
                key={soc.label}
                href={soc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ink-hand text-xl sm:text-2xl text-[#6c675d] hover:text-[var(--ink-color)] transition-colors"
              >
                {soc.label} ↗
              </a>
            ))}
          </div>
        )}

        {/* Calm notebook postcard Contact Form connected to Admin Inbox */}
        {features.enableContactForm !== false && (
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-xl mt-16 p-7 sm:p-9 rounded-xl bg-[#fffdf8]/90 border border-[#16161a]/12 shadow-[0_14px_34px_rgba(22,22,26,0.06)] text-left space-y-6 ink-fade-with-heading"
            data-ink-fade-target="contact"
          >
            <div>
              <p
                className="ink-hand text-3xl font-bold leading-none"
                style={{ color: inkHex }}
                data-ink-piece="underline-only"
                data-ink-id="contact-note"
              >
                or leave a note on the desk.
              </p>
              <p className="text-xs text-[#6c675d] mt-1.5">
                Messages land directly in my inbox.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="ink-contact-name"
                  className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#6c675d] mb-1"
                >
                  Your Name
                </label>
                <input
                  id="ink-contact-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Alex Sharma"
                  className="ink-input"
                />
              </div>

              <div>
                <label
                  htmlFor="ink-contact-email"
                  className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#6c675d] mb-1"
                >
                  Email
                </label>
                <input
                  id="ink-contact-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="alex@example.com"
                  className="ink-input"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="ink-contact-msg"
                className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#6c675d] mb-1"
              >
                Message
              </label>
              <textarea
                id="ink-contact-msg"
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                placeholder="Tell me about your idea, role, or project..."
                className="ink-input resize-none"
              />
            </div>

            <div className="flex items-center justify-end pt-1">
              <button
                type="submit"
                disabled={isLoading}
                className="ink-btn-primary !px-6 !py-3 disabled:opacity-60"
              >
                <Send size={14} />
                <span>{isLoading ? 'Sending...' : 'Send note'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};

export default ContactTheme7;
