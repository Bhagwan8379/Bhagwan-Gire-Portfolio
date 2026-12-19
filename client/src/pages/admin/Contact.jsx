// eslint-disable-next-line no-unused-vars
import React, { useMemo, useState } from 'react';
import {
    Inbox,
    Search,
    Star,
    Archive,
    Trash2,
    Send,
    CheckCheck,
    Download,
    Copy,
    Mail,
    Clock,
    CheckSquare,
    Square,
    MessageSquare,
} from 'lucide-react';
import { toast } from 'sonner';
import {
    useBulkDeleteMessagesMutation,
    useDeleteMessageMutation,
    useGetAllMessagesQuery,
    useMarkAllMessagesReadMutation,
    useReplyToMessageMutation,
    useUpdateMessageStatusMutation,
} from '../../redux/api/contactApi';
import { AdminPageHeader, EmptyState, StatCard, StatusBadge } from './components/AdminPrimitives';
import ConfirmModal from './components/ConfirmModal';

const FILTERS = ['All', 'Unread', 'Read', 'Replied', 'Starred', 'Archived'];

const QUICK_REPLIES = [
    {
        label: 'Schedule Call',
        text: 'Thank you for reaching out! I would love to connect and discuss this further. Let me know what time works best for a quick 15-minute call this week.',
    },
    {
        label: 'Available for Work',
        text: 'Thanks for your message! I am currently open to full-time and freelance opportunities and would be excited to share more about my React, React Native, and Node.js work.',
    },
];

