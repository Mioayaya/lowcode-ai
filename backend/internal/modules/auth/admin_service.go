package auth

import (
	"context"
	"errors"
	"strings"
	"time"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

func (s Service) EnsureSystemAdmin(ctx context.Context, userID uint64) error {
	var count int64
	if err := s.db.WithContext(ctx).
		Table("roles r").
		Joins("JOIN user_roles ur ON ur.role_id = r.id").
		Where("ur.user_id = ? AND r.code = ? AND r.deleted_at IS NULL AND r.status = 'active'", userID, SystemAdminRoleCode).
		Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	var permissionCount int64
	if err := s.db.WithContext(ctx).
		Table("permissions p").
		Joins("JOIN role_permissions rp ON rp.permission_id = p.id").
		Joins("JOIN user_roles ur ON ur.role_id = rp.role_id").
		Joins("JOIN roles r ON r.id = ur.role_id").
		Where("ur.user_id = ? AND p.code IN ? AND r.deleted_at IS NULL AND r.status = 'active' AND p.deleted_at IS NULL AND p.status = 'active'", userID, []string{SystemAdminPermissionCode, ManageRBACPermissionCode}).
		Count(&permissionCount).Error; err != nil {
		return err
	}
	if permissionCount > 0 {
		return nil
	}

	return ErrForbidden
}

func (s Service) EnsureBackendConsoleAccess(ctx context.Context, userID uint64) error {
	var permissionCount int64
	if err := s.db.WithContext(ctx).
		Table("permissions p").
		Joins("JOIN role_permissions rp ON rp.permission_id = p.id").
		Joins("JOIN user_roles ur ON ur.role_id = rp.role_id").
		Joins("JOIN roles r ON r.id = ur.role_id").
		Where("ur.user_id = ? AND p.code IN ? AND r.deleted_at IS NULL AND r.status = 'active' AND p.deleted_at IS NULL AND p.status = 'active'", userID, []string{SystemAdminPermissionCode, AdminConsoleViewCode}).
		Count(&permissionCount).Error; err != nil {
		return err
	}
	if permissionCount > 0 {
		return nil
	}

	return ErrForbidden
}

func (s Service) EnsureAppFormManage(ctx context.Context, userID uint64) error {
	var permissionCount int64
	if err := s.db.WithContext(ctx).
		Table("permissions p").
		Joins("JOIN role_permissions rp ON rp.permission_id = p.id").
		Joins("JOIN user_roles ur ON ur.role_id = rp.role_id").
		Joins("JOIN roles r ON r.id = ur.role_id").
		Where("ur.user_id = ? AND p.code IN ? AND r.deleted_at IS NULL AND r.status = 'active' AND p.deleted_at IS NULL AND p.status = 'active'", userID, []string{SystemAdminPermissionCode, AppFormManageCode}).
		Count(&permissionCount).Error; err != nil {
		return err
	}
	if permissionCount > 0 {
		return nil
	}

	return ErrForbidden
}

func (s Service) ListUsers(ctx context.Context) ([]UserListItem, error) {
	var users []User
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL").
		Order("id DESC").
		Find(&users).Error; err != nil {
		return nil, err
	}

	items := make([]UserListItem, 0, len(users))
	for _, user := range users {
		roles, err := s.findRolesByUserID(ctx, user.ID)
		if err != nil {
			return nil, err
		}
		items = append(items, UserListItem{
			ID:          user.ID,
			Username:    user.Username,
			DisplayName: user.DisplayName,
			Email:       user.Email,
			Phone:       user.Phone,
			Status:      user.Status,
			Roles:       roles,
		})
	}

	return items, nil
}

func (s Service) CreateUser(ctx context.Context, req CreateAdminUserRequest) (UserListItem, error) {
	username := strings.TrimSpace(req.Username)
	displayName := strings.TrimSpace(req.DisplayName)
	email := strings.TrimSpace(req.Email)
	phone := normalizeOptionalString(req.Phone)
	if username == "" || displayName == "" || email == "" {
		return UserListItem{}, ErrInvalidRequest
	}

	var existingCount int64
	if err := s.db.WithContext(ctx).Model(&User{}).
		Where("deleted_at IS NULL AND (username = ? OR email = ?)", username, email).
		Count(&existingCount).Error; err != nil {
		return UserListItem{}, err
	}
	if existingCount > 0 {
		return UserListItem{}, ErrUserExists
	}

	defaultPassword, err := s.DefaultUserPassword(ctx)
	if err != nil {
		return UserListItem{}, err
	}

	hashedPassword, err := HashPassword(defaultPassword, s.auth.PasswordCost)
	if err != nil {
		return UserListItem{}, err
	}

	user := User{
		Username:     username,
		DisplayName:  displayName,
		Email:        &email,
		Phone:        phone,
		PasswordHash: hashedPassword,
		Status:       defaultStatus(req.Status),
	}

	if err := s.db.WithContext(ctx).Create(&user).Error; err != nil {
		return UserListItem{}, err
	}

	return UserListItem{
		ID:          user.ID,
		Username:    user.Username,
		DisplayName: user.DisplayName,
		Email:       user.Email,
		Phone:       user.Phone,
		Status:      user.Status,
		Roles:       []string{},
	}, nil
}

func (s Service) ListRoles(ctx context.Context) ([]RoleItem, error) {
	var roles []Role
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL").
		Order("id ASC").
		Find(&roles).Error; err != nil {
		return nil, err
	}

	items := make([]RoleItem, 0, len(roles))
	for _, role := range roles {
		permissions, err := s.findPermissionCodesByRoleID(ctx, role.ID)
		if err != nil {
			return nil, err
		}
		items = append(items, toRoleItem(role, permissions))
	}

	return items, nil
}

func (s Service) CreateRole(ctx context.Context, req CreateRoleRequest) (RoleItem, error) {
	role := Role{
		Code:        strings.TrimSpace(req.Code),
		Name:        strings.TrimSpace(req.Name),
		Description: strings.TrimSpace(req.Description),
		Status:      defaultStatus(req.Status),
	}

	if err := s.db.WithContext(ctx).Create(&role).Error; err != nil {
		return RoleItem{}, err
	}

	return toRoleItem(role, nil), nil
}

func (s Service) UpdateRole(ctx context.Context, roleID uint64, req UpdateRoleRequest) (RoleItem, error) {
	role, err := s.findRoleByID(ctx, roleID)
	if err != nil {
		return RoleItem{}, err
	}

	role.Name = strings.TrimSpace(req.Name)
	role.Description = strings.TrimSpace(req.Description)
	role.Status = defaultStatus(req.Status)

	if err := s.db.WithContext(ctx).Save(&role).Error; err != nil {
		return RoleItem{}, err
	}

	permissions, err := s.findPermissionCodesByRoleID(ctx, role.ID)
	if err != nil {
		return RoleItem{}, err
	}

	return toRoleItem(role, permissions), nil
}

func (s Service) DeleteRole(ctx context.Context, roleID uint64) error {
	role, err := s.findRoleByID(ctx, roleID)
	if err != nil {
		return err
	}
	if role.Code == SystemAdminRoleCode {
		return ErrProtectedRole
	}

	now := time.Now().UTC()
	return s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("role_id = ?", role.ID).Delete(&RolePermission{}).Error; err != nil {
			return err
		}
		if err := tx.Where("role_id = ?", role.ID).Delete(&UserRole{}).Error; err != nil {
			return err
		}
		return tx.Model(&Role{}).Where("id = ?", role.ID).Update("deleted_at", now).Error
	})
}

