'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { getUser } from '@/lib/auth';

export default function Home() {
    const router = useRouter();

    useEffect(() => {
        const user = getUser();
        console.log('Root Page Check:', user);
        if (user) {
            const role = Number(user.role);
            if (role === 1 || user.role === 'admin' || user.role === 'Admin') {
                router.replace('/admin/dashboard');
            } else {
                router.replace('/cashier');
            }
        } else {
            router.replace('/login');
        }
    }, [router]);

    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
    );
}
