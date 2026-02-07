import { useRef, useState } from 'react';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Printer, Search, Eye, X } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';

export default function ReceiptsView() {
    const [selectedReceipt, setSelectedReceipt] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Dummy Data List
    const receiptsList = [
        {
            transaction_code: 'TRX-20260201035615-R9FP',
            transaction_date: '2026-02-01 03:56:15',
            cashier: 'Cashier User',
            status: 'completed',
            items: [
                {
                    product_name: 'Nasi Goreng Spesial',
                    quantity: 2,
                    price: '25000.00',
                    subtotal: '50000.00',
                },
                {
                    product_name: 'Choco Milk ice',
                    quantity: 2,
                    price: '10000.00',
                    subtotal: '20000.00',
                },
            ],
            total_amount: '70000.00',
            payment_amount: '100000.00',
            change_amount: '30000.00',
        },
        {
            transaction_code: 'TRX-20260131102000-A1B2',
            transaction_date: '2026-01-31 10:20:00',
            cashier: 'Cashier User',
            status: 'completed',
            items: [
                {
                    product_name: 'Kopi Susu Gula Aren',
                    quantity: 1,
                    price: '18000.00',
                    subtotal: '18000.00',
                },
                {
                    product_name: 'Roti Bakar Coklat',
                    quantity: 1,
                    price: '15000.00',
                    subtotal: '15000.00',
                },
            ],
            total_amount: '33000.00',
            payment_amount: '50000.00',
            change_amount: '17000.00',
        },
        {
            transaction_code: 'TRX-20260130091530-C3D4',
            transaction_date: '2026-01-30 09:15:30',
            cashier: 'Cashier User',
            status: 'completed',
            items: [
                {
                    product_name: 'Mie Goreng Seafood',
                    quantity: 1,
                    price: '30000.00',
                    subtotal: '30000.00',
                },
            ],
            total_amount: '30000.00',
            payment_amount: '50000.00',
            change_amount: '20000.00',
        },
    ];

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
        }).format(amount);
    };

    const handleRowClick = (receipt) => {
        setSelectedReceipt(receipt);
        setIsModalOpen(true);
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="h-full p-6 overflow-y-auto bg-muted/40">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Receipts</h2>
                <div className="relative w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search receipts..."
                        className="pl-9 bg-white"
                    />
                </div>
            </div>

            <Card>
                <CardHeader className="border-b px-6 py-4">
                    <CardTitle>Receipt History</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-muted/50 text-muted-foreground font-medium border-b">
                                <tr>
                                    <th className="px-6 py-3">Code</th>
                                    <th className="px-6 py-3">Date</th>
                                    <th className="px-6 py-3">Total</th>
                                    <th className="px-6 py-3 text-right">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {receiptsList.map((receipt) => (
                                    <tr
                                        key={receipt.transaction_code}
                                        className="hover:bg-muted/30 transition-colors cursor-pointer"
                                        onClick={() => handleRowClick(receipt)}
                                    >
                                        <td className="px-6 py-4 font-medium">
                                            {receipt.transaction_code}
                                        </td>
                                        <td className="px-6 py-4">
                                            {receipt.transaction_date}
                                        </td>
                                        <td className="px-6 py-4 font-semibold">
                                            {formatCurrency(
                                                receipt.total_amount,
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
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            {/* CUSTOM MODAL OVERLAY */}
            {isModalOpen && selectedReceipt && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in duration-200">
                    {/* MODAL WRAPPER (Unified) */}
                    <div className="relative w-full max-w-md bg-white rounded-xl shadow-xl max-h-[90vh] flex flex-col overflow-hidden">
                        {/* HEADER (Sticky/Fixed top) */}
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
                                >
                                    <Download className="w-4 h-4" />
                                    PDF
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
                                                    {
                                                        selectedReceipt.transaction_date
                                                    }
                                                </p>
                                                <p>
                                                    Code:{' '}
                                                    {
                                                        selectedReceipt.transaction_code
                                                    }
                                                </p>
                                                <p>
                                                    Cashier:{' '}
                                                    {selectedReceipt.cashier}
                                                </p>
                                            </div>

                                            {/* Items */}
                                            <div className="space-y-2 text-xs">
                                                {selectedReceipt.items.map(
                                                    (item, index) => (
                                                        <div
                                                            key={index}
                                                            className="flex justify-between items-start"
                                                        >
                                                            <div className="flex-1 pr-2">
                                                                <p className="font-medium">
                                                                    {
                                                                        item.product_name
                                                                    }
                                                                </p>
                                                                <p className="text-[10px] text-muted-foreground">
                                                                    {
                                                                        item.quantity
                                                                    }{' '}
                                                                    x{' '}
                                                                    {formatCurrency(
                                                                        item.price,
                                                                    )}
                                                                </p>
                                                            </div>
                                                            <span className="font-medium whitespace-nowrap">
                                                                {formatCurrency(
                                                                    item.subtotal,
                                                                )}
                                                            </span>
                                                        </div>
                                                    ),
                                                )}
                                            </div>

                                            <Separator className="my-2 border-dashed" />

                                            {/* Totals */}
                                            <div className="space-y-1 text-xs">
                                                <div className="flex justify-between font-bold text-sm">
                                                    <span>Total</span>
                                                    <span>
                                                        {formatCurrency(
                                                            selectedReceipt.total_amount,
                                                        )}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between text-muted-foreground">
                                                    <span>Cash</span>
                                                    <span>
                                                        {formatCurrency(
                                                            selectedReceipt.payment_amount,
                                                        )}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between text-green-600 font-medium">
                                                    <span>Change</span>
                                                    <span>
                                                        {formatCurrency(
                                                            selectedReceipt.change_amount,
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </CardContent>

                                        <CardFooter className="flex flex-col items-center gap-1 pt-0 pb-4 text-center px-4">
                                            <div className="space-y-0.5">
                                                <p className="text-[10px] text-muted-foreground">
                                                    Thank you for your visit!
                                                </p>
                                                <p className="text-[10px] text-muted-foreground">
                                                    Please keep this receipt for
                                                    your records.
                                                </p>
                                            </div>
                                            <div className="mt-3 pt-3 border-t border-dashed w-full text-center">
                                                <Printer className="w-3 h-3 mx-auto text-muted-foreground opacity-50" />
                                            </div>
                                        </CardFooter>
                                    </div>
                                </div>
                            </div>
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
