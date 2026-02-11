import { ShoppingCart, Trash2, XCircle, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Button as CheckoutButton } from '@/components/ui/stateful-button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function CartPanel({
    cart,
    isLoading,
    onRemoveItem,
    onUpdateQuantity,
    onClearCart,
    onCheckout,
}) {
    if (isLoading && !cart) {
        return (
            <div className="h-full flex flex-col p-4 space-y-4">
                <Skeleton className="h-8 w-1/3" />
                <div className="space-y-3">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                </div>
            </div>
        );
    }

    const items = cart?.items || [];
    const isEmpty = items.length === 0;

    return (
        <div className="h-full flex flex-col">
            <div className="p-4 border-b flex items-center justify-between bg-neutral-50">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5 text-amber-600" />
                    Current Order
                </h2>
                {!isEmpty && (
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 px-2 text-xs"
                            >
                                <Trash2 className="w-3 h-3 mr-1" />
                                Clear
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>
                                    Clear Shopping Cart?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                    This will remove all {items.length} items
                                    from the cart. This action cannot be undone.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                    onClick={onClearCart}
                                    className="bg-red-500 hover:bg-red-600 text-white"
                                >
                                    Yes, Clear It
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                )}
            </div>

            <div className="flex-1 overflow-hidden relative">
                {isEmpty ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground p-8 text-center animate-in fade-in zoom-in-95">
                        <div className="bg-neutral-100 p-4 rounded-full mb-4">
                            <ShoppingCart className="w-8 h-8 text-neutral-400" />
                        </div>
                        <p className="text-base font-medium text-neutral-900">
                            Cart is empty
                        </p>
                        <p className="text-xs text-neutral-500 mt-1 max-w-[150px]">
                            Select products from the menu to add them here.
                        </p>
                    </div>
                ) : (
                    <ScrollArea className="h-full">
                        <div className="p-4 space-y-3">
                            {items.map((item, i) => {
                                // Safe Price Parsing - Backend uses 'price_snapshot'
                                const itemPrice =
                                    item.price_snapshot ||
                                    item.price ||
                                    item.unit_price ||
                                    item.product?.price ||
                                    0;
                                const itemTotal =
                                    item.subtotal ||
                                    item.total_price ||
                                    itemPrice * item.quantity ||
                                    0;

                                const price = parseFloat(itemPrice);
                                const total = parseFloat(itemTotal);

                                return (
                                    <div
                                        key={item.cart_item_id || item.id || i}
                                        className="flex items-start justify-between gap-3 p-3 bg-white border rounded-lg shadow-sm hover:border-amber-200 transition-colors group"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-sm truncate text-neutral-900">
                                                {item.product_name ||
                                                    item.product
                                                        ?.product_name ||
                                                    'Unknown Item'}
                                            </p>
                                            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                                <span>
                                                    @ Rp{' '}
                                                    {price.toLocaleString(
                                                        'id-ID',
                                                    )}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end gap-2">
                                            <p className="font-semibold text-sm">
                                                Rp{' '}
                                                {total.toLocaleString('id-ID')}
                                            </p>

                                            <div className="flex items-center gap-1 bg-neutral-100 rounded-md p-1">
                                                <button
                                                    onClick={() =>
                                                        onUpdateQuantity(
                                                            item.cart_item_id ||
                                                                item.id,
                                                            item.quantity - 1,
                                                        )
                                                    }
                                                    className="p-1 hover:bg-white hover:text-red-600 rounded-md transition-all disabled:opacity-50"
                                                    disabled={isLoading}
                                                    title={
                                                        item.quantity === 1
                                                            ? 'Remove'
                                                            : 'Decrease'
                                                    }
                                                >
                                                    {item.quantity === 1 ? (
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    ) : (
                                                        <Minus className="w-3.5 h-3.5" />
                                                    )}
                                                </button>

                                                <span className="text-xs font-semibold w-6 text-center tabular-nums">
                                                    {item.quantity}
                                                </span>

                                                <button
                                                    onClick={() =>
                                                        onUpdateQuantity(
                                                            item.cart_item_id ||
                                                                item.id,
                                                            item.quantity + 1,
                                                        )
                                                    }
                                                    className="p-1 hover:bg-white hover:text-green-600 rounded-md transition-all disabled:opacity-50"
                                                    disabled={isLoading}
                                                    title="Increase"
                                                >
                                                    <Plus className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </ScrollArea>
                )}
            </div>

            <div className="p-4 border-t bg-neutral-50 space-y-4">
                <div className="space-y-1.5">
                    <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Subtotal</span>
                        <span>
                            Rp{' '}
                            {cart
                                ? parseInt(cart.total_amount).toLocaleString(
                                      'id-ID',
                                  )
                                : 0}
                        </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-end pt-2">
                        <span className="font-semibold text-base">Total</span>
                        <span className="font-bold text-xl text-amber-600">
                            Rp{' '}
                            {cart
                                ? parseInt(cart.total_amount).toLocaleString(
                                      'id-ID',
                                  )
                                : 0}
                        </span>
                    </div>
                </div>

                <CheckoutButton
                    onClick={onCheckout}
                    className="w-full h-12 text-base font-bold shadow-lg rounded-lg bg-[#e17100] hover:bg-[#c96500] hover:ring-[#e17100] disabled:bg-[#edb47c] disabled:opacity-100 disabled:cursor-not-allowed"
                    disabled={isEmpty || isLoading}
                >
                    Checkout Now
                </CheckoutButton>
            </div>
        </div>
    );
}
