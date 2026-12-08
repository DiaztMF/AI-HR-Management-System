export type UserRole = 'admin' | 'hr_staff' | 'management';

export type User = {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    is_active: boolean;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};

export type FlashMessages = {
    success?: string | null;
    error?: string | null;
};
