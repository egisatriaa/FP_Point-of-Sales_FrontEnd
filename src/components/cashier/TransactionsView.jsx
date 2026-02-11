import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from '@/components/ui/sheet';
import {
    Download,
    Printer,
    Search,
    Eye,
    ChevronLeft,
    ChevronRight,
    Loader2,
    Calendar,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useTransactions } from '@/hooks/useTransactions';
import checkoutService from '@/services/checkoutService';
import { useReceiptPrint } from '@/hooks/useReceiptPrint';
import PrintableReceipt from '@/components/receipt/PrintableReceipt';

export default function TransactionsView() {
    const {
        transactions,
        meta,
        loading,
        error,
        filters,
        setFilterValue,
        setPage,
        fetchTransactionDetail,
    } = useTransactions();

    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [transactionDetail, setTransactionDetail] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    // Fetch detail when a row is clicked
    const handleRowClick = async (transaction) => {
        setSelectedTransaction(transaction);
        setTransactionDetail(null); // Reset checking previous detail
        setIsSheetOpen(true);
        setDetailLoading(true);

        try {
            // Priority: transaction_code -> transaction_id -> id
            const identifier =
                transaction.transaction_code ||
                transaction.transaction_id ||
                transaction.id;
            const detail = await fetchTransactionDetail(identifier);
            setTransactionDetail(detail);
        } catch (err) {
            console.error('Failed to fetch detail', err);
        } finally {
            setDetailLoading(false);
        }
    };

    // Print Logic Hook
    // Prefer transactionDetail (full data) over selectedTransaction (partial)
    const printData = transactionDetail || selectedTransaction;
    const { handlePrint, isPrinting, printError, printInfo } =
        useReceiptPrint(printData);

    // Old manual handlePrint removed, now using hook's handlePrint
    // const handlePrint = () => { window.print(); };

    const handleDownloadPDF = async () => {
        if (!selectedTransaction) return;
        try {
            const id =
                selectedTransaction.id || selectedTransaction.transaction_id;
            await checkoutService.downloadReceipt(id);
        } catch (err) {
            console.error('Download failed', err);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'completed':
            case 'success':
                return 'bg-green-100 text-green-700 border-green-200 hover:bg-green-100';
            case 'pending':
                return 'bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-100';
            case 'failed':
            case 'failure':
                return 'bg-red-100 text-red-700 border-red-200 hover:bg-red-100';
            case 'cancelled':
            case 'canceled':
                return 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-100';
            case 'expired':
                return 'bg-zinc-100 text-zinc-700 border-zinc-200 hover:bg-zinc-100';
            default:
                return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    return (
        <div className="h-full p-6 overflow-y-auto bg-muted/40 flex flex-col">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-bold">Riwayat Transaksi</h2>
                    <p className="text-muted-foreground text-sm">
                        Kelola data penjualan
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                    {/* Date Filters */}
                    <div className="flex items-center gap-2 bg-primary/5 p-1 rounded-md border border-primary/20">
                        <Input
                            type="text"
                            placeholder="Start Date"
                            onFocus={(e) => (e.target.type = 'date')}
                            onBlur={(e) => {
                                if (!e.target.value) e.target.type = 'text';
                            }}
                            className="border-0 h-8 w-[130px] p-2 focus-visible:ring-0 text-xs bg-transparent"
                            value={filters.date_from}
                            max={filters.date_to}
                            onChange={(e) =>
                                setFilterValue('date_from', e.target.value)
                            }
                        />
                        <span className="text-muted-foreground text-xl font-extrabold text-black">
                            -
                        </span>
                        <Input
                            type="text"
                            placeholder="End Date"
                            onFocus={(e) => (e.target.type = 'date')}
                            onBlur={(e) => {
                                if (!e.target.value) e.target.type = 'text';
                            }}
                            className="border-0 h-8 w-[130px] p-2 focus-visible:ring-0 text-xs bg-transparent"
                            value={filters.date_to}
                            min={filters.date_from}
                            onChange={(e) =>
                                setFilterValue('date_to', e.target.value)
                            }
                        />
                    </div>

                    <div className="relative w-full sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Cari No. Resi..."
                            className="pl-9 bg-background"
                            value={filters.search}
                            onChange={(e) =>
                                setFilterValue('search', e.target.value)
                            }
                        />
                    </div>
                </div>
            </div>

            <Card className="flex-1 flex flex-col overflow-hidden">
                <CardHeader className="border-b px-6 py-4 flex flex-row items-center justify-between">
                    <CardTitle>Daftar Transaksi</CardTitle>
                    {loading && (
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    )}
                </CardHeader>
                <CardContent className="p-0 flex-1 overflow-hidden flex flex-col">
                    <div className="flex-1 overflow-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-muted text-muted-foreground font-medium border-b sticky top-0 z-10">
                                <tr>
                                    <th className="px-6 py-3">
                                        Kode Transaksi
                                    </th>
                                    <th className="px-6 py-3">Tanggal</th>
                                    <th className="px-6 py-3">Total</th>
                                    <th className="px-6 py-3">Metode</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y relative">
                                {loading && transactions.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="p-8 text-center text-muted-foreground"
                                        >
                                            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                                            Memuat data...
                                        </td>
                                    </tr>
                                ) : transactions.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="p-8 text-center text-muted-foreground"
                                        >
                                            Tidak ada transaksi ditemukan.
                                        </td>
                                    </tr>
                                ) : (
                                    transactions.map((trx) => (
                                        <tr
                                            key={trx.id || trx.transaction_id}
                                            className="hover:bg-muted/30 transition-colors cursor-pointer"
                                            onClick={() => handleRowClick(trx)}
                                        >
                                            <td className="px-6 py-4 font-medium font-mono">
                                                {trx.transaction_code ||
                                                    trx.code}
                                            </td>
                                            <td className="px-6 py-4">
                                                {trx.created_at ||
                                                    trx.transaction_date ||
                                                    trx.date}
                                            </td>
                                            <td className="px-6 py-4 font-semibold">
                                                {formatCurrency(
                                                    trx.total_amount,
                                                )}
                                            </td>
                                            <td className="px-6 py-4 capitalize">
                                                {trx.payment_method || '-'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge
                                                    variant="outline"
                                                    className={`capitalize ${getStatusColor(trx.status)}`}
                                                >
                                                    {trx.status || 'success'}
                                                </Badge>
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

                    {/* Pagination */}
                    <div className="border-t p-4 flex items-center justify-between bg-muted/20">
                        <span className="text-xs text-muted-foreground">
                            Halaman {meta.current_page} dari {meta.last_page} |
                            Total {meta.total} Data
                        </span>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={meta.current_page === 1}
                                onClick={() => setPage(meta.current_page - 1)}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={meta.current_page === meta.last_page}
                                onClick={() => setPage(meta.current_page + 1)}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* DETAIL SHEET */}
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetContent className="sm:max-w-md w-full p-0 flex flex-col h-full">
                    <SheetHeader className="px-6 py-4 border-b">
                        <SheetTitle>Detail Transaksi</SheetTitle>
                        <SheetDescription className="font-mono text-xs">
                            ID:{' '}
                            {selectedTransaction?.transaction_code ||
                                selectedTransaction?.code}
                        </SheetDescription>
                    </SheetHeader>

                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        {detailLoading ? (
                            <div className="flex flex-col items-center justify-center py-10 space-y-4">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                <p className="text-muted-foreground text-sm">
                                    Mengambil detail...
                                </p>
                            </div>
                        ) : selectedTransaction ? (
                            <>
                                {/* Summary Info */}
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div className="space-y-1">
                                        <p className="text-muted-foreground text-xs">
                                            Tanggal
                                        </p>
                                        <p className="font-medium">
                                            {selectedTransaction.created_at ||
                                                selectedTransaction.transaction_date}
                                        </p>
                                    </div>
                                    <div className="space-y-1 text-right">
                                        <p className="text-muted-foreground text-xs">
                                            Kasir
                                        </p>
                                        <p className="font-medium">
                                            {transactionDetail?.user?.name ||
                                                transactionDetail?.cashier_name ||
                                                '-'}
                                        </p>
                                    </div>
                                </div>

                                {/* Items List */}
                                <div className="border rounded-lg overflow-hidden">
                                    <div className="bg-muted px-4 py-2 text-xs font-semibold text-muted-foreground flex justify-between">
                                        <span>ITEM</span>
                                        <span>TOTAL</span>
                                    </div>
                                    <div className="divide-y text-slate-800">
                                        {transactionDetail?.items?.map(
                                            (item, idx) => {
                                                const qty = Number(
                                                    item.qty ||
                                                        item.quantity ||
                                                        0,
                                                );
                                                const price = Number(
                                                    item.price || 0,
                                                );
                                                const total = qty * price;

                                                return (
                                                    <div
                                                        key={idx}
                                                        className="p-3 text-sm flex justify-between items-start"
                                                    >
                                                        <div>
                                                            <p className="font-medium">
                                                                {item.product_name ||
                                                                    item.name}
                                                            </p>
                                                            <p className="text-muted-foreground text-xs">
                                                                {qty} x{' '}
                                                                {formatCurrency(
                                                                    price,
                                                                )}
                                                            </p>
                                                            {item.note && (
                                                                <p className="text-xs italic text-amber-600 mt-1">
                                                                    Note:{' '}
                                                                    {item.note}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <p className="font-medium">
                                                            {formatCurrency(
                                                                total,
                                                            )}
                                                        </p>
                                                    </div>
                                                );
                                            },
                                        ) || (
                                            <div className="p-4 text-center text-sm text-muted-foreground">
                                                Tidak ada detail item.
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Payment Summary */}
                                <div className="space-y-3 bg-muted/30 p-4 rounded-lg border">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Subtotal
                                        </span>
                                        <span>
                                            {formatCurrency(
                                                selectedTransaction.total_amount,
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Pajak/Tax
                                        </span>
                                        <span>{formatCurrency(0)}</span>
                                    </div>
                                    <div className="border-t border-dashed my-2"></div>
                                    <div className="flex justify-between font-bold text-lg">
                                        <span>Total</span>
                                        <span>
                                            {formatCurrency(
                                                selectedTransaction.total_amount,
                                            )}
                                        </span>
                                    </div>
                                </div>

                                {/* Payment Details */}
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Metode Bayar
                                        </span>
                                        <span className="capitalize font-medium">
                                            {selectedTransaction.payment_method ||
                                                '-'}
                                        </span>
                                    </div>
                                    {selectedTransaction.payment_method ===
                                        'midtrans' && (
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                Channel
                                            </span>
                                            <span className="capitalize font-medium">
                                                {transactionDetail?.payment_channel ||
                                                    transactionDetail?.payment_type ||
                                                    transactionDetail
                                                        ?.receipt_data
                                                        ?.payment_type ||
                                                    '-'}
                                            </span>
                                        </div>
                                    )}
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Tunai/Bayar
                                        </span>
                                        <span className="font-medium">
                                            {formatCurrency(
                                                selectedTransaction.payment_amount ||
                                                    selectedTransaction.cash_amount ||
                                                    0,
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Kembali
                                        </span>
                                        <span className="font-medium text-green-600">
                                            {formatCurrency(
                                                selectedTransaction.change_amount ||
                                                    0,
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </>
                        ) : null}
                    </div>

                    <div className="p-4 border-t bg-muted/10 grid grid-cols-2 gap-3">
                        <Button
                            className="w-full gap-2"
                            variant="outline"
                            onClick={handlePrint}
                            disabled={isPrinting}
                        >
                            {isPrinting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Printer className="h-4 w-4" />
                            )}
                            {isPrinting ? 'Mencetak...' : 'Print'}
                        </Button>
                        {printError && (
                            <p className="col-span-2 text-xs text-red-500 text-center">
                                {printError}
                            </p>
                        )}
                        {printInfo && (
                            <p className="col-span-2 text-xs text-blue-500 text-center">
                                {printInfo}
                            </p>
                        )}
                        <Button
                            className="w-full gap-2"
                            variant="default"
                            onClick={handleDownloadPDF}
                        >
                            <Download className="h-4 w-4" />
                            PDF
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>

            {/* Hidden Printable Receipt - Renders only when printing */}
            <div className="hidden print:block">
                <PrintableReceipt transaction={printData} />
            </div>
        </div>
    );
}
