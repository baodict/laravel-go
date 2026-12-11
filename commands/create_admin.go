package commands

import (
	"context"
	"strings"

	"go.laravel.com/console"
	"go.laravel.com/hash"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type CreateAdmin struct{}

func (*CreateAdmin) Name() string        { return "user:create-admin" }
func (*CreateAdmin) Description() string { return "Create an administrator account" }

func (*CreateAdmin) Run(ctx context.Context, c *console.Console) error {
	name, err := c.Ask(ctx, "Name", console.Required())
	if err != nil {
		return err
	}
	email, err := c.Ask(ctx, "Email", console.Required())
	if err != nil {
		return err
	}
	password, err := c.Secret(ctx, "Password (at least 12 characters)", console.Required())
	if err != nil {
		return err
	}

	input := struct {
		Name     string `json:"name"`
		Email    string `json:"email"`
		Password string `json:"password"`
	}{strings.TrimSpace(name), strings.ToLower(strings.TrimSpace(email)), password}

	fields, err := validation.Validate(ctx, &input,
		rule.Field(&input.Name, rule.Required, rule.Max(255)),
		rule.Field(&input.Email, rule.Bail, rule.Required, rule.Email, rule.Max(255), model.Unique[models.User]().IgnoreCase()),
		rule.Field(&input.Password, rule.Required, rule.Min(12), hash.Password),
	)
	if err != nil {
		return err
	}
	if len(fields) != 0 {
		return &web.InputError{Fields: fields}
	}

	hashed, err := hash.Make(ctx, input.Password)
	if err != nil {
		return err
	}
	user := models.User{Name: input.Name, Email: input.Email, Password: hashed, IsAdmin: true}
	if err := model.Create(ctx, &user); err != nil {
		return err
	}

	c.Line("Administrator created.")
	return nil
}
