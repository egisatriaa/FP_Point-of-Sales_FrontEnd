'use client';

import AuthGuard from '@/components/auth/AuthGuard';

export default function CashierLayout({ children }) {
    return <AuthGuard>{children}</AuthGuard>;
}
