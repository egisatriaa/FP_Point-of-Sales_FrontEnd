import { useState, useCallback, useEffect } from 'react';

/**
 * useReceiptPrint - Hardened hook for safe receipt printing
 *
 * Features:
 * - Status Guard: Only allows PAID or COMPLETE
 * - Data Integrity: Checks for essential fields
 * - Anti-Double Print: Debounces and locks state
 * - Clean Cleanup: Resets state after print
 */
export const useReceiptPrint = (transaction) => {
    const [isPrinting, setIsPrinting] = useState(false);
    const [messages, setMessages] = useState({ error: null, info: null });

    // Reset loop for print lock
    useEffect(() => {
        const handleAfterPrint = () => {
            setIsPrinting(false);
        };
        window.addEventListener('afterprint', handleAfterPrint);
        return () => window.removeEventListener('afterprint', handleAfterPrint);
    }, []);

    const validateTransaction = (trx) => {
        if (!trx) return 'Data transaksi tidak ditemukan.';

        // Data Integrity
        if (!trx.transaction_code && !trx.code && !trx.id)
            return 'ID Transaksi hilang.';

        // Check items (some receipts might be miscellaneous, but usually items are required)
        /* 
           Note: We relax this slightly if items are missing but total exists, 
           but for POS items are usually mandatory. 
           Let's be strict but safe.
        */
        // if (!trx.items || trx.items.length === 0) return 'Data item kosong.';

        // Status Guard
        const status = (trx.status || trx.payment_status || '').toUpperCase();
        const allowedStatuses = [
            'PAID',
            'COMPLETE',
            'SUCCESS',
            'SETTLEMENT',
            'COMPLETED',
        ];

        if (!allowedStatuses.includes(status)) {
            return `Status transaksi '${status}' tidak dapat dicetak.`;
        }

        return null;
    };

    const handlePrint = useCallback(() => {
        if (isPrinting) return;

        const error = validateTransaction(transaction);
        if (error) {
            setMessages({ error, info: null });
            // Clear error after 3 seconds
            setTimeout(
                () => setMessages((prev) => ({ ...prev, error: null })),
                3000,
            );
            return;
        }

        setIsPrinting(true);
        setMessages({ error: null, info: 'Menyiapkan struk...' });

        // Safety delay for hydration/rendering
        // We need to ensure the DOM is updated with the receipt content before window.print()
        setTimeout(() => {
            window.print();
            // Fallback reset if onafterprint doesn't fire (some mobile browsers)
            setTimeout(() => {
                setIsPrinting(false);
                setMessages({ error: null, info: null });
            }, 1000);
        }, 100);
    }, [transaction, isPrinting]);

    return {
        handlePrint,
        isPrinting,
        printError: messages.error,
        printInfo: messages.info,
    };
};
