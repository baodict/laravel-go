package users

import (
	"net/http"
	"net/url"
	"strings"

	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type RequireAdmin struct{}

func (RequireAdmin) Handle(r *web.Request, next web.Next) *web.Response {
	if err := auth.Authorize(r, models.ManageUsers); err != nil {
		return web.Fail(err)
	}

	return next(r)
}

type userForm struct {
	Name                 string `json:"name"`
	Email                string `json:"email" transform:"lowercase"`
	Password             string `json:"password"`
	PasswordConfirmation string `json:"password_confirmation"`
}

func Index(r *web.Request) *web.Response {
	var filters struct {
		Search string `json:"search"`
	}
	if err := r.QueryInto(&filters); err != nil {
		return web.Fail(err)
	}
	search := strings.TrimSpace(filters.Search)

	query := model.Query[models.User]().OrderByDesc("id")
	if search != "" {
		query = query.WhereRaw("(strpos(lower(name), lower(?)) > 0 or strpos(lower(email), lower(?)) > 0)", search, search)
	}

	page, err := query.Paginate(r, r.Page(20))
	if err != nil {
		return web.Fail(err)
	}
	if page.CurrentPage() > page.LastPage() {
		return web.RedirectRoute("users.index", "search", search, "page", page.LastPage())
	}

	return inertia.Render("Users/Index", inertia.Props{
		"users":  page.Appends(url.Values{"search": {search}}),
		"search": search,
		"admin":  models.CurrentUser(r).Name,
	})
}

func Create(r *web.Request) *web.Response {
	return inertia.Render("Users/Form", inertia.Props{"user": nil})
}

func Store(r *web.Request) *web.Response {
	var form userForm
	if err := validateForm(r, &form, nil); err != nil {
		return web.Fail(err)
	}

	password, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	user := models.User{Name: form.Name, Email: form.Email, Password: password}
	if err := model.Create(r, &user); err != nil {
		return writeError(err)
	}

	inertia.Flash(r, "status", "Đã tạo người dùng.")
	return web.RedirectRoute("users.index")
}

func Edit(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}
	if user.IsAdmin {
		return web.Abort(http.StatusForbidden)
	}

	return inertia.Render("Users/Form", inertia.Props{"user": user})
}

func Update(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}
	if user.IsAdmin {
		return web.Abort(http.StatusForbidden)
	}

	var form userForm
	if err := validateForm(r, &form, &user); err != nil {
		return web.Fail(err)
	}

	values := db.Values{"name": form.Name}
	if !strings.EqualFold(form.Email, user.Email) {
		values["email"] = form.Email
		values["email_verified_at"] = nil
	}
	if form.Password != "" {
		password, err := hash.Make(r, form.Password)
		if err != nil {
			return web.Fail(err)
		}
		values["password"] = password
		values["remember_token"] = nil
	}

	affected, err := model.Query[models.User]().Where("id", "=", user.ID).Where("is_admin", "=", false).Update(r, values)
	if err != nil {
		return writeError(err)
	}
	if affected == 0 {
		return web.Abort(http.StatusNotFound)
	}

	inertia.Flash(r, "status", "Đã cập nhật người dùng.")
	return web.RedirectRoute("users.index")
}

func Destroy(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}
	if user.IsAdmin {
		return web.Abort(http.StatusForbidden)
	}

	if _, err := model.Query[models.User]().Where("id", "=", user.ID).Where("is_admin", "=", false).Delete(r); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "status", "Đã xóa người dùng.")
	return web.RedirectRoute("users.index")
}

func validateForm(r *web.Request, form *userForm, user *models.User) error {
	email := model.Unique[models.User]().IgnoreCase().Message("Email này đã được sử dụng.")
	password := []validation.Rule{rule.Min(12), hash.Password, rule.Confirmed}
	if user == nil {
		password = append(password, rule.Required)
	} else {
		email = email.Ignore(user)
	}

	return r.ValidateInto(form,
		rule.Field(&form.Name, rule.Required, rule.Max(255)),
		rule.Field(&form.Email, rule.Bail, rule.Required, rule.Email, rule.Max(255), email),
		rule.Field(&form.Password, password...),
	)
}

func writeError(err error) *web.Response {
	if db.IsUniqueViolation(err) {
		return web.Invalid("email", "Email này đã được sử dụng.")
	}

	return web.Fail(err)
}
