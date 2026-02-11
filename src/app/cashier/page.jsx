'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { SidebarProvider } from '@/components/ui/sidebar';
import Topbar from '@/components/cashier/Topbar';
import AppSidebar from '@/components/cashier/AppSidebar';
import DashboardView from '@/components/cashier/DashboardView';
import ProductsView from '@/components/cashier/ProductsView';
import ReceiptsView from '@/components/cashier/ReceiptsView';
import TransactionsView from '@/components/cashier/TransactionsView';
import ProfileView from '@/components/cashier/ProfileView';

export default function CashierPage() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [activeView, setActiveView] = useState('dashboard');
    const [activeCategory, setActiveCategory] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    // Initialize search term from URL on mount
    useEffect(() => {
        const query = searchParams.get('search');
        if (query) {
            setSearchTerm(query);
            if (activeView !== 'products') {
                setActiveView('products');
            }
        }
    }, [searchParams]);

    // Handle Search Input & URL Sync
    const handleSearch = (term) => {
        setSearchTerm(term);

        const params = new URLSearchParams(searchParams);
        if (term) {
            params.set('search', term);
            // Auto-switch to products view if searching
            if (activeView !== 'products') setActiveView('products');
        } else {
            params.delete('search');
        }

        router.replace(`${pathname}?${params.toString()}`);
    };

    return (
        <SidebarProvider defaultOpen>
            <div className="h-screen w-full flex flex-col">
                <Topbar
                    onNavigate={setActiveView}
                    searchTerm={searchTerm}
                    onSearchChange={handleSearch}
                />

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
                            <ProductsView
                                activeCategory={activeCategory}
                                searchTerm={searchTerm}
                            />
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
