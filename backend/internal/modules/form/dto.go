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
	ID          uint64 `json:"id"`
	AppID       uint64 `json:"appId"`
	Name        string `json:"name"`
	FormKey     string `json:"formKey"`
	DBKey       string `json:"dbKey"`
	Description string `json:"description"`
	Status      string `json:"status"`
}

type CreateFormRequest struct {
	Name        string `json:"name" binding:"required,max=128"`
	FormKey     string `json:"formKey" binding:"required,max=64"`
	DBKey       string `json:"dbKey" binding:"required,max=64"`
	Description string `json:"description" binding:"omitempty,max=512"`
}

type FormFieldItem struct {
	ID         uint64          `json:"id,omitempty"`
	Name       string          `json:"name"`
	FieldKey   string          `json:"fieldKey"`
	Type       string          `json:"type"`
	IsRequired bool            `json:"isRequired"`
	Config     json.RawMessage `json:"config,omitempty"`
	SortOrder  int             `json:"sortOrder"`
}

type ReplaceFormFieldsRequest struct {
	Fields []FormFieldItem `json:"fields" binding:"required"`
}

type FormLayoutItem struct {
	FormID     uint64          `json:"formId"`
	LayoutType string          `json:"layoutType"`
	Schema     json.RawMessage `json:"schema"`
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
