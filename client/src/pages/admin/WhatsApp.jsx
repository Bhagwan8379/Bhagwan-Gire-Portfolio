// eslint-disable-next-line no-unused-vars
import React, { useEffect, useRef, useState } from 'react';
import {
    MessageCircle,
    QrCode,
    Send,
    Users,
    History,
    FileText,
    RefreshCw,
    Power,
    Trash2,
    Plus,
    CheckCircle2,
    AlertCircle,
    Smartphone,
    RotateCcw,
    X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
    useAddWhatsAppTemplateMutation,
    useConnectWhatsAppMutation,
    useDeleteWhatsAppLogMutation,
    useDeleteWhatsAppTemplateMutation,
    useDisconnectWhatsAppMutation,
    useGetWhatsAppChatsQuery,
    useGetWhatsAppLogsQuery,
    useGetWhatsAppStatusQuery,
    useGetWhatsAppTemplatesQuery,
    useLazyGetWhatsAppChatMessagesQuery,
    useResetWhatsAppSessionMutation,
    useSendBulkWhatsAppMutation,
    useSendWhatsAppMessageMutation,
} from '../../redux/api/adminExtendedApi';
import { AdminPageHeader, EmptyState, StatCard, StatusBadge } from './components/AdminPrimitives';
import ConfirmModal from './components/ConfirmModal';

const STATUS_META = {
    ready: { label: 'Connected', tone: 'success' },
    authenticated: { label: 'Authenticating...', tone: 'info' },
    qr: { label: 'Scan QR Code', tone: 'warning' },
    initializing: { label: 'Generating QR...', tone: 'info' },
    error: { label: 'Error', tone: 'danger' },
    disconnected: { label: 'Disconnected', tone: 'neutral' },
};

const QR_STEPS = [
    { label: 'Session', min: 10 },
    { label: 'Protocol', min: 35 },
    { label: 'Handshake', min: 62 },
    { label: 'QR Ready', min: 100 },
];