func (s Service) ListPermissions(ctx context.Context) ([]PermissionItem, error) {
	var permissions []Permission
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL").
		Order("id ASC").
		Find(&permissions).Error; err != nil {
		return nil, err
	}

	items := make([]PermissionItem, 0, len(permissions))
	for _, permission := range permissions {
		items = append(items, toPermissionItem(permission))
	}

	return items, nil
}

func (s Service) CreatePermission(ctx context.Context, req CreatePermissionRequest) (PermissionItem, error) {
	permission := Permission{
		Code:        strings.TrimSpace(req.Code),
		Name:        strings.TrimSpace(req.Name),
		Module:      strings.TrimSpace(req.Module),
		Resource:    strings.TrimSpace(req.Resource),
		Action:      strings.TrimSpace(req.Action),
		Description: strings.TrimSpace(req.Description),
		Status:      defaultStatus(req.Status),
	}

	if err := s.db.WithContext(ctx).Create(&permission).Error; err != nil {
		return PermissionItem{}, err
	}

	return toPermissionItem(permission), nil
}

func (s Service) UpdatePermission(ctx context.Context, permissionID uint64, req UpdatePermissionRequest) (PermissionItem, error) {
	permission, err := s.findPermissionByID(ctx, permissionID)
	if err != nil {
		return PermissionItem{}, err
	}
	if permission.Code == SystemAdminPermissionCode {
		return PermissionItem{}, ErrProtectedPermission
	}

	permission.Name = strings.TrimSpace(req.Name)
	permission.Module = strings.TrimSpace(req.Module)
	permission.Resource = strings.TrimSpace(req.Resource)
	permission.Action = strings.TrimSpace(req.Action)
	permission.Description = strings.TrimSpace(req.Description)
	permission.Status = defaultStatus(req.Status)

	if err := s.db.WithContext(ctx).Save(&permission).Error; err != nil {
		return PermissionItem{}, err
	}

	return toPermissionItem(permission), nil
}

