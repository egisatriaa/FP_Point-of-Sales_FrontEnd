'use client';

import { useToast } from '@/hooks/use-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useEffect, useState } from 'react';

export function Toaster() {
    const { toasts, dismiss } = useToast();
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) return null;

    return (
        <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm pointer-events-none p-4 sm:p-0">
            <AnimatePresence mode="popLayout">
                {toasts.map((toast) => (
                    <motion.div
                        key={toast.id}
                        layout
                        initial={{ opacity: 0, y: -20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{
                            opacity: 0,
                            scale: 0.9,
                            transition: { duration: 0.2 },
                        }}
                        className={`
                            pointer-events-auto relative flex w-full items-start gap-4 overflow-hidden rounded-md border p-4 shadow-lg transition-all
                            ${
                                toast.variant === 'destructive'
                                    ? 'bg-destructive text-destructive-foreground border-destructive/50'
                                    : 'bg-background text-foreground border-border'
                            }
                        `}
                    >
                        <div className="flex-1 grid gap-1">
                            {toast.title && (
                                <div className="text-sm font-semibold flex items-center gap-2">
                                    {toast.variant === 'destructive' && (
                                        <AlertCircle className="h-4 w-4" />
                                    )}
                                    {toast.variant === 'success' && (
                                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                                    )}
                                    {toast.variant === 'default' && (
                                        <Info className="h-4 w-4 text-blue-500" />
                                    )}
                                    {toast.title}
                                </div>
                            )}
                            {toast.description && (
                                <div className="text-sm opacity-90">
                                    {toast.description}
                                </div>
                            )}
                        </div>
                        <button
                            onClick={() => dismiss(toast.id)}
                            className={`absolute right-2 top-2 rounded-md p-1 opacity-50 hover:opacity-100 transition-opacity focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100 ${
                                toast.variant === 'destructive'
                                    ? 'text-red-50 hover:text-red-50 hover:bg-red-500/20'
                                    : 'text-foreground/50 hover:text-foreground hover:bg-foreground/10'
                            }`}
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
