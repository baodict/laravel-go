import { Form, Head, Link } from '@inertiajs/react';

import { fieldClass, panel, primaryButton } from '../../layouts/UserManagement';

export default function Login() {
    return (
        <main
            lang="vi"
            className="grid min-h-screen place-items-center bg-[#f6f7f3] px-5 py-12 text-stone-900 dark:bg-stone-950 dark:text-stone-100"
        >
            <Head title="Đăng nhập quản trị" />
            <section className={`${panel} w-full max-w-md p-6 sm:p-9`}>
                <Link href="/" className="text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300">
                    ← Trang chủ
                </Link>
                <h1 className="mt-6 text-3xl font-semibold tracking-tight">Đăng nhập quản trị</h1>
                <Form action="/login" method="post" resetOnError={['password']} className="mt-7 grid gap-5">
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <label htmlFor="email" className="mb-2 block text-sm font-semibold">
                                    Email
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="username"
                                    required
                                    className={fieldClass}
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={errors.email ? 'email-error' : undefined}
                                />
                                {errors.email && (
                                    <p
                                        id="email-error"
                                        role="alert"
                                        className="mt-2 text-sm text-red-700 dark:text-red-300"
                                    >
                                        {errors.email}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label htmlFor="password" className="mb-2 block text-sm font-semibold">
                                    Mật khẩu
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    className={fieldClass}
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={errors.password ? 'password-error' : undefined}
                                />
                                {errors.password && (
                                    <p
                                        id="password-error"
                                        role="alert"
                                        className="mt-2 text-sm text-red-700 dark:text-red-300"
                                    >
                                        {errors.password}
                                    </p>
                                )}
                            </div>
                            <button type="submit" disabled={processing} className={primaryButton}>
                                {processing ? 'Đang đăng nhập…' : 'Đăng nhập'}
                            </button>
                        </>
                    )}
                </Form>
            </section>
        </main>
    );
}
