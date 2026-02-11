import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function AdminProfilePage() {
    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">
                Profile Settings
            </h2>

            <Card>
                <CardHeader>
                    <CardTitle>Account Information</CardTitle>
                    <CardDescription>
                        Update your profile details
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* TODO: Reuse ProfileView logic or create new form */}
                    <div className="space-y-2">
                        <Label>Name</Label>
                        <Input placeholder="Your Name" />
                    </div>
                    <div className="space-y-2">
                        <Label>Email</Label>
                        <Input placeholder="email@example.com" disabled />
                    </div>
                    <Button className="w-full sm:w-auto">Save Changes</Button>
                </CardContent>
            </Card>
        </div>
    );
}
