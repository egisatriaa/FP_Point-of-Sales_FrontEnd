import { useState, useEffect } from 'react';
import { useProfile } from '@/hooks/useProfile';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
    User,
    Mail,
    Camera,
    Lock,
    Save,
    Loader2,
    AlertCircle,
    CheckCircle2,
} from 'lucide-react';

export default function ProfileView() {
    const {
        user,
        loading,
        error,
        success,
        updateProfile,
        changePassword,
        clearMessages,
    } = useProfile();

    // Local state for form inputs
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        current_password: '', // For security check if needed, backend specific
        password: '',
        password_confirmation: '',
    });

    const [imageFile, setImageFile] = useState(null);
    const [preview, setPreview] = useState(null);

    // Sync user data to form when loaded
    useEffect(() => {
        if (user.name) {
            setFormData((prev) => ({
                ...prev,
                name: user.name,
                email: user.email,
            }));
        }
        if (user.avatar_url) {
            setPreview(user.avatar_url);
        }
    }, [user]);

    // Handle Input Change
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        clearMessages();
    };

    // Handle Image Selection
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            // Create local preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // Submit Profile Update
    const onSaveProfile = async (e) => {
        e.preventDefault();

        const data = new FormData();
        data.append('name', formData.name);
        data.append('email', formData.email);
        if (imageFile) {
            data.append('image', imageFile); // Laravel usually expects 'image' or 'avatar' key
        }
        // If backend requires method spoofing for FormData
        // data.append('_method', 'PUT');

        await updateProfile(data);
    };

    // Submit Password Change
    const onChangePassword = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.password_confirmation) {
            alert('Password confirmation does not match!');
            return;
        }

        const success = await changePassword({
            current_password: formData.current_password,
            new_password: formData.password,
            new_password_confirmation: formData.password_confirmation,
        });

        if (success) {
            setFormData((prev) => ({
                ...prev,
                current_password: '',
                password: '',
                password_confirmation: '',
            }));
        }
    };

    return (
        <div className="h-full overflow-y-auto p-6 bg-slate-50/50">
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">
                        Account Settings
                    </h2>
                    <p className="text-muted-foreground">
                        Manage your profile details and security preferences.
                    </p>
                </div>

                {/* Notifications */}
                {error && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription className="whitespace-pre-wrap">
                            {error}
                        </AlertDescription>
                    </Alert>
                )}
                {success && (
                    <Alert className="bg-green-50 text-green-900 border-green-200">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <AlertTitle className="text-green-800">
                            Success
                        </AlertTitle>
                        <AlertDescription>{success}</AlertDescription>
                    </Alert>
                )}

                <Tabs defaultValue="profile" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
                        <TabsTrigger value="profile">
                            Profile Details
                        </TabsTrigger>
                        <TabsTrigger value="security">Security</TabsTrigger>
                    </TabsList>

                    {/* PROFILE TAB */}
                    <TabsContent value="profile" className="mt-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Personal Information</CardTitle>
                                <CardDescription>
                                    Update your public profile and avatar.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={onSaveProfile}
                                    className="space-y-8"
                                >
                                    {/* Avatar Upload */}
                                    <div className="flex flex-col sm:flex-row items-center gap-6">
                                        <div className="relative group">
                                            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-muted bg-slate-100 flex items-center justify-center shadow-sm">
                                                {preview ? (
                                                    <img
                                                        src={preview}
                                                        alt="Avatar"
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <User className="w-10 h-10 text-slate-400" />
                                                )}
                                            </div>
                                            <label className="absolute bottom-0 right-0 bg-primary text-primary-foreground p-1.5 rounded-full cursor-pointer hover:bg-primary/90 transition-colors shadow-sm ring-2 ring-white">
                                                <Camera className="w-4 h-4" />
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={handleImageChange}
                                                />
                                            </label>
                                        </div>
                                        <div className="text-center sm:text-left">
                                            <h3 className="font-medium">
                                                Profile Picture
                                            </h3>
                                            <p className="text-sm text-muted-foreground">
                                                Supports JPG, PNG or GIF. Max
                                                2MB.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">
                                                Full Name
                                            </Label>
                                            <div className="relative">
                                                <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    id="name"
                                                    name="name"
                                                    value={formData.name}
                                                    onChange={handleChange}
                                                    className="pl-9"
                                                    placeholder="Your name"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="email">
                                                Email Address
                                            </Label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    id="email"
                                                    name="email"
                                                    type="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    className="pl-9"
                                                    placeholder="Your email"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end pt-4">
                                        <Button
                                            type="submit"
                                            disabled={loading}
                                        >
                                            {loading ? (
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            ) : (
                                                <Save className="w-4 h-4 mr-2" />
                                            )}
                                            Save Changes
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* SECURITY TAB */}
                    <TabsContent value="security" className="mt-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Change Password</CardTitle>
                                <CardDescription>
                                    Ensure your account is secure with a strong
                                    password.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={onChangePassword}
                                    className="space-y-4 max-w-lg"
                                >
                                    <div className="space-y-2">
                                        <Label htmlFor="current_password">
                                            Current Password
                                        </Label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                id="current_password"
                                                name="current_password"
                                                type="password"
                                                value={
                                                    formData.current_password
                                                }
                                                onChange={handleChange}
                                                className="pl-9"
                                                placeholder="••••••••"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="password">
                                            New Password
                                        </Label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                id="password"
                                                name="password"
                                                type="password"
                                                value={formData.password}
                                                onChange={handleChange}
                                                className="pl-9"
                                                placeholder="••••••••"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="password_confirmation">
                                            Confirm New Password
                                        </Label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                id="password_confirmation"
                                                name="password_confirmation"
                                                type="password"
                                                value={
                                                    formData.password_confirmation
                                                }
                                                onChange={handleChange}
                                                className="pl-9"
                                                placeholder="••••••••"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-end pt-4">
                                        <Button
                                            type="submit"
                                            variant="secondary"
                                            disabled={loading}
                                        >
                                            {loading ? (
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            ) : (
                                                'Update Password'
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