const WhatsApp = () => {
    const [tab, setTab] = useState('send');
    const [pollMs, setPollMs] = useState(5000);
    const [displayProgress, setDisplayProgress] = useState(0);
    const [elapsedSec, setElapsedSec] = useState(0);
    const [bootRequested, setBootRequested] = useState(false);
    const awaitingFreshQrRef = useRef(false);
    const prevQrRef = useRef(null);

    const { data: statusData, refetch: refetchStatus } = useGetWhatsAppStatusQuery(undefined, {
        pollingInterval: pollMs,
    });
    const status = statusData?.status || 'disconnected';
    const isConnected = status === 'ready';
    const isCloudBaileys = statusData?.provider === 'baileys-render';

    useEffect(() => {
        if (status === 'initializing' || status === 'qr' || status === 'authenticated' || bootRequested) {
            setPollMs(1000);
        } else {
            setPollMs(10000);
        }
    }, [status, bootRequested]);

    const isGeneratingQr = bootRequested || status === 'initializing' || status === 'authenticated';
    const serverProgress = Number(statusData?.progress);

    useEffect(() => {
        const currentQr = statusData?.qrDataUrl || null;
        if (status === 'ready') {
            awaitingFreshQrRef.current = false;
            prevQrRef.current = null;
            setBootRequested(false);
            setDisplayProgress(100);
            return;
        }
        if (status === 'initializing' || status === 'authenticated') {
            awaitingFreshQrRef.current = false;
        }
        if (status === 'qr') {
            if (awaitingFreshQrRef.current && currentQr === prevQrRef.current) {
                // Waiting for refreshed QR to replace the previous image
            } else {
                awaitingFreshQrRef.current = false;
                prevQrRef.current = currentQr;
                setBootRequested(false);
                setDisplayProgress(100);
                return;
            }
        }
        if (status === 'error' || (status === 'disconnected' && !bootRequested)) {
            awaitingFreshQrRef.current = false;
            setDisplayProgress(0);
            setElapsedSec(0);
            return;
        }

        if (!isGeneratingQr) return;

        const targetBase = Number.isFinite(serverProgress) && serverProgress > 0 ? serverProgress : 18;
        setDisplayProgress((prev) => Math.max(prev, Math.min(94, targetBase)));

        const ticker = setInterval(() => {
            setElapsedSec((s) => s + 1);
            setDisplayProgress((prev) => {
                const floor = Number.isFinite(serverProgress) && serverProgress > 0 ? serverProgress : 18;
                const nextFloor = Math.max(prev, floor);
                const ceiling = Math.min(94, Math.max(floor + 14, 88));
                if (nextFloor >= ceiling) return Math.min(94, nextFloor);
                return Math.min(ceiling, nextFloor + 2);
            });
        }, 1000);

        return () => clearInterval(ticker);
    }, [isGeneratingQr, status, statusData?.qrDataUrl, serverProgress, bootRequested]);

    useEffect(() => {
        if (status === 'error' || status === 'disconnected') {
            if (bootRequested && statusData?.lastError) {
                setBootRequested(false);
            }
        }
    }, [status, statusData?.lastError, bootRequested]);

    const { data: chats = [], refetch: refetchChats } = useGetWhatsAppChatsQuery(undefined, {
        skip: !isConnected,
    });
    const [fetchChatMsgs, { data: activeChatMsgs = [], isFetching: isLoadingMsgs }] = useLazyGetWhatsAppChatMessagesQuery();
    const { data: logs = [] } = useGetWhatsAppLogsQuery();
    const { data: templates = [] } = useGetWhatsAppTemplatesQuery();

    const [connectWA, { isLoading: isConnecting }] = useConnectWhatsAppMutation();
    const [disconnectWA, { isLoading: isDisconnecting }] = useDisconnectWhatsAppMutation();
    const [resetSession, { isLoading: isResetting }] = useResetWhatsAppSessionMutation();
    const [sendWA, { isLoading: isSending }] = useSendWhatsAppMessageMutation();
    const [sendBulkWA, { isLoading: isSendingBulk }] = useSendBulkWhatsAppMutation();
    const [deleteLog] = useDeleteWhatsAppLogMutation();
    const [addTemplate, { isLoading: isAddingTpl }] = useAddWhatsAppTemplateMutation();
    const [deleteTemplate] = useDeleteWhatsAppTemplateMutation();

    // Send Single Form
    const [singleForm, setSingleForm] = useState({ phone: '', name: '', message: '', templateName: 'Custom' });

    // Bulk Form
    const [bulkRaw, setBulkRaw] = useState('');
    const [bulkMsg, setBulkMsg] = useState('');

    // Live Chat Drawer State
    const [selectedChat, setSelectedChat] = useState(null);
    const [quickReply, setQuickReply] = useState('');

    // Template Modal
    const [tplModalOpen, setTplModalOpen] = useState(false);
    const [tplForm, setTplForm] = useState({ name: '', category: 'General', body: '' });

    // Reset Confirm
    const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

    const statusInfo = STATUS_META[status] || STATUS_META.disconnected;

    const handleConnect = async () => {
        if (status === 'qr') {
            prevQrRef.current = statusData?.qrDataUrl || null;
            awaitingFreshQrRef.current = true;
        }
        setBootRequested(true);
        setElapsedSec(0);
        setDisplayProgress(10);
        try {
            await connectWA().unwrap();
            toast.info('Generating WhatsApp QR code...');
            setPollMs(1000);
            refetchStatus();
        } catch (err) {
            awaitingFreshQrRef.current = false;
            setBootRequested(false);
            setDisplayProgress(0);
            toast.error(err?.data?.message || 'Failed to start WhatsApp session.');
        }
    };

    const handleDisconnect = async () => {
        setBootRequested(false);
        setDisplayProgress(0);
        try {
            await disconnectWA().unwrap();
            toast.success('WhatsApp disconnected.');
        } catch {
            toast.error('Failed to disconnect.');
        }
    };

    const handleReset = async () => {
        setBootRequested(false);
        setDisplayProgress(0);
        try {
            await resetSession().unwrap();
            setResetConfirmOpen(false);
            toast.success('Session cleared. Click Connect to scan a fresh QR.');
        } catch {
            toast.error('Could not reset session.');
        }
    };

    const handleSendSingle = async (e) => {
        e.preventDefault();
        if (!singleForm.phone.trim() || !singleForm.message.trim()) {
            toast.error('Phone number and message are required.');
            return;
        }
        try {
            await sendWA(singleForm).unwrap();
            toast.success('WhatsApp message sent!');
            setSingleForm((p) => ({ ...p, message: '', templateName: 'Custom' }));
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to send message.');
        }
    };

    const handleSendBulk = async (e) => {
        e.preventDefault();
        const recipients = bulkRaw
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => {
                const [phone, ...nameParts] = line.split(',');
                return { phone: phone.trim(), name: nameParts.join(',').trim() };
            })
            .filter((r) => r.phone);

        if (recipients.length === 0 || !bulkMsg.trim()) {
            toast.error('Add at least one phone number and a message.');
            return;
        }
        try {
            const res = await sendBulkWA({ recipients, message: bulkMsg }).unwrap();
            toast.success(res.message || 'Broadcast complete!');
        } catch (err) {
            toast.error(err?.data?.message || 'Bulk broadcast failed.');
        }
    };

    const openChat = (chat) => {
        setSelectedChat(chat);
        fetchChatMsgs(chat.id);
    };

    const handleChatReply = async (e) => {
        e.preventDefault();
        if (!selectedChat || !quickReply.trim()) return;
        try {
            await sendWA({
                phone: selectedChat.id,
                name: selectedChat.name,
                message: quickReply,
                templateName: 'Live Chat Reply',
            }).unwrap();
            toast.success('Reply sent!');
            setQuickReply('');
            fetchChatMsgs(selectedChat.id);
            refetchChats();
        } catch (err) {
            toast.error(err?.data?.message || 'Reply failed.');
        }
    };

    const handleSaveTemplate = async (e) => {
        e.preventDefault();
        if (!tplForm.name.trim() || !tplForm.body.trim()) {
            toast.error('Template name and body are required.');
            return;
        }
        try {
            await addTemplate(tplForm).unwrap();
            toast.success('Template saved!');
            setTplModalOpen(false);
            setTplForm({ name: '', category: 'General', body: '' });
        } catch {
            toast.error('Failed to save template.');
        }
    };

    const applyTemplate = (tpl) => {
        setSingleForm((p) => ({ ...p, message: tpl.body, templateName: tpl.name }));
        setBulkMsg(tpl.body);
        setTab('send');
        toast.success(`Loaded "${tpl.name}"`);
    };

    return (
        <div className="space-y-6">
            <AdminPageHeader
                eyebrow={isCloudBaileys ? '24/7 Baileys Cloud + MongoDB' : 'whatsapp-web.js Integration'}
                title="WhatsApp Studio"
                subtitle="Link WhatsApp via QR code, send direct or bulk messages with {name} personalization, manage templates, and reply to live chats."
                actions={
                    <div className="flex flex-nowrap items-center gap-2 shrink-0">
                        <StatusBadge tone={statusInfo.tone}>
                            <span
                                className={`w-2 h-2 rounded-full ${
                                    isConnected ? 'bg-emerald-400 animate-pulse' : status === 'qr' ? 'bg-amber-400' : 'bg-current opacity-60'
                                }`}
                            />
                            {isGeneratingQr ? `${displayProgress}% · ${statusInfo.label}` : statusInfo.label}
                        </StatusBadge>
                        <button type="button" onClick={() => refetchStatus()} className="adm-btn-ghost !py-2 !px-3" title="Refresh status">
                            <RefreshCw size={14} className={isGeneratingQr ? 'animate-spin' : ''} />
                        </button>
                    </div>
                }
            />

            {/* Connection Control Card */}
            <div className="adm-card rounded-2xl p-5 sm:p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="space-y-2 max-w-2xl">
                        <div className="flex items-center gap-2 text-base font-extrabold">
                            <Smartphone size={18} style={{ color: 'var(--adm-accent)' }} />
                            <span>
                                {isConnected
                                    ? `Connected as ${statusData?.info?.pushname || 'WhatsApp User'}`
                                    : status === 'qr'
                                    ? 'Scan the QR Code with WhatsApp on your phone'
                                    : isGeneratingQr
                                    ? statusData?.stage || 'Generating WhatsApp QR code...'
                                    : 'Link your WhatsApp Account'}
                            </span>
                        </div>
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--adm-muted)' }}>
                            {isConnected
                                ? `Phone: +${statusData?.info?.phone || 'Linked'} · ${
                                      isCloudBaileys
                                          ? 'Session persisted in MongoDB (24/7 cloud active).'
                                          : 'Session saved locally via LocalAuth.'
                                  } You can now send messages, run broadcasts, and browse live chats.`
                                : status === 'qr'
                                ? 'Open WhatsApp on your phone → Linked Devices → Link a Device → Point your camera at the QR code.'
                                : isCloudBaileys
                                ? 'Powered by Baileys cloud service with MongoDB session persistence. Click Connect WhatsApp to generate a live QR code (no Chrome required).'
                                : 'Powered by whatsapp-web.js with LocalAuth persistence. Click Connect to launch the session and generate a QR code. (Requires Chrome/Edge on the host server.)'}
                        </p>
                        {statusData?.lastError && (
                            <div className="p-2.5 rounded-xl border border-red-500/35 bg-red-500/10 text-red-400 text-xs flex items-start gap-2">
                                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                                <span>{statusData.lastError}</span>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        {!isConnected && !isGeneratingQr && (
                            <button type="button" onClick={handleConnect} disabled={isConnecting} className="adm-btn-primary">
                                <QrCode size={15} />
                                <span>{isConnecting ? 'Starting...' : status === 'qr' ? 'Refresh QR' : 'Connect WhatsApp'}</span>
                            </button>
                        )}
                        {(isConnected || status === 'qr' || isGeneratingQr) && (
                            <button type="button" onClick={handleDisconnect} disabled={isDisconnecting} className="adm-btn-ghost">
                                <Power size={14} />
                                <span>Disconnect</span>
                            </button>
                        )}
                        <button type="button" onClick={() => setResetConfirmOpen(true)} disabled={isResetting} className="adm-btn-ghost">
                            <RotateCcw size={14} />
                            <span>Reset Session</span>
                        </button>
                    </div>
                </div>

                {/* Live QR Generation Progress Loader */}
                {isGeneratingQr && (!statusData?.qrDataUrl || awaitingFreshQrRef.current) && (
                    <div className="mt-5 pt-5 border-t space-y-3" style={{ borderColor: 'var(--adm-border)' }}>
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 text-xs font-bold">
                                <RefreshCw size={14} className="animate-spin" style={{ color: 'var(--adm-accent)' }} />
                                <span>{statusData?.stage || 'Connecting to WhatsApp service...'}</span>
                            </div>
                            <div className="flex items-center gap-2 adm-mono text-xs font-bold">
                                <span style={{ color: 'var(--adm-muted)' }}>{elapsedSec}s</span>
                                <span style={{ color: 'var(--adm-accent)' }}>{displayProgress}%</span>
                            </div>
                        </div>
                        <div
                            className="w-full h-2.5 rounded-full overflow-hidden border"
                            style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}
                        >
                            <div
                                className="h-full rounded-full transition-all duration-500 ease-out"
                                style={{
                                    width: `${displayProgress}%`,
                                    background: 'var(--adm-accent)',
                                }}
                            />
                        </div>
                        <div className="grid grid-cols-4 gap-2 pt-1">
                            {QR_STEPS.map((step) => {
                                const done = displayProgress >= step.min;
                                return (
                                    <div
                                        key={step.label}
                                        className="flex items-center gap-1.5 text-[11px] font-semibold"
                                        style={{ color: done ? 'var(--adm-ink)' : 'var(--adm-muted)' }}
                                    >
                                        <span
                                            className="w-2 h-2 rounded-full shrink-0"
                                            style={{
                                                background: done ? 'var(--adm-accent)' : 'var(--adm-border)',
                                            }}
                                        />
                                        <span className="truncate">{step.label}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* QR Display */}
                {status === 'qr' && statusData?.qrDataUrl && !awaitingFreshQrRef.current && (
                    <div className="mt-5 pt-5 border-t flex flex-col sm:flex-row items-center gap-5" style={{ borderColor: 'var(--adm-border)' }}>
                        <div className="p-3 rounded-2xl bg-white shadow-lg border shrink-0">
                            <img src={statusData.qrDataUrl} alt="WhatsApp QR Code" className="w-52 h-52 object-contain" />
                        </div>
                        <div className="space-y-2 text-xs" style={{ color: 'var(--adm-muted)' }}>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-extrabold" style={{ color: 'var(--adm-ink)' }}>How to connect:</span>
                                <StatusBadge tone="success">100% QR Ready</StatusBadge>
                            </div>
                            <p>1. Open WhatsApp on your mobile phone.</p>
                            <p>2. Tap Menu (⋮) or Settings → <strong style={{ color: 'var(--adm-ink)' }}>Linked Devices</strong>.</p>
                            <p>3. Tap <strong style={{ color: 'var(--adm-ink)' }}>Link a Device</strong> and scan this QR code.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={CheckCircle2} label="Messages Sent" value={logs.filter((l) => l.status === 'sent').length} accentColor="#10b981" />
                <StatCard icon={AlertCircle} label="Failed" value={logs.filter((l) => l.status === 'failed').length} accentColor="#ef4444" />
                <StatCard icon={MessageCircle} label="Active Chats" value={isConnected ? chats.length : '—'} accentColor="#38bdf8" />
                <StatCard icon={FileText} label="Saved Templates" value={templates.length} />
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-2">
                {[
                    { id: 'send', label: 'Send Message', icon: Send },
                    { id: 'bulk', label: 'Bulk Broadcast', icon: Users },
                    { id: 'chats', label: `Live Chats${isConnected ? ` (${chats.length})` : ''}`, icon: MessageCircle },
                    { id: 'templates', label: `Templates (${templates.length})`, icon: FileText },
                    { id: 'logs', label: `Logs (${logs.length})`, icon: History },
                ].map((t) => {
                    const Icon = t.icon;
                    const active = tab === t.id;
                    return (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setTab(t.id)}
                            className="px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer"
                            style={{
                                background: active ? 'var(--adm-accent)' : 'var(--adm-surface)',
                                borderColor: active ? 'transparent' : 'var(--adm-border)',
                                color: active ? 'var(--adm-accent-fg)' : 'var(--adm-ink)',
                            }}
                        >
                            <Icon size={14} />
                            <span>{t.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* Send Single Tab */}
            {tab === 'send' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <form onSubmit={handleSendSingle} className="lg:col-span-8 adm-card rounded-2xl p-6 space-y-4">
                        <h2 className="text-lg font-extrabold flex items-center gap-2">
                            <Send size={17} style={{ color: 'var(--adm-accent)' }} /> Direct WhatsApp Message
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Phone Number (with country code) *</label>
                                <input
                                    value={singleForm.phone}
                                    onChange={(e) => setSingleForm((p) => ({ ...p, phone: e.target.value }))}
                                    placeholder="9876543210 or 919876543210"
                                    className="adm-input"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1.5">Recipient Name (for {'{name}'})</label>
                                <input
                                    value={singleForm.name}
                                    onChange={(e) => setSingleForm((p) => ({ ...p, name: e.target.value }))}
                                    placeholder="e.g. Rahul"
                                    className="adm-input"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold mb-1.5">Message *</label>
                            <textarea
                                rows={6}
                                value={singleForm.message}
                                onChange={(e) => setSingleForm((p) => ({ ...p, message: e.target.value }))}
                                placeholder="Hi {name}, thanks for connecting..."
                                className="adm-input"
                                required
                            />
                        </div>

                        <div className="flex items-center justify-between gap-3">
                            <span className="text-xs" style={{ color: 'var(--adm-muted)' }}>
                                10-digit numbers default to India (+91).
                            </span>
                            <button type="submit" disabled={isSending || !isConnected} className="adm-btn-primary">
                                <Send size={14} />
                                <span>{isSending ? 'Sending...' : 'Send via WhatsApp'}</span>
                            </button>
                        </div>
                    </form>

                    <div className="lg:col-span-4 adm-card rounded-2xl p-5 space-y-3">
                        <h3 className="text-sm font-extrabold flex items-center gap-2">
                            <FileText size={15} style={{ color: 'var(--adm-accent)' }} /> Quick Templates
                        </h3>
                        <div className="space-y-2">
                            {templates.map((tpl) => (
                                <button
                                    key={tpl._id}
                                    type="button"
                                    onClick={() => applyTemplate(tpl)}
                                    className="w-full p-3 rounded-xl border text-left hover:border-[var(--adm-accent)] cursor-pointer"
                                    style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}
                                >
                                    <div className="text-xs font-bold">{tpl.name}</div>
                                    <div className="text-[11px] line-clamp-2 mt-0.5" style={{ color: 'var(--adm-muted)' }}>
                                        {tpl.body}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Bulk Broadcast Tab */}
            {tab === 'bulk' && (
                <form onSubmit={handleSendBulk} className="adm-card rounded-2xl p-6 space-y-4">
                    <h2 className="text-lg font-extrabold flex items-center gap-2">
                        <Users size={17} style={{ color: 'var(--adm-accent)' }} /> Bulk WhatsApp Broadcast
                    </h2>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold mb-1.5">Recipients (one per line: phone, name)</label>
                            <textarea
                                rows={7}
                                value={bulkRaw}
                                onChange={(e) => setBulkRaw(e.target.value)}
                                placeholder={'9876543210, Rahul\n918888888888, Priya'}
                                className="adm-input adm-mono text-xs"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1.5">Broadcast Message (supports {'{name}'})</label>
                            <textarea
                                rows={7}
                                value={bulkMsg}
                                onChange={(e) => setBulkMsg(e.target.value)}
                                placeholder="Hi {name}, sharing an update from Bhagwan Gire..."
                                className="adm-input"
                                required
                            />
                        </div>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs" style={{ color: 'var(--adm-muted)' }}>
                            Sends sequentially with a 700ms delay between messages to avoid rate spikes.
                        </span>
                        <button type="submit" disabled={isSendingBulk || !isConnected} className="adm-btn-primary">
                            <Send size={14} />
                            <span>{isSendingBulk ? 'Broadcasting...' : 'Start Broadcast'}</span>
                        </button>
                    </div>
                </form>
            )}

            {/* Live Chats Tab */}
            {tab === 'chats' && (
                !isConnected ? (
                    <EmptyState
                        icon={QrCode}
                        title="Connect WhatsApp to view live chats"
                        description="Click Connect WhatsApp above and scan the QR code to load recent conversations."
                    />
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <div className="lg:col-span-5 adm-card rounded-2xl overflow-hidden divide-y max-h-[560px] overflow-y-auto" style={{ borderColor: 'var(--adm-border)' }}>
                            {chats.length === 0 ? (
                                <p className="text-xs text-center py-8" style={{ color: 'var(--adm-muted)' }}>No chats loaded yet.</p>
                            ) : (
                                chats.map((chat) => (
                                    <button
                                        key={chat.id}
                                        type="button"
                                        onClick={() => openChat(chat)}
                                        className="w-full p-4 text-left cursor-pointer transition-colors"
                                        style={{
                                            background: selectedChat?.id === chat.id ? 'var(--adm-accent-soft)' : 'transparent',
                                        }}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-sm font-bold truncate">{chat.name}</span>
                                            {chat.unreadCount > 0 && (
                                                <StatusBadge tone="accent">{chat.unreadCount}</StatusBadge>
                                            )}
                                        </div>
                                        <p className="text-xs truncate mt-1" style={{ color: 'var(--adm-muted)' }}>
                                            {chat.lastMessage || 'Media / No preview'}
                                        </p>
                                    </button>
                                ))
                            )}
                        </div>

                        <div className="lg:col-span-7 adm-card rounded-2xl p-5 flex flex-col min-h-[420px] max-h-[560px]">
                            {!selectedChat ? (
                                <div className="flex-1 flex items-center justify-center text-sm" style={{ color: 'var(--adm-muted)' }}>
                                    Select a chat on the left to read and reply.
                                </div>
                            ) : (
                                <>
                                    <div className="pb-3 border-b flex items-center justify-between" style={{ borderColor: 'var(--adm-border)' }}>
                                        <div>
                                            <div className="font-extrabold">{selectedChat.name}</div>
                                            <div className="adm-mono text-[10px]" style={{ color: 'var(--adm-muted)' }}>{selectedChat.id}</div>
                                        </div>
                                        <button type="button" onClick={() => fetchChatMsgs(selectedChat.id)} className="adm-btn-ghost !py-1.5 !px-2.5">
                                            <RefreshCw size={13} />
                                        </button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto py-4 space-y-2">
                                        {isLoadingMsgs ? (
                                            <p className="text-xs text-center py-6" style={{ color: 'var(--adm-muted)' }}>Loading messages...</p>
                                        ) : activeChatMsgs.map((m) => (
                                            <div key={m.id} className={`flex ${m.fromMe ? 'justify-end' : 'justify-start'}`}>
                                                <div
                                                    className="max-w-[78%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed border"
                                                    style={{
                                                        background: m.fromMe ? 'var(--adm-accent-soft)' : 'var(--adm-surface-2)',
                                                        borderColor: m.fromMe ? 'var(--adm-border-strong)' : 'var(--adm-border)',
                                                    }}
                                                >
                                                    <div className="whitespace-pre-wrap">{m.body || `[${m.type}]`}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <form onSubmit={handleChatReply} className="pt-3 border-t flex gap-2" style={{ borderColor: 'var(--adm-border)' }}>
                                        <input
                                            value={quickReply}
                                            onChange={(e) => setQuickReply(e.target.value)}
                                            placeholder="Type a reply..."
                                            className="adm-input text-xs flex-1"
                                        />
                                        <button type="submit" disabled={isSending} className="adm-btn-primary">
                                            <Send size={14} />
                                        </button>
                                    </form>
                                </>
                            )}
                        </div>
                    </div>
                )
            )}

            {/* Templates Tab */}
            {tab === 'templates' && (
                <div className="space-y-4">
                    <div className="flex justify-end">
                        <button type="button" onClick={() => setTplModalOpen(true)} className="adm-btn-primary">
                            <Plus size={15} /> New Template
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {templates.map((tpl) => (
                            <div key={tpl._id} className="adm-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
                                <div className="space-y-2">
                                    <StatusBadge tone="accent">{tpl.category}</StatusBadge>
                                    <h3 className="text-base font-extrabold">{tpl.name}</h3>
                                    <p className="text-xs whitespace-pre-wrap leading-relaxed" style={{ color: 'var(--adm-muted)' }}>
                                        {tpl.body}
                                    </p>
                                </div>
                                <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                    <button type="button" onClick={() => applyTemplate(tpl)} className="text-xs font-bold cursor-pointer" style={{ color: 'var(--adm-accent)' }}>
                                        Use Template →
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => deleteTemplate(tpl._id).unwrap().then(() => toast.success('Template deleted'))}
                                        className="p-1.5 rounded-lg border border-red-500/30 text-red-400 cursor-pointer"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Logs Tab */}
            {tab === 'logs' && (
                logs.length === 0 ? (
                    <EmptyState icon={History} title="No WhatsApp messages logged yet" description="Sent and failed WhatsApp dispatches will appear here." />
                ) : (
                    <div className="adm-card rounded-2xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b adm-mono uppercase tracking-wider" style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)', color: 'var(--adm-muted)' }}>
                                    <tr>
                                        <th className="px-5 py-3">Recipient</th>
                                        <th className="px-5 py-3">Message</th>
                                        <th className="px-5 py-3">Template</th>
                                        <th className="px-5 py-3">Status</th>
                                        <th className="px-5 py-3">Time</th>
                                        <th className="px-5 py-3 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y" style={{ borderColor: 'var(--adm-border)' }}>
                                    {logs.map((log) => (
                                        <tr key={log._id} className="hover:bg-white/[0.02]">
                                            <td className="px-5 py-3">
                                                <div className="font-bold">{log.recipientName || 'Recipient'}</div>
                                                <div className="adm-mono text-[10px]" style={{ color: 'var(--adm-muted)' }}>{log.to}</div>
                                            </td>
                                            <td className="px-5 py-3 max-w-xs truncate">{log.message}</td>
                                            <td className="px-5 py-3" style={{ color: 'var(--adm-muted)' }}>{log.templateName}</td>
                                            <td className="px-5 py-3">
                                                <StatusBadge tone={log.status === 'sent' ? 'success' : 'danger'}>{log.status}</StatusBadge>
                                            </td>
                                            <td className="px-5 py-3 adm-mono" style={{ color: 'var(--adm-muted)' }}>
                                                {new Date(log.createdAt).toLocaleString()}
                                            </td>
                                            <td className="px-5 py-3 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => deleteLog(log._id).unwrap().then(() => toast.success('Log removed'))}
                                                    className="p-1.5 rounded-lg border border-red-500/30 text-red-400 cursor-pointer"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )
            )}

            {/* Template Modal */}
            {tplModalOpen && (
                <div className="fixed inset-0 z-[125] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setTplModalOpen(false)}>
                    <div onClick={(e) => e.stopPropagation()} className="adm-card-solid w-full max-w-lg rounded-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--adm-border)' }}>
                            <h2 className="text-xl font-extrabold">New WhatsApp Template</h2>
                            <button type="button" onClick={() => setTplModalOpen(false)} className="p-2 cursor-pointer"><X size={18} /></button>
                        </div>
                        <form onSubmit={handleSaveTemplate} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <input value={tplForm.name} onChange={(e) => setTplForm((p) => ({ ...p, name: e.target.value }))} placeholder="Template Name *" className="adm-input" required />
                                <input value={tplForm.category} onChange={(e) => setTplForm((p) => ({ ...p, category: e.target.value }))} placeholder="Category" className="adm-input" />
                            </div>
                            <textarea rows={5} value={tplForm.body} onChange={(e) => setTplForm((p) => ({ ...p, body: e.target.value }))} placeholder="Hi {name}, ..." className="adm-input" required />
                            <div className="flex justify-end gap-3 pt-2">
                                <button type="button" onClick={() => setTplModalOpen(false)} className="adm-btn-ghost">Cancel</button>
                                <button type="submit" disabled={isAddingTpl} className="adm-btn-primary">Save Template</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={resetConfirmOpen}
                onClose={() => setResetConfirmOpen(false)}
                onConfirm={handleReset}
                loading={isResetting}
                title="Reset WhatsApp Session"
                message={
                    isCloudBaileys
                        ? 'This will disconnect WhatsApp and delete the saved MongoDB session so you can link a new phone by scanning a fresh QR code.'
                        : 'This will disconnect WhatsApp and delete the saved LocalAuth session so you can link a new phone by scanning a fresh QR code.'
                }
                confirmText="Reset Session"
            />
        </div>
    );
};

export default WhatsApp;
