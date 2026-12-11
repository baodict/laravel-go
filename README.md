# laravel-go

This repository hosts `baodict/laravel-go`, an application project that uses Laravel Go, the full-stack web framework developed by Laravel.

## Framework resources

- [Laravel Go on Laravel.com](https://laravel.com/go)
- [Laravel Go framework source](https://github.com/laravel/go-framework)
- [Official application starter v0.3.0](https://github.com/laravel/go/tree/v0.3.0)

## Local development

Install Go 1.27 or later, a Node.js version listed in `package.json`, and PostgreSQL. Start PostgreSQL and create the `laravel` database, or set `DATABASE_URL` in `.env` to match your local server.

```sh
go run . key:generate
npm ci
go run . migrate
npm run dev
```

`key:generate` creates `.env` from `.env.example` and sets the application key. If you need to change the database connection, edit `.env` before running migrations. The development server serves the welcome page at `http://127.0.0.1:8000`.

## Checks

```sh
npm run build
npm run types:check
go test ./...
```

The Go feature tests use PostgreSQL. The role configured in `DATABASE_URL` needs permission to create test databases.

## User management

Apply the migrations and create an administrator account from the console.

```sh
go run . migrate
go run . user:create-admin
```

Sign in at `/login` and open `/users` to search, add, edit, or delete member accounts. Administrator accounts are provisioned from the console and appear as read-only in the user list. Existing accounts have the member role after migration.

## Feedback and contributions

Use [GitHub Issues](https://github.com/baodict/laravel-go/issues) to suggest features or ask project questions. When proposing a feature, describe the problem it solves and include a short Go example if it helps explain the intended behavior.
