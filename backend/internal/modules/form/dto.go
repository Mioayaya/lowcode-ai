package form

import "encoding/json"

type AppItem struct {
	ID          uint64 `json:"id"`
	Name        string `json:"name"`
	Icon        string `json:"icon"`
	IsPublished bool   `json:"isPublished"`
	SortOrder   int    `json:"sortOrder"`
}

type CreateAppRequest struct {
	Name        string `json:"name" binding:"required,max=128"`
	Icon        string `json:"icon" binding:"omitempty,max=255"`
	IsPublished bool   `json:"isPublished"`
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
