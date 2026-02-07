'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    UserX,
    UserCheck,
    Mail,
} from 'lucide-react';
import { DataTable } from '@/components/ui/data-table';
import { useAdminUsers } from '@/hooks/useAdminUsers';
import UserForm from '@/components/admin/UserForm';

export default function AdminUsersPage() {
    const {
        users,
        roles,
        meta,
        loading,
        error,
        filters,
        setFilterValue,
        setPage,
        createUser,
        updateUser,
        deleteUser,
        toggleUserStatus,
        reload,
    } = useAdminUsers();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleAddClick = () => {
        setEditingUser(null);
        setIsFormOpen(true);
    };

    const handleEditClick = (user) => {
        setEditingUser(user);
        setIsFormOpen(true);
    };

    const handleFormSubmit = async (formData) => {
        setIsSubmitting(true);
        try {
            let success = false;
            if (editingUser) {
                success = await updateUser(editingUser.id, formData);
            } else {
                success = await createUser(formData);
            }

            if (success) {
                setIsFormOpen(false);
                setEditingUser(null);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const columns = [
        {
            header: 'User',
            cell: (row) => (
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                        {row.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <p className="font-medium text-sm">{row.name}</p>
                        <div className="flex items-center text-xs text-muted-foreground gap-1">
                            <Mail className="h-3 w-3" />
                            {row.email}
                        </div>
                    </div>
                </div>
            ),
        },
        {
            header: 'Role',
            accessorKey: 'role',
            cell: (row) => (
                <Badge variant="secondary" className="capitalize">
                    {row.role}
                </Badge>
            ),
        },
        {
            header: 'Status',
            cell: (row) => (
                <Badge
                    variant={
                        row.is_active !== false ? 'success' : 'destructive'
                    }
                    className="capitalize shrink-0"
                >
                    {row.is_active !== false ? 'Active' : 'Inactive'}
                </Badge>
            ),
        },
        {
            header: 'Created At',
            accessorKey: 'created_at',
            cell: (row) => (
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(row.created_at).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                    })}
                </span>
            ),
        },
        {
            header: 'Actions',
            className: 'text-right',
            cell: (row) => (
                <div className="flex items-center justify-end gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => toggleUserStatus(row.id)}
                        title={
                            row.is_active !== false ? 'Deactivate' : 'Activate'
                        }
                    >
                        {row.is_active !== false ? (
                            <UserX className="h-4 w-4" />
                        ) : (
                            <UserCheck className="h-4 w-4" />
                        )}
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                        onClick={() => handleEditClick(row)}
                    >
                        <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => deleteUser(row.id)}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">
                        User Management
                    </h2>
                    <p className="text-muted-foreground">
                        Manage your staff and administrators.
                    </p>
                </div>

                <Button onClick={handleAddClick} className="w-full md:w-auto">
                    <Plus className="mr-2 h-4 w-4" /> Add User
                </Button>
            </div>

            <Card>
                <CardHeader className="pb-3 border-b">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <CardTitle>Users List</CardTitle>
                        <div className="relative w-full md:w-72">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name or email..."
                                className="pl-9"
                                value={filters.search}
                                onChange={(e) =>
                                    setFilterValue('search', e.target.value)
                                }
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pt-6">
                    {error ? (
                        <div className="p-8 text-center text-red-500 bg-red-50 rounded-lg border border-red-100">
                            <p className="font-medium">Error loading users</p>
                            <p className="text-sm">{error}</p>
                            <Button
                                variant="outline"
                                size="sm"
                                className="mt-4"
                                onClick={() => reload()}
                            >
                                Try Again
                            </Button>
                        </div>
                    ) : (
                        <DataTable
                            columns={columns}
                            data={users}
                            loading={loading}
                            emptyMessage="No users found."
                            pagination={{
                                ...meta,
                                onPageChange: setPage,
                            }}
                        />
                    )}
                </CardContent>
            </Card>

            <UserForm
                open={isFormOpen}
                onOpenChange={setIsFormOpen}
                onSubmit={handleFormSubmit}
                roles={roles}
                initialData={editingUser}
                isSubmitting={isSubmitting}
            />
        </div>
    );
}
