// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef, useState } from 'react';
import {
    ShieldCheck,
    Key,
    Mic,
    Square,
    User,
    Activity,
    Trash2,
    CheckCircle2,
    AlertTriangle,
    Eye,
    EyeOff,
} from 'lucide-react';
import { toast } from 'sonner';
import {
    useChangePasswordMutation,
    useClearActivityLogsMutation,
    useGetActivityLogsQuery,
    useGetBiometricsQuery,
    useGetProfileQuery,
    useUpdateBiometricsMutation,
    useUpdateProfileMutation,
} from '../../redux/api/authApi';
import { AdminPageHeader, StatusBadge } from './components/AdminPrimitives';
import ConfirmModal from './components/ConfirmModal';

const PASSWORD_RULES = [
    { label: '8+ characters', test: (v) => v.length >= 8 },
    { label: 'Uppercase (A-Z)', test: (v) => /[A-Z]/.test(v) },
    { label: 'Lowercase (a-z)', test: (v) => /[a-z]/.test(v) },
    { label: 'Number (0-9)', test: (v) => /[0-9]/.test(v) },
    { label: 'Symbol (!@#$)', test: (v) => /[^A-Za-z0-9]/.test(v) },
];

const Security = () => {
    const { data: profile, error: profileError } = useGetProfileQuery();
    const { data: biometrics } = useGetBiometricsQuery();
    const { data: logs = [] } = useGetActivityLogsQuery(100);

    const [updateProfile, { isLoading: isUpdatingProfile }] = useUpdateProfileMutation();
    const [changePassword, { isLoading: isChangingPwd }] = useChangePasswordMutation();
    const [updateBiometrics, { isLoading: isUpdatingBio }] = useUpdateBiometricsMutation();
    const [clearLogs, { isLoading: isClearingLogs }] = useClearActivityLogsMutation();

    // Profile state
    const [profForm, setProfForm] = useState({ name: '', email: '', mobile: '' });
    useEffect(() => {
        if (profile) {
            setProfForm({ name: profile.name || '', email: profile.email || '', mobile: profile.mobile || '' });
        }
    }, [profile]);

    // Password state
    const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [showPwd, setShowPwd] = useState(false);

    // Voice biometrics state
    const [secretSentence, setSecretSentence] = useState('hi Jarvis');
    const [isRecording, setIsRecording] = useState(false);
    const [recordedBlob, setRecordedBlob] = useState(null);
    const [recordedUrl, setRecordedUrl] = useState('');
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);

    // Log filter & clear modal
    const [logFilter, setLogFilter] = useState('all');
    const [clearOpen, setClearOpen] = useState(false);

    useEffect(() => {
        if (biometrics?.voiceSecretSentence) {
            setSecretSentence(biometrics.voiceSecretSentence);
        }
    }, [biometrics]);

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        try {
            await updateProfile(profForm).unwrap();
            toast.success('Admin profile updated!');
        } catch (err) {
            toast.error(err?.data?.message || 'Could not update profile.');
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        const allValid = PASSWORD_RULES.every((r) => r.test(pwdForm.newPassword));
        if (!allValid) {
            toast.error('New password must satisfy all 5 strength requirements.');
            return;
        }
        if (pwdForm.newPassword !== pwdForm.confirmPassword) {
            toast.error('New password and confirm password do not match.');
            return;
        }
        try {
            const res = await changePassword({
                currentPassword: pwdForm.currentPassword,
                newPassword: pwdForm.newPassword,
            }).unwrap();
            toast.success(res.message || 'Password updated!');
            setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to change password.');
        }
    };

    const toggleRecordVoice = async () => {
        if (isRecording) {
            mediaRecorderRef.current?.stop();
            setIsRecording(false);
            return;
        }

        if (!navigator.mediaDevices?.getUserMedia) {
            toast.error('Microphone access is not supported in this browser context.');
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            chunksRef.current = [];
            recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
            recorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                setRecordedBlob(blob);
                setRecordedUrl(URL.createObjectURL(blob));
                stream.getTracks().forEach((t) => t.stop());
                toast.success('Reference audio captured! Review playback and click Save Biometrics.');
            };
            mediaRecorderRef.current = recorder;
            recorder.start();
            setIsRecording(true);
            toast.info(`Recording... Clearly say "${secretSentence}"`);
        } catch {
            toast.error('Microphone permission denied.');
        }
    };

    const handleSaveBiometrics = async (e) => {
        e.preventDefault();
        if (!secretSentence.trim()) {
            toast.error('Secret phrase is required.');
            return;
        }
        try {
            await updateBiometrics({
                voiceSecretSentence: secretSentence.trim(),
                audioBlob: recordedBlob,
            }).unwrap();
            toast.success('Voice biometrics saved!');
            setRecordedBlob(null);
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to update biometrics.');
        }
    };

    const filteredLogs = logs.filter((l) => logFilter === 'all' || l.category === logFilter);
    const passedRules = PASSWORD_RULES.filter((r) => r.test(pwdForm.newPassword)).length;
    const isAuthError = profileError?.status === 401;

    return (
        <div className="space-y-6">
            <AdminPageHeader
                eyebrow="Access & Biometrics"
                title="Security & Audit Center"
                subtitle="Manage your admin credentials, browser-recorded voiceprint biometrics, profile info, and system activity audit logs."
            />

            {isAuthError && (
                <div className="p-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 flex items-center gap-3 text-sm">
                    <AlertTriangle size={18} className="text-amber-400 shrink-0" />
                    <span>
                        Your protected auth cookie/token session needs a fresh sign-in for sensitive security actions. Log out and sign back in once to refresh your Bearer token.
                    </span>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* 1. Admin Profile */}
                <form onSubmit={handleSaveProfile} className="adm-card rounded-2xl p-5 space-y-4">
                    <h2 className="text-base font-extrabold flex items-center gap-2">
                        <User size={16} style={{ color: 'var(--adm-accent)' }} /> Admin Profile
                    </h2>
                    <div className="space-y-3">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Full Name</label>
                            <input value={profForm.name} onChange={(e) => setProfForm((p) => ({ ...p, name: e.target.value }))} className="adm-input" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Admin Email</label>
                            <input type="email" value={profForm.email} onChange={(e) => setProfForm((p) => ({ ...p, email: e.target.value }))} className="adm-input" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Mobile Number</label>
                            <input value={profForm.mobile} onChange={(e) => setProfForm((p) => ({ ...p, mobile: e.target.value }))} className="adm-input" />
                        </div>
                    </div>
                    <button type="submit" disabled={isUpdatingProfile} className="adm-btn-primary w-full">
                        {isUpdatingProfile ? 'Saving...' : 'Update Profile'}
                    </button>
                </form>

                {/* 2. Change Password */}
                <form onSubmit={handleChangePassword} className="adm-card rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-extrabold flex items-center gap-2">
                            <Key size={16} style={{ color: 'var(--adm-accent)' }} /> Change Password
                        </h2>
                        <button type="button" onClick={() => setShowPwd((p) => !p)} className="text-xs opacity-70 hover:opacity-100 cursor-pointer">
                            {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                    </div>
                    <div className="space-y-3">
                        <input
                            type={showPwd ? 'text' : 'password'}
                            placeholder="Current Password"
                            value={pwdForm.currentPassword}
                            onChange={(e) => setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))}
                            className="adm-input"
                            required
                        />
                        <input
                            type={showPwd ? 'text' : 'password'}
                            placeholder="New Strong Password"
                            value={pwdForm.newPassword}
                            onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))}
                            className="adm-input"
                            required
                        />
                        <input
                            type={showPwd ? 'text' : 'password'}
                            placeholder="Confirm New Password"
                            value={pwdForm.confirmPassword}
                            onChange={(e) => setPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                            className="adm-input"
                            required
                        />

                        {/* Strength bar */}
                        <div className="space-y-1.5">
                            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--adm-surface-2)' }}>
                                <div
                                    className="h-full transition-all duration-300"
                                    style={{
                                        width: `${(passedRules / 5) * 100}%`,
                                        background: passedRules === 5 ? '#10b981' : passedRules >= 3 ? '#f59e0b' : '#ef4444',
                                    }}
                                />
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {PASSWORD_RULES.map((rule) => {
                                    const ok = rule.test(pwdForm.newPassword);
                                    return (
                                        <span key={rule.label} className={`adm-mono text-[9.5px] flex items-center gap-0.5 ${ok ? 'text-emerald-400' : 'opacity-50'}`}>
                                            <CheckCircle2 size={10} /> {rule.label}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                    <button type="submit" disabled={isChangingPwd} className="adm-btn-primary w-full">
                        {isChangingPwd ? 'Updating...' : 'Update Password'}
                    </button>
                </form>

                {/* 3. Voice Biometrics Studio */}
                <form onSubmit={handleSaveBiometrics} className="adm-card rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-extrabold flex items-center gap-2">
                            <Mic size={16} style={{ color: 'var(--adm-accent)' }} /> Voice Biometrics
                        </h2>
                        <StatusBadge tone={biometrics?.hasVoiceReference ? 'success' : 'info'}>
                            {biometrics?.hasVoiceReference ? 'Custom Print' : 'Default'}
                        </StatusBadge>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold mb-1.5">Secret Login Phrase</label>
                        <input
                            value={secretSentence}
                            onChange={(e) => setSecretSentence(e.target.value)}
                            placeholder="hi Jarvis"
                            className="adm-input"
                        />
                    </div>

                    <div className="p-4 rounded-xl border text-center space-y-3" style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}>
                        <button
                            type="button"
                            onClick={toggleRecordVoice}
                            className={`px-4 py-2.5 rounded-full text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-all ${
                                isRecording ? 'bg-red-500 text-white animate-pulse' : 'adm-btn-ghost'
                            }`}
                        >
                            {isRecording ? <Square size={14} /> : <Mic size={14} style={{ color: 'var(--adm-accent)' }} />}
                            <span>{isRecording ? 'Stop Recording' : 'Record New Voice Sample'}</span>
                        </button>

                        {recordedUrl && (
                            <div className="pt-1">
                                <audio controls src={recordedUrl} className="w-full h-8" />
                            </div>
                        )}
                    </div>

                    <button type="submit" disabled={isUpdatingBio} className="adm-btn-primary w-full">
                        <ShieldCheck size={15} />
                        <span>{isUpdatingBio ? 'Saving...' : 'Save Biometrics'}</span>
                    </button>
                </form>
            </div>

            {/* Activity & Audit Logs */}
            <div className="adm-card rounded-2xl overflow-hidden">
                <div className="px-5 py-4 border-b flex flex-wrap items-center justify-between gap-3" style={{ borderColor: 'var(--adm-border)' }}>
                    <div className="flex items-center gap-2">
                        <Activity size={17} style={{ color: 'var(--adm-accent)' }} />
                        <h2 className="text-base font-extrabold">Security &amp; Audit Activity Trail</h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={logFilter}
                            onChange={(e) => setLogFilter(e.target.value)}
                            className="adm-input !w-auto !py-1.5 text-xs font-semibold"
                        >
                            <option value="all">All Categories</option>
                            <option value="auth">Auth / Logins</option>
                            <option value="security">Security</option>
                            <option value="project">Projects</option>
                            <option value="certification">Certifications</option>
                            <option value="contact">Contacts</option>
                            <option value="email">Emails</option>
                            <option value="settings">Settings</option>
                        </select>
                        <button
                            type="button"
                            onClick={() => setClearOpen(true)}
                            className="px-3 py-1.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                            <Trash2 size={13} /> Clear Logs
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b adm-mono uppercase tracking-wider" style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)', color: 'var(--adm-muted)' }}>
                            <tr>
                                <th className="px-5 py-3">Action</th>
                                <th className="px-5 py-3">Category</th>
                                <th className="px-5 py-3">Details</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y" style={{ borderColor: 'var(--adm-border)' }}>
                            {filteredLogs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-8 opacity-65">No activity logs recorded yet.</td>
                                </tr>
                            ) : (
                                filteredLogs.map((log) => (
                                    <tr key={log._id} className="hover:bg-white/[0.02]">
                                        <td className="px-5 py-3 font-bold">{log.action}</td>
                                        <td className="px-5 py-3"><StatusBadge tone="info">{log.category}</StatusBadge></td>
                                        <td className="px-5 py-3" style={{ color: 'var(--adm-muted)' }}>{log.details}</td>
                                        <td className="px-5 py-3">
                                            <StatusBadge tone={log.status === 'warning' ? 'warning' : log.status === 'error' ? 'danger' : 'success'}>
                                                {log.status}
                                            </StatusBadge>
                                        </td>
                                        <td className="px-5 py-3 adm-mono" style={{ color: 'var(--adm-muted)' }}>
                                            {new Date(log.createdAt).toLocaleString()}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <ConfirmModal
                open={clearOpen}
                onClose={() => setClearOpen(false)}
                onConfirm={() => {
                    clearLogs().unwrap().then(() => {
                        toast.success('Audit logs cleared');
                        setClearOpen(false);
                    });
                }}
                loading={isClearingLogs}
                title="Clear Activity Logs"
                message="Remove all historical audit trail entries?"
                confirmText="Clear Logs"
            />
        </div>
    );
};

export default Security;
