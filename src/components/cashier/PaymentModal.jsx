import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Calculator, Banknote, QrCode } from 'lucide-react';

export default function PaymentModal({
    isOpen,
    onClose,
    totalAmount,
    onConfirmPayment,
    isLoading,
}) {
    const [paymentMethod, setPaymentMethod] = useState('cash'); // 'cash' | 'midtrans'
    const [paidAmount, setPaidAmount] = useState('');
    const [change, setChange] = useState(0);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            setPaidAmount('');
            setChange(0);
            setError('');
            setPaymentMethod('cash');
        }
    }, [isOpen]);

    useEffect(() => {
        if (paymentMethod === 'midtrans') {
            setPaidAmount(totalAmount.toString());
            setChange(0);
            return;
        }

        const paid = parseInt(paidAmount) || 0;
        const total = parseInt(totalAmount) || 0;
        if (paid >= total) {
            setChange(paid - total);
            setError('');
        } else {
            setChange(0);
        }
    }, [paidAmount, totalAmount, paymentMethod]);

    const handleConfirm = () => {
        const paid = parseInt(paidAmount) || 0;
        const total = parseInt(totalAmount) || 0;

        if (paymentMethod === 'cash') {
            if (paid < total) {
                setError(`Kurang Rp ${(total - paid).toLocaleString('id-ID')}`);
                return;
            }
        }

        onConfirmPayment({
            payment_method: paymentMethod,
            paid_amount: paymentMethod === 'midtrans' ? total : paid,
        });
    };

    const handleQuickMoney = (amount) => {
        if (paymentMethod === 'midtrans') return;
        setPaidAmount(amount.toString());
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Banknote className="w-5 h-5 text-green-600" />
                        Pembayaran
                    </DialogTitle>
                    <DialogDescription>
                        Total Tagihan:{' '}
                        <span className="font-bold text-black text-lg">
                            Rp {parseInt(totalAmount).toLocaleString('id-ID')}
                        </span>
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    {/* Method Selection */}
                    <div className="grid grid-cols-2 gap-2 mb-2">
                        <Button
                            variant={
                                paymentMethod === 'cash' ? 'default' : 'outline'
                            }
                            onClick={() => setPaymentMethod('cash')}
                            className={
                                paymentMethod === 'cash'
                                    ? 'bg-green-600 hover:bg-green-700'
                                    : ''
                            }
                        >
                            <Banknote className="w-4 h-4 mr-2" />
                            Tunai
                        </Button>
                        <Button
                            variant={
                                paymentMethod === 'midtrans'
                                    ? 'default'
                                    : 'outline'
                            }
                            onClick={() => setPaymentMethod('midtrans')}
                            className={
                                paymentMethod === 'midtrans'
                                    ? 'bg-blue-600 hover:bg-blue-700'
                                    : ''
                            }
                        >
                            <QrCode className="w-4 h-4 mr-2" />
                            QRIS / Midtrans
                        </Button>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                            htmlFor="paid_amount"
                            className="text-right col-span-1"
                        >
                            Bayar
                        </Label>
                        <div className="col-span-3">
                            <Input
                                id="paid_amount"
                                type="number"
                                value={paidAmount}
                                onChange={(e) =>
                                    (setPaymentMethod('cash') &&
                                        setPaidAmount(e.target.value)) ||
                                    (paymentMethod === 'cash' &&
                                        setPaidAmount(e.target.value))
                                }
                                className="text-lg font-bold"
                                placeholder="0"
                                autoFocus
                                disabled={paymentMethod === 'midtrans'}
                                readOnly={paymentMethod === 'midtrans'}
                            />
                        </div>
                    </div>

                    {/* Quick Money Buttons (Only for Cash) */}
                    {paymentMethod === 'cash' && (
                        <div className="flex gap-2 justify-end flex-wrap">
                            {[20000, 50000, 100000].map((amt) => (
                                <Button
                                    key={amt}
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleQuickMoney(amt)}
                                    className="text-xs"
                                >
                                    {amt.toLocaleString('id-ID')}
                                </Button>
                            ))}
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleQuickMoney(totalAmount)}
                                className="text-xs text-amber-600 border-amber-200"
                            >
                                Uang Pas
                            </Button>
                        </div>
                    )}

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right col-span-1 font-semibold text-neutral-500">
                            Kembali
                        </Label>
                        <div className="col-span-3 text-2xl font-bold text-green-600 text-right">
                            Rp {change.toLocaleString('id-ID')}
                        </div>
                    </div>

                    {error && (
                        <p className="text-red-500 text-sm text-center font-medium">
                            {error}
                        </p>
                    )}
                </div>

                <DialogFooter className="sm:justify-between">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onClose}
                        disabled={isLoading}
                    >
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        onClick={handleConfirm}
                        disabled={
                            isLoading ||
                            (!paidAmount && paymentMethod === 'midtrans') ||
                            (paymentMethod === 'cash' &&
                                parseInt(paidAmount) < totalAmount)
                        }
                        className={`w-full sm:w-auto text-white ${
                            paymentMethod === 'midtrans'
                                ? 'bg-blue-600 hover:bg-blue-700'
                                : 'bg-green-600 hover:bg-green-700'
                        }`}
                    >
                        {isLoading
                            ? 'Memproses...'
                            : paymentMethod === 'midtrans'
                              ? 'Bayar via Midtrans'
                              : 'Bayar & Cetak Struk'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
