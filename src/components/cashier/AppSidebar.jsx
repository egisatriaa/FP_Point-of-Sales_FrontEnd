import {
    Sidebar,
    SidebarHeader,
    SidebarFooter,
    SidebarContent,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarRail,
    SidebarMenuSub,
    SidebarMenuSubItem,
    SidebarMenuSubButton,
    SidebarTrigger,
} from '@/components/ui/sidebar';

import { useState, useEffect } from 'react';

import {
    Coffee,
    ShoppingCart,
    Receipt,
    BarChart3,
    Settings,
    ChevronRight,
    LayoutDashboard,
} from 'lucide-react';

export default function AppSidebar({
    activeView,
    onChangeView,
    activeCategory,
    onChangeCategory,
}) {
    const [isProductsOpen, setIsProductsOpen] = useState(
        activeView === 'products',
    );

    // Sync state with activeView if it changes externally
    useEffect(() => {
        if (activeView === 'products') {
            setIsProductsOpen(true);
        }
    }, [activeView]);

    return (
        <Sidebar collapsible="offcanvas">
            {/* HEADER */}
            <SidebarHeader>
                <div className="flex items-center justify-between px-4 py-3">
                    <div className="font-semibold">POS Cafe</div>
                    <SidebarTrigger className="ml-auto" />
                </div>
            </SidebarHeader>

            {/* CONTENT */}
            <SidebarContent>
                {/* CASHIER GROUP */}
                <SidebarGroup>
                    <SidebarGroupLabel>Cashier</SidebarGroupLabel>

                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    isActive={activeView === 'dashboard'}
                                    onClick={() => onChangeView('dashboard')}
                                    className="data-[active=true]:border-l-4 data-[active=true]:border-primary data-[active=true]:bg-sidebar-accent data-[active=true]:pl-2 transition-all"
                                >
                                    <LayoutDashboard />
                                    <span>Dashboard</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    isActive={activeView === 'products'}
                                    onClick={() => {
                                        if (activeView !== 'products') {
                                            onChangeView('products');
                                            setIsProductsOpen(true);
                                        } else {
                                            setIsProductsOpen(!isProductsOpen);
                                        }
                                        onChangeCategory('all');
                                    }}
                                    className="group/products data-[active=true]:border-l-4 data-[active=true]:border-primary data-[active=true]:bg-sidebar-accent data-[active=true]:pl-2 transition-all"
                                >
                                    <Coffee />
                                    <span>Products</span>
                                    <ChevronRight
                                        className={`ml-auto transition-transform duration-200 ${
                                            isProductsOpen ? 'rotate-90' : ''
                                        }`}
                                    />
                                </SidebarMenuButton>

                                {/* SUB MENU (Visible when Products is active) */}
                                {/* SUB MENU (Animated) */}
                                <div
                                    className={`grid overflow-hidden transition-all duration-300 ease-in-out ${
                                        isProductsOpen
                                            ? 'grid-rows-[1fr] opacity-100'
                                            : 'grid-rows-[0fr] opacity-0'
                                    }`}
                                >
                                    <div className="min-h-0">
                                        <SidebarMenuSub>
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    isActive={
                                                        activeCategory === 'all'
                                                    }
                                                    onClick={() =>
                                                        onChangeCategory('all')
                                                    }
                                                >
                                                    <span>All Products</span>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    isActive={
                                                        activeCategory ===
                                                        'food'
                                                    }
                                                    onClick={() =>
                                                        onChangeCategory('food')
                                                    }
                                                >
                                                    <span>Food</span>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    isActive={
                                                        activeCategory ===
                                                        'drink'
                                                    }
                                                    onClick={() =>
                                                        onChangeCategory(
                                                            'drink',
                                                        )
                                                    }
                                                >
                                                    <span>Drink</span>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    isActive={
                                                        activeCategory ===
                                                        'tools'
                                                    }
                                                    onClick={() =>
                                                        onChangeCategory(
                                                            'tools',
                                                        )
                                                    }
                                                >
                                                    <span>Tools</span>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        </SidebarMenuSub>
                                    </div>
                                </div>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    isActive={activeView === 'transactions'}
                                    onClick={() => onChangeView('transactions')}
                                    className="data-[active=true]:border-l-4 data-[active=true]:border-primary data-[active=true]:bg-sidebar-accent data-[active=true]:pl-2 transition-all"
                                >
                                    <ShoppingCart />
                                    <span>Transactions</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            {/* 🔥 RECEIPTS */}
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    isActive={activeView === 'receipts'}
                                    onClick={() => onChangeView('receipts')}
                                    className="data-[active=true]:border-l-4 data-[active=true]:border-primary data-[active=true]:bg-sidebar-accent data-[active=true]:pl-2 transition-all"
                                >
                                    <Receipt />
                                    <span>Receipts</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                {/* REPORT GROUP (OPTIONAL / FUTURE) */}
                <SidebarGroup>
                    <SidebarGroupLabel>Reports</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton>
                                    <BarChart3 />
                                    <span>Sales Report</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            {/* FOOTER */}
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            onClick={() => onChangeView('profile')}
                            isActive={activeView === 'profile'}
                            className="data-[active=true]:border-l-4 data-[active=true]:border-primary data-[active=true]:bg-sidebar-accent data-[active=true]:pl-2 transition-all"
                        >
                            <Settings />
                            <span>Settings (Profile)</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}
