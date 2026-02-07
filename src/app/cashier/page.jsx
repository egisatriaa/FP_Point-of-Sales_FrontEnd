'use client';

import { useState } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import Topbar from '@/components/cashier/Topbar';
import AppSidebar from '@/components/cashier/AppSidebar';
import DashboardView from '@/components/cashier/DashboardView';
import ProductsView from '@/components/cashier/ProductsView';
import ReceiptsView from '@/components/cashier/ReceiptsView';
import TransactionsView from '@/components/cashier/TransactionsView';
import ProfileView from '@/components/cashier/ProfileView';

export default function CashierPage() {
    const [activeView, setActiveView] = useState('dashboard');
    const [activeCategory, setActiveCategory] = useState('all');

    return (
        <SidebarProvider defaultOpen>
            <div className="h-screen w-full flex flex-col">
                <Topbar onNavigate={setActiveView} />

                <div className="flex flex-1 overflow-hidden">
                    <AppSidebar
                        activeView={activeView}
                        onChangeView={setActiveView}
                        activeCategory={activeCategory}
                        onChangeCategory={setActiveCategory}
                    />

                    <main className="flex-1 overflow-hidden">
                        {activeView === 'dashboard' && <DashboardView />}
                        {activeView === 'products' && (
                            <ProductsView activeCategory={activeCategory} />
                        )}
                        {activeView === 'transactions' && <TransactionsView />}
                        {activeView === 'receipts' && <ReceiptsView />}
                        {activeView === 'profile' && <ProfileView />}
                    </main>
                </div>
            </div>
        </SidebarProvider>
    );
}
