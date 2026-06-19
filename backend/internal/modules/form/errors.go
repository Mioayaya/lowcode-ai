package form

import "errors"

var (
	ErrInvalidRequest       = errors.New("invalid request")
	ErrForbidden            = errors.New("forbidden")
	ErrAppNotFound          = errors.New("app not found")
	ErrAppFolderNotFound    = errors.New("app folder not found")
	ErrFormGroupNotFound    = errors.New("form group not found")
	ErrDirectoryNotFound    = errors.New("directory not found")
	ErrFormNotFound         = errors.New("form not found")
	ErrLayoutNotFound       = errors.New("layout not found")
	ErrFieldNotFound        = errors.New("field not found")
	ErrDIYTableNotFound     = errors.New("diy table not found")
	ErrFormKeyExists        = errors.New("form key already exists in app")
	ErrDBKeyExists          = errors.New("db key already exists")
	ErrInvalidKey           = errors.New("key must start with a letter and contain only letters, numbers, and underscores")
	ErrInvalidLayoutType    = errors.New("invalid layout type")
	ErrInvalidFieldType     = errors.New("invalid field type")
	ErrFieldKeyExists       = errors.New("field key already exists in form")
	ErrCrossAppBinding      = errors.New("directory and form must belong to the same app")
	ErrDirectoryHasChildren = errors.New("directory has children")
	ErrDirectoryMoveCycle   = errors.New("directory cannot be moved into itself or its children")
	ErrFormInUse            = errors.New("form is linked by directories")
	ErrAppNotEmpty          = errors.New("app contains forms or directories")
)
