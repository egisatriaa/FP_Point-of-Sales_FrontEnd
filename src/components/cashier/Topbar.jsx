import { SidebarTrigger } from '@/components/ui/sidebar';
import { Search, User, LogOut, Settings } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { LogoutDialog } from '@/components/LogoutDialog';

export default function Topbar({ onNavigate, searchTerm, onSearchChange }) {
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
    const { user, logout } = useCurrentUser();

    const userName = user?.name || 'Cashier';
    const userRole = user?.role || 'Staff';
    const userEmail = user?.email || '-';
    const userAvatar = user?.avatar_url;

    return (
        <header className="h-16 bg-white border-b flex items-center px-4 justify-between gap-4">
            <div className="flex items-center gap-3">
                <SidebarTrigger />
                <h1 className="text-xl font-bold text-primary">Retaily</h1>
            </div>

            {/* SEARCH BAR - Centered/Expanded */}
            <div className="flex-1 max-w-xl relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search products..."
                    value={searchTerm || ''}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="pl-9 w-full bg-muted/20 focus-visible:bg-white transition-all"
                />
            </div>

            {/* RIGHT SIDE ACTIONS */}
            <div className="flex items-center gap-3">
                {/* Search Icon for Mobile */}
                <Button variant="ghost" size="icon" className="md:hidden">
                    <Search className="h-5 w-5" />
                </Button>

                {/* PROFILE DROPDOWN */}
                <div className="relative">
                    <button
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                        className="flex items-center lg:pr-10 gap-2 hover:bg-muted p-1.5 rounded-full transition-colors border border-transparent hover:border-border outline-none focus:ring-2 focus:ring-ring"
                    >
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border">
                            {userAvatar ? (
                                <img
                                    src={userAvatar}
                                    alt={userName}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <User className="h-5 w-5 text-primary" />
                            )}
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
                                <button
                                    className="w-full text-left px-3 py-2 text-sm hover:bg-muted flex items-center gap-2"
                                    onClick={() => {
                                        onNavigate?.('profile');
                                        setIsProfileOpen(false);
                                    }}
                                >
                                    <User className="h-4 w-4" />
                                    Edit Profile
                                </button>
                                <button className="w-full text-left px-3 py-2 text-sm hover:bg-muted flex items-center gap-2">
                                    <Settings className="h-4 w-4" />
                                    Settings
                                </button>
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
