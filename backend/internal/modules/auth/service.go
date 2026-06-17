package auth

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"gorm.io/gorm"

	"lowcode/backend/internal/config"
)

type Service struct {
	db     *gorm.DB
	tokens TokenManager
	auth   config.AuthConfig
}

func NewService(db *gorm.DB, authCfg config.AuthConfig) Service {
	return Service{
		db:     db,
		tokens: NewTokenManager(authCfg.JWTSecret, authCfg.JWTIssuer),
		auth:   authCfg,
	}
}

func (s Service) Register(ctx context.Context, req RegisterRequest) (TokenResponse, error) {
	// 注册流程：校验唯一性 -> 哈希密码 -> 写入 users -> 生成 JWT -> 返回当前用户。
	username := strings.TrimSpace(req.Username)
	displayName := strings.TrimSpace(req.DisplayName)
	if username == "" || displayName == "" {
		return TokenResponse{}, fmt.Errorf("username and display name are required")
	}

	var existingCount int64
	existingQuery := s.db.WithContext(ctx).Model(&User{}).Where("deleted_at IS NULL AND username = ?", username)
	if req.Email != nil && strings.TrimSpace(*req.Email) != "" {
		existingQuery = s.db.WithContext(ctx).Model(&User{}).
			Where("deleted_at IS NULL AND (username = ? OR email = ?)", username, strings.TrimSpace(*req.Email))
	}

	if err := existingQuery.Count(&existingCount).Error; err != nil {
		return TokenResponse{}, err
	}
	if existingCount > 0 {
		return TokenResponse{}, ErrUserExists
	}

	hashedPassword, err := HashPassword(req.Password, s.auth.PasswordCost)
	if err != nil {
		return TokenResponse{}, err
	}

	user := User{
		Username:     username,
		DisplayName:  displayName,
		Email:        req.Email,
		Phone:        req.Phone,
		PasswordHash: hashedPassword,
		Status:       "active",
	}

	if err := s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&user).Error; err != nil {
			return err
		}

		return nil
	}); err != nil {
		return TokenResponse{}, err
	}

	token, err := s.tokens.Generate(user.ID, s.auth.JWTExpiration())
	if err != nil {
		return TokenResponse{}, err
	}

	return s.buildTokenResponse(ctx, token, user.ID)
}

func (s Service) Login(ctx context.Context, req LoginRequest) (TokenResponse, error) {
	// 登录失败统一返回 ErrInvalidCredentials，不区分“用户不存在”和“密码错误”，避免泄露账号信息。
	account := normalizeLoginAccount(req)
	user, err := s.findActiveUserByAccount(ctx, account)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return TokenResponse{}, ErrInvalidCredentials
		}
		return TokenResponse{}, err
	}

	if err := VerifyPassword(user.PasswordHash, req.Password); err != nil {
		return TokenResponse{}, ErrInvalidCredentials
	}

	now := time.Now().UTC()
	if err := s.db.WithContext(ctx).Model(&User{}).
		Where("id = ?", user.ID).
		Update("last_login_at", now).Error; err != nil {
		return TokenResponse{}, err
	}

	token, err := s.tokens.Generate(user.ID, s.auth.JWTExpiration())
	if err != nil {
		return TokenResponse{}, err
	}

	return s.buildTokenResponse(ctx, token, user.ID)
}

func (s Service) ResetPassword(ctx context.Context, req ResetPasswordRequest) error {
	account := strings.TrimSpace(req.Account)
	if account == "" {
		return ErrInvalidCredentials
	}

	user, err := s.findActiveUserByAccount(ctx, account)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return ErrInvalidCredentials
		}
		return err
	}

	hashedPassword, err := HashPassword(req.Password, s.auth.PasswordCost)
	if err != nil {
		return err
	}

	return s.db.WithContext(ctx).Model(&User{}).
		Where("id = ?", user.ID).
		Update("password_hash", hashedPassword).Error
}

func (s Service) DefaultUserPassword(ctx context.Context) (string, error) {
	return s.getSystemSettingValue(ctx, "auth.default_user_password", "password123")
}

