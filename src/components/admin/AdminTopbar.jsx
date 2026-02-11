'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { Search, User, LogOut, Settings } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { LogoutDialog } from '@/components/LogoutDialog';
import Link from 'next/link';

export default function AdminTopbar() {
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
    const { user, logout } = useCurrentUser();

    const userName = user?.name || 'Admin';
    const userRole = user?.role || 'Administrator';
    const userEmail = user?.email || '-';
    // const userAvatar = user?.avatar_url; // If available

    return (
        <header className="h-16 bg-white border-b flex items-center px-4 justify-between gap-4 sticky top-0 z-10">
            <div className="flex items-center gap-3">
                <SidebarTrigger />
                {/* <h1 className="text-xl font-bold text-primary">
                    POS Cafe Admins
                </h1> */}
            </div>

            {/* RIGHT SIDE ACTIONS */}
            <div className="flex items-center gap-3 ml-auto">
                {/* PROFILE DROPDOWN */}
                <div className="relative">
                    <button
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                        className="flex items-center lg:pr-10 gap-2 hover:bg-muted p-1.5 rounded-full transition-colors border border-transparent hover:border-border outline-none focus:ring-2 focus:ring-ring"
                    >
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border">
                            <User className="h-5 w-5 text-primary" />
                        </div>
                        <div className="hidden md:flex flex-col items-start text-sm">
                            <span className="font-medium leading-none">
                                {userName}
                            </span>
                            <span className="text-xs text-muted-foreground capitalize">
                                {userRole}
                            </span>
                        </div>
                    </button>

                    {/* DROPDOWN MENU */}
                    {isProfileOpen && (
                        <>
                            {/* Backdrop to close */}
                            <div
                                className="fixed inset-0 z-40"
                                onClick={() => setIsProfileOpen(false)}
                            />

                            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-lg shadow-lg border z-50 py-1 animate-in fade-in zoom-in-95 duration-200">
                                <div className="px-3 py-2 border-b md:hidden">
                                    <span className="font-medium text-sm">
                                        {userName}
                                    </span>
                                    <p className="text-xs text-muted-foreground">
                                        {userEmail}
                                    </p>
                                </div>
                                <Link
                                    href="/admin/profile"
                                    className="w-full text-left px-3 py-2 text-sm hover:bg-muted flex items-center gap-2"
                                    onClick={() => setIsProfileOpen(false)}
                                >
                                    <User className="h-4 w-4" />
                                    Edit Profile
                                </Link>
                                <div className="border-t my-1" />
                                <button
                                    className="w-full text-left px-3 py-2 text-sm text-destructive hover:bg-destructive/10 flex items-center gap-2"
                                    onClick={() => {
                                        setIsLogoutDialogOpen(true);
                                        setIsProfileOpen(false);
                                    }}
                                >
                                    <LogOut className="h-4 w-4" />
                                    Logout
                                </button>
                            </div>
                        </>
                    )}
                </div>

                <LogoutDialog
                    open={isLogoutDialogOpen}
                    onOpenChange={setIsLogoutDialogOpen}
                    onConfirm={logout}
                />
            </div>
        </header>
    );
}