const Contact = () => {
    const { data: messages = [], isLoading } = useGetAllMessagesQuery();
    const [updateStatus] = useUpdateMessageStatusMutation();
    const [replyToMessage, { isLoading: isReplying }] = useReplyToMessageMutation();
    const [markAllRead, { isLoading: isMarkingAll }] = useMarkAllMessagesReadMutation();
    const [deleteMessage, { isLoading: isDeleting }] = useDeleteMessageMutation();
    const [bulkDeleteMessages, { isLoading: isBulkDeleting }] = useBulkDeleteMessagesMutation();

    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('All');
    const [activeId, setActiveId] = useState(null);
    const [selectedIds, setSelectedIds] = useState([]);

    const [replySubject, setReplySubject] = useState('');
    const [replyBody, setReplyBody] = useState('');
    const [notesDraft, setNotesDraft] = useState('');

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [bulkConfirmOpen, setBulkConfirmOpen] = useState(false);

    const stats = useMemo(() => ({
        total: messages.length,
        unread: messages.filter((m) => (m.status || 'unread') === 'unread').length,
        replied: messages.filter((m) => m.status === 'replied').length,
        starred: messages.filter((m) => m.starred).length,
    }), [messages]);

    const filtered = useMemo(() => {
        const q = search.toLowerCase().trim();
        return messages.filter((m) => {
            const st = m.status || 'unread';
            const matchFilter =
                filter === 'All'
                    ? st !== 'archived'
                    : filter === 'Starred'
                    ? Boolean(m.starred)
                    : st === filter.toLowerCase();
            const matchQ =
                !q ||
                m.name?.toLowerCase().includes(q) ||
                m.email?.toLowerCase().includes(q) ||
                m.message?.toLowerCase().includes(q);
            return matchFilter && matchQ;
        });
    }, [messages, filter, search]);

    const activeMessage = useMemo(
        () => messages.find((m) => m._id === activeId) || filtered[0] || null,
        [messages, activeId, filtered]
    );

    const selectMessage = async (msg) => {
        setActiveId(msg._id);
        setNotesDraft(msg.notes || '');
        setReplySubject(`Re: Portfolio Inquiry from ${msg.name}`);
        setReplyBody('');
        if ((msg.status || 'unread') === 'unread') {
            try {
                await updateStatus({ id: msg._id, status: 'read' }).unwrap();
            } catch {
                // ignore silent read update error
            }
        }
    };

    const handleToggleStar = async (msg, e) => {
        e?.stopPropagation();
        try {
            await updateStatus({ id: msg._id, starred: !msg.starred }).unwrap();
        } catch {
            toast.error('Could not update star status.');
        }
    };

    const handleStatusChange = async (msg, nextStatus) => {
        try {
            await updateStatus({ id: msg._id, status: nextStatus }).unwrap();
            toast.success(`Marked as ${nextStatus}`);
        } catch {
            toast.error('Failed to update status.');
        }
    };

    const handleSaveNotes = async () => {
        if (!activeMessage) return;
        try {
            await updateStatus({ id: activeMessage._id, notes: notesDraft }).unwrap();
            toast.success('Internal lead note saved');
        } catch {
            toast.error('Failed to save note.');
        }
    };

    const handleSendReply = async (e) => {
        e.preventDefault();
        if (!activeMessage || !replyBody.trim()) {
            toast.error('Please write a reply message first.');
            return;
        }
        try {
            await replyToMessage({
                id: activeMessage._id,
                subject: replySubject,
                body: replyBody,
            }).unwrap();
            toast.success(`Email reply sent to ${activeMessage.email}!`);
            setReplyBody('');
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to send email reply.');
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await deleteMessage(deleteTarget._id).unwrap();
            toast.success('Message deleted');
            setSelectedIds((p) => p.filter((id) => id !== deleteTarget._id));
            if (activeId === deleteTarget._id) setActiveId(null);
            setDeleteTarget(null);
        } catch {
            toast.error('Delete failed.');
        }
    };

    const handleBulkDelete = async () => {
        try {
            await bulkDeleteMessages(selectedIds).unwrap();
            toast.success(`Deleted ${selectedIds.length} messages`);
            setSelectedIds([]);
            setBulkConfirmOpen(false);
        } catch {
            toast.error('Bulk delete failed.');
        }
    };

    const exportCSV = () => {
        const rows = [
            ['Name', 'Email', 'Status', 'Starred', 'Message', 'Date'],
            ...filtered.map((m) => [
                m.name,
                m.email,
                m.status || 'unread',
                m.starred ? 'Yes' : 'No',
                m.message,
                m.createdAt ? new Date(m.createdAt).toLocaleString() : '',
            ]),
        ];
        const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `contact-leads-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Contacts exported to CSV');
    };

    const statusTone = (st) => {
        if (st === 'unread') return 'accent';
        if (st === 'replied') return 'success';
        if (st === 'archived') return 'neutral';
        return 'info';
    };

    return (
        <div className="space-y-6">
            <AdminPageHeader
                eyebrow="Lead & Inquiry CRM"
                title="Contact Inbox"
                subtitle="Read portfolio inquiries, organize leads by status, add private notes, and reply directly via email."
                actions={
                    <>
                        {selectedIds.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setBulkConfirmOpen(true)}
                                className="px-4 py-2 rounded-xl bg-red-500/15 border border-red-500/35 text-red-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                            >
                                <Trash2 size={14} /> Delete ({selectedIds.length})
                            </button>
                        )}
                        {stats.unread > 0 && (
                            <button
                                type="button"
                                disabled={isMarkingAll}
                                onClick={() => markAllRead().unwrap().then(() => toast.success('All marked read'))}
                                className="adm-btn-ghost"
                            >
                                <CheckCheck size={15} />
                                <span>Mark All Read</span>
                            </button>
                        )}
                        <button type="button" onClick={exportCSV} className="adm-btn-ghost">
                            <Download size={15} />
                            <span>Export CSV</span>
                        </button>
                    </>
                }
            />

            {/* KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={Inbox} label="Total Inquiries" value={stats.total} />
                <StatCard icon={Mail} label="Unread Messages" value={stats.unread} accentColor="var(--adm-accent)" />
                <StatCard icon={Send} label="Replied" value={stats.replied} accentColor="#10b981" />
                <StatCard icon={Star} label="Starred Leads" value={stats.starred} accentColor="#f59e0b" />
            </div>

            {/* Filter + Search */}
            <div className="adm-card rounded-2xl p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search sender name, email, or message..."
                        className="adm-input !pl-10"
                    />
                </div>
                <div className="flex flex-wrap gap-1.5">
                    {FILTERS.map((f) => {
                        const active = filter === f;
                        return (
                            <button
                                key={f}
                                type="button"
                                onClick={() => setFilter(f)}
                                className="px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer"
                                style={{
                                    background: active ? 'var(--adm-accent)' : 'var(--adm-surface-2)',
                                    borderColor: active ? 'transparent' : 'var(--adm-border)',
                                    color: active ? 'var(--adm-accent-fg)' : 'var(--adm-muted)',
                                }}
                            >
                                {f}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Master-Detail Split CRM */}
            {isLoading ? (
                <div className="adm-card rounded-2xl h-96 animate-pulse" />
            ) : filtered.length === 0 ? (
                <EmptyState
                    icon={Inbox}
                    title="No messages in this view"
                    description="When visitors submit the portfolio contact form, inquiries will appear right here."
                />
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Left Message List */}
                    <div className="lg:col-span-5 adm-card rounded-2xl overflow-hidden divide-y max-h-[680px] overflow-y-auto" style={{ borderColor: 'var(--adm-border)' }}>
                        {filtered.map((msg) => {
                            const isSelected = activeMessage?._id === msg._id;
                            const isChecked = selectedIds.includes(msg._id);
                            const st = msg.status || 'unread';
                            return (
                                <div
                                    key={msg._id}
                                    onClick={() => selectMessage(msg)}
                                    className="p-4 cursor-pointer transition-colors relative"
                                    style={{
                                        background: isSelected ? 'var(--adm-accent-soft)' : 'transparent',
                                        borderColor: 'var(--adm-border)',
                                    }}
                                >
                                    <div className="flex items-start gap-3">
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedIds((p) => (p.includes(msg._id) ? p.filter((x) => x !== msg._id) : [...p, msg._id]));
                                            }}
                                            className="mt-1 opacity-75 hover:opacity-100 cursor-pointer"
                                        >
                                            {isChecked ? <CheckSquare size={15} style={{ color: 'var(--adm-accent)' }} /> : <Square size={15} />}
                                        </button>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="font-bold text-sm truncate flex items-center gap-1.5">
                                                    {st === 'unread' && <span className="w-2 h-2 rounded-full shrink-0" style={{ background: 'var(--adm-accent)' }} />}
                                                    <span className="truncate">{msg.name}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 shrink-0">
                                                    <button type="button" onClick={(e) => handleToggleStar(msg, e)} className="cursor-pointer">
                                                        <Star size={14} className={msg.starred ? 'text-amber-400 fill-amber-400' : 'opacity-40'} />
                                                    </button>
                                                    <StatusBadge tone={statusTone(st)}>{st}</StatusBadge>
                                                </div>
                                            </div>
                                            <div className="text-xs truncate mt-0.5" style={{ color: 'var(--adm-muted)' }}>
                                                {msg.email}
                                            </div>
                                            <p className="text-xs line-clamp-2 mt-1.5 opacity-90" style={{ color: 'var(--adm-ink)' }}>
                                                {msg.message}
                                            </p>
                                            <div className="adm-mono text-[10px] mt-2 flex items-center gap-1" style={{ color: 'var(--adm-muted)' }}>
                                                <Clock size={10} />
                                                <span>{msg.createdAt ? new Date(msg.createdAt).toLocaleString() : 'Recent'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Right Detail & Direct Reply */}
                    {activeMessage && (
                        <div className="lg:col-span-7 adm-card rounded-2xl p-5 sm:p-6 space-y-5">
                            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--adm-border)' }}>
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div
                                        className="w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-lg shrink-0"
                                        style={{ background: 'var(--adm-accent-soft)', color: 'var(--adm-accent)' }}
                                    >
                                        {activeMessage.name?.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                        <h2 className="text-xl font-extrabold truncate">{activeMessage.name}</h2>
                                        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--adm-muted)' }}>
                                            <span className="truncate">{activeMessage.email}</span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    navigator.clipboard?.writeText(activeMessage.email);
                                                    toast.success('Email copied');
                                                }}
                                                className="p-1 rounded hover:bg-white/5 cursor-pointer"
                                                title="Copy Email"
                                            >
                                                <Copy size={12} />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <select
                                        value={activeMessage.status || 'unread'}
                                        onChange={(e) => handleStatusChange(activeMessage, e.target.value)}
                                        className="adm-input !w-auto !py-1.5 text-xs font-semibold"
                                    >
                                        <option value="unread">Unread</option>
                                        <option value="read">Read</option>
                                        <option value="replied">Replied</option>
                                        <option value="archived">Archived</option>
                                    </select>
                                    <button
                                        type="button"
                                        onClick={() => handleStatusChange(activeMessage, 'archived')}
                                        title="Archive"
                                        className="p-2 rounded-xl border cursor-pointer"
                                        style={{ borderColor: 'var(--adm-border)' }}
                                    >
                                        <Archive size={14} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeleteTarget(activeMessage)}
                                        title="Delete"
                                        className="p-2 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 cursor-pointer"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>

                            {/* Original Message */}
                            <div className="space-y-1.5">
                                <div className="adm-mono text-[10.5px] uppercase tracking-wider font-bold" style={{ color: 'var(--adm-muted)' }}>
                                    Inquiry Message
                                </div>
                                <div
                                    className="p-4 rounded-2xl border text-sm leading-relaxed whitespace-pre-wrap"
                                    style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}
                                >
                                    {activeMessage.message}
                                </div>
                            </div>

                            {/* Sent Replies History */}
                            {Array.isArray(activeMessage.replies) && activeMessage.replies.length > 0 && (
                                <div className="space-y-2">
                                    <div className="adm-mono text-[10.5px] uppercase tracking-wider font-bold text-emerald-400">
                                        Reply History ({activeMessage.replies.length})
                                    </div>
                                    <div className="space-y-2 max-h-40 overflow-y-auto">
                                        {activeMessage.replies.map((rep, idx) => (
                                            <div key={idx} className="p-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 text-xs space-y-1">
                                                <div className="flex justify-between font-bold">
                                                    <span>{rep.subject}</span>
                                                    <span className="adm-mono opacity-70">
                                                        {rep.sentAt ? new Date(rep.sentAt).toLocaleDateString() : ''}
                                                    </span>
                                                </div>
                                                <p className="opacity-85 whitespace-pre-wrap">{rep.body}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Direct Email Reply Form */}
                            <form onSubmit={handleSendReply} className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold flex items-center gap-1.5">
                                        <MessageSquare size={14} style={{ color: 'var(--adm-accent)' }} />
                                        Reply Directly via Email
                                    </span>
                                    <div className="flex gap-1.5">
                                        {QUICK_REPLIES.map((qr) => (
                                            <button
                                                key={qr.label}
                                                type="button"
                                                onClick={() => setReplyBody(qr.text)}
                                                className="adm-mono text-[10px] px-2.5 py-1 rounded-full border cursor-pointer hover:border-[var(--adm-accent)]"
                                                style={{ borderColor: 'var(--adm-border)', color: 'var(--adm-muted)' }}
                                            >
                                                + {qr.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <input
                                    value={replySubject}
                                    onChange={(e) => setReplySubject(e.target.value)}
                                    placeholder="Email Subject"
                                    className="adm-input text-xs"
                                />
                                <textarea
                                    rows={4}
                                    value={replyBody}
                                    onChange={(e) => setReplyBody(e.target.value)}
                                    placeholder={`Write a direct email reply to ${activeMessage.name}...`}
                                    className="adm-input"
                                />
                                <div className="flex justify-end">
                                    <button type="submit" disabled={isReplying} className="adm-btn-primary">
                                        <Send size={14} />
                                        <span>{isReplying ? 'Sending...' : 'Send Email Reply'}</span>
                                    </button>
                                </div>
                            </form>

                            {/* Internal Notes */}
                            <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                <label className="block adm-mono text-[10.5px] uppercase tracking-wider font-bold" style={{ color: 'var(--adm-muted)' }}>
                                    Private Admin Notes
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        value={notesDraft}
                                        onChange={(e) => setNotesDraft(e.target.value)}
                                        placeholder="Add follow-up reminder, budget estimate, or status note..."
                                        className="adm-input text-xs flex-1"
                                    />
                                    <button type="button" onClick={handleSaveNotes} className="adm-btn-ghost text-xs shrink-0">
                                        Save Note
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
                loading={isDeleting}
                title="Delete Contact Message"
                message={`Permanently delete the message from ${deleteTarget?.name} (${deleteTarget?.email})?`}
            />

            <ConfirmModal
                open={bulkConfirmOpen}
                onClose={() => setBulkConfirmOpen(false)}
                onConfirm={handleBulkDelete}
                loading={isBulkDeleting}
                title={`Delete ${selectedIds.length} Messages`}
                message="Selected inquiries will be permanently removed from your database."
                confirmText={`Delete ${selectedIds.length}`}
            />
        </div>
    );
};

export default Contact;
