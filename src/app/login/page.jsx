'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Coffee, AlertCircle } from 'lucide-react';
import { AnimatedGradientBackground } from '@/components/ui/animated-gradient-background';
import api from '@/lib/api';
import { setToken, setUser } from '@/lib/auth';
import { ROLES } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/api/login', {
                email,
                password,
            });

            // Handle response structure (checking for both direct and data-wrapped)
            const data = response.data.data || response.data;
            const token = data.token;

            // Fix: API returns flat structure where user details are siblings of token
            // If data.user exists, use it. Otherwise, assume data itself holds user props.
            const user = data.user || {
                id: data.user_id || data.id,
                name: data.name,
                email: data.email,
                role: data.role,
                avatar_url: data.avatar_url || data.avatar, // normalize to avatar_url
            };

            if (token) {
                setToken(token);
                if (user && user.role) {
                    setUser(user);

                    // ROLE-BASED REDIRECT
                    const role = Number(user.role);
                    if (role === ROLES.ADMIN || user.role === 'admin') {
                        router.push('/admin/dashboard');
                    } else if (
                        role === ROLES.CASHIER ||
                        user.role === 'cashier'
                    ) {
                        router.push('/cashier');
                    } else {
                        // Default fallback
                        router.push('/cashier');
                    }
                } else {
                    // If user data is missing but token exists, try fetching profile or default to cashier
                    router.push('/cashier');
                }
            } else {
                throw new Error('Token not received');
            }
        } catch (err) {
            // Only log if it's NOT a 401 error (401 is expected for invalid credentials)
            if (err.response?.status !== 401) {
                console.error('Login Error:', err);
            }
            const msg =
                err.response?.data?.message ||
                err.message ||
                'Login failed. Please check your credentials.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatedGradientBackground className="flex items-center justify-center p-4">
            {/* Centered Card */}
            <div className="w-full max-w-md space-y-8 bg-black/30 p-8 rounded-2xl backdrop-blur-md border border-white/10 shadow-2xl relative z-20">
                {/* Header */}
                <div className="flex flex-col space-y-2 text-center items-center">
                    <div className="flex items-center gap-2 text-white font-bold text-xl mb-2">
                        <Coffee className="h-8 w-8 text-amber-500" />
                        <span>Retaily</span>
                    </div>
                    <h1 className="text-2xl font-semibold tracking-tight text-white">
                        Welcome back
                    </h1>
                    <p className="text-sm text-neutral-400">
                        Login to access your cashier dashboard
                    </p>
                </div>

                {/* Form */}
                <div className="grid gap-6">
                    <form onSubmit={handleLogin}>
                        <div className="grid gap-4">
                            {/* Error Alert */}
                            {error && (
                                <div className="flex items-center gap-2 p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md">
                                    <AlertCircle className="h-4 w-4" />
                                    <span>{error}</span>
                                </div>
                            )}

                            <div className="grid gap-2">
                                <label
                                    htmlFor="email"
                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-white"
                                >
                                    Email
                                </label>
                                <Input
                                    id="email"
                                    placeholder="name@example.com"
                                    type="email"
                                    autoCapitalize="none"
                                    autoComplete="email"
                                    autoCorrect="off"
                                    className="bg-neutral-900/50 border-neutral-800 text-white placeholder:text-neutral-500 h-11"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <label
                                        htmlFor="password"
                                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-white"
                                    >
                                        Password
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            toast({
                                                title: 'Coming Soon',
                                                description:
                                                    'Forgot Password feature is under development.',
                                            })
                                        }
                                        className="ml-auto inline-block text-sm underline text-neutral-400 hover:text-white"
                                    >
                                        Forgot?
                                    </button>
                                </div>

                                <Input
                                    id="password"
                                    type="password"
                                    className="bg-neutral-900/50 border-neutral-800 text-white h-11"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    required
                                />
                            </div>
                            <Button
                                type="submit"
                                className="bg-amber-600 hover:bg-amber-700 text-white h-11 font-medium text-base"
                                disabled={loading}
                            >
                                {loading ? 'Signing in...' : 'Sign In'}
                            </Button>

                            <div className="relative my-2">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t border-neutral-800" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-neutral-950 px-2 text-neutral-400">
                                        Or
                                    </span>
                                </div>
                            </div>
                            <Button
                                variant="outline"
                                type="button"
                                onClick={() =>
                                    toast({
                                        title: 'Coming Soon',
                                        description:
                                            'Github login is not yet supported.',
                                    })
                                }
                                className="bg-transparent border-neutral-700 text-white hover:bg-neutral-800 hover:text-white h-11"
                            >
                                Continue with Github
                            </Button>
                        </div>
                    </form>
                </div>

                <p className="px-8 text-center text-sm text-neutral-400">
                    Don&apos;t have an account?{' '}
                    <Link
                        href="/signup"
                        className="underline underline-offset-4 hover:text-amber-500 font-medium"
                    >
                        Sign Up
                    </Link>
                </p>
            </div>
        </AnimatedGradientBackground>
    );
}
