package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/middleware"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/sessions"
	"app/handlers/users"
	"app/handlers/welcome"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", welcome.Show)
	route.Get("/login", sessions.Create).Name("login")
	route.Post("/login", sessions.Store).Middleware(middleware.ThrottlePerMinute(10))

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Post("/logout", sessions.Destroy)

		route.Middleware(users.RequireAdmin{}).Group(func(route *routing.Router) {
			route.Get("/users", users.Index).Name("users.index")
			route.Get("/users/create", users.Create)
			route.Post("/users", users.Store)
			route.Get("/users/{user}/edit", users.Edit)
			route.Put("/users/{user}", users.Update)
			route.Delete("/users/{user}", users.Destroy)
		})
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
