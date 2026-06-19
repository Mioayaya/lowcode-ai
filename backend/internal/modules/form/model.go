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
	GroupID     *uint64    `gorm:"column:group_id"`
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

type FormGroup struct {
	ID        uint64     `gorm:"column:id;primaryKey;autoIncrement"`
	AppID     uint64     `gorm:"column:app_id"`
	Name      string     `gorm:"column:name"`
	SortOrder int        `gorm:"column:sort_order"`
	CreatedBy *uint64    `gorm:"column:created_by"`
	UpdatedBy *uint64    `gorm:"column:updated_by"`
	CreatedAt time.Time  `gorm:"column:created_at"`
	UpdatedAt time.Time  `gorm:"column:updated_at"`
	DeletedAt *time.Time `gorm:"column:deleted_at"`
}

func (FormGroup) TableName() string {
	return "form_groups"
}

type FormField struct {
	ID         uint64          `gorm:"column:id;primaryKey;autoIncrement"`
	FormID     uint64          `gorm:"column:form_id"`
	DIYTableID uint64          `gorm:"column:diy_table_id"`
	Name       string          `gorm:"column:name"`
	FieldKey   string          `gorm:"column:field_key"`
	DBKey      string          `gorm:"column:db_key"`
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

type FormFieldLayoutProp struct {
	ID          uint64    `gorm:"column:id;primaryKey;autoIncrement"`
	FormFieldID uint64    `gorm:"column:form_field_id"`
	FormID      uint64    `gorm:"column:form_id"`
	DIYTableID  uint64    `gorm:"column:diy_table_id"`
	LayoutType  string    `gorm:"column:layout_type"`
	Visible     bool      `gorm:"column:visible"`
	Editable    bool      `gorm:"column:editable"`
	Required    bool      `gorm:"column:required"`
	SortOrder   int       `gorm:"column:sort_order"`
	CreatedAt   time.Time `gorm:"column:created_at"`
	UpdatedAt   time.Time `gorm:"column:updated_at"`
}

func (FormFieldLayoutProp) TableName() string {
	return "form_field_layout_props"
}

type DIYTable struct {
	ID            uint64     `gorm:"column:id;primaryKey;autoIncrement"`
	FormID        uint64     `gorm:"column:form_id"`
	TableKey      string     `gorm:"column:table_key"`
	TableType     string     `gorm:"column:table_type"`
	ParentTableID *uint64    `gorm:"column:parent_table_id"`
	Name          string     `gorm:"column:name"`
	CreatedAt     time.Time  `gorm:"column:created_at"`
	UpdatedAt     time.Time  `gorm:"column:updated_at"`
	DeletedAt     *time.Time `gorm:"column:deleted_at"`
}

func (DIYTable) TableName() string {
	return "diy_tables"
}

type DIYFormField struct {
	ID          uint64     `gorm:"column:id;primaryKey;autoIncrement"`
	FormID      uint64     `gorm:"column:form_id"`
	DIYTableID  uint64     `gorm:"column:diy_table_id"`
	FormFieldID uint64     `gorm:"column:form_field_id"`
	FieldKey    string     `gorm:"column:field_key"`
	DBKey       string     `gorm:"column:db_key"`
	ColumnType  string     `gorm:"column:column_type"`
	CreatedAt   time.Time  `gorm:"column:created_at"`
	UpdatedAt   time.Time  `gorm:"column:updated_at"`
	DeletedAt   *time.Time `gorm:"column:deleted_at"`
}

func (DIYFormField) TableName() string {
	return "diy_form_fields"
}

type OptionSet struct {
	ID          uint64     `gorm:"column:id;primaryKey;autoIncrement"`
	AppID       *uint64    `gorm:"column:app_id"`
	Name        string     `gorm:"column:name"`
	OptionKey   string     `gorm:"column:option_key"`
	Scope       string     `gorm:"column:scope"`
	Description string     `gorm:"column:description"`
	CreatedAt   time.Time  `gorm:"column:created_at"`
	UpdatedAt   time.Time  `gorm:"column:updated_at"`
	DeletedAt   *time.Time `gorm:"column:deleted_at"`
}

func (OptionSet) TableName() string {
	return "option_sets"
}

type OptionItem struct {
	ID          uint64     `gorm:"column:id;primaryKey;autoIncrement"`
	OptionSetID uint64     `gorm:"column:option_set_id"`
	Label       string     `gorm:"column:label"`
	Value       string     `gorm:"column:value"`
	Color       string     `gorm:"column:color"`
	SortOrder   int        `gorm:"column:sort_order"`
	IsEnabled   bool       `gorm:"column:is_enabled"`
	CreatedAt   time.Time  `gorm:"column:created_at"`
	UpdatedAt   time.Time  `gorm:"column:updated_at"`
	DeletedAt   *time.Time `gorm:"column:deleted_at"`
}

func (OptionItem) TableName() string {
	return "option_items"
}

type FormLayout struct {
	ID            uint64          `gorm:"column:id;primaryKey;autoIncrement"`
	FormID        uint64          `gorm:"column:form_id"`
	Name          string          `gorm:"column:name"`
	SchemaJSON    json.RawMessage `gorm:"column:schema_json;serializer:json"`
	IsDefault     bool            `gorm:"column:is_default"`
	IsView        bool            `gorm:"column:is_view"`
	IsCreate      bool            `gorm:"column:is_create"`
	IsEdit        bool            `gorm:"column:is_edit"`
	IsInitialized bool            `gorm:"column:is_initialized"`
	CreatedAt     time.Time       `gorm:"column:created_at"`
	UpdatedAt     time.Time       `gorm:"column:updated_at"`
	DeletedAt     *time.Time      `gorm:"column:deleted_at"`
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
