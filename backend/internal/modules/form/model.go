package form

import (
	"encoding/json"
	"time"
)

type App struct {
	ID          uint64     `gorm:"column:id;primaryKey;autoIncrement"`
	FolderID    *uint64    `gorm:"column:folder_id"`
	Name        string     `gorm:"column:name"`
	Icon        string     `gorm:"column:icon"`
	IsPublished bool       `gorm:"column:is_published"`
	SortOrder   int        `gorm:"column:sort_order"`
	CreatedBy   *uint64    `gorm:"column:created_by"`
	UpdatedBy   *uint64    `gorm:"column:updated_by"`
	CreatedAt   time.Time  `gorm:"column:created_at"`
	UpdatedAt   time.Time  `gorm:"column:updated_at"`
	DeletedAt   *time.Time `gorm:"column:deleted_at"`
}

func (App) TableName() string {
	return "apps"
}

type AppFolder struct {
	ID        uint64     `gorm:"column:id;primaryKey;autoIncrement"`
	Name      string     `gorm:"column:name"`
	SortOrder int        `gorm:"column:sort_order"`
	CreatedBy *uint64    `gorm:"column:created_by"`
	UpdatedBy *uint64    `gorm:"column:updated_by"`
	CreatedAt time.Time  `gorm:"column:created_at"`
	UpdatedAt time.Time  `gorm:"column:updated_at"`
	DeletedAt *time.Time `gorm:"column:deleted_at"`
}

func (AppFolder) TableName() string {
	return "app_folders"
}

type AppDirectory struct {
	ID        uint64     `gorm:"column:id;primaryKey;autoIncrement"`
	AppID     uint64     `gorm:"column:app_id"`
	ParentID  *uint64    `gorm:"column:parent_id"`
	FormID    *uint64    `gorm:"column:form_id"`
	Name      string     `gorm:"column:name"`
	SortOrder int        `gorm:"column:sort_order"`
	CreatedBy *uint64    `gorm:"column:created_by"`
	UpdatedBy *uint64    `gorm:"column:updated_by"`
	CreatedAt time.Time  `gorm:"column:created_at"`
	UpdatedAt time.Time  `gorm:"column:updated_at"`
	DeletedAt *time.Time `gorm:"column:deleted_at"`
}

func (AppDirectory) TableName() string {
	return "app_directories"
}

type Form struct {
	ID          uint64     `gorm:"column:id;primaryKey;autoIncrement"`
	AppID       uint64     `gorm:"column:app_id"`
	Name        string     `gorm:"column:name"`
	FormKey     string     `gorm:"column:form_key"`
	DBKey       string     `gorm:"column:db_key"`
	Description string     `gorm:"column:description"`
	Status      string     `gorm:"column:status"`
	CreatedBy   *uint64    `gorm:"column:created_by"`
	UpdatedBy   *uint64    `gorm:"column:updated_by"`
	CreatedAt   time.Time  `gorm:"column:created_at"`
	UpdatedAt   time.Time  `gorm:"column:updated_at"`
	DeletedAt   *time.Time `gorm:"column:deleted_at"`
}

func (Form) TableName() string {
	return "forms"
}

type FormField struct {
	ID         uint64          `gorm:"column:id;primaryKey;autoIncrement"`
	FormID     uint64          `gorm:"column:form_id"`
	Name       string          `gorm:"column:name"`
	FieldKey   string          `gorm:"column:field_key"`
	Type       string          `gorm:"column:type"`
	IsRequired bool            `gorm:"column:is_required"`
	ConfigJSON json.RawMessage `gorm:"column:config_json;serializer:json"`
	SortOrder  int             `gorm:"column:sort_order"`
	CreatedAt  time.Time       `gorm:"column:created_at"`
	UpdatedAt  time.Time       `gorm:"column:updated_at"`
	DeletedAt  *time.Time      `gorm:"column:deleted_at"`
}

func (FormField) TableName() string {
	return "form_fields"
}

type FormLayout struct {
	ID         uint64          `gorm:"column:id;primaryKey;autoIncrement"`
	FormID     uint64          `gorm:"column:form_id"`
	LayoutType string          `gorm:"column:layout_type"`
	SchemaJSON json.RawMessage `gorm:"column:schema_json;serializer:json"`
	CreatedAt  time.Time       `gorm:"column:created_at"`
	UpdatedAt  time.Time       `gorm:"column:updated_at"`
}

func (FormLayout) TableName() string {
	return "form_layouts"
}

type FormView struct {
	ID         uint64          `gorm:"column:id;primaryKey;autoIncrement"`
	FormID     uint64          `gorm:"column:form_id"`
	Name       string          `gorm:"column:name"`
	ConfigJSON json.RawMessage `gorm:"column:config_json;serializer:json"`
	IsDefault  bool            `gorm:"column:is_default"`
	CreatedAt  time.Time       `gorm:"column:created_at"`
	UpdatedAt  time.Time       `gorm:"column:updated_at"`
}

func (FormView) TableName() string {
	return "form_views"
}