func (s Service) Profile(ctx context.Context, userID uint64) (AuthUser, error) {
	user, err := s.findActiveUserByID(ctx, userID)
	if err != nil {
		return AuthUser{}, err
	}

	roles, err := s.findRolesByUserID(ctx, userID)
	if err != nil {
		return AuthUser{}, err
	}

	return toAuthUser(user, roles), nil
}

func (s Service) Permissions(ctx context.Context, userID uint64) ([]PermissionItem, error) {
	if _, err := s.findActiveUserByID(ctx, userID); err != nil {
		return nil, err
	}

	// 权限来自 RBAC：user_roles -> role_permissions -> permissions。
	var permissions []Permission
	if err := s.db.WithContext(ctx).
		Table("permissions p").
		Select("DISTINCT p.*").
		Joins("JOIN role_permissions rp ON rp.permission_id = p.id").
		Joins("JOIN user_roles ur ON ur.role_id = rp.role_id").
		Joins("JOIN roles r ON r.id = ur.role_id").
		Where("ur.user_id = ? AND r.deleted_at IS NULL AND r.status = 'active' AND p.deleted_at IS NULL AND p.status = 'active'", userID).
		Scan(&permissions).Error; err != nil {
		return nil, err
	}

	items := make([]PermissionItem, 0, len(permissions))
	for _, permission := range permissions {
		items = append(items, PermissionItem{
			Code:     permission.Code,
			Name:     permission.Name,
			Module:   permission.Module,
			Resource: permission.Resource,
			Action:   permission.Action,
		})
	}

	return items, nil
}

func (s Service) buildTokenResponse(ctx context.Context, token string, userID uint64) (TokenResponse, error) {
	user, err := s.findActiveUserByID(ctx, userID)
	if err != nil {
		return TokenResponse{}, err
	}

	roles, err := s.findRolesByUserID(ctx, userID)
	if err != nil {
		return TokenResponse{}, err
	}

	return TokenResponse{
		AccessToken: token,
		TokenType:   "Bearer",
		ExpiresIn:   int64(s.auth.JWTExpiration().Seconds()),
		User:        toAuthUser(user, roles),
	}, nil
}

func (s Service) findActiveUserByAccount(ctx context.Context, account string) (User, error) {
	var user User
	err := s.db.WithContext(ctx).
		Where(
			"deleted_at IS NULL AND status = 'active' AND (username = ? OR email = ?)",
			strings.TrimSpace(account),
			strings.TrimSpace(account),
		).
		First(&user).Error
	return user, err
}

func normalizeLoginAccount(req LoginRequest) string {
	if strings.TrimSpace(req.Account) != "" {
		return strings.TrimSpace(req.Account)
	}

	return strings.TrimSpace(req.Username)
}

func (s Service) findActiveUserByID(ctx context.Context, userID uint64) (User, error) {
	var user User
	err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND id = ? AND status = 'active'", userID).
		First(&user).Error
	return user, err
}

func (s Service) findRolesByUserID(ctx context.Context, userID uint64) ([]string, error) {
	var roles []Role
	if err := s.db.WithContext(ctx).
		Table("roles r").
		Select("DISTINCT r.*").
		Joins("JOIN user_roles ur ON ur.role_id = r.id").
		Where("ur.user_id = ? AND r.deleted_at IS NULL AND r.status = 'active'", userID).
		Scan(&roles).Error; err != nil {
		return nil, err
	}

	roleCodes := make([]string, 0, len(roles))
	for _, role := range roles {
		roleCodes = append(roleCodes, role.Code)
	}

	return roleCodes, nil
}

func toAuthUser(user User, roles []string) AuthUser {
	return AuthUser{
		ID:          user.ID,
		Username:    user.Username,
		DisplayName: user.DisplayName,
		Email:       user.Email,
		Phone:       user.Phone,
		Roles:       roles,
	}
}

func (s Service) getSystemSettingValue(ctx context.Context, key string, fallback string) (string, error) {
	var value string
	err := s.db.WithContext(ctx).
		Table("system_settings").
		Select("value").
		Where("`key` = ?", key).
		Take(&value).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return fallback, nil
	}
	if err != nil {
		return "", err
	}

	value = strings.TrimSpace(value)
	if value == "" {
		return fallback, nil
	}

	return value, nil
}
