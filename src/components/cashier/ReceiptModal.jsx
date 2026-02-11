import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CheckCircle, Printer, Loader2, Download, X } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import checkoutService from '@/services/checkoutService';
import { useReceiptPrint } from '@/hooks/useReceiptPrint';
import PrintableReceipt from '@/components/receipt/PrintableReceipt';

export default function ReceiptModal({ isOpen, onClose, data }) {
    // Hooks
    const { handlePrint, isPrinting, printError, printInfo } =
        useReceiptPrint(data);
    const [isDownloading, setIsDownloading] = useState(false);

    if (!data) return null;

    const {
        transaction_id,
        transaction_code,
        items,
        total_amount,
        paid_amount,
        change_amount,
        created_at,
    } = data;

    // Helper for safe currency (keep for Modal UI)
    const formatCurrency = (val) => {
        const num = parseFloat(val);
        return isNaN(num) ? '0' : num.toLocaleString('id-ID');
    };

    const handleDownloadPDF = async () => {
        setIsDownloading(true);
        try {
            await checkoutService.downloadReceipt(transaction_id);
        } catch (err) {
            console.error('Download failed:', err);
            alert('Gagal mendownload PDF.');
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-sm no-print">
                <DialogHeader className="items-center text-center">
                    <CheckCircle className="w-12 h-12 text-green-500 mb-2" />
                    <DialogTitle className="text-xl">
                        Transaksi Berhasil
                    </DialogTitle>
                    <p className="text-sm text-muted-foreground">
                        {transaction_code || '-'}
                    </p>
                </DialogHeader>

                {/* Modal Preview - Simplified for UI, Detailed Print via PrintableReceipt */}
                <div className="bg-neutral-50 p-4 rounded-lg text-sm space-y-2 font-mono border">
                    <div className="text-center font-bold mb-4">
                        Retaily<br />
                        <span className="text-xs font-normal">
                            {created_at
                                ? new Date(created_at).toLocaleString()
                                : new Date().toLocaleString()}
                        </span>
                    </div>

                    <Separator className="my-2" />

                    <div className="space-y-1 max-h-40 overflow-auto">
                        {items?.map((item, i) => (
                            <div key={i} className="flex justify-between">
                                <span>
                                    {item.product_name} x{item.quantity}
                                </span>
                                <span>{formatCurrency(item.price)}</span>
                            </div>
                        ))}
                    </div>

                    <Separator className="my-2" />

                    <div className="flex justify-between font-bold">
                        <span>TOTAL</span>
                        <span>Rp {formatCurrency(total_amount)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>CASH</span>
                        <span>Rp {formatCurrency(paid_amount)}</span>
                    </div>
                    <div className="flex justify-between text-green-600 font-bold">
                        <span>KEMBALI</span>
                        <span>Rp {formatCurrency(change_amount)}</span>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2 mt-4">
                    {/* Print Button - Window Print */}
                    <div className="grid grid-cols-2 gap-2">
                        <Button
                            variant="outline"
                            className="gap-2"
                            onClick={handlePrint}
                            disabled={isPrinting}
                        >
                            {isPrinting ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Printer className="w-4 h-4" />
                            )}
                            {isPrinting ? 'Mencetak...' : 'Print Struk'}
                        </Button>
                        <Button
                            variant="outline"
                            className="gap-2"
                            onClick={handleDownloadPDF}
                            disabled={isDownloading}
                        >
                            {isDownloading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Download className="w-4 h-4" />
                            )}
                            {isDownloading ? 'Unduh...' : 'PDF'}
                        </Button>
                    </div>

                    <Button
                        onClick={onClose}
                        className="w-full bg-amber-600 hover:bg-amber-700"
                    >
                        Transaksi Baru
                    </Button>
                </div>

                {/* Feedback Messages */}
                {printError && (
                    <p className="text-xs text-center text-red-500 mt-2">
                        {printError}
                    </p>
                )}
                {printInfo && (
                    <p className="text-xs text-center text-blue-500 mt-2">
                        {printInfo}
                    </p>
                )}
            </DialogContent>

            {/* Hidden Printable Receipt Component (Available in DOM for print) */}
            <div className="hidden print:block">
                <PrintableReceipt transaction={data} />
            </div>
        </Dialog>
    );
}
