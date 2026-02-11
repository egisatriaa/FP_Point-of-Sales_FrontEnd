import api from '@/lib/api';

const cartService = {
    // Get current cart logic
    getCart: async () => {
        const response = await api.get('/api/cart');
        // Backend contract: Response cart object is source of truth
        // Should verify structure matches { status, total_quantity, total_amount, items: [] }
        return response.data;
    },

    // Add Item to Cart
    addToCart: async (productId, quantity = 1) => {
        const payload = {
            product_id: productId,
            quantity: quantity,
        };
        const response = await api.post('/api/cart', payload);
        return response.data; // Return updated cart
    },

    // Remove Item from Cart
    removeFromCart: async (cartItemId) => {
        const response = await api.delete(`/api/cart/${cartItemId}`);
        return response.data; // Return updated cart (or success status)
    },

    // Update Item Quantity
    updateQuantity: async (cartItemId, quantity) => {
        const payload = {
            quantity: quantity,
        };
        const response = await api.put(`/api/cart/${cartItemId}`, payload);
        return response.data;
    },

    // Clear Cart
    clearCart: async () => {
        const response = await api.delete('/api/cart');
        return response.data;
    },
};

export default cartService;
