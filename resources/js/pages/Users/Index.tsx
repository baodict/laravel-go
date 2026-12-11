import { Form, Head, Link, usePage } from '@inertiajs/react';

import UserManagement, { fieldClass, panel, primaryButton, secondaryButton } from '../../layouts/UserManagement';

interface User {
    id: number;
    name: string;
    email: string;
    is_admin: boolean;
    created_at: string;
}

interface Props {
    users: {
        data: User[];
        total: number;
        current_page: number;
        last_page: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    search: string;
    admin: string;
}

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeZone: 'Asia/Ho_Chi_Minh' });
const editClass = 'rounded-md px-2 py-2 text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300';

export default function UsersIndex({ users, search, admin }: Props) {
    const { status } = usePage().flash;

    return (
        <UserManagement>
            <Head title="Quản lý người dùng" />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Quản lý người dùng</h1>
                    <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">Đăng nhập với tên {admin}</p>
                </div>
                <Link href="/users/create" className={primaryButton}>
                    + Thêm người dùng
                </Link>
            </div>
            {typeof status === 'string' && (
                <p
                    role="status"
                    className="mt-5 rounded-lg bg-emerald-100 px-4 py-3 text-sm font-medium text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100"
                >
                    {status}
                </p>
            )}

            <section aria-label="Danh sách người dùng" className={`${panel} mt-7 overflow-hidden`}>
                <div className="flex flex-wrap items-end justify-between gap-4 p-4 sm:p-5">
                    <Form
                        key={search}
                        action="/users"
                        method="get"
                        className="flex w-full flex-wrap items-end gap-2 sm:w-auto"
                    >
                        <div className="min-w-40 flex-1 sm:w-72">
                            <label htmlFor="search" className="mb-2 block text-sm font-semibold">
                                Tìm người dùng
                            </label>
                            <input
                                id="search"
                                name="search"
                                type="search"
                                defaultValue={search}
                                placeholder="Theo họ tên hoặc email"
                                className={fieldClass}
                            />
                        </div>
                        <button type="submit" className={secondaryButton}>
                            Tìm
                        </button>
                        {search && (
                            <Link href="/users" className={secondaryButton}>
                                Xóa bộ lọc
                            </Link>
                        )}
                    </Form>
                    <p className="pb-2 text-sm tabular-nums text-stone-600 dark:text-stone-400">
                        {users.total} người dùng
                    </p>
                </div>
                {users.data.length ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[42rem] text-left text-sm">
                            <thead className="border-y border-stone-200 bg-stone-50 text-stone-600 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-300">
                                <tr>
                                    <th scope="col" className="px-5 py-3 font-semibold">
                                        Họ và tên / Email
                                    </th>
                                    <th scope="col" className="px-4 py-3 font-semibold">
                                        Vai trò
                                    </th>
                                    <th scope="col" className="px-4 py-3 font-semibold">
                                        Ngày tạo
                                    </th>
                                    <th scope="col" className="px-5 py-3 text-right font-semibold">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                                {users.data.map((user) => (
                                    <tr key={user.id}>
                                        <th scope="row" className="max-w-80 px-5 py-4 font-medium break-all">
                                            <span className="block">{user.name}</span>
                                            <span className="mt-1 block font-normal text-stone-600 dark:text-stone-400">
                                                {user.email}
                                            </span>
                                        </th>
                                        <td className="px-4 py-4">
                                            <span
                                                className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${user.is_admin ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200' : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200'}`}
                                            >
                                                {user.is_admin ? 'Quản trị viên' : 'Người dùng'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-stone-600 dark:text-stone-400">
                                            <time dateTime={user.created_at}>
                                                {dateFormat.format(new Date(user.created_at))}
                                            </time>
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            {!user.is_admin && <UserActions user={user} />}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="border-t border-stone-200 px-5 py-12 text-center text-sm text-stone-600 dark:border-stone-800 dark:text-stone-400">
                        {search ? 'Không tìm thấy người dùng phù hợp.' : 'Chưa có người dùng.'}
                    </p>
                )}
                {users.last_page > 1 && (
                    <nav
                        aria-label="Phân trang"
                        className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 p-4 dark:border-stone-800 sm:px-5"
                    >
                        <span className="text-sm text-stone-600 dark:text-stone-400">
                            Trang {users.current_page} / {users.last_page}
                        </span>
                        <div className="flex gap-2">
                            {users.prev_page_url && (
                                <Link href={users.prev_page_url} className={secondaryButton}>
                                    Trang trước
                                </Link>
                            )}
                            {users.next_page_url && (
                                <Link href={users.next_page_url} className={secondaryButton}>
                                    Trang sau
                                </Link>
                            )}
                        </div>
                    </nav>
                )}
            </section>
        </UserManagement>
    );
}

function UserActions({ user }: { user: User }) {
    return (
        <div className="inline-flex items-center gap-1">
            <Link href={`/users/${user.id}/edit`} className={editClass} aria-label={`Sửa ${user.name}`}>
                Sửa
            </Link>
            <Form
                action={`/users/${user.id}`}
                method="delete"
                onBefore={() => window.confirm(`Xóa tài khoản của ${user.name} (${user.email})?`)}
            >
                {({ processing }) => (
                    <button
                        type="submit"
                        disabled={processing}
                        aria-label={`Xóa ${user.name}`}
                        className="rounded-md px-2 py-2 text-sm font-semibold text-red-700 hover:underline disabled:opacity-50 dark:text-red-300"
                    >
                        Xóa
                    </button>
                )}
            </Form>
        </div>
    );
}
