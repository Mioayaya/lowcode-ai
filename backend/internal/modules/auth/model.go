package auth

import "time"

type User struct {
	ID           uint64     `gorm:"column:id;primaryKey;autoIncrement"`
	Username     string     `gorm:"column:username"`
	DisplayName  string     `gorm:"column:display_name"`
	Email        *string    `gorm:"column:email"`
	Phone        *string    `gorm:"column:phone"`
	PasswordHash string     `gorm:"column:password_hash"`
	Status       string     `gorm:"column:status"`
	LastLoginAt  *time.Time `gorm:"column:last_login_at"`
	CreatedAt    time.Time  `gorm:"column:created_at"`
	UpdatedAt    time.Time  `gorm:"column:updated_at"`
	DeletedAt    *time.Time `gorm:"column:deleted_at"`
}

func (User) TableName() string {
	return "users"
}

type Role struct {
	ID          uint64     `gorm:"column:id;primaryKey;autoIncrement"`
	Code        string     `gorm:"column:code"`
	Name        string     `gorm:"column:name"`
	Description string     `gorm:"column:description"`
	Status      string     `gorm:"column:status"`
	CreatedAt   time.Time  `gorm:"column:created_at"`
	UpdatedAt   time.Time  `gorm:"column:updated_at"`
	DeletedAt   *time.Time `gorm:"column:deleted_at"`
}

func (Role) TableName() string {
	return "roles"
}

type Permission struct {
	ID          uint64     `gorm:"column:id;primaryKey;autoIncrement"`
	Code        string     `gorm:"column:code"`
	Name        string     `gorm:"column:name"`
	Module      string     `gorm:"column:module"`
	Resource    string     `gorm:"column:resource"`
	Action      string     `gorm:"column:action"`
	Description string     `gorm:"column:description"`
	Status      string     `gorm:"column:status"`
	CreatedAt   time.Time  `gorm:"column:created_at"`
	UpdatedAt   time.Time  `gorm:"column:updated_at"`
	DeletedAt   *time.Time `gorm:"column:deleted_at"`
}

func (Permission) TableName() string {
	return "permissions"
}

type UserRole struct {
	UserID    uint64    `gorm:"column:user_id;primaryKey"`
	RoleID    uint64    `gorm:"column:role_id;primaryKey"`
	CreatedAt time.Time `gorm:"column:created_at"`
}

func (UserRole) TableName() string {
	return "user_roles"
}

type RolePermission struct {
	RoleID       uint64    `gorm:"column:role_id;primaryKey"`
	PermissionID uint64    `gorm:"column:permission_id;primaryKey"`
	CreatedAt    time.Time `gorm:"column:created_at"`
}

func (RolePermission) TableName() string {
	return "role_permissions"
}
