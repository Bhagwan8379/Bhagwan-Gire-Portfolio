/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useState } from 'react';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { Send, Copy, Check, Sparkles, ArrowUpRight } from 'lucide-react';
import { toast } from 'sonner';
import '../Theme1/Theme1.css';
import { useSendMessageMutation } from '../redux/api/contactApi';
import DispatchTicket from '../Theme1/components/DispatchTicket';
import { A3_PROFILE, A3_DISPATCH_PRESETS } from '../Theme1/data/portfolioData';

const Contact = ({ isDark }) => {
    const [SendMessage, { isSuccess, isError, isLoading }] = useSendMessageMutation();
    const [copied, setCopied] = useState(false);
    const [quickHello, setQuickHello] = useState('');
    const [planeStatus, setPlaneStatus] = useState('idle'); // 'idle' | 'flying' | 'done'
    const [isDispatchedStamp, setIsDispatchedStamp] = useState(false);
    const modeAttr = isDark ? 'dark' : 'light';

    const formik = useFormik({
        initialValues: {
            name: '',
            email: '',
            message: '',
        },
        validationSchema: yup.object({
            name: yup.string().required('Name is required'),
            email: yup.string().email('Valid email required').required('Email is required'),
            message: yup.string().required('Message is required'),
        }),
        onSubmit: async (values, { resetForm }) => {
            try {
                await SendMessage(values).unwrap();
                setIsDispatchedStamp(true);
                resetForm();
                window.setTimeout(() => setIsDispatchedStamp(false), 3800);
            } catch {
                // Handled by isError toast effect
            }
        },
    });

    useEffect(() => {
        if (isLoading) {
            toast.info('Sending your message...', { duration: 900 });
        }
    }, [isLoading]);

    useEffect(() => {
        if (isSuccess) {
            toast.success('Message sent successfully!');
        }
    }, [isSuccess]);

    useEffect(() => {
        if (isError) {
            toast.error('Could not send message right now. Please copy email instead.');
        }
    }, [isError]);

    const copyEmail = () => {
        navigator.clipboard?.writeText(A3_PROFILE.email);
        setCopied(true);
        toast.success('Email copied');
        window.setTimeout(() => setCopied(false), 1800);
    };

    const applyPreset = (presetText) => {
        formik.setFieldValue('message', presetText);
    };

    // Thinking Gods Send Hello quick-greeting paper-plane flow
    const handleSendHello = (e) => {
        e.preventDefault();
        if (!quickHello.trim()) return;
        setPlaneStatus('flying');
        formik.setFieldValue('message', quickHello.trim());
        window.setTimeout(() => {
            setPlaneStatus('done');
            setQuickHello('');
            document.getElementById('a3-name')?.focus();
            window.setTimeout(() => setPlaneStatus('idle'), 2000);
        }, 520);
    };

    return (
        <section
            id="contact"
            data-a3-mode={modeAttr}
            className="a3-root a3-section-clip relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-t"
            style={{ borderColor: 'var(--a3-hair)' }}
        >
            <div className="max-w-7xl mx-auto space-y-10">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <span
                            className="a3-mono text-[11px] uppercase tracking-[0.22em]"
                            style={{ color: 'var(--a3-accent)' }}
                        >
                            Get In Touch
                        </span>
                        <h2 className="a3-display text-3xl sm:text-5xl font-black tracking-tight mt-2">
                            CONTACT <span className="a3-text-molten">ME</span>
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={copyEmail}
                        className="a3-chrome-btn self-start md:self-auto"
                    >
                        {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                        <span>{copied ? 'Copied!' : A3_PROFILE.email}</span>
                    </button>
                </div>

                {/* Thinking Gods Send Hello Bar */}
                <form
                    onSubmit={handleSendHello}
                    className="a3-chassis rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
                >
                    <input
                        type="text"
                        value={quickHello}
                        onChange={(e) => setQuickHello(e.target.value)}
                        placeholder="Say hello! Write a quick note to load it into the contact form..."
                        className="flex-1 bg-transparent px-3 py-2 text-sm outline-none"
                        style={{ color: 'var(--a3-ink)' }}
                    />
                    <button type="submit" className="tg-glow-btn !py-1.5 !px-4 justify-center">
                        <span className="tg-glow-disc !w-7 !h-7">
                            <span className="tg-glow-disc-inner overflow-visible">
                                {planeStatus === 'done' ? (
                                    <Check size={14} className="text-emerald-500" />
                                ) : (
                                    <Send
                                        size={13}
                                        className={planeStatus === 'flying' ? 'tg-plane-fly' : ''}
                                    />
                                )}
                            </span>
                        </span>
                        <span className="text-xs">
                            {planeStatus === 'done' ? 'Added to Form!' : 'Send Hello'}
                        </span>
                    </button>
                </form>

                {/* Split: Live Preview Card + Contact Form */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-5 space-y-5">
                        <DispatchTicket
                            senderName={formik.values.name}
                            senderEmail={formik.values.email}
                            messageText={formik.values.message}
                            isDispatched={isDispatchedStamp}
                            isDark={isDark}
                        />

                        <div className="a3-chassis rounded-2xl p-4 space-y-3">
                            <div className="flex items-center gap-2 a3-mono text-[10px] uppercase tracking-[0.18em] opacity-70">
                                <Sparkles size={12} style={{ color: 'var(--a3-accent)' }} />
                                <span>Quick Message Templates</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {A3_DISPATCH_PRESETS.map((preset) => (
                                    <button
                                        key={preset.label}
                                        type="button"
                                        onClick={() => applyPreset(preset.text)}
                                        className="a3-mech-key px-3 py-1.5 a3-mono text-[11px]"
                                    >
                                        + {preset.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-7 a3-chassis rounded-[28px] p-6 sm:p-9">
                        <form onSubmit={formik.handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div>
                                    <label
                                        htmlFor="a3-name"
                                        className="block a3-mono text-[11px] uppercase tracking-[0.16em] mb-2 opacity-75"
                                    >
                                        Your Name
                                    </label>
                                    <input
                                        id="a3-name"
                                        type="text"
                                        placeholder="Enter your name"
                                        {...formik.getFieldProps('name')}
                                        className="w-full px-4 py-3.5 rounded-2xl border text-sm outline-none transition-colors"
                                        style={{
                                            background: isDark ? '#0b0e16' : '#f6f4ef',
                                            borderColor:
                                                formik.touched.name && formik.errors.name
                                                    ? '#ef4444'
                                                    : 'var(--a3-hair)',
                                            color: 'var(--a3-ink)',
                                        }}
                                    />
                                    {formik.touched.name && formik.errors.name && (
                                        <p className="text-rose-500 text-xs mt-1.5">{formik.errors.name}</p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="a3-email"
                                        className="block a3-mono text-[11px] uppercase tracking-[0.16em] mb-2 opacity-75"
                                    >
                                        Email Address
                                    </label>
                                    <input
                                        id="a3-email"
                                        type="email"
                                        placeholder="your@email.com"
                                        {...formik.getFieldProps('email')}
                                        className="w-full px-4 py-3.5 rounded-2xl border text-sm outline-none transition-colors"
                                        style={{
                                            background: isDark ? '#0b0e16' : '#f6f4ef',
                                            borderColor:
                                                formik.touched.email && formik.errors.email
                                                    ? '#ef4444'
                                                    : 'var(--a3-hair)',
                                            color: 'var(--a3-ink)',
                                        }}
                                    />
                                    {formik.touched.email && formik.errors.email && (
                                        <p className="text-rose-500 text-xs mt-1.5">{formik.errors.email}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="a3-message"
                                    className="block a3-mono text-[11px] uppercase tracking-[0.16em] mb-2 opacity-75"
                                >
                                    Message
                                </label>
                                <textarea
                                    id="a3-message"
                                    rows={5}
                                    placeholder="Write your message here..."
                                    {...formik.getFieldProps('message')}
                                    className="w-full px-4 py-3.5 rounded-2xl border text-sm outline-none transition-colors"
                                    style={{
                                        background: isDark ? '#0b0e16' : '#f6f4ef',
                                        borderColor:
                                            formik.touched.message && formik.errors.message
                                                ? '#ef4444'
                                                : 'var(--a3-hair)',
                                        color: 'var(--a3-ink)',
                                    }}
                                />
                                {formik.touched.message && formik.errors.message && (
                                    <p className="text-rose-500 text-xs mt-1.5">{formik.errors.message}</p>
                                )}
                            </div>

                            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                                <span className="a3-mono text-[11px] opacity-60">
                                    Messages go directly to my inbox
                                </span>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="tg-glow-btn disabled:opacity-50"
                                >
                                    <span className="tg-glow-disc">
                                        <span className="tg-glow-disc-inner">
                                            <ArrowUpRight size={15} />
                                        </span>
                                    </span>
                                    <span>{isLoading ? 'Sending...' : 'Send Message'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Contact;
