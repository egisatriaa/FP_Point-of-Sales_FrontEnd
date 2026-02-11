'use client';

import { SidebarProvider } from '@/components/ui/sidebar';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminTopbar from '@/components/admin/AdminTopbar';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function AdminLayout({ children }) {
    const { user, loading } = useCurrentUser();
    const router = useRouter();

    // TEMPORARY: Disabled Auth Guard for Dev Testing

    useEffect(() => {
        if (!loading) {
            console.log('AdminLayout Auth Check:', {
                user,
                role: user?.role,
                type: typeof user?.role,
            });
            if (!user) {
                console.log('No user, redirecting to login');
                router.replace('/login');
            } else {
                // Check for Admin role (1 or 'admin')
                const role = Number(user.role);
                const isAdmin =
                    role === 1 ||
                    user.role === 'admin' ||
                    user.role === 'Admin';

                if (!isAdmin) {
                    console.warn('Unauthorized access attempt by:', user.role);
                    router.replace('/cashier'); // Redirect unauthorized users
                } else {
                    console.log('Admin access granted');
                }
            }
        }
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!user || (Number(user.role) !== 1 && user.role !== 'admin')) {
        return null; // Return null while redirecting
    }

    return (
        <SidebarProvider defaultOpen>
            <div className="h-screen w-full flex flex-col bg-background">
                <div className="flex flex-1 overflow-hidden">
                    <AdminSidebar />

                    {/* MAIN CONTENT AREA */}
                    <div className="flex-1 flex flex-col overflow-hidden relative min-w-0">
                        <AdminTopbar />

                        <main className="flex-1 overflow-y-auto w-full p-6">
                            {children}
                        </main>
                    </div>
                </div>
            </div>
        </SidebarProvider>
    );
}
