import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from '@/components/ui/sheet';
import { Search, Eye } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function TransactionsView() {
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    // Dummy Data matching user request
    const transactionData = {
        success: true,
        message: 'Success',
        data: {
            current_page: 1,
            per_page: 10,
            total: 3,
            data: [
                {
                    transaction_id: 3,
                    transaction_code: 'TRX-20260131212326-XGGJ',
                    transaction_date: '2026-01-31 21:23:26',
                    total_amount: '46000.00',
                    payment_amount: '50000.00',
                    change_amount: '4000.00',
                    status: 'completed',
                },
                {
                    transaction_id: 2,
                    transaction_code: 'TRX-20260130101500-ABCD',
                    transaction_date: '2026-01-30 10:15:00',
                    total_amount: '25000.00',
                    payment_amount: '30000.00',
                    change_amount: '5000.00',
                    status: 'completed',
                },
                {
                    transaction_id: 1,
                    transaction_code: 'TRX-20260129090000-WXYZ',
                    transaction_date: '2026-01-29 09:00:00',
                    total_amount: '120000.00',
                    payment_amount: '120000.00',
                    change_amount: '0.00',
                    status: 'completed',
                },
            ],
        },
    };

    const handleRowClick = (transaction) => {
        setSelectedTransaction(transaction);
        setIsSheetOpen(true);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
        }).format(amount);
    };

    return (
        <div className="h-full p-6 overflow-y-auto bg-muted/40">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Transactions</h2>
                <div className="relative w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search transactions..."
                        className="pl-9 bg-white"
                    />
                </div>
            </div>

            <Card>
                <CardHeader className="border-b px-6 py-4">
                    <CardTitle>History</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-muted/50 text-muted-foreground font-medium border-b">
                                <tr>
                                    <th className="px-6 py-3">Code</th>
                                    <th className="px-6 py-3">Date</th>
                                    <th className="px-6 py-3">Total</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3 text-right">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {transactionData.data.data.map((trx) => (
                                    <tr
                                        key={trx.transaction_id}
                                        className="hover:bg-muted/30 transition-colors cursor-pointer"
                                        onClick={() => handleRowClick(trx)}
                                    >
                                        <td className="px-6 py-4 font-medium">
                                            {trx.transaction_code}
                                        </td>
                                        <td className="px-6 py-4">
                                            {trx.transaction_date}
                                        </td>
                                        <td className="px-6 py-4 font-semibold">
                                            {formatCurrency(trx.total_amount)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge
                                                variant="outline"
                                                className="bg-green-50 text-green-700 border-green-200 capitalize"
                                            >
                                                {trx.status}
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
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            {/* DETAIL SHEET */}
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetContent className="sm:max-w-md w-full p-8">
                    <SheetHeader className="mb-6">
                        <SheetTitle>Transaction Details</SheetTitle>
                        <SheetDescription>
                            Code: {selectedTransaction?.transaction_code}
                        </SheetDescription>
                    </SheetHeader>

                    {selectedTransaction && (
                        <div className="space-y-6">
                            {/* Summary Card */}
                            <div className="bg-muted/30 p-4 rounded-lg space-y-3 border">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground text-sm">
                                        Date
                                    </span>
                                    <span className="font-medium text-sm">
                                        {selectedTransaction.transaction_date}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground text-sm">
                                        Status
                                    </span>
                                    <Badge
                                        variant="outline"
                                        className="bg-green-50 text-green-700 border-green-200 capitalize"
                                    >
                                        {selectedTransaction.status}
                                    </Badge>
                                </div>
                            </div>

                            {/* Payment Details */}
                            <div className="space-y-4">
                                <h3 className="font-semibold text-lg border-b pb-2">
                                    Payment Info
                                </h3>
                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Total Amount
                                        </span>
                                        <span className="font-bold text-lg">
                                            {formatCurrency(
                                                selectedTransaction.total_amount,
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Paid
                                        </span>
                                        <span>
                                            {formatCurrency(
                                                selectedTransaction.payment_amount,
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Change
                                        </span>
                                        <span className="text-green-600 font-medium">
                                            {formatCurrency(
                                                selectedTransaction.change_amount,
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4">
                                <Button className="w-full" variant="outline">
                                    Print Receipt
                                </Button>
                            </div>
                        </div>
                    )}
                </SheetContent>
            </Sheet>
        </div>
    );
}
