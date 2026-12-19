// eslint-disable-next-line no-unused-vars
import React, { useState } from 'react';
import {
    Mail,
    Send,
    FileCode2,
    History,
    Plus,
    Trash2,
    CheckCircle2,
    AlertCircle,
    Users,
    X,
    Pencil,
} from 'lucide-react';
import { toast } from 'sonner';
import {
    useAddEmailTemplateMutation,
    useDeleteEmailLogMutation,
    useDeleteEmailTemplateMutation,
    useGetEmailConfigStatusQuery,
    useGetEmailLogsQuery,
    useGetEmailTemplatesQuery,
    useSendStudioEmailMutation,
    useUpdateEmailTemplateMutation,
} from '../../redux/api/adminExtendedApi';
import { useGetAllMessagesQuery } from '../../redux/api/contactApi';
import { AdminPageHeader, EmptyState, StatCard, StatusBadge } from './components/AdminPrimitives';
import ConfirmModal from './components/ConfirmModal';

const Emails = () => {
    const [tab, setTab] = useState('compose');
    const { data: configStatus } = useGetEmailConfigStatusQuery();
    const { data: logs = [], isLoading: logsLoading } = useGetEmailLogsQuery();
    const { data: templates = [] } = useGetEmailTemplatesQuery();
    const { data: contacts = [] } = useGetAllMessagesQuery();

    const [sendEmail, { isLoading: isSending }] = useSendStudioEmailMutation();
    const [deleteLog] = useDeleteEmailLogMutation();
    const [addTemplate, { isLoading: isAddingTpl }] = useAddEmailTemplateMutation();
    const [updateTemplate, { isLoading: isUpdatingTpl }] = useUpdateEmailTemplateMutation();
    const [deleteTemplate] = useDeleteEmailTemplateMutation();

    const [compose, setCompose] = useState({
        to: '',
        subject: '',
        body: '',
        templateName: 'Custom',
        isHtml: false,
    });

    const [tplModalOpen, setTplModalOpen] = useState(false);
    const [editingTpl, setEditingTpl] = useState(null);
    const [tplForm, setTplForm] = useState({ name: '', subject: '', category: 'General', body: '' });
    const [deleteTarget, setDeleteTarget] = useState(null);

    const uniqueContacts = contacts.filter(
        (c, i, arr) => c.email && arr.findIndex((x) => x.email === c.email) === i
    );

    const applyTemplate = (tpl) => {
        setCompose((p) => ({
            ...p,
            subject: tpl.subject,
            body: tpl.body,
            templateName: tpl.name,
        }));
        setTab('compose');
        toast.success(`Loaded template "${tpl.name}"`);
    };

    const appendRecipient = (email) => {
        const list = compose.to.split(',').map((s) => s.trim()).filter(Boolean);
        if (!list.includes(email)) {
            setCompose((p) => ({ ...p, to: [...list, email].join(', ') }));
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!compose.to.trim() || !compose.subject.trim() || !compose.body.trim()) {
            toast.error('Recipient, subject, and message body are required.');
            return;
        }
        try {
            const res = await sendEmail(compose).unwrap();
            toast.success(res.message || 'Email dispatched!');
            setCompose({ to: '', subject: '', body: '', templateName: 'Custom', isHtml: false });
        } catch (err) {
            toast.error(err?.data?.message || 'Failed to send email.');
        }
    };

    const openAddTpl = () => {
        setEditingTpl(null);
        setTplForm({ name: '', subject: '', category: 'General', body: '' });
        setTplModalOpen(true);
    };

    const openEditTpl = (t) => {
        setEditingTpl(t);
        setTplForm({ name: t.name, subject: t.subject, category: t.category || 'General', body: t.body });
        setTplModalOpen(true);
    };

    const handleSaveTpl = async (e) => {
        e.preventDefault();
        if (!tplForm.name.trim() || !tplForm.subject.trim() || !tplForm.body.trim()) {
            toast.error('All template fields are required.');
            return;
        }
        try {
            if (editingTpl) {
                await updateTemplate({ id: editingTpl._id, ...tplForm }).unwrap();
                toast.success('Template updated!');
            } else {
                await addTemplate(tplForm).unwrap();
                toast.success('Template created!');
            }
            setTplModalOpen(false);
        } catch {
            toast.error('Failed to save template.');
        }
    };

    return (
        <div className="space-y-6">
            <AdminPageHeader
                eyebrow="Outreach & Communication"
                title="Email Studio"
                subtitle="Send formatted emails directly via Nodemailer SMTP, manage reusable templates, and review delivery logs."
                actions={
                    <div className="flex items-center gap-2">
                        <StatusBadge tone={configStatus?.configured ? 'success' : 'warning'}>
                            {configStatus?.configured ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                            {configStatus?.configured ? `SMTP: ${configStatus.senderEmail}` : 'SMTP Env Missing'}
                        </StatusBadge>
                    </div>
                }
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={Send} label="Emails Sent" value={logs.filter((l) => l.status === 'sent').length} />
                <StatCard icon={AlertCircle} label="Failed" value={logs.filter((l) => l.status === 'failed').length} accentColor="#ef4444" />
                <StatCard icon={FileCode2} label="Saved Templates" value={templates.length} accentColor="#38bdf8" />
                <StatCard icon={Users} label="Lead Contacts" value={uniqueContacts.length} accentColor="#10b981" />
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
                {[
                    { id: 'compose', label: 'Compose Email', icon: Send },
                    { id: 'templates', label: `Templates (${templates.length})`, icon: FileCode2 },
                    { id: 'logs', label: `Sent Logs (${logs.length})`, icon: History },
                ].map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setTab(item.id)}
                            className="px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer"
                            style={{
                                background: active ? 'var(--adm-accent)' : 'var(--adm-surface)',
                                borderColor: active ? 'transparent' : 'var(--adm-border)',
                                color: active ? 'var(--adm-accent-fg)' : 'var(--adm-ink)',
                            }}
                        >
                            <Icon size={14} />
                            <span>{item.label}</span>
                        </button>
                    );
                })}
            </div>

            {tab === 'compose' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <form onSubmit={handleSend} className="lg:col-span-8 adm-card rounded-2xl p-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-lg font-extrabold flex items-center gap-2">
                                <Mail size={17} style={{ color: 'var(--adm-accent)' }} /> New Dispatch
                            </h2>
                            {configStatus?.senderEmail && configStatus.senderEmail !== 'Not configured' && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        setCompose((p) => ({
                                            ...p,
                                            to: configStatus.senderEmail,
                                            subject: 'Portfolio Email Studio — Test Delivery',
                                            body: 'Hello Bhagwan,\n\nYour Portfolio Admin Email Studio SMTP dispatch is working cleanly!',
                                        }))
                                    }
                                    className="adm-btn-ghost !py-1 text-xs"
                                >
                                    Prefill Self-Test
                                </button>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold mb-1.5">To (comma-separated for multiple) *</label>
                            <input
                                value={compose.to}
                                onChange={(e) => setCompose((p) => ({ ...p, to: e.target.value }))}
                                placeholder="client@company.com, recruiter@domain.com"
                                className="adm-input"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold mb-1.5">Subject *</label>
                            <input
                                value={compose.subject}
                                onChange={(e) => setCompose((p) => ({ ...p, subject: e.target.value }))}
                                placeholder="Subject line..."
                                className="adm-input"
                                required
                            />
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="text-xs font-semibold">Message Body *</label>
                                <label className="flex items-center gap-1.5 text-xs cursor-pointer" style={{ color: 'var(--adm-muted)' }}>
                                    <input
                                        type="checkbox"
                                        checked={compose.isHtml}
                                        onChange={(e) => setCompose((p) => ({ ...p, isHtml: e.target.checked }))}
                                        className="accent-[var(--adm-accent)]"
                                    />
                                    Raw HTML Mode
                                </label>
                            </div>
                            <textarea
                                rows={8}
                                value={compose.body}
                                onChange={(e) => setCompose((p) => ({ ...p, body: e.target.value }))}
                                placeholder="Write your message here (automatically styled in your portfolio studio card unless Raw HTML is checked)..."
                                className="adm-input"
                                required
                            />
                        </div>

                        <div className="flex justify-end">
                            <button type="submit" disabled={isSending} className="adm-btn-primary">
                                <Send size={15} />
                                <span>{isSending ? 'Dispatching...' : 'Send Email'}</span>
                            </button>
                        </div>
                    </form>

                    {/* Side Helper: Quick Pick Contacts + Quick Templates */}
                    <div className="lg:col-span-4 space-y-5">
                        <div className="adm-card rounded-2xl p-5 space-y-3">
                            <h3 className="text-sm font-extrabold flex items-center gap-2">
                                <Users size={15} style={{ color: 'var(--adm-accent)' }} /> Pick From Contact Leads
                            </h3>
                            <div className="max-h-48 overflow-y-auto space-y-1.5">
                                {uniqueContacts.length === 0 ? (
                                    <p className="text-xs" style={{ color: 'var(--adm-muted)' }}>No contact leads yet.</p>
                                ) : (
                                    uniqueContacts.map((c) => (
                                        <button
                                            key={c._id}
                                            type="button"
                                            onClick={() => appendRecipient(c.email)}
                                            className="w-full p-2.5 rounded-xl border text-left hover:border-[var(--adm-accent)] transition-colors cursor-pointer"
                                            style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}
                                        >
                                            <div className="text-xs font-bold truncate">{c.name}</div>
                                            <div className="adm-mono text-[10.5px] truncate" style={{ color: 'var(--adm-muted)' }}>{c.email}</div>
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="adm-card rounded-2xl p-5 space-y-3">
                            <h3 className="text-sm font-extrabold flex items-center gap-2">
                                <FileCode2 size={15} style={{ color: 'var(--adm-accent)' }} /> Quick Load Template
                            </h3>
                            <div className="space-y-2">
                                {templates.map((t) => (
                                    <button
                                        key={t._id}
                                        type="button"
                                        onClick={() => applyTemplate(t)}
                                        className="w-full p-2.5 rounded-xl border text-left hover:border-[var(--adm-accent)] cursor-pointer"
                                        style={{ background: 'var(--adm-surface-2)', borderColor: 'var(--adm-border)' }}
                                    >
                                        <div className="text-xs font-bold">{t.name}</div>
                                        <div className="text-[11px] truncate" style={{ color: 'var(--adm-muted)' }}>{t.subject}</div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {tab === 'templates' && (
                <div className="space-y-4">
                    <div className="flex justify-end">
                        <button type="button" onClick={openAddTpl} className="adm-btn-primary">
                            <Plus size={15} /> Create Template
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {templates.map((tpl) => (
                            <div key={tpl._id} className="adm-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
                                <div className="space-y-2">
                                    <StatusBadge tone="accent">{tpl.category || 'General'}</StatusBadge>
                                    <h3 className="text-base font-extrabold">{tpl.name}</h3>
                                    <div className="text-xs font-semibold" style={{ color: 'var(--adm-muted)' }}>{tpl.subject}</div>
                                    <p className="text-xs line-clamp-3 whitespace-pre-wrap" style={{ color: 'var(--adm-muted)' }}>{tpl.body}</p>
                                </div>
                                <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--adm-border)' }}>
                                    <button type="button" onClick={() => applyTemplate(tpl)} className="text-xs font-bold cursor-pointer" style={{ color: 'var(--adm-accent)' }}>
                                        Use Template →
                                    </button>
                                    <div className="flex gap-1.5">
                                        <button type="button" onClick={() => openEditTpl(tpl)} className="p-1.5 rounded-lg border cursor-pointer" style={{ borderColor: 'var(--adm-border)' }}>
                                            <Pencil size={13} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeleteTarget({ type: 'template', item: tpl })}
                                            className="p-1.5 rounded-lg border border-red-500/30 text-red-400 cursor-pointer"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'logs' && (
                logsLoading ? (
                    <div className="adm-card rounded-2xl h-64 animate-pulse" />
                ) : logs.length === 0 ? (
                    <EmptyState icon={History} title="No emails sent yet" description="Emails sent from Email Studio or Contact Replies will be logged here." />
                ) : (
                    <div className="adm-card rounded-2xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b adm-mono text-[11px] uppercase tracking-wider" style={{ borderColor: 'var(--adm-border)', background: 'var(--adm-surface-2)', color: 'var(--adm-muted)' }}>
                                    <tr>
                                        <th className="px-5 py-3.5">Recipient</th>
                                        <th className="px-5 py-3.5">Subject</th>
                                        <th className="px-5 py-3.5">Template</th>
                                        <th className="px-5 py-3.5">Status</th>
                                        <th className="px-5 py-3.5">Sent At</th>
                                        <th className="px-5 py-3.5 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y" style={{ borderColor: 'var(--adm-border)' }}>
                                    {logs.map((log) => (
                                        <tr key={log._id} className="hover:bg-white/[0.02]">
                                            <td className="px-5 py-3.5 font-semibold text-xs">{log.to}</td>
                                            <td className="px-5 py-3.5 text-xs">{log.subject}</td>
                                            <td className="px-5 py-3.5 text-xs" style={{ color: 'var(--adm-muted)' }}>{log.templateName}</td>
                                            <td className="px-5 py-3.5">
                                                <StatusBadge tone={log.status === 'sent' ? 'success' : 'danger'}>{log.status}</StatusBadge>
                                            </td>
                                            <td className="px-5 py-3.5 adm-mono text-[11px]" style={{ color: 'var(--adm-muted)' }}>
                                                {new Date(log.createdAt).toLocaleString()}
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => deleteLog(log._id).unwrap().then(() => toast.success('Log deleted'))}
                                                    className="p-1.5 rounded-lg border border-red-500/30 text-red-400 cursor-pointer"
                                                >
                                                    <Trash2 size={13} />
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
                            <h2 className="text-xl font-extrabold">{editingTpl ? 'Edit Template' : 'New Email Template'}</h2>
                            <button type="button" onClick={() => setTplModalOpen(false)} className="p-2 cursor-pointer"><X size={18} /></button>
                        </div>
                        <form onSubmit={handleSaveTpl} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <input value={tplForm.name} onChange={(e) => setTplForm((p) => ({ ...p, name: e.target.value }))} placeholder="Template Name *" className="adm-input" required />
                                <input value={tplForm.category} onChange={(e) => setTplForm((p) => ({ ...p, category: e.target.value }))} placeholder="Category" className="adm-input" />
                            </div>
                            <input value={tplForm.subject} onChange={(e) => setTplForm((p) => ({ ...p, subject: e.target.value }))} placeholder="Default Subject *" className="adm-input" required />
                            <textarea rows={6} value={tplForm.body} onChange={(e) => setTplForm((p) => ({ ...p, body: e.target.value }))} placeholder="Template message..." className="adm-input" required />
                            <div className="flex justify-end gap-3 pt-2">
                                <button type="button" onClick={() => setTplModalOpen(false)} className="adm-btn-ghost">Cancel</button>
                                <button type="submit" disabled={isAddingTpl || isUpdatingTpl} className="adm-btn-primary">Save Template</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    deleteTemplate(deleteTarget.item._id).unwrap().then(() => {
                        toast.success('Template deleted');
                        setDeleteTarget(null);
                    });
                }}
                title="Delete Email Template"
                message={`Delete template "${deleteTarget?.item?.name}"?`}
            />
        </div>
    );
};

export default Emails;