func (s Service) DeletePermission(ctx context.Context, permissionID uint64) error {
	permission, err := s.findPermissionByID(ctx, permissionID)
	if err != nil {
		return err
	}
	if permission.Code == SystemAdminPermissionCode {
		return ErrProtectedPermission
	}

	now := time.Now().UTC()
	return s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("permission_id = ?", permission.ID).Delete(&RolePermission{}).Error; err != nil {
			return err
		}
		return tx.Model(&Permission{}).Where("id = ?", permission.ID).Update("deleted_at", now).Error
	})
}

func (s Service) AssignRolePermissions(ctx context.Context, roleID uint64, permissionIDs []uint64) error {
	role, err := s.findRoleByID(ctx, roleID)
	if err != nil {
		return err
	}

	var permissions []Permission
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND id IN ?", permissionIDs).
		Find(&permissions).Error; err != nil {
		return err
	}
	if len(permissions) != len(uniqueUint64(permissionIDs)) {
		return ErrPermissionNotFound
	}

	return s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("role_id = ?", role.ID).Delete(&RolePermission{}).Error; err != nil {
			return err
		}

		assignments := make([]RolePermission, 0, len(permissionIDs))
		for _, permissionID := range uniqueUint64(permissionIDs) {
			assignments = append(assignments, RolePermission{
				RoleID:       role.ID,
				PermissionID: permissionID,
			})
		}
		if len(assignments) == 0 {
			return nil
		}

		return tx.Clauses(clause.OnConflict{DoNothing: true}).Create(&assignments).Error
	})
}

func (s Service) AssignUserRoles(ctx context.Context, userID uint64, roleIDs []uint64) error {
	if _, err := s.findUserByID(ctx, userID); err != nil {
		return err
	}

	var roles []Role
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND id IN ?", roleIDs).
		Find(&roles).Error; err != nil {
		return err
	}
	if len(roles) != len(uniqueUint64(roleIDs)) {
		return ErrRoleNotFound
	}

	return s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("user_id = ?", userID).Delete(&UserRole{}).Error; err != nil {
			return err
		}

		assignments := make([]UserRole, 0, len(roleIDs))
		for _, roleID := range uniqueUint64(roleIDs) {
			assignments = append(assignments, UserRole{
				UserID: userID,
				RoleID: roleID,
			})
		}
		if len(assignments) == 0 {
			return nil
		}

		return tx.Clauses(clause.OnConflict{DoNothing: true}).Create(&assignments).Error
	})
}

