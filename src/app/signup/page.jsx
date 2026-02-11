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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

export default function SignupPage() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState(''); // Stores role value (role_id or name)

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [validationErrors, setValidationErrors] = useState({});

    const handleSignup = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setValidationErrors({});

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        if (!role) {
            setError('Please select a role');
            setLoading(false);
            return;
        }

        try {
            const response = await api.post('/api/register', {
                name,
                email,
                password,
                password_confirmation: confirmPassword,
                role_id: role, // Assuming backend expects role_id. If it accepts string 'admin'/'cashier', this works too if values are strings. Given 'role id' error, it likely wants a value. I'll send the string 'cashier' or 'admin' which backend usually maps or I'll assume they are 1/2. Let's send the string 'cashier'/'admin' first as it's safer for systems like Spatie.
            });

            const data = response.data.data || response.data;

            if (data.token) {
                setToken(data.token);
                if (data.user) setUser(data.user);
                router.push('/cashier');
            } else {
                router.push('/login?registered=true');
            }
        } catch (err) {
            console.error('Signup Error:', err);

            let msg = 'Registration failed.';

            if (err.response) {
                if (err.response.status === 422 && err.response.data.errors) {
                    msg = 'Please check your input below.';
                    setValidationErrors(err.response.data.errors);
                } else {
                    msg = err.response.data.message || msg;
                }
            } else {
                msg = err.message || msg;
            }

            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatedGradientBackground className="flex items-center justify-center p-4">
            <div className="w-full max-w-md space-y-8 bg-black/30 p-8 rounded-2xl backdrop-blur-md border border-white/10 shadow-2xl relative z-20">
                <div className="flex flex-col space-y-2 text-center items-center">
                    <div className="flex items-center gap-2 text-white font-bold text-xl mb-2">
                        <Coffee className="h-8 w-8 text-amber-500" />
                        <span>Toko Retaily</span>
                    </div>
                    <h1 className="text-2xl font-semibold tracking-tight text-white">
                        Create an account
                    </h1>
                    <p className="text-sm text-neutral-400">
                        Enter your details to get started
                    </p>
                </div>

                <div className="grid gap-6">
                    <form onSubmit={handleSignup}>
                        <div className="grid gap-4">
                            {/* Error Alert */}
                            {error && (
                                <div className="flex flex-col gap-2 p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md">
                                    <div className="flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4" />
                                        <span className="font-semibold">
                                            {error}
                                        </span>
                                    </div>
                                    {/* List specific validation errors */}
                                    {Object.keys(validationErrors).length >
                                        0 && (
                                        <ul className="list-disc list-inside space-y-1 text-xs opacity-90 pl-1">
                                            {Object.entries(
                                                validationErrors,
                                            ).map(([field, messages]) => (
                                                <li key={field}>
                                                    {messages[0]}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            )}

                            {/* NAME */}
                            <div className="grid gap-2">
                                <label className="text-sm font-medium text-white">
                                    Full Name
                                </label>
                                <Input
                                    placeholder="John Doe"
                                    type="text"
                                    className="bg-neutral-900/50 border-neutral-800 text-white h-11"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>

                            {/* EMAIL */}
                            <div className="grid gap-2">
                                <label className="text-sm font-medium text-white">
                                    Email
                                </label>
                                <Input
                                    placeholder="name@example.com"
                                    type="email"
                                    className="bg-neutral-900/50 border-neutral-800 text-white h-11"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="grid gap-2">
                                <label className="text-sm font-medium text-white">
                                    Role
                                </label>
                                <Select onValueChange={setRole} required>
                                    <SelectTrigger className="bg-neutral-900/50 border-neutral-800 text-white h-11">
                                        <SelectValue placeholder="Select a role" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-neutral-900 border-neutral-800 text-white">
                                        <SelectItem
                                            value="2"
                                            className="focus:bg-neutral-800 focus:text-white"
                                        >
                                            Cashier
                                        </SelectItem>
                                        <SelectItem
                                            value="1"
                                            className="focus:bg-neutral-800 focus:text-white"
                                        >
                                            Admin
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* PASSWORD */}
                            <div className="grid gap-2">
                                <label className="text-sm font-medium text-white">
                                    Password
                                </label>
                                <Input
                                    type="password"
                                    className="bg-neutral-900/50 border-neutral-800 text-white h-11"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            {/* CONFIRM PASSWORD */}
                            <div className="grid gap-2">
                                <label className="text-sm font-medium text-white">
                                    Confirm Password
                                </label>
                                <Input
                                    type="password"
                                    className="bg-neutral-900/50 border-neutral-800 text-white h-11"
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <Button
                                type="submit"
                                className="bg-amber-600 hover:bg-amber-700 text-white h-11 font-medium text-base"
                                disabled={loading}
                            >
                                {loading ? 'Creating Account...' : 'Sign Up'}
                            </Button>
                        </div>
                    </form>
                </div>

                <p className="px-8 text-center text-sm text-neutral-400">
                    Already have an account?{' '}
                    <Link
                        href="/login"
                        className="underline underline-offset-4 hover:text-amber-500 font-medium"
                    >
                        Login
                    </Link>
                </p>
            </div>
        </AnimatedGradientBackground>
    );
}
