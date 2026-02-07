import { useRef, useState, useEffect } from 'react';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Printer, Search, Eye, X, Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { useTransactions } from '@/hooks/useTransactions';

export default function ReceiptsView() {
    const {
        transactions,
        meta, // Add meta
        loading,
        setFilterValue,
        filters,
        setPage, // Add setPage
        reload,
        fetchTransactionDetail,
    } = useTransactions();

    const [selectedReceipt, setSelectedReceipt] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [detailLoading, setDetailLoading] = useState(false);

    // Initial Fetch
    useEffect(() => {
        reload();
    }, [reload]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
        }).format(amount);
    };

    const handleRowClick = async (receipt) => {
        setSelectedReceipt(receipt); // Set basic info first
        setDetailLoading(true);
        setIsModalOpen(true);

        try {
            // Priority: transaction_code -> transaction_id -> id
            const identifier =
                receipt.transaction_code ||
                receipt.transaction_id ||
                receipt.id;
            const detail = await fetchTransactionDetail(identifier);
            if (detail) {
                setSelectedReceipt(detail); // Update with full detail
            }
        } catch (err) {
            console.error('Failed to fetch detail', err);
        } finally {
            setDetailLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="h-full p-6 overflow-y-auto bg-muted/40">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold">Receipts</h2>
                    <p className="text-muted-foreground text-sm">
                        Cetak ulang struk transaksi
                    </p>
                </div>
                <div className="relative w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Cari No. Resi..."
                        className="pl-9 bg-white"
                        value={filters.search || ''}
                        onChange={(e) =>
                            setFilterValue('search', e.target.value)
                        }
                    />
                </div>
            </div>

            <Card>
                <CardHeader className="border-b px-6 py-4 flex flex-row items-center justify-between">
                    <CardTitle>Receipt History</CardTitle>
                    {loading && (
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    )}
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-muted/50 text-muted-foreground font-medium border-b sticky top-0 z-10">
                                <tr>
                                    <th className="px-6 py-3">Code</th>
                                    <th className="px-6 py-3">Date</th>
                                    <th className="px-6 py-3">Total</th>
                                    <th className="px-6 py-3 text-right">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y relative">
                                {loading && transactions.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="4"
                                            className="p-8 text-center text-muted-foreground"
                                        >
                                            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                                            Memuat data...
                                        </td>
                                    </tr>
                                ) : transactions.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="4"
                                            className="p-8 text-center text-muted-foreground"
                                        >
                                            Tidak ada transaksi ditemukan.
                                        </td>
                                    </tr>
                                ) : (
                                    transactions.map((receipt) => (
                                        <tr
                                            key={
                                                receipt.id ||
                                                receipt.transaction_code
                                            }
                                            className="hover:bg-muted/30 transition-colors cursor-pointer"
                                            onClick={() =>
                                                handleRowClick(receipt)
                                            }
                                        >
                                            <td className="px-6 py-4 font-medium font-mono">
                                                {receipt.transaction_code ||
                                                    receipt.code}
                                            </td>
                                            <td className="px-6 py-4">
                                                {receipt.created_at ||
                                                    receipt.transaction_date ||
                                                    receipt.date}
                                            </td>
                                            <td className="px-6 py-4 font-semibold">
                                                {formatCurrency(
                                                    receipt.total_amount || 0,
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
                <CardFooter className="flex items-center justify-between border-t px-6 py-4">
                    <div className="text-xs text-muted-foreground">
                        Menampilkan {meta.from}-{meta.to} dari {meta.total}{' '}
                        transaksi
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                setPage(Math.max(1, meta.current_page - 1))
                            }
                            disabled={meta.current_page === 1 || loading}
                        >
                            Sebelumnya
                        </Button>
                        <div className="flex items-center gap-1">
                            {Array.from(
                                { length: meta.last_page },
                                (_, i) => i + 1,
                            )
                                .filter(
                                    (page) =>
                                        page === 1 ||
                                        page === meta.last_page ||
                                        (page >= meta.current_page - 1 &&
                                            page <= meta.current_page + 1),
                                )
                                .map((page, index, array) => {
                                    // Add ellipsis Logic
                                    if (
                                        index > 0 &&
                                        page !== array[index - 1] + 1
                                    ) {
                                        return (
                                            <span
                                                key={`ellipsis-${index}`}
                                                className="text-xs text-muted-foreground px-1"
                                            >
                                                ...
                                            </span>
                                        );
                                    }

                                    return (
                                        <Button
                                            key={page}
                                            variant={
                                                meta.current_page === page
                                                    ? 'default'
                                                    : 'ghost'
                                            }
                                            size="sm"
                                            onClick={() => setPage(page)}
                                            disabled={loading}
                                            className="h-8 w-8 p-0"
                                        >
                                            {page}
                                        </Button>
                                    );
                                })}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                setPage(
                                    Math.min(
                                        meta.last_page,
                                        meta.current_page + 1,
                                    ),
                                )
                            }
                            disabled={
                                meta.current_page === meta.last_page || loading
                            }
                        >
                            Selanjutnya
                        </Button>
                    </div>
                </CardFooter>
            </Card>

            {/* CUSTOM MODAL OVERLAY */}
            {isModalOpen && selectedReceipt && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-md bg-white rounded-xl shadow-xl max-h-[90vh] flex flex-col overflow-hidden">
                        {/* HEADER */}
                        <div className="flex justify-between items-center p-4 border-b shrink-0 bg-white z-10">
                            <h3 className="font-semibold text-lg">
                                Receipt Preview
                            </h3>
                            <div className="flex gap-2">
                                <Button
                                    onClick={handlePrint}
                                    variant="outline"
                                    size="sm"
                                    className="gap-2 h-8"
                                    disabled={detailLoading}
                                >
                                    <Printer className="w-4 h-4" />
                                    Print
                                </Button>
                                <Button
                                    onClick={() => setIsModalOpen(false)}
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                >
                                    <X className="w-5 h-5" />
                                </Button>
                            </div>
                        </div>

                        {/* SCROLLABLE CONTENT */}
                        <div className="overflow-y-auto p-0 scroll-smooth bg-gray-50/50">
                            {detailLoading ? (
                                <div className="flex flex-col items-center justify-center py-20">
                                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-2" />
                                    <p className="text-sm text-muted-foreground">
                                        Memuat detail struk...
                                    </p>
                                </div>
                            ) : (
                                <div className="p-4 md:p-6 flex justify-center">
                                    <div
                                        id="receipt-content"
                                        className="print:shadow-none print:w-full print:absolute print:top-0 print:left-0 bg-white shadow-sm border rounded-lg overflow-hidden w-full max-w-[380px]"
                                    >
                                        <div className="border-t-4 border-t-primary">
                                            <CardHeader className="text-center pb-2 pt-4 px-4">
                                                <CardTitle className="text-xl font-bold uppercase tracking-wider">
                                                    POS Cafe
                                                </CardTitle>
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    Jl. Coffee No. 123, Jakarta
                                                    <br />
                                                    Tel: (021) 555-0123
                                                </p>
                                            </CardHeader>

                                            <CardContent className="space-y-4 px-4 pb-4">
                                                {/* Transaction Info */}
                                                <div className="text-[10px] text-center space-y-0.5 text-muted-foreground pb-3 border-b border-dashed">
                                                    <p>
                                                        {selectedReceipt.created_at ||
                                                            selectedReceipt.transaction_date}
                                                    </p>
                                                    <p>
                                                        Code:{' '}
                                                        {
                                                            selectedReceipt.transaction_code
                                                        }
                                                    </p>
                                                    <p>
                                                        Cashier:{' '}
                                                        {selectedReceipt.cashier_name ||
                                                            selectedReceipt.cashier ||
                                                            'Unknown'}
                                                    </p>
                                                </div>

                                                {/* Items */}
                                                <div className="space-y-2 text-xs">
                                                    {selectedReceipt.items?.map(
                                                        (item, index) => {
                                                            const qty = Number(
                                                                item.qty ||
                                                                    item.quantity ||
                                                                    0,
                                                            );
                                                            const price =
                                                                Number(
                                                                    item.price ||
                                                                        0,
                                                                );
                                                            const subtotal =
                                                                qty * price;

                                                            return (
                                                                <div
                                                                    key={index}
                                                                    className="flex justify-between items-start"
                                                                >
                                                                    <div className="flex-1 pr-2">
                                                                        <p className="font-medium">
                                                                            {item.product_name ||
                                                                                item.name}
                                                                        </p>
                                                                        <p className="text-[10px] text-muted-foreground">
                                                                            {
                                                                                qty
                                                                            }{' '}
                                                                            x{' '}
                                                                            {formatCurrency(
                                                                                price,
                                                                            )}
                                                                        </p>
                                                                    </div>
                                                                    <span className="font-medium whitespace-nowrap">
                                                                        {formatCurrency(
                                                                            subtotal,
                                                                        )}
                                                                    </span>
                                                                </div>
                                                            );
                                                        },
                                                    ) || (
                                                        <p className="text-center italic text-muted-foreground">
                                                            Detail item tidak
                                                            tersedia
                                                        </p>
                                                    )}
                                                </div>

                                                <Separator className="my-2 border-dashed" />

                                                {/* Totals */}
                                                <div className="space-y-1 text-xs">
                                                    <div className="flex justify-between font-bold text-sm">
                                                        <span>Total</span>
                                                        <span>
                                                            {formatCurrency(
                                                                selectedReceipt.total_amount ||
                                                                    0,
                                                            )}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between text-muted-foreground">
                                                        <span>Metode</span>
                                                        <span className="capitalize">
                                                            {selectedReceipt.payment_method ||
                                                                '-'}
                                                        </span>
                                                    </div>
                                                    {selectedReceipt.cash_amount >
                                                        0 && (
                                                        <>
                                                            <div className="flex justify-between text-muted-foreground">
                                                                <span>
                                                                    Tunai
                                                                </span>
                                                                <span>
                                                                    {formatCurrency(
                                                                        selectedReceipt.cash_amount,
                                                                    )}
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between text-green-600 font-medium">
                                                                <span>
                                                                    Kembalian
                                                                </span>
                                                                <span>
                                                                    {formatCurrency(
                                                                        selectedReceipt.change_amount,
                                                                    )}
                                                                </span>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            </CardContent>

                                            <CardFooter className="flex flex-col items-center gap-1 pt-0 pb-4 text-center px-4">
                                                <div className="space-y-0.5">
                                                    <p className="text-[10px] text-muted-foreground">
                                                        Terima kasih atas
                                                        kunjungan Anda!
                                                    </p>
                                                    <p className="text-[10px] text-muted-foreground">
                                                        Simpan struk ini sebagai
                                                        bukti pembayaran.
                                                    </p>
                                                </div>
                                                <div className="mt-3 pt-3 border-t border-dashed w-full text-center">
                                                    <Printer className="w-3 h-3 mx-auto text-muted-foreground opacity-50" />
                                                </div>
                                            </CardFooter>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Print Styles */}
            <style jsx global>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    /* Ensure modal container doesn't block */
                    .fixed {
                        position: static;
                        overflow: visible;
                        display: block;
                        background: white;
                    }
                    #receipt-content,
                    #receipt-content * {
                        visibility: visible;
                    }
                    #receipt-content {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        padding: 0;
                        margin: 0;
                        background: white;
                        box-shadow: none;
                        border: none;
                    }
                    /* Hide headers/buttons on print */
                    button {
                        display: none !important;
                    }
                    h3 {
                        display: none !important;
                    }
                    /* Hide everything else */
                    nav,
                    aside,
                    header,
                    .bg-muted {
                        display: none !important;
                    }
                }
            `}</style>
        </div>
    );
}
