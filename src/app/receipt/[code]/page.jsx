'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function ReceiptPage() {
    const params = useParams();
    const router = useRouter();
    const { code } = params;

    const [loading, setLoading] = useState(true);
    const [transaction, setTransaction] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (code) {
            fetchTransaction();
        }
    }, [code]);

    const fetchTransaction = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/api/receipt/${code}`);
            console.log('Receipt Data:', response.data); // Debugging

            // Handle various backend response structures (wrapped in data or direct)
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

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-screen gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                <p>Memverifikasi Pembayaran...</p>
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
            <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-6 text-center space-y-6">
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

                <div className="space-y-3">
                    <Button className="w-full" onClick={handleBackToCashier}>
                        Kembali ke Kasir
                    </Button>
                    {/* Add Print Button if needed later */}
                </div>
            </div>
        </div>
    );
}
