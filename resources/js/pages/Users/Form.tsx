import { Form, Head, Link } from '@inertiajs/react';

import UserManagement, { fieldClass, panel, primaryButton, secondaryButton } from '../../layouts/UserManagement';

interface Props {
    user: { id: number; name: string; email: string } | null;
}

export default function UserForm({ user }: Props) {
    const title = user ? 'Chỉnh sửa người dùng' : 'Thêm người dùng';

    return (
        <UserManagement>
            <Head title={title} />
            <Link
                href="/users"
                className="text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300"
            >
                ← Danh sách người dùng
            </Link>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
            <Form
                action={user ? `/users/${user.id}` : '/users'}
                method={user ? 'put' : 'post'}
                resetOnError={['password', 'password_confirmation']}
                className={`${panel} mt-7 max-w-2xl p-6 sm:p-8`}
            >
                {({ errors, processing }) => (
                    <>
                        <div className="grid gap-5">
                            <Field
                                name="name"
                                label="Họ và tên"
                                defaultValue={user?.name}
                                autoComplete="off"
                                maxLength={255}
                                required
                                error={errors.name}
                            />
                            <Field
                                name="email"
                                label="Email"
                                type="email"
                                defaultValue={user?.email}
                                autoComplete="off"
                                maxLength={255}
                                required
                                error={errors.email}
                            />
                            <Field
                                name="password"
                                label={user ? 'Mật khẩu mới' : 'Mật khẩu'}
                                type="password"
                                autoComplete="new-password"
                                minLength={12}
                                required={!user}
                                error={errors.password}
                                hint={
                                    user
                                        ? 'Để trống để giữ mật khẩu hiện tại. Mật khẩu mới cần ít nhất 12 ký tự.'
                                        : 'Ít nhất 12 ký tự.'
                                }
                            />
                            <Field
                                name="password_confirmation"
                                label="Xác nhận mật khẩu"
                                type="password"
                                autoComplete="new-password"
                                required={!user}
                                error={errors.password_confirmation}
                            />
                        </div>
                        <div className="mt-7 flex flex-wrap gap-3 border-t border-stone-200 pt-5 dark:border-stone-800">
                            <button type="submit" disabled={processing} className={primaryButton}>
                                {processing ? 'Đang lưu…' : user ? 'Lưu thay đổi' : 'Tạo người dùng'}
                            </button>
                            <Link href="/users" className={secondaryButton}>
                                Hủy
                            </Link>
                        </div>
                    </>
                )}
            </Form>
        </UserManagement>
    );
}

interface FieldProps {
    name: string;
    label: string;
    type?: string;
    autoComplete: string;
    defaultValue?: string;
    minLength?: number;
    maxLength?: number;
    required: boolean;
    hint?: string;
    error?: string;
}

function Field({ name, label, hint, error, ...input }: FieldProps) {
    const descriptions = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ');

    return (
        <div>
            <label htmlFor={name} className="mb-2 block text-sm font-semibold">
                {label}
            </label>
            <input
                {...input}
                type={input.type ?? 'text'}
                id={name}
                name={name}
                className={fieldClass}
                aria-invalid={Boolean(error)}
                aria-describedby={descriptions || undefined}
            />
            {hint && (
                <p id={`${name}-hint`} className="mt-2 text-sm text-stone-600 dark:text-stone-400">
                    {hint}
                </p>
            )}
            {error && (
                <p id={`${name}-error`} role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">
                    {error}
                </p>
            )}
        </div>
    );
}
