package auth

type RegisterRequest struct {
	Username    string  `json:"username" binding:"required,min=3,max=64"`
	DisplayName string  `json:"displayName" binding:"required,max=128"`
	Email       *string `json:"email" binding:"required,email,max=255"`
	Phone       *string `json:"phone" binding:"omitempty,max=32"`
	Password    string  `json:"password" binding:"required,min=8,max=72"`
}

type LoginRequest struct {
	Account  string `json:"account"`
	Username string `json:"username"`
	Password string `json:"password" binding:"required"`
}

type ResetPasswordRequest struct {
	Account  string `json:"account" binding:"required"`
	Password string `json:"password" binding:"required,min=8,max=72"`
}

type AuthUser struct {
	ID          uint64   `json:"id"`
	Username    string   `json:"username"`
	DisplayName string   `json:"displayName"`
	Email       *string  `json:"email,omitempty"`
	Phone       *string  `json:"phone,omitempty"`
	Roles       []string `json:"roles"`
}

type UserListItem struct {
	ID          uint64   `json:"id"`
	Username    string   `json:"username"`
	DisplayName string   `json:"displayName"`
	Email       *string  `json:"email,omitempty"`
	Phone       *string  `json:"phone,omitempty"`
	Status      string   `json:"status"`
	Roles       []string `json:"roles"`
}

type CreateAdminUserRequest struct {
	Username    string  `json:"username" binding:"required,min=3,max=64"`
	DisplayName string  `json:"displayName" binding:"required,max=128"`
	Email       string  `json:"email" binding:"required,email,max=255"`
	Phone       *string `json:"phone" binding:"omitempty,max=32"`
	Status      string  `json:"status" binding:"omitempty,oneof=active disabled"`
}

type PermissionItem struct {
	ID          uint64 `json:"id,omitempty"`
	Code        string `json:"code"`
	Name        string `json:"name"`
	Module      string `json:"module"`
	Resource    string `json:"resource"`
	Action      string `json:"action"`
	Status      string `json:"status,omitempty"`
	Description string `json:"description,omitempty"`
}

type TokenResponse struct {
	AccessToken string   `json:"accessToken"`
	TokenType   string   `json:"tokenType"`
	ExpiresIn   int64    `json:"expiresIn"`
	User        AuthUser `json:"user"`
}

type RoleItem struct {
	ID            uint64   `json:"id"`
	Code          string   `json:"code"`
	Name          string   `json:"name"`
	Description   string   `json:"description"`
	Status        string   `json:"status"`
	SystemManaged bool     `json:"systemManaged"`
	Permissions   []string `json:"permissions,omitempty"`
}

type CreateRoleRequest struct {
	Code        string `json:"code" binding:"required,min=2,max=64"`
	Name        string `json:"name" binding:"required,max=128"`
	Description string `json:"description" binding:"omitempty,max=512"`
	Status      string `json:"status" binding:"omitempty,oneof=active disabled"`
}

type UpdateRoleRequest struct {
	Name        string `json:"name" binding:"required,max=128"`
	Description string `json:"description" binding:"omitempty,max=512"`
	Status      string `json:"status" binding:"omitempty,oneof=active disabled"`
}

type CreatePermissionRequest struct {
	Code        string `json:"code" binding:"required,min=3,max=128"`
	Name        string `json:"name" binding:"required,max=128"`
	Module      string `json:"module" binding:"required,max=64"`
	Resource    string `json:"resource" binding:"required,max=64"`
	Action      string `json:"action" binding:"required,max=64"`
	Description string `json:"description" binding:"omitempty,max=512"`
	Status      string `json:"status" binding:"omitempty,oneof=active disabled"`
}

type UpdatePermissionRequest struct {
	Name        string `json:"name" binding:"required,max=128"`
	Module      string `json:"module" binding:"required,max=64"`
	Resource    string `json:"resource" binding:"required,max=64"`
	Action      string `json:"action" binding:"required,max=64"`
	Description string `json:"description" binding:"omitempty,max=512"`
	Status      string `json:"status" binding:"omitempty,oneof=active disabled"`
}

type AssignRolePermissionsRequest struct {
	PermissionIDs []uint64 `json:"permissionIds" binding:"required"`
}

type AssignUserRolesRequest struct {
	RoleIDs []uint64 `json:"roleIds" binding:"required"`
}
