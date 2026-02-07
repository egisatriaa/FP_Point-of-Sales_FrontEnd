'use client';

import { useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import Topbar from '@/components/cashier/Topbar';
import AppSidebar from '@/components/cashier/AppSidebar';
import ProductGrid from '@/components/cashier/ProductGrid';
import CartPanel from '@/components/cashier/CartPanel';
import ReceiptsView from '@/components/cashier/ReceiptsView';

export default function CashierPage() {
    const [activeView, setActiveView] = useState('products');

    return (
        <SidebarProvider defaultOpen>
            <div className="h-screen flex flex-col">
                <Topbar />

                <div className="flex flex-1 overflow-hidden">
                    <AppSidebar
                        activeView={activeView}
                        onChangeView={setActiveView}
                    />

                    <main className="flex-1 overflow-hidden">
                        {activeView === 'products' && (
                            <div className="flex h-full">
                                <ProductGrid />
                                <CartPanel />
                            </div>
                        )}

                        {activeView === 'receipts' && <ReceiptsView />}
                    </main>
                </div>
            </div>
        </SidebarProvider>
    );
}
