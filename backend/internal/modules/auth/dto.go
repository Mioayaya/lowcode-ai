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

type PermissionItem struct {
	Code     string `json:"code"`
	Name     string `json:"name"`
	Module   string `json:"module"`
	Resource string `json:"resource"`
	Action   string `json:"action"`
}

type TokenResponse struct {
	AccessToken string   `json:"accessToken"`
	TokenType   string   `json:"tokenType"`
	ExpiresIn   int64    `json:"expiresIn"`
	User        AuthUser `json:"user"`
}
