// eslint-disable-next-line no-unused-vars
import React, { useRef, useState } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Plus,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import { useSendMessageMutation } from '../redux/api/contactApi';
import { useResumeUrl } from '../utils/useResumeUrl';
import { CONTACT_DETAILS, FAQ_ITEMS } from './assets/portfolioData';

const contactSchema = yup.object({
  name: yup.string().trim().min(2, 'Enter your name').required('Required'),
  email: yup.string().trim().email('Enter a valid email').required('Required'),
  message: yup
    .string()
    .trim()
    .min(10, 'Please share a bit more detail')
    .required('Required'),
});

/**
 * Editorial Studio FAQ Accordion + Interactive "Send Hello" + Direct Inquiry Form.
 */
const ContactTheme8 = () => {
  const resumeUrl = useResumeUrl();
  const [sendMessage, { isLoading }] = useSendMessageMutation();
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [copied, setCopied] = useState(false);
  const [helloText, setHelloText] = useState('Say hello — let’s build something great');
  const [helloLaunched, setHelloLaunched] = useState(false);
  const emailInputRef = useRef(null);

  const formik = useFormik({
    initialValues: { name: '', email: '', message: '' },
    validationSchema: contactSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        await sendMessage(values).unwrap();
        setSent(true);
        toast.success('Message sent! Thank you for reaching out.');
        resetForm();
      } catch {
        toast.error('Unable to send right now. Please email directly.');
      }
    },
  });

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(CONTACT_DETAILS.email);
    setCopied(true);
    toast.success('Email copied to clipboard');
    window.setTimeout(() => setCopied(false), 2200);
  };

  // Interactive "Send Hello" paper-plane launcher (inspired by Thinking Gods' Send Hello)
  const handleQuickHello = (e) => {
    e.preventDefault();
    const text = helloText.trim();
    if (!text) return;

    setHelloLaunched(true);
    setSent(false);
    formik.setFieldValue('message', text);
    toast.success('Note queued! Add your name & email below to send.');

    window.setTimeout(() => {
      emailInputRef.current?.focus();
    }, 380);

    window.setTimeout(() => {
      setHelloLaunched(false);
    }, 2400);
  };

  return (
    <div className="tg-root">
      {/* ── 06 QUESTIONS, ANSWERED (FAQ ACCORDION) ── */}
      <section
        id="ed-faq"
        aria-label="Frequently Asked Questions"
        className="py-20 sm:py-28 px-4 sm:px-8 lg:px-12 border-t border-[rgba(43,43,43,0.1)]"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="tg-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
              06 &mdash; FAQ
            </p>
            <h2 className="tg-display text-4xl sm:text-5xl font-normal text-[#141414]">
              Questions, answered.
            </h2>
            <p className="text-sm sm:text-base text-[#525252] leading-relaxed">
              Quick clarity on stack, availability, and how I partner with teams.
            </p>
          </div>

          <div className="lg:col-span-7 divide-y divide-[rgba(43,43,43,0.12)] border-t border-b border-[rgba(43,43,43,0.12)]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-5 sm:py-6">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 text-left group cursor-pointer"
                  >
                    <span className="tg-display text-xl sm:text-2xl font-normal text-[#141414] group-hover:text-[#fc4778] transition-colors">
                      {item.q}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full border border-[rgba(43,43,43,0.14)] flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isOpen
                          ? 'bg-[#141518] text-white border-[#141518] rotate-45'
                          : 'bg-white text-[#141414] group-hover:border-[#fc4778]'
                      }`}
                    >
                      <Plus size={15} />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pt-4 pr-8 text-sm sm:text-base text-[#4a4a4a] leading-relaxed">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 07 CONTACT & QUICK PING ── */}
      <section
        id="ed-contact"
        aria-label="Contact"
        className="py-20 sm:py-28 px-4 sm:px-8 lg:px-12 border-t border-[rgba(43,43,43,0.1)]"
      >
        <div className="max-w-7xl mx-auto space-y-16">
          {/* Header & Availability Badge */}
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <p className="tg-mono text-xs uppercase tracking-[0.18em] text-[#666666]">
              07 &mdash; Contact
            </p>
            <h2 className="tg-display text-5xl sm:text-6xl lg:text-7xl font-normal text-[#141414]">
              Let&rsquo;s talk about your project.
            </h2>
            <p className="text-base sm:text-lg text-[#4a4a4a] leading-relaxed max-w-xl mx-auto">
              Tell me what you&rsquo;re building or hiring for. You&rsquo;ll get a
              considered, direct reply within one working day.
            </p>

            {/* Availability Pill (matches Thinking Gods contact page) */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <span className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white border border-[rgba(43,43,43,0.12)] shadow-xs tg-mono text-[11px] uppercase tracking-[0.14em] text-[#2b2b2b]">
                <span className="relative w-2 h-2 rounded-full bg-[#fc4778] tg-beacon" />
                {CONTACT_DETAILS.availability}
              </span>
            </div>

            {/* Interactive "Send Hello" Quick-Ping Pill */}
            <form
              onSubmit={handleQuickHello}
              className="max-w-md mx-auto pt-2 relative"
            >
              <div className="flex items-center p-1.5 pl-5 rounded-full bg-white border border-[rgba(43,43,43,0.14)] shadow-[0_10px_30px_rgba(0,0,0,0.04)] focus-within:border-[#fc4778] transition-colors">
                <input
                  type="text"
                  value={helloText}
                  onChange={(e) => setHelloText(e.target.value)}
                  aria-label="Quick greeting message"
                  placeholder="Write a quick hello..."
                  className={`w-full min-w-0 bg-transparent text-sm text-[#141414] placeholder-[#888888] focus:outline-none transition-all duration-300 ${
                    helloLaunched ? 'opacity-25 -translate-y-2' : 'opacity-100'
                  }`}
                />
                <button
                  type="submit"
                  data-magnetic
                  aria-label="Launch greeting"
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 cursor-pointer ${
                    helloLaunched
                      ? 'bg-emerald-500 text-white scale-105'
                      : 'bg-[#141518] text-white hover:bg-[#fc4778]'
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {helloLaunched ? (
                      <motion.span
                        key="check"
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                      >
                        <Check size={16} />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="plane"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ x: 14, y: -14, opacity: 0 }}
                      >
                        <Send size={15} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>
            </form>
          </div>

          {/* 12-Column Contact Bento: Email + Socials on Left | Rounded Form Card on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              {/* Direct Email Card */}
              <div className="tg-card p-7 space-y-4">
                <p className="tg-mono text-[11px] uppercase tracking-[0.14em] text-[#767676]">
                  Direct Email
                </p>
                <a
                  href={`mailto:${CONTACT_DETAILS.email}`}
                  className="block tg-display text-2xl sm:text-3xl font-medium text-[#141414] hover:text-[#fc4778] transition-colors break-all"
                >
                  {CONTACT_DETAILS.email}
                </a>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    data-magnetic
                    onClick={handleCopyEmail}
                    className="px-3.5 py-1.5 rounded-full bg-white border border-[rgba(43,43,43,0.14)] hover:border-[#141518] text-xs tg-mono uppercase tracking-[0.1em] text-[#2b2b2b] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check size={13} className="text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>Copy email</span>
                      </>
                    )}
                  </button>
                  <span className="tg-mono text-[11px] text-[#767676]">
                    {CONTACT_DETAILS.location}
                  </span>
                </div>
              </div>

              {/* Elsewhere Social Links */}
              <div className="tg-card p-6 sm:p-7 space-y-2">
                <p className="tg-mono text-[11px] uppercase tracking-[0.14em] text-[#767676] mb-3">
                  Elsewhere
                </p>
                <div className="divide-y divide-[rgba(43,43,43,0.1)]">
                  {CONTACT_DETAILS.socials.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3.5 flex items-center justify-between text-sm font-medium text-[#141414] hover:text-[#fc4778] transition-colors group"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight
                        size={15}
                        className="text-[#767676] group-hover:text-[#fc4778] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </a>
                  ))}
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3.5 flex items-center justify-between text-sm font-medium text-[#141414] hover:text-[#fc4778] transition-colors group"
                  >
                    <span>Resume (PDF)</span>
                    <ArrowUpRight
                      size={15}
                      className="text-[#767676] group-hover:text-[#fc4778] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                </div>
              </div>
            </div>

            {/* Direct Note Form Card */}
            <div className="lg:col-span-7 tg-card p-7 sm:p-10">
              <div className="flex items-center justify-between gap-4 pb-6 mb-6 border-b border-[rgba(43,43,43,0.1)]">
                <div>
                  <p className="tg-mono text-[11px] uppercase tracking-[0.14em] text-[#767676]">
                    Send a Direct Note
                  </p>
                  <h3 className="tg-display text-2xl sm:text-3xl font-normal text-[#141414] mt-1">
                    Start a conversation
                  </h3>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-[#fc4778]" />
              </div>

              {sent ? (
                <div className="p-8 rounded-2xl bg-white border border-[rgba(43,43,43,0.12)] space-y-5 text-center">
                  <div className="w-12 h-12 rounded-full bg-[#fc4778]/10 text-[#fc4778] flex items-center justify-center mx-auto">
                    <Check size={22} />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="tg-display text-2xl text-[#141414]">
                      Message received
                    </h4>
                    <p className="text-sm text-[#525252]">
                      Thanks for reaching out! I&rsquo;ll reply to your inbox soon.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-magnetic
                    onClick={() => setSent(false)}
                    className="tg-btn-outline"
                  >
                    Write another note
                  </button>
                </div>
              ) : (
                <form onSubmit={formik.handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="ed-name"
                        className="block tg-mono text-[11px] uppercase tracking-[0.12em] text-[#555555] mb-2"
                      >
                        Name
                      </label>
                      <input
                        id="ed-name"
                        name="name"
                        type="text"
                        placeholder="Your name"
                        value={formik.values.name}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        className="w-full px-4 py-3 rounded-xl bg-white border border-[rgba(43,43,43,0.14)] text-sm text-[#141414] placeholder-[#888888] focus:outline-none focus:border-[#fc4778] transition-colors"
                      />
                      {formik.touched.name && formik.errors.name && (
                        <p className="mt-1.5 text-xs text-[#e5484d]">
                          {formik.errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="ed-email"
                        className="block tg-mono text-[11px] uppercase tracking-[0.12em] text-[#555555] mb-2"
                      >
                        Email
                      </label>
                      <input
                        ref={emailInputRef}
                        id="ed-email"
                        name="email"
                        type="email"
                        placeholder="you@domain.com"
                        value={formik.values.email}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        className="w-full px-4 py-3 rounded-xl bg-white border border-[rgba(43,43,43,0.14)] text-sm text-[#141414] placeholder-[#888888] focus:outline-none focus:border-[#fc4778] transition-colors"
                      />
                      {formik.touched.email && formik.errors.email && (
                        <p className="mt-1.5 text-xs text-[#e5484d]">
                          {formik.errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="ed-message"
                      className="block tg-mono text-[11px] uppercase tracking-[0.12em] text-[#555555] mb-2"
                    >
                      Message
                    </label>
                    <textarea
                      id="ed-message"
                      name="message"
                      rows={4}
                      placeholder="Project scope, role details, or a quick hello..."
                      value={formik.values.message}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[rgba(43,43,43,0.14)] text-sm text-[#141414] placeholder-[#888888] focus:outline-none focus:border-[#fc4778] transition-colors resize-none"
                    />
                    {formik.touched.message && formik.errors.message && (
                      <p className="mt-1.5 text-xs text-[#e5484d]">
                        {formik.errors.message}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={isLoading}
                      data-magnetic
                      className="tg-glow-btn disabled:opacity-50"
                    >
                      <span className="tg-glow-disc">
                        <i className="tg-glow-ring" />
                        <ArrowRight size={15} className="relative z-10 tg-arrow" />
                      </span>
                      <span>{isLoading ? 'Sending...' : 'Send Message'}</span>
                    </button>

                    <span className="tg-mono text-[11px] text-[#767676]">
                      Replies typically within 24h
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactTheme8;
