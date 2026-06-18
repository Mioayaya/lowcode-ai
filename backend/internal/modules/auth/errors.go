package auth

import "errors"

var (
	ErrInvalidCredentials  = errors.New("invalid credentials")
	ErrInvalidRequest      = errors.New("invalid request")
	ErrUserExists          = errors.New("username or email already exists")
	ErrWeakPassword        = errors.New("password does not meet requirements")
	ErrForbidden           = errors.New("forbidden")
	ErrProtectedRole       = errors.New("protected role cannot be changed")
	ErrProtectedPermission = errors.New("protected permission cannot be changed")
	ErrProtectedUser       = errors.New("protected user cannot be changed")
	ErrUserNotFound        = errors.New("user not found")
	ErrRoleNotFound        = errors.New("role not found")
	ErrPermissionNotFound  = errors.New("permission not found")
)
