'use client';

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

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import {
    Coffee,
    ShoppingCart,
    BarChart3,
    Settings,
    ChevronRight,
    LayoutDashboard,
    Tags,
    Users,
} from 'lucide-react';

export default function AdminSidebar() {
    const pathname = usePathname();

    const isActive = (path) =>
        pathname === path || pathname.startsWith(path + '/');

    return (
        <Sidebar collapsible="offcanvas">
            {/* HEADER */}
            <SidebarHeader>
                <div className="flex items-center justify-between px-4 py-3">
                    <div className="font-semibold">Retaily Admin</div>
                    {/* <SidebarTrigger className="ml-auto" /> */}
                </div>
            </SidebarHeader>

            {/* CONTENT */}
            <SidebarContent>
                {/* ADMIN GROUP */}
                <SidebarGroup>
                    <SidebarGroupLabel>Management</SidebarGroupLabel>

                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    isActive={pathname === '/admin/dashboard'}
                                    className="data-[active=true]:border-l-4 data-[active=true]:border-primary data-[active=true]:bg-sidebar-accent data-[active=true]:pl-2 transition-all"
                                >
                                    <Link href="/admin/dashboard">
                                        <LayoutDashboard />
                                        <span>Dashboard</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            {/* PRODUCTS */}
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    isActive={pathname.startsWith(
                                        '/admin/products',
                                    )}
                                    className="data-[active=true]:border-l-4 data-[active=true]:border-primary data-[active=true]:bg-sidebar-accent data-[active=true]:pl-2 transition-all"
                                >
                                    <Link href="/admin/products">
                                        <Coffee />
                                        <span>Products</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            {/* CATEGORIES */}
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    isActive={pathname === '/admin/categories'}
                                    className="data-[active=true]:border-l-4 data-[active=true]:border-primary data-[active=true]:bg-sidebar-accent data-[active=true]:pl-2 transition-all"
                                >
                                    <Link href="/admin/categories">
                                        <Tags />
                                        <span>Categories</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            {/* TRANSACTIONS */}
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    isActive={
                                        pathname === '/admin/transactions'
                                    }
                                    className="data-[active=true]:border-l-4 data-[active=true]:border-primary data-[active=true]:bg-sidebar-accent data-[active=true]:pl-2 transition-all"
                                >
                                    <Link href="/admin/transactions">
                                        <ShoppingCart />
                                        <span>Transactions</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            {/* USERS */}
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    isActive={pathname === '/admin/users'}
                                    className="data-[active=true]:border-l-4 data-[active=true]:border-primary data-[active=true]:bg-sidebar-accent data-[active=true]:pl-2 transition-all"
                                >
                                    <Link href="/admin/users">
                                        <Users />
                                        <span>User Management</span>
                                    </Link>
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
                            asChild
                            isActive={pathname === '/admin/profile'}
                            className="data-[active=true]:border-l-4 data-[active=true]:border-primary data-[active=true]:bg-sidebar-accent data-[active=true]:pl-2 transition-all"
                        >
                            <Link href="/admin/profile">
                                <Settings />
                                <span>Settings (Profile)</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}
