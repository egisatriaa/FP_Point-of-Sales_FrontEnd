'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
    Loader2,
    CheckCircle,
    XCircle,
    Clock,
    Printer,
    Download,
} from 'lucide-react';
import { useReceiptPrint } from '@/hooks/useReceiptPrint';
import PrintableReceipt from '@/components/receipt/PrintableReceipt';
import checkoutService from '@/services/checkoutService';

export default function ReceiptPage() {
    const params = useParams();
    const router = useRouter();
    const { code } = params;

    const [loading, setLoading] = useState(true);
    const [transaction, setTransaction] = useState(null);
    const [error, setError] = useState(null);
    const [downloading, setDownloading] = useState(false);

    // Print Hook
    const { handlePrint, isPrinting, printError, printInfo } =
        useReceiptPrint(transaction);

    useEffect(() => {
        if (code) {
            fetchTransaction();
        }
    }, [code]);

    const fetchTransaction = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/api/receipt/${code}`);

            // Handle various backend response structures
            const txData = response.data.data || response.data;
            setTransaction(txData);
        } catch (err) {
            console.error('Failed to fetch transaction:', err);
            setError('Gagal memuat data transaksi.');
        } finally {
            setLoading(false);
        }
    };

    const handleBackToCashier = () => {
        router.push('/cashier');
    };

    const handleDownloadPDF = async () => {
        if (!transaction) return;
        setDownloading(true);
        try {
            // Use Public Download Endpoint (By Code)
            const trxCode = transaction.transaction_code || code;
            await checkoutService.downloadPublicReceipt(trxCode);
        } catch (err) {
            console.error('Download failed', err);
            alert('Gagal mengunduh PDF.');
        } finally {
            setDownloading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-screen gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                <p>Memuat Resi...</p>
            </div>
        );
    }

    if (error || !transaction) {
        return (
            <div className="flex flex-col items-center justify-center h-screen gap-4 text-red-500">
                <XCircle className="w-12 h-12" />
                <p className="text-lg font-bold">
                    {error || 'Transaksi tidak ditemukan'}
                </p>
                <Button onClick={handleBackToCashier}>Kembali ke Kasir</Button>
            </div>
        );
    }

    // Normalizing data fields (Backend inconsistency handling)
    const rawStatus =
        transaction.payment_status || transaction.status || 'pending';
    const status = rawStatus.toLowerCase();
    const total = transaction.grand_total || transaction.total_amount || 0;
    const method = transaction.payment_method || '-';
    const trxCode = transaction.transaction_code || code;

    const isSuccess = ['paid', 'success', 'completed', 'settlement'].includes(
        status,
    );
    const isPending = ['pending', 'waiting'].includes(status);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
            {/* Screen UI - Hidden on Print */}
            <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-6 text-center space-y-6 no-print">
                {/* Status Icon */}
                <div className="flex justify-center">
                    {isSuccess ? (
                        <CheckCircle className="w-20 h-20 text-green-500" />
                    ) : isPending ? (
                        <Clock className="w-20 h-20 text-orange-500" />
                    ) : (
                        <XCircle className="w-20 h-20 text-red-500" />
                    )}
                </div>

                <div className="space-y-2">
                    <h1 className="text-2xl font-bold text-gray-900">
                        {isSuccess
                            ? 'Pembayaran Berhasil'
                            : isPending
                              ? 'Menunggu Pembayaran'
                              : 'Pembayaran Gagal'}
                    </h1>
                    <p className="text-gray-500 font-mono text-sm">
                        #{trxCode}
                    </p>
                </div>

                <div className="border-t border-b py-4 space-y-2">
                    <div className="flex justify-between">
                        <span className="text-gray-600">Total Pembayaran</span>
                        <span className="font-bold">
                            Rp {parseInt(total).toLocaleString('id-ID')}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-600">Metode</span>
                        <span className="capitalize">{method}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-600">Status</span>
                        <span
                            className={`capitalize font-semibold ${
                                isSuccess
                                    ? 'text-green-600'
                                    : isPending
                                      ? 'text-orange-600'
                                      : 'text-red-600'
                            }`}
                        >
                            {status}
                        </span>
                    </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3">
                    <Button
                        variant="outline"
                        onClick={handlePrint}
                        disabled={isPrinting || !isSuccess}
                        className="gap-2"
                    >
                        {isPrinting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Printer className="w-4 h-4" />
                        )}
                        Print Struk
                    </Button>
                    <Button
                        variant="outline"
                        onClick={handleDownloadPDF}
                        disabled={downloading || !isSuccess}
                        className="gap-2"
                    >
                        {downloading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Download className="w-4 h-4" />
                        )}
                        PDF
                    </Button>
                </div>

                {/* Feedback */}
                {printError && (
                    <p className="text-xs text-red-500">{printError}</p>
                )}
                {printInfo && (
                    <p className="text-xs text-blue-500">{printInfo}</p>
                )}

                <Button
                    className="w-full mt-4"
                    variant="ghost"
                    onClick={handleBackToCashier}
                >
                    Kembali ke Kasir
                </Button>
            </div>

            {/* Printable Receipt - Visible ONLY on Print */}
            <div className="hidden print:block">
                <PrintableReceipt transaction={transaction} />
            </div>
        </div>
    );
}
