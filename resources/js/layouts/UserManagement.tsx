import { Form, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

export const primaryButton =
    'inline-flex min-h-10 items-center justify-center rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50 dark:bg-emerald-700 dark:hover:bg-emerald-600';
export const secondaryButton =
    'inline-flex min-h-10 items-center justify-center rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold hover:bg-stone-100 disabled:opacity-50 dark:border-stone-700 dark:hover:bg-stone-800';
export const fieldClass =
    'block min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-offset-2 focus:outline-emerald-700 dark:border-stone-700 dark:bg-stone-900';
export const panel = 'rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900';

export default function UserManagement({ children }: { children: ReactNode }) {
    return (
        <div lang="vi" className="min-h-screen bg-[#f6f7f3] text-stone-900 dark:bg-stone-950 dark:text-stone-100">
            <header className="border-b border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
                    <nav aria-label="Điều hướng chính" className="flex flex-wrap items-center gap-x-5 gap-y-2">
                        <Link
                            href="/"
                            className="text-sm font-semibold text-stone-600 hover:underline dark:text-stone-300"
                        >
                            Trang chủ
                        </Link>
                        <Link
                            href="/users"
                            className="text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300"
                        >
                            Người dùng
                        </Link>
                    </nav>
                    <Form action="/logout" method="post">
                        {({ processing }) => (
                            <button type="submit" className={secondaryButton} disabled={processing}>
                                Đăng xuất
                            </button>
                        )}
                    </Form>
                </div>
            </header>
            <main className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-12">{children}</main>
        </div>
    );
}
