package form

import "encoding/json"

type AppItem struct {
	ID          uint64  `json:"id"`
	FolderID    *uint64 `json:"folderId,omitempty"`
	Name        string  `json:"name"`
	Icon        string  `json:"icon"`
	IsPublished bool    `json:"isPublished"`
	SortOrder   int     `json:"sortOrder"`
}

type CreateAppRequest struct {
	Name        string  `json:"name" binding:"required,max=128"`
	Icon        string  `json:"icon" binding:"omitempty,max=255"`
	IsPublished bool    `json:"isPublished"`
	FolderID    *uint64 `json:"folderId"`
}

type UpdateAppRequest struct {
	Name string `json:"name" binding:"required,max=128"`
}

type AppFolderItem struct {
	ID        uint64    `json:"id"`
	Name      string    `json:"name"`
	SortOrder int       `json:"sortOrder"`
	Apps      []AppItem `json:"apps"`
}

type AppWorkspaceItem struct {
	Folders     []AppFolderItem `json:"folders"`
	UnfiledApps []AppItem       `json:"unfiledApps"`
}

type CreateAppFolderRequest struct {
	Name string `json:"name" binding:"required,max=128"`
}

type ReorderAppFolderRequest struct {
	FolderIDs []uint64 `json:"folderIds" binding:"required"`
}

type AppOrderItem struct {
	ID       uint64  `json:"id" binding:"required"`
	FolderID *uint64 `json:"folderId"`
}

type ReorderAppsRequest struct {
	Items []AppOrderItem `json:"items" binding:"required"`
}

type DirectoryItem struct {
	ID        uint64          `json:"id"`
	AppID     uint64          `json:"appId"`
	ParentID  *uint64         `json:"parentId,omitempty"`
	FormID    *uint64         `json:"formId,omitempty"`
	Name      string          `json:"name"`
	SortOrder int             `json:"sortOrder"`
	Children  []DirectoryItem `json:"children"`
}

type CreateDirectoryRequest struct {
	Name     string  `json:"name" binding:"required,max=128"`
	ParentID *uint64 `json:"parentId"`
	FormID   *uint64 `json:"formId"`
}

type LinkDirectoryFormRequest struct {
	FormID *uint64 `json:"formId"`
}

type MoveDirectoryRequest struct {
	ParentID *uint64 `json:"parentId"`
}

type FormItem struct {
	ID          uint64  `json:"id"`
	AppID       uint64  `json:"appId"`
	GroupID     *uint64 `json:"groupId,omitempty"`
	Name        string  `json:"name"`
	FormKey     string  `json:"formKey"`
	DBKey       string  `json:"dbKey"`
	Description string  `json:"description"`
	Status      string  `json:"status"`
}

type FormGroupItem struct {
	ID        uint64 `json:"id"`
	AppID     uint64 `json:"appId"`
	Name      string `json:"name"`
	SortOrder int    `json:"sortOrder"`
}

type CreateFormGroupRequest struct {
	Name string `json:"name" binding:"required,max=128"`
}

type UpdateFormGroupRequest struct {
	Name string `json:"name" binding:"required,max=128"`
}

type ReorderFormGroupsRequest struct {
	GroupIDs []uint64 `json:"groupIds" binding:"required"`
}

type MoveFormRequest struct {
	GroupID *uint64 `json:"groupId"`
}

type CreateFormRequest struct {
	Name        string  `json:"name" binding:"required,max=128"`
	FormKey     string  `json:"formKey" binding:"required,max=64"`
	Description string  `json:"description" binding:"omitempty,max=512"`
	GroupID     *uint64 `json:"groupId"`
}

type UpdateFormInfoRequest struct {
	Name        string `json:"name" binding:"required,max=128"`
	Description string `json:"description" binding:"omitempty,max=512"`
}

