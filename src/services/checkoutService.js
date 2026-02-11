import api from '@/lib/api';

const checkoutService = {
    /**
     * Process checkout
     * @param {Object} payload
     * @param {string} payload.payment_method - 'cash' | 'qris' | 'debit'
     * @param {number} payload.paid_amount - Amount paid by customer
     * @returns {Promise<Object>} Response data (transaction info)
     */
    checkout: async ({ payment_method, paid_amount, items, total_amount }) => {
        // Validation
        if (!payment_method || (payment_method === 'cash' && !paid_amount)) {
            throw new Error('Payment method and paid amount are required');
        }

        const payload = {
            payment_method,
            paid_amount,
            total_amount,
            items: items.map((item) => ({
                product_id: item.product_id || item.id, // Handle mismatch key if any
                qty: item.quantity || item.qty,
                price: item.price,
                note: item.note || '-',
            })),
        };

        // Use /api/checkout as configured
        const response = await api.post('/api/checkout', payload);

        return response.data;
    },

    /**
     * Download Receipt PDF
     * @param {number|string} transactionId
     * @returns {Promise<Blob>}
     */
    downloadReceipt: async (transactionId) => {
        const response = await api.get(
            `/api/transactions/${transactionId}/receipt/pdf`,
            {
                responseType: 'blob', // Important for file download
            },
        );

        // Helper to trigger download in browser
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `receipt-${transactionId}.pdf`); // Filename
        document.body.appendChild(link);
        link.click();
        link.remove();

        return true;
    },
    /**
     * Download Public Receipt PDF (By Code)
     * @param {string} transactionCode
     * @returns {Promise<boolean>}
     */
    downloadPublicReceipt: async (transactionCode) => {
        const response = await api.get(`/api/receipt/${transactionCode}/pdf`, {
            responseType: 'blob',
        });

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `receipt-${transactionCode}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();

        return true;
    },
};

export default checkoutService;
