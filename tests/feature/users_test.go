package feature_test

import (
	"fmt"
	"net/url"
	"strings"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestOnlyAdministratorsCanManageUsers(t *testing.T) {
	client := tests.New(t)
	member := client.Create(factories.User)
	admin := client.Create(factories.User)
	if err := model.Update(client.Context(), &admin, db.Values{"is_admin": true}); err != nil {
		t.Fatal(err)
	}

	client.Get("/users").AssertRedirect("/login").AssertInertia("Auth/Login")
	client.Post("/users", nil).AssertRedirect("/login")
	client.ActingAs(&member).Get("/users").AssertForbidden()
	client.ActingAs(&member).Post("/users", nil).AssertForbidden()

	adminPath := fmt.Sprintf("/users/%d", admin.ID)
	administrator := client.ActingAs(&admin)
	administrator.Get(adminPath + "/edit").AssertForbidden()
	administrator.Put(adminPath, nil).AssertForbidden()
	administrator.Delete(adminPath).AssertForbidden()
	client.AssertModelExists(&admin)
}

func TestAdministratorCanSignInAndOut(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User)
	member := client.Create(factories.User)
	plain := "Nonguessable password 42"
	password, err := hash.Make(client.Context(), plain)
	if err != nil {
		t.Fatal(err)
	}
	if err := model.Update(client.Context(), &admin, db.Values{"is_admin": true, "password": password}); err != nil {
		t.Fatal(err)
	}
	if err := model.Update(client.Context(), &member, db.Values{"password": password}); err != nil {
		t.Fatal(err)
	}

	client.From("/login").Post("/login", url.Values{"email": {member.Email}, "password": {plain}}).
		AssertRedirectBackWithErrors("email")
	client.From("/login").Post("/login", url.Values{"email": {admin.Email}, "password": {"wrong password"}}).
		AssertRedirectBackWithErrors("email")
	client.Post("/login", url.Values{"email": {strings.ToUpper(admin.Email)}, "password": {plain}}).
		AssertRedirect("/users").AssertInertia("Users/Index")
	client.Post("/logout", nil).AssertRedirect("/login")
	client.Get("/users").AssertRedirect("/login")
}

func TestAdministratorCanCreateSearchUpdateAndDeleteMembers(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User)
	if err := model.Update(client.Context(), &admin, db.Values{"is_admin": true}); err != nil {
		t.Fatal(err)
	}
	administrator := client.ActingAs(&admin)
	administrator.Get("/users/create").AssertOK().AssertInertia("Users/Form")
	form := url.Values{
		"name":                  {"Member Example"},
		"email":                 {"MEMBER@EXAMPLE.NET"},
		"password":              {"Member password 2026"},
		"password_confirmation": {"different"},
		"is_admin":              {"true"},
	}
	administrator.From("/users/create").Post("/users", form).AssertRedirectBackWithErrors("password")
	form.Set("password_confirmation", form.Get("password"))
	administrator.Post("/users", form).AssertRedirect("/users").AssertFlash("status", "Đã tạo người dùng.")

	member, err := model.Query[models.User]().Where("email", "=", "member@example.net").First(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	if member.IsAdmin || member.Password == form.Get("password") || !hash.Check(form.Get("password"), member.Password) {
		t.Fatal("expected a member account with a hashed password")
	}

	administrator.From("/users/create").Post("/users", form).AssertRedirectBackWithErrors("email")
	administrator.Get("/users?search=MEMBER%40EXAMPLE").
		AssertOK().AssertInertia("Users/Index").
		AssertProp("users.total", 1).AssertProp("users.data.0.id", member.ID).
		AssertPropMissing("users.data.0.password").AssertPropMissing("users.data.0.remember_token")

	path := fmt.Sprintf("/users/%d", member.ID)
	administrator.Get(path+"/edit").AssertOK().AssertInertia("Users/Form").AssertProp("user.id", member.ID)
	administrator.Put(path, url.Values{"name": {"Updated Member"}, "email": {member.Email}}).AssertRedirect("/users")
	client.AssertDatabaseHas("users", db.Values{"id": member.ID, "name": "Updated Member", "password": member.Password})

	newPassword := "Updated password 2026"
	administrator.Put(path, url.Values{
		"name": {"Updated Member"}, "email": {"updated@example.net"},
		"password": {newPassword}, "password_confirmation": {newPassword},
	}).AssertRedirect("/users")
	updated, err := model.Find[models.User](client.Context(), member.ID)
	if err != nil {
		t.Fatal(err)
	}
	if updated.Email != "updated@example.net" || !hash.Check(newPassword, updated.Password) {
		t.Fatal("expected the new email and password")
	}

	administrator.Delete(path).AssertRedirect("/users")
	client.AssertModelMissing(&member)
	administrator.Get(path + "/edit").AssertNotFound()
}