type FormFieldItem struct {
	ID          uint64                `json:"id,omitempty"`
	FormFieldID uint64                `json:"formFieldId"`
	FormID      uint64                `json:"formId"`
	DIYTableID  uint64                `json:"diyTableId"`
	Name        string                `json:"name"`
	FieldKey    string                `json:"fieldKey"`
	DBKey       string                `json:"dbKey"`
	Type        string                `json:"type"`
	IsRequired  bool                  `json:"isRequired"`
	Config      json.RawMessage       `json:"config,omitempty"`
	SortOrder   int                   `json:"sortOrder"`
	LayoutProps []FieldLayoutPropItem `json:"layoutProps"`
	CreatedAt   string                `json:"createdAt,omitempty"`
	UpdatedAt   string                `json:"updatedAt,omitempty"`
}

type FieldLayoutPropItem struct {
	LayoutType string `json:"layoutType"`
	Visible    bool   `json:"visible"`
	Editable   bool   `json:"editable"`
	Required   bool   `json:"required"`
	SortOrder  int    `json:"sortOrder"`
}

type CreateFormFieldRequest struct {
	Name       string          `json:"name" binding:"required,max=128"`
	DIYTableID uint64          `json:"diyTableId"`
	FieldKey   string          `json:"fieldKey" binding:"required,max=64"`
	Type       string          `json:"type" binding:"required,max=64"`
	IsRequired bool            `json:"isRequired"`
	Config     json.RawMessage `json:"config"`
}

type UpdateFormFieldRequest struct {
	Name        string                `json:"name" binding:"required,max=128"`
	Type        string                `json:"type" binding:"required,max=64"`
	SortOrder   int                   `json:"sortOrder" binding:"required"`
	LayoutProps []FieldLayoutPropItem `json:"layoutProps"`
}

type ReorderFormFieldsRequest struct {
	FieldIDs []uint64 `json:"fieldIds" binding:"required"`
}

type ReplaceFormFieldsRequest struct {
	Fields []FormFieldItem `json:"fields" binding:"required"`
}

type DIYTableItem struct {
	ID            uint64  `json:"id"`
	FormID        uint64  `json:"formId"`
	TableKey      string  `json:"tableKey"`
	TableType     string  `json:"tableType"`
	ParentTableID *uint64 `json:"parentTableId,omitempty"`
	Name          string  `json:"name"`
	CreatedAt     string  `json:"createdAt,omitempty"`
	UpdatedAt     string  `json:"updatedAt,omitempty"`
}

type CreateDetailTableRequest struct {
	Name     string `json:"name" binding:"required,max=128"`
	TableKey string `json:"tableKey" binding:"required,max=64"`
}

type FormLayoutItem struct {
	ID            uint64          `json:"id,omitempty"`
	FormID        uint64          `json:"formId"`
	Name          string          `json:"name"`
	LayoutType    string          `json:"layoutType,omitempty"`
	Schema        json.RawMessage `json:"schema"`
	IsDefault     bool            `json:"isDefault"`
	IsView        bool            `json:"isView"`
	IsCreate      bool            `json:"isCreate"`
	IsEdit        bool            `json:"isEdit"`
	IsInitialized bool            `json:"isInitialized"`
	CreatedAt     string          `json:"createdAt,omitempty"`
	UpdatedAt     string          `json:"updatedAt,omitempty"`
}

type CreateFormLayoutRequest struct {
	Name string `json:"name" binding:"omitempty,max=128"`
}

type UpsertFormLayoutRequest struct {
	Schema json.RawMessage `json:"schema" binding:"required"`
}

type FormViewItem struct {
	ID        uint64          `json:"id,omitempty"`
	FormID    uint64          `json:"formId"`
	Name      string          `json:"name"`
	Config    json.RawMessage `json:"config"`
	IsDefault bool            `json:"isDefault"`
}

type UpsertFormViewRequest struct {
	Name   string          `json:"name" binding:"omitempty,max=128"`
	Config json.RawMessage `json:"config" binding:"required"`
}
