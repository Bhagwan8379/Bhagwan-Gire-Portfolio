/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mail,
    Github,
    Linkedin,
    Code2,
    X,
    Mic,
    ArrowUp,
    Lock,
    Eye,
    EyeOff,
    ShieldCheck,
} from 'lucide-react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import clsx from 'clsx';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import '../Theme1/Theme1.css';
import {
    useAdminLoginMutation,
    useVoiceLoginAdminMutation,
    useGetVoiceSecretSentenceQuery,
} from '../redux/api/authApi';
import { A3_PROFILE } from '../Theme1/data/portfolioData';

const FOOTER_WORDS = ['Build', 'your', 'next', 'project'];

const Footer = ({ isDark }) => {
    const [showModal, setShowModal] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [localTime, setLocalTime] = useState('');
    const [Login, { isSuccess, isLoading, isError }] = useAdminLoginMutation();
    const [voiceLogin, { isLoading: isProcessingVoice }] = useVoiceLoginAdminMutation();
    const { data: voiceSentenceData } = useGetVoiceSecretSentenceQuery();
    const navigate = useNavigate();

    // Voice Login State
    const [isRecording, setIsRecording] = useState(false);
    const [spokenText, setSpokenText] = useState('');
    const [voiceError, setVoiceError] = useState('');
    const mediaRecorderRef = useRef(null);
    const speechRecognitionRef = useRef(null);
    const audioChunksRef = useRef([]);
    const spokenTextRef = useRef('');

    const ADMIN_SECRET_SENTENCE = voiceSentenceData?.voiceSecretSentence || 'hi Jarvis';
    const modeAttr = isDark ? 'dark' : 'light';

    useEffect(() => {
        const update = () => {
            try {
                const now = new Intl.DateTimeFormat('en-IN', {
                    timeZone: 'Asia/Kolkata',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                }).format(new Date());
                setLocalTime(now);
            } catch {
                setLocalTime('');
            }
        };
        update();
        const id = window.setInterval(update, 30000);
        return () => window.clearInterval(id);
    }, []);

    const formik = useFormik({
        initialValues: {
            username: '',
            password: '',
        },
        validationSchema: yup.object({
            username: yup.string().required('Enter Email / Mobile'),
            password: yup.string().min(6, 'Minimum 6 characters').required('Enter Password'),
        }),
        onSubmit: async (values, { resetForm }) => {
            await Login(values);
            resetForm();
            setShowModal(false);
        },
    });

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
        if (speechRecognitionRef.current) {
            speechRecognitionRef.current.stop();
        }
        setIsRecording(false);
    };

    const handleVoiceLoginClick = async () => {
        if (isRecording) {
            stopRecording();
            return;
        }

        setSpokenText('');
        spokenTextRef.current = '';
        setVoiceError('');

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setVoiceError(
                'Web Speech API is not supported by your browser. Please use Chrome, Safari, or Edge.'
            );
            toast.error('Speech Recognition is not supported by this browser.');
            return;
        }

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setVoiceError(
                'Microphone access is unsupported or secure context (HTTPS) is missing.'
            );
            toast.error('Microphone features are not supported by your browser.');
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            setIsRecording(true);
            toast.success('Listening... Please speak the voice command.');

            mediaRecorderRef.current = new MediaRecorder(stream);
            audioChunksRef.current = [];
            mediaRecorderRef.current.ondataavailable = (event) => {
                audioChunksRef.current.push(event.data);
            };
            mediaRecorderRef.current.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });

                try {
                    const response = await voiceLogin(audioBlob).unwrap();
                    if (response.success) {
                        toast.success('Voice Login Verified!');
                        setShowModal(false);
                        navigate('/admin');
                    } else {
                        throw new Error(response.message || 'Voice verification failed.');
                    }
                } catch (err) {
                    const errorMessage =
                        err.data?.message || err.message || 'Voice login failed.';
                    setVoiceError(errorMessage);
                    toast.error(errorMessage);
                    setIsRecording(false);
                }
            };

            speechRecognitionRef.current = new SpeechRecognition();
            speechRecognitionRef.current.continuous = true;
            speechRecognitionRef.current.interimResults = true;
            speechRecognitionRef.current.onresult = (event) => {
                const transcript = Array.from(event.results)
                    .map((result) => result[0])
                    .map((result) => result.transcript)
                    .join('');
                setSpokenText(transcript);
                spokenTextRef.current = transcript;
            };
            speechRecognitionRef.current.onerror = (event) => {
                setVoiceError(`Speech recognition error: ${event.error}`);
                stopRecording();
            };

            mediaRecorderRef.current.start();
            speechRecognitionRef.current.start();
        } catch (err) {
            let msg = 'Microphone access denied. Please allow permission in browser settings.';
            if (err.name !== 'NotAllowedError' && err.name !== 'PermissionDeniedError') {
                msg = err.message || msg;
            }
            setVoiceError(msg);
            toast.error(msg);
            setIsRecording(false);
        }
    };

    useEffect(() => {
        return () => {
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                mediaRecorderRef.current.stop();
            }
            if (speechRecognitionRef.current) {
                speechRecognitionRef.current.stop();
            }
        };
    }, []);

    useEffect(() => {
        if (isSuccess) {
            toast.success('Admin logged in!');
            navigate('/admin');
        }
    }, [isSuccess, navigate]);

    useEffect(() => {
        if (isLoading) {
            toast.info('Signing in...', { duration: 900 });
        }
    }, [isLoading]);

    useEffect(() => {
        if (isError) {
            toast.error('Invalid username or password.');
        }
    }, [isError]);

    return (
        <>
            <footer
                data-a3-mode={modeAttr}
                className="a3-root a3-section-clip relative border-t pt-16 pb-10 px-4 sm:px-6 lg:px-8"
                style={{ borderColor: 'var(--a3-hair)' }}
            >
                <div className="max-w-7xl mx-auto space-y-12">
                    {/* Thinking Gods Letter-Lift Architectural Headline */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div className="space-y-3">
                            <span
                                className="a3-mono text-[10px] uppercase tracking-[0.22em]"
                                style={{ color: 'var(--a3-accent)' }}
                            >
                                Available for Work
                            </span>

                            <h2 className="a3-display text-4xl sm:text-6xl font-black tracking-tight flex flex-wrap gap-x-3 gap-y-1 select-none">
                                {FOOTER_WORDS.map((word) => (
                                    <span key={word} className="inline-flex">
                                        {word.split('').map((ch, idx) => (
                                            <motion.span
                                                key={`${word}-${idx}`}
                                                whileHover={{ y: -7, color: 'var(--a3-accent)' }}
                                                transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                                                className="inline-block cursor-default"
                                            >
                                                {ch}
                                            </motion.span>
                                        ))}
                                    </span>
                                ))}
                            </h2>
                        </div>

                        <button
                            type="button"
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            className="a3-mech-key px-4 py-2.5 flex items-center gap-2 self-start md:self-auto"
                        >
                            <ArrowUp size={14} style={{ color: 'var(--a3-accent)' }} />
                            <span className="a3-mono text-xs font-semibold uppercase tracking-wider">
                                Back to Top
                            </span>
                        </button>
                    </div>

                    {/* Studio Columns */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t" style={{ borderColor: 'var(--a3-hair)' }}>
                        <div className="space-y-1.5">
                            <div className="a3-mono text-[10px] uppercase tracking-[0.2em] opacity-60">
                                Based In
                            </div>
                            <div className="text-sm font-semibold">{A3_PROFILE.city}</div>
                            {localTime && (
                                <div className="a3-mono text-xs opacity-70">{localTime} local time</div>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <div className="a3-mono text-[10px] uppercase tracking-[0.2em] opacity-60">
                                Direct Email
                            </div>
                            <a
                                href={`mailto:${A3_PROFILE.email}`}
                                className="text-sm font-semibold hover:underline block truncate"
                                style={{ color: 'var(--a3-accent)' }}
                            >
                                {A3_PROFILE.email}
                            </a>
                        </div>

                        <div className="flex flex-wrap items-center sm:justify-end gap-2.5">
                            <a
                                href={`mailto:${A3_PROFILE.email}`}
                                aria-label="Email Bhagwan Gire"
                                className="a3-mech-key w-9 h-9 rounded-full flex items-center justify-center"
                            >
                                <Mail size={15} />
                            </a>
                            <a
                                href="https://github.com/Bhagwan8379"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="GitHub"
                                className="a3-mech-key w-9 h-9 rounded-full flex items-center justify-center"
                            >
                                <Github size={15} />
                            </a>
                            <a
                                href="https://www.linkedin.com/in/bhagwan-gire-84013a293/"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="LinkedIn"
                                className="a3-mech-key w-9 h-9 rounded-full flex items-center justify-center"
                            >
                                <Linkedin size={15} />
                            </a>
                            <a
                                href="https://leetcode.com/u/Bhagwan8379/"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="LeetCode"
                                className="a3-mech-key w-9 h-9 rounded-full flex items-center justify-center"
                            >
                                <Code2 size={15} />
                            </a>
                            <button
                                type="button"
                                onClick={() => setShowModal(true)}
                                className="a3-mech-key px-3 py-1.5 ml-1 flex items-center gap-1.5 opacity-80 hover:opacity-100"
                                title="Admin Sign In"
                            >
                                <Lock size={12} style={{ color: 'var(--a3-accent)' }} />
                                <span className="a3-mono text-[11px] uppercase">Admin Login</span>
                            </button>
                        </div>
                    </div>

                    <p className="a3-mono text-xs pt-2 opacity-65 text-center sm:text-left">
                        © {new Date().getFullYear()} {A3_PROFILE.name}. All rights reserved.
                    </p>
                </div>
            </footer>

            {/* Admin Login & Voice Recognition Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[125] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
                        onClick={() => {
                            setShowModal(false);
                            stopRecording();
                        }}
                    >
                        <motion.div
                            data-a3-mode={modeAttr}
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 12, scale: 0.96 }}
                            onClick={(e) => e.stopPropagation()}
                            className="a3-root a3-chassis w-full max-w-md rounded-3xl p-6 sm:p-8 relative"
                        >
                            <button
                                type="button"
                                onClick={() => {
                                    setShowModal(false);
                                    stopRecording();
                                }}
                                aria-label="Close modal"
                                className="a3-mech-key absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center"
                            >
                                <X size={15} />
                            </button>

                            <div className="text-center mb-6">
                                <span
                                    className="w-11 h-11 rounded-2xl mx-auto mb-3 flex items-center justify-center border"
                                    style={{
                                        borderColor: 'var(--a3-hair-hot)',
                                        color: 'var(--a3-accent)',
                                    }}
                                >
                                    <ShieldCheck size={20} />
                                </span>
                                <h2 className="a3-display text-2xl font-bold">Admin Login</h2>
                                <p className="text-xs mt-1" style={{ color: 'var(--a3-ink-soft)' }}>
                                    Sign in with voice command or your password
                                </p>
                            </div>

                            {/* Voice Login */}
                            <div
                                className="rounded-2xl p-4 border text-center mb-5"
                                style={{ borderColor: 'var(--a3-hair)' }}
                            >
                                <button
                                    type="button"
                                    onClick={handleVoiceLoginClick}
                                    disabled={isProcessingVoice}
                                    className={clsx(
                                        'px-4 py-2.5 rounded-full text-xs font-semibold text-white transition-all flex items-center justify-center gap-2 mx-auto cursor-pointer',
                                        isRecording
                                            ? 'bg-rose-600 animate-pulse'
                                            : isProcessingVoice
                                            ? 'bg-zinc-500 cursor-not-allowed'
                                            : 'bg-[#ff4d00] hover:brightness-110'
                                    )}
                                >
                                    <Mic size={16} />
                                    {isRecording
                                        ? 'Stop Recording'
                                        : isProcessingVoice
                                        ? 'Checking Voice...'
                                        : 'Login with Voice'}
                                </button>

                                <p className="a3-mono text-[11px] mt-2.5" style={{ color: 'var(--a3-ink-soft)' }}>
                                    Say:{' '}
                                    <span style={{ color: 'var(--a3-accent)' }}>
                                        &quot;{ADMIN_SECRET_SENTENCE}&quot;
                                    </span>
                                </p>
                                {spokenText && <p className="text-xs mt-1 opacity-80">{spokenText}</p>}
                                {voiceError && <p className="text-xs text-rose-500 mt-1">{voiceError}</p>}
                            </div>

                            <form onSubmit={formik.handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block a3-mono text-xs uppercase tracking-wider mb-1.5 opacity-80">
                                        Username / Email
                                    </label>
                                    <input
                                        type="text"
                                        name="username"
                                        placeholder="Enter email or mobile"
                                        {...formik.getFieldProps('username')}
                                        className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none"
                                        style={{
                                            background: isDark ? '#0b0e16' : '#f6f4ef',
                                            borderColor:
                                                formik.touched.username && formik.errors.username
                                                    ? '#ef4444'
                                                    : 'var(--a3-hair)',
                                            color: 'var(--a3-ink)',
                                        }}
                                    />
                                </div>

                                <div>
                                    <label className="block a3-mono text-xs uppercase tracking-wider mb-1.5 opacity-80">
                                        Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            placeholder="••••••••"
                                            {...formik.getFieldProps('password')}
                                            className="w-full pl-4 pr-10 py-2.5 rounded-xl border text-sm outline-none"
                                            style={{
                                                background: isDark ? '#0b0e16' : '#f6f4ef',
                                                borderColor:
                                                    formik.touched.password && formik.errors.password
                                                        ? '#ef4444'
                                                        : 'var(--a3-hair)',
                                                color: 'var(--a3-ink)',
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((p) => !p)}
                                            aria-label="Toggle password visibility"
                                            className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 cursor-pointer"
                                        >
                                            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="a3-hardware-btn w-full justify-center"
                                >
                                    <Lock size={13} />
                                    <span>{isLoading ? 'Signing in...' : 'Sign In'}</span>
                                </button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Footer;
