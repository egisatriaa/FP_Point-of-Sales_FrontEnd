'use client';

import { useEffect, useState } from 'react';
import ProductGrid from './ProductGrid';
import CartPanel from './CartPanel';
import api from '@/lib/api';
import cartService from '@/services/cartService';
import checkoutService from '@/services/checkoutService';
import PaymentModal from './PaymentModal';
import ReceiptModal from './ReceiptModal';

// Assuming sonner is installed or will use simple alert/console for now if not.
// Note: If sonner/toast not available, I will just control console or add simple UI feedback. user didn't specify toast library.
// For now I won't use toast imports to avoid breaking if not installed.

export default function ProductsView({ activeCategory, searchTerm }) {
    // Product State
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Cart State
    const [cart, setCart] = useState(null);
    const [cartLoading, setCartLoading] = useState(false);

    // Checkout State
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
    const [checkoutLoading, setCheckoutLoading] = useState(false);
    const [receiptData, setReceiptData] = useState(null);

    // Snap State (For Retries & Safety - PREVENT CART RESET)
    const [pendingSnapToken, setPendingSnapToken] = useState(null);
    const [pendingTxCode, setPendingTxCode] = useState(null);

    // Initial Data Fetch (Products + Cart)
    useEffect(() => {
        // Debounce search to avoid too many API calls
        const timeoutId = setTimeout(() => {
            fetchProducts();
        }, 300); // 300ms debounce

        return () => clearTimeout(timeoutId);
    }, [activeCategory, searchTerm]);

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        setError(null);
        try {
            const params = {};
            if (activeCategory !== 'all') params.category = activeCategory;
            if (searchTerm) params.search = searchTerm;

            const response = await api.get('/api/products', { params });
            const data = Array.isArray(response.data)
                ? response.data
                : response.data.data || [];

            // Adapter Pattern: Map backend keys to frontend props
            const mappedData = data.map((item) => ({
                ...item,
                name: item.product_name,
                image_url: item.img_product,
            }));

            // Client-side Filter by SKU (Requested by User)
            // Logic: Enforce SKU check (FOOD, DRINK, TOOL)
            let finalData = mappedData;
            if (activeCategory !== 'all') {
                let filterKey = activeCategory.toUpperCase();
                // Custom mapping for Tools -> TOOL prefix
                if (filterKey === 'TOOLS') filterKey = 'TOOL';

                finalData = mappedData.filter(
                    (item) =>
                        item.sku && item.sku.toUpperCase().includes(filterKey),
                );
            }

            setProducts(finalData);
        } catch (err) {
            console.error('Failed to fetch products:', err);
            setError('Failed to load products.');
        } finally {
            setLoading(false);
        }
    };

    const fetchCart = async () => {
        setCartLoading(true);
        try {
            const data = await cartService.getCart();
            // Backend returns: { success: true, data: { ...cart } } or just { ...cart } depending on implementation.
            // Based on contract, usually it returns the resource. Let's assume response.data is the cart object itself or wrapped in data.
            // Safely handle wrapping:
            const cartData = data.data || data;
            setCart(cartData);
        } catch (err) {
            console.error('Failed to fetch cart:', err);
        } finally {
            setCartLoading(false);
        }
    };

    // Cart Handlers
    const handleAddToCart = async (product) => {
        // Optimistic update or waiting? User said "Backend is source of truth".
        // Better to wait for response to ensure stock/validation.
        try {
            // No loading state for whole cart to avoid flickering, maybe local spinner on button later.
            await cartService.addToCart(product.id, 1);
            await fetchCart(); // Sync with backend
        } catch (err) {
            console.error('Add to cart failed:', err);
            alert('Failed to add item to cart');
        }
    };

    const handleRemoveItem = async (cartItemId) => {
        try {
            await cartService.removeFromCart(cartItemId);
            await fetchCart(); // Sync
        } catch (err) {
            console.error('Remove item failed:', err);
        }
    };

    const handleClearCart = async () => {
        // Confirmation handled by UI component now
        try {
            await cartService.clearCart();
            setCart(null); // Or fetchCart() to get empty state structure
            await fetchCart();
        } catch (err) {
            console.error('Clear cart failed:', err);
        }
    };

    const handleCheckoutClick = async () => {
        // Small delay to let the fancy button animation play a bit if needed
        await new Promise((resolve) => setTimeout(resolve, 500));
        setIsPaymentModalOpen(true);
    };

    // Helper: Trigger Snap with Retry Capability
    const triggerSnapPayment = (token, txCode) => {
        try {
            if (!window.snap) {
                alert('Midtrans Snap SDK not loaded. Please refresh.');
                setCheckoutLoading(false);
                return;
            }

            window.snap.pay(token, {
                onSuccess: function (result) {
                    console.log('Payment Success', result);
                    // ONLY Reset Cart on Verified Success
                    setCart(null);
                    window.location.href = `/receipt/${txCode}`;
                },
                onPending: function (result) {
                    console.log('Payment Pending', result);
                    // Pending means backend created order.
                    // We redirect to Receipt Pending.
                    setCart(null);
                    window.location.href = `/receipt/${txCode}`;
                },
                onError: function (result) {
                    console.error('Payment Error', result);
                    alert('Pembayaran gagal! Silakan coba lagi.');
                    // Do NOT clear cart. Allow retry.
                    setCheckoutLoading(false);
                },
                onClose: function () {
                    // User closed Snap popup
                    // SHOW CONFIRMATION as requested
                    const isContinue = window.confirm(
                        'Pembayaran belum selesai. Lanjutkan pembayaran?',
                    );

                    if (isContinue) {
                        // RETRY with SAME token (No new backend call)
                        console.log('Retrying Snap with SAME token...');
                        triggerSnapPayment(token, txCode);
                    } else {
                        // CANCEL -> Redirect to Pending Receipt
                        setCheckoutLoading(false); // Release UI lock
                        setCart(null);
                        window.location.href = `/receipt/${txCode}`;
                    }
                },
            });
        } catch (err) {
            console.error('Snap Exception:', err);
            alert('Terjadi kesalahan pada sistem pembayaran.');
            setCheckoutLoading(false);
        }
    };

    const handleProcessCheckout = async (paymentData) => {
        if (checkoutLoading) return; // Guard

        setCheckoutLoading(true);
        try {
            // SINGLE CALL to Backend
            const fullPayload = {
                ...paymentData,
                items: cart.items || [],
                total_amount: cart.total_amount || 0,
            };

            const result = await checkoutService.checkout(fullPayload);

            if (paymentData.payment_method === 'midtrans') {
                const snapToken =
                    result.snap_token ||
                    result.data?.snap_token ||
                    result.token;
                const txCode =
                    result.transaction_code ||
                    result.code ||
                    result.data?.transaction_code ||
                    'TRX-UNKNOWN';

                if (!snapToken) {
                    alert('Payment token not found.');
                    setCheckoutLoading(false);
                    return;
                }

                // Store state for robustness
                setPendingSnapToken(snapToken);
                setPendingTxCode(txCode);

                // Close Modal BEFORE Snap (UI Safety/Z-Index fix)
                setIsPaymentModalOpen(false);

                // Wait a tick to ensure Modal unmounts/clears focus
                setTimeout(() => {
                    triggerSnapPayment(snapToken, txCode);
                }, 300);

                return;
            } else {
                // Cash Flow (Standard)
                const receipt = result.data || result.receipt_data || result;
                setReceiptData(receipt);
                setIsPaymentModalOpen(false);
                setCart(null);
                setIsReceiptModalOpen(true);
                await Promise.all([fetchCart(), fetchProducts()]);
                setCheckoutLoading(false);
            }
        } catch (err) {
            console.error('Checkout failed:', err);
            alert(err.response?.data?.message || 'Checkout failed.');
            await fetchProducts();
            setCheckoutLoading(false);
        }
    };

    const handleUpdateQuantity = async (cartItemId, quantity) => {
        try {
            await cartService.updateQuantity(cartItemId, quantity);
            await fetchCart();
        } catch (err) {
            console.error('Update quantity failed:', err);
        }
    };

    return (
        <div className="flex h-full w-full">
            {/* PRODUCTS - 75% */}
            <div className="w-[80%] overflow-y-auto bg-muted/40">
                {error ? (
                    <div className="flex h-full items-center justify-center p-6 text-red-500">
                        <p>{error}</p>
                    </div>
                ) : (
                    <ProductGrid
                        products={products}
                        loading={loading}
                        onAddToCart={handleAddToCart}
                    />
                )}
            </div>

            {/* CART - Fill Remaining Space (25%) */}
            <div className="flex-1 h-full border-l bg-white flex flex-col">
                <CartPanel
                    cart={cart}
                    isLoading={cartLoading}
                    onRemoveItem={handleRemoveItem}
                    onUpdateQuantity={handleUpdateQuantity}
                    onClearCart={handleClearCart}
                    onCheckout={handleCheckoutClick}
                />
            </div>

            {/* Modals */}
            <PaymentModal
                isOpen={isPaymentModalOpen}
                onClose={() => setIsPaymentModalOpen(false)}
                totalAmount={cart?.total_amount || 0}
                onConfirmPayment={handleProcessCheckout}
                isLoading={checkoutLoading}
            />

            <ReceiptModal
                isOpen={isReceiptModalOpen}
                onClose={() => setIsReceiptModalOpen(false)}
                data={receiptData}
            />
        </div>
    );
}
