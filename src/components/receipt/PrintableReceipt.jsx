import React from 'react';
import './receipt-print.css';

/**
 * PrintableReceipt - Pure Presentational Component
 * Styled to match specific modern POS design for "Retaily".
 */
const PrintableReceipt = ({ transaction }) => {
    if (!transaction) return null;

    // Helper to safe extract data
    const safe = (val, fallback = '-') =>
        val !== undefined && val !== null ? val : fallback;

    // Formatting Helpers
    const currency = (val) => {
        const num = parseFloat(val);
        // Format: "Rp 45.000,00" (Indonesian Locale)
        return isNaN(num)
            ? 'Rp 0'
            : new Intl.NumberFormat('id-ID', {
                  style: 'currency',
                  currency: 'IDR',
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
              }).format(num);
    };

    const formatDate = (val) => {
        if (!val) return new Date().toLocaleString('id-ID');
        try {
            // Format: YYYY-MM-DD HH:mm:ss
            const d = new Date(val);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const hour = String(d.getHours()).padStart(2, '0');
            const min = String(d.getMinutes()).padStart(2, '0');
            const sec = String(d.getSeconds()).padStart(2, '0');
            return `${year}-${month}-${day} ${hour}:${min}:${sec}`;
        } catch (e) {
            return val;
        }
    };

    // Data Extraction
    const storeName = 'Retaily';
    const storeAddress = 'Jl. Coffee No. 123, Jakarta';
    const storePhone = 'Tel: (021) 555-0123';

    const code = safe(
        transaction.transaction_code || transaction.code || transaction.id,
    );
    const cashier = safe(
        transaction.cashier_name ||
            transaction.user?.name ||
            transaction.cashier?.name ||
            'Admin',
    );
    const trxDate = formatDate(
        transaction.created_at ||
            transaction.date ||
            transaction.transaction_date,
    );

    // Financials
    const total = currency(transaction.total_amount || transaction.grand_total);
    // Prioritize 'paid_amount' from API, fallback to cash_amount
    const paid = currency(
        transaction.payment_amount ||
            transaction.paid_amount ||
            transaction.cash_amount ||
            0,
    );
    const change = currency(transaction.change_amount || 0);
    const method = safe(transaction.payment_method).toUpperCase();

    const items = transaction.items || transaction.details || [];

    return (
        <div className="receipt-preview-wrapper">
            <div id="receipt-print-area" className="receipt-card">
                {/* HEADER */}
                <div className="receipt-header">
                    <div className="receipt-header-title">{storeName}</div>
                    <div className="receipt-sub">{storeAddress}</div>
                    <div className="receipt-sub">{storePhone}</div>

                    <div className="receipt-meta">
                        <div>{trxDate}</div>
                        <div>Code: {code}</div>
                        <div>Cashier: {cashier}</div>
                    </div>
                </div>

                <div className="receipt-divider"></div>

                {/* ITEMS */}
                <div className="receipt-items">
                    {items.map((item, index) => {
                        const itemName = safe(item.product_name || item.name);
                        const qty = safe(item.qty || item.quantity || 0);
                        const price = parseFloat(
                            item.price || item.price_at_transaction || 0,
                        );
                        const subtotal = parseFloat(
                            item.subtotal ?? item.total_price ?? 0,
                        );
                        return (
                            <div key={index} className="receipt-item-block">
                                <div className="receipt-item-row">
                                    <span className="receipt-item-name">
                                        {itemName}
                                    </span>
                                    <span className="receipt-item-subtotal">
                                        {currency(subtotal)}
                                    </span>
                                </div>
                                <div className="receipt-item-qty">
                                    {qty} x {currency(price)}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="receipt-divider"></div>

                {/* TOTAL */}
                <div className="receipt-total-box">
                    <div className="receipt-total-row">
                        <span>Total</span>
                        <span>{total}</span>
                    </div>

                    <div className="receipt-pay-row">
                        <span>Metode</span>
                        <span>{method}</span>
                    </div>

                    {transaction.payment_channel || transaction.payment_type ? (
                        <div className="receipt-pay-row">
                            <span>Channel</span>
                            <span>
                                {safe(
                                    transaction.payment_channel ||
                                        transaction.payment_type ||
                                        transaction.receipt_data?.payment_type,
                                ).toUpperCase()}
                            </span>
                        </div>
                    ) : null}

                    <div className="receipt-pay-row">
                        <span>Bayar</span>
                        <span>{paid}</span>
                    </div>

                    <div className="receipt-pay-row">
                        <span>Kembali</span>
                        <span>{change}</span>
                    </div>
                </div>

                {/* FOOTER */}
                <div className="receipt-footer">
                    <div>Terima kasih atas kunjungan Anda!</div>
                    <div>Simpan struk ini sebagai bukti pembayaran.</div>
                </div>

                <div className="receipt-powered">Powered by Retaily</div>
            </div>
        </div>
    );
};

export default PrintableReceipt;
