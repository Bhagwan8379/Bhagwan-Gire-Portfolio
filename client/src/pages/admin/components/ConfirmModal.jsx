/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

const ConfirmModal = ({
    open,
    onClose,
    onConfirm,
    title = 'Confirm Action',
    message = 'Are you sure you want to proceed? This action cannot be undone.',
    confirmText = 'Delete',
    loading = false,
}) => {
    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.94, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 8 }}
                        onClick={(e) => e.stopPropagation()}
                        className="adm-card-solid w-full max-w-md rounded-2xl p-6 space-y-4 relative"
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            className="absolute top-4 right-4 p-1.5 rounded-lg opacity-70 hover:opacity-100 cursor-pointer"
                        >
                            <X size={16} />
                        </button>

                        <div className="flex items-start gap-3.5">
                            <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 text-red-500 flex items-center justify-center shrink-0">
                                <AlertTriangle size={20} />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-lg font-bold" style={{ color: 'var(--adm-ink)' }}>
                                    {title}
                                </h3>
                                <p className="text-sm leading-relaxed" style={{ color: 'var(--adm-muted)' }}>
                                    {message}
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2.5 pt-2">
                            <button type="button" onClick={onClose} className="adm-btn-ghost">
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={loading}
                                onClick={onConfirm}
                                className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold transition-colors cursor-pointer disabled:opacity-50"
                            >
                                {loading ? 'Processing...' : confirmText}
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default ConfirmModal;
