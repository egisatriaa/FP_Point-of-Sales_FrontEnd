import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CheckCircle, Printer, Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import checkoutService from '@/services/checkoutService';

export default function ReceiptModal({ isOpen, onClose, data }) {
    if (!data) return null;

    console.log('Receipt Data Received:', data); // Debugging

    const {
        transaction_id,
        transaction_code,
        items,
        total_amount,
        paid_amount,
        change_amount,
        created_at,
    } = data;

    const [isPrinting, setIsPrinting] = useState(false);

    // Helper for safe currency
    const formatCurrency = (val) => {
        const num = parseFloat(val);
        return isNaN(num) ? '0' : num.toLocaleString('id-ID');
    };

    const handlePrint = async () => {
        setIsPrinting(true);
        try {
            await checkoutService.downloadReceipt(transaction_id);
        } catch (err) {
            console.error('Download failed:', err);
            alert('Gagal mendownload struk.');
        } finally {
            setIsPrinting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader className="items-center text-center">
                    <CheckCircle className="w-12 h-12 text-green-500 mb-2" />
                    <DialogTitle className="text-xl">
                        Transaksi Berhasil
                    </DialogTitle>
                    <p className="text-sm text-muted-foreground">
                        {transaction_code || '-'}
                    </p>
                </DialogHeader>

                <div className="bg-neutral-50 p-4 rounded-lg text-sm space-y-2 font-mono border">
                    <div className="text-center font-bold mb-4">
                        POS CAFE <br />
                        <span className="text-xs font-normal">
                            {created_at
                                ? new Date(created_at).toLocaleString()
                                : new Date().toLocaleString()}
                        </span>
                    </div>

                    <Separator className="my-2" />

                    <div className="space-y-1">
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

                <DialogFooter className="sm:justify-center gap-2">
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
                        Print / Download
                    </Button>
                    <Button
                        onClick={onClose}
                        className="bg-amber-600 hover:bg-amber-700"
                    >
                        Transaksi Baru
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