func (s Service) DeleteUser(ctx context.Context, userID uint64) error {
	user, err := s.findUserByID(ctx, userID)
	if err != nil {
		return err
	}
	if user.Username == "admin" {
		return ErrProtectedUser
	}

	now := time.Now().UTC()
	return s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("user_id = ?", user.ID).Delete(&UserRole{}).Error; err != nil {
			return err
		}
		return tx.Model(&User{}).Where("id = ?", user.ID).Update("deleted_at", now).Error
	})
}

func (s Service) ResetUserPassword(ctx context.Context, userID uint64) error {
	user, err := s.findUserByID(ctx, userID)
	if err != nil {
		return err
	}

	defaultPassword, err := s.DefaultUserPassword(ctx)
	if err != nil {
		return err
	}

	hashedPassword, err := HashPassword(defaultPassword, s.auth.PasswordCost)
	if err != nil {
		return err
	}

	return s.db.WithContext(ctx).Model(&User{}).
		Where("id = ?", user.ID).
		Update("password_hash", hashedPassword).Error
}

func (s Service) findUserByID(ctx context.Context, userID uint64) (User, error) {
	var user User
	err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND id = ?", userID).
		First(&user).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return User{}, ErrUserNotFound
	}
	return user, err
}

func normalizeOptionalString(value *string) *string {
	if value == nil {
		return nil
	}

	trimmed := strings.TrimSpace(*value)
	if trimmed == "" {
		return nil
	}

	return &trimmed
}

func (s Service) findRoleByID(ctx context.Context, roleID uint64) (Role, error) {
	var role Role
	err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND id = ?", roleID).
		First(&role).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return Role{}, ErrRoleNotFound
	}
	return role, err
}

func (s Service) findPermissionByID(ctx context.Context, permissionID uint64) (Permission, error) {
	var permission Permission
	err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND id = ?", permissionID).
		First(&permission).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return Permission{}, ErrPermissionNotFound
	}
	return permission, err
}

func (s Service) findPermissionCodesByRoleID(ctx context.Context, roleID uint64) ([]string, error) {
	var permissions []Permission
	if err := s.db.WithContext(ctx).
		Table("permissions p").
		Select("DISTINCT p.*").
		Joins("JOIN role_permissions rp ON rp.permission_id = p.id").
		Where("rp.role_id = ? AND p.deleted_at IS NULL AND p.status = 'active'", roleID).
		Find(&permissions).Error; err != nil {
		return nil, err
	}

	codes := make([]string, 0, len(permissions))
	for _, permission := range permissions {
		codes = append(codes, permission.Code)
	}
	return codes, nil
}

func toRoleItem(role Role, permissions []string) RoleItem {
	return RoleItem{
		ID:            role.ID,
		Code:          role.Code,
		Name:          role.Name,
		Description:   role.Description,
		Status:        role.Status,
		SystemManaged: role.Code == SystemAdminRoleCode,
		Permissions:   permissions,
	}
}

func toPermissionItem(permission Permission) PermissionItem {
	return PermissionItem{
		ID:          permission.ID,
		Code:        permission.Code,
		Name:        permission.Name,
		Module:      permission.Module,
		Resource:    permission.Resource,
		Action:      permission.Action,
		Status:      permission.Status,
		Description: permission.Description,
	}
}

func defaultStatus(status string) string {
	status = strings.TrimSpace(status)
	if status == "" {
		return "active"
	}
	return status
}

func uniqueUint64(values []uint64) []uint64 {
	seen := make(map[uint64]struct{}, len(values))
	result := make([]uint64, 0, len(values))
	for _, value := range values {
		if _, exists := seen[value]; exists {
			continue
		}
		seen[value] = struct{}{}
		result = append(result, value)
	}
	return result
}
