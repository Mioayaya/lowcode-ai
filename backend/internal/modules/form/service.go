package form

import (
	"context"
	"encoding/json"
	"errors"
	"regexp"
	"strings"
	"time"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var keyPattern = regexp.MustCompile(`^[A-Za-z][A-Za-z0-9_]*$`)

type Service struct {
	db *gorm.DB
}

func NewService(db *gorm.DB) Service {
	return Service{db: db}
}

func (s Service) ListApps(ctx context.Context) ([]AppItem, error) {
	var apps []App
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL").
		Order("sort_order ASC, id DESC").
		Find(&apps).Error; err != nil {
		return nil, err
	}

	items := make([]AppItem, 0, len(apps))
	for _, app := range apps {
		items = append(items, toAppItem(app))
	}
	return items, nil
}

func (s Service) CreateApp(ctx context.Context, req CreateAppRequest, actorID uint64) (AppItem, error) {
	name := strings.TrimSpace(req.Name)
	if name == "" {
		return AppItem{}, ErrInvalidRequest
	}

	app := App{
		Name:        name,
		Icon:        strings.TrimSpace(req.Icon),
		IsPublished: req.IsPublished,
		CreatedBy:   &actorID,
		UpdatedBy:   &actorID,
	}
	if err := s.db.WithContext(ctx).Create(&app).Error; err != nil {
		return AppItem{}, err
	}

	return toAppItem(app), nil
}

func (s Service) DeleteApp(ctx context.Context, appID uint64) error {
	if _, err := s.findAppByID(ctx, appID); err != nil {
		return err
	}

	var count int64
	if err := s.db.WithContext(ctx).Model(&Form{}).
		Where("deleted_at IS NULL AND app_id = ?", appID).
		Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return ErrAppNotEmpty
	}

	if err := s.db.WithContext(ctx).Model(&AppDirectory{}).
		Where("deleted_at IS NULL AND app_id = ?", appID).
		Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return ErrAppNotEmpty
	}

	now := time.Now().UTC()
	return s.db.WithContext(ctx).Model(&App{}).
		Where("id = ?", appID).
		Update("deleted_at", now).Error
}

func (s Service) ListDirectories(ctx context.Context, appID uint64) ([]DirectoryItem, error) {
	if _, err := s.findAppByID(ctx, appID); err != nil {
		return nil, err
	}

	var directories []AppDirectory
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND app_id = ?", appID).
		Order("sort_order ASC, id ASC").
		Find(&directories).Error; err != nil {
		return nil, err
	}

	return buildDirectoryTree(directories), nil
}

func (s Service) CreateDirectory(ctx context.Context, appID uint64, req CreateDirectoryRequest, actorID uint64) (DirectoryItem, error) {
	if _, err := s.findAppByID(ctx, appID); err != nil {
		return DirectoryItem{}, err
	}

	name := strings.TrimSpace(req.Name)
	if name == "" {
		return DirectoryItem{}, ErrInvalidRequest
	}

	if req.ParentID != nil {
		parent, err := s.findDirectoryByID(ctx, *req.ParentID)
		if err != nil {
			return DirectoryItem{}, err
		}
		if parent.AppID != appID {
			return DirectoryItem{}, ErrCrossAppBinding
		}
	}

	if req.FormID != nil {
		form, err := s.findFormByID(ctx, *req.FormID)
		if err != nil {
			return DirectoryItem{}, err
		}
		if form.AppID != appID {
			return DirectoryItem{}, ErrCrossAppBinding
		}
	}

	directory := AppDirectory{
		AppID:     appID,
		ParentID:  req.ParentID,
		FormID:    req.FormID,
		Name:      name,
		CreatedBy: &actorID,
		UpdatedBy: &actorID,
	}
	if err := s.db.WithContext(ctx).Create(&directory).Error; err != nil {
		return DirectoryItem{}, err
	}

	return toDirectoryItem(directory), nil
}

func (s Service) LinkDirectoryForm(ctx context.Context, directoryID uint64, req LinkDirectoryFormRequest, actorID uint64) (DirectoryItem, error) {
	directory, err := s.findDirectoryByID(ctx, directoryID)
	if err != nil {
		return DirectoryItem{}, err
	}

	if req.FormID != nil {
		form, err := s.findFormByID(ctx, *req.FormID)
		if err != nil {
			return DirectoryItem{}, err
		}
		if form.AppID != directory.AppID {
			return DirectoryItem{}, ErrCrossAppBinding
		}
	}

	directory.FormID = req.FormID
	directory.UpdatedBy = &actorID
	if err := s.db.WithContext(ctx).Save(&directory).Error; err != nil {
		return DirectoryItem{}, err
	}

	return toDirectoryItem(directory), nil
}

func (s Service) ListForms(ctx context.Context, appID uint64) ([]FormItem, error) {
	if _, err := s.findAppByID(ctx, appID); err != nil {
		return nil, err
	}

	var forms []Form
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND app_id = ?", appID).
		Order("id DESC").
		Find(&forms).Error; err != nil {
		return nil, err
	}

	items := make([]FormItem, 0, len(forms))
	for _, form := range forms {
		items = append(items, toFormItem(form))
	}
	return items, nil
}

func (s Service) CreateForm(ctx context.Context, appID uint64, req CreateFormRequest, actorID uint64) (FormItem, error) {
	if _, err := s.findAppByID(ctx, appID); err != nil {
		return FormItem{}, err
	}

	name := strings.TrimSpace(req.Name)
	formKey := strings.TrimSpace(req.FormKey)
	dbKey := strings.TrimSpace(req.DBKey)
	if name == "" || formKey == "" || dbKey == "" {
		return FormItem{}, ErrInvalidRequest
	}
	if !isValidKey(formKey) || !isValidKey(dbKey) {
		return FormItem{}, ErrInvalidKey
	}

	var appKeyCount int64
	if err := s.db.WithContext(ctx).Model(&Form{}).
		Where("deleted_at IS NULL AND app_id = ? AND form_key = ?", appID, formKey).
		Count(&appKeyCount).Error; err != nil {
		return FormItem{}, err
	}
	if appKeyCount > 0 {
		return FormItem{}, ErrFormKeyExists
	}

	var dbKeyCount int64
	if err := s.db.WithContext(ctx).Model(&Form{}).
		Where("deleted_at IS NULL AND db_key = ?", dbKey).
		Count(&dbKeyCount).Error; err != nil {
		return FormItem{}, err
	}
	if dbKeyCount > 0 {
		return FormItem{}, ErrDBKeyExists
	}

	form := Form{
		AppID:       appID,
		Name:        name,
		FormKey:     formKey,
		DBKey:       dbKey,
		Description: strings.TrimSpace(req.Description),
		Status:      FormStatusDraft,
		CreatedBy:   &actorID,
		UpdatedBy:   &actorID,
	}

	if err := s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&form).Error; err != nil {
			return err
		}

		layout := FormLayout{
			FormID:     form.ID,
			LayoutType: LayoutTypeDefault,
			SchemaJSON: json.RawMessage(defaultLayoutSchema),
		}
		return tx.Create(&layout).Error
	}); err != nil {
		return FormItem{}, err
	}

	return toFormItem(form), nil
}

func (s Service) DeleteForm(ctx context.Context, formID uint64) error {
	if _, err := s.findFormByID(ctx, formID); err != nil {
		return err
	}

	var count int64
	if err := s.db.WithContext(ctx).Model(&AppDirectory{}).
		Where("deleted_at IS NULL AND form_id = ?", formID).
		Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return ErrFormInUse
	}

	now := time.Now().UTC()
	return s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Model(&FormField{}).Where("form_id = ? AND deleted_at IS NULL", formID).Update("deleted_at", now).Error; err != nil {
			return err
		}
		return tx.Model(&Form{}).Where("id = ?", formID).Update("deleted_at", now).Error
	})
}

func (s Service) GetForm(ctx context.Context, formID uint64) (FormItem, error) {
	form, err := s.findFormByID(ctx, formID)
	if err != nil {
		return FormItem{}, err
	}
	return toFormItem(form), nil
}

func (s Service) ListFields(ctx context.Context, formID uint64) ([]FormFieldItem, error) {
	if _, err := s.findFormByID(ctx, formID); err != nil {
		return nil, err
	}

	var fields []FormField
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND form_id = ?", formID).
		Order("sort_order ASC, id ASC").
		Find(&fields).Error; err != nil {
		return nil, err
	}

	items := make([]FormFieldItem, 0, len(fields))
	for _, field := range fields {
		items = append(items, toFieldItem(field))
	}
	return items, nil
}

func (s Service) ReplaceFields(ctx context.Context, formID uint64, req ReplaceFormFieldsRequest) ([]FormFieldItem, error) {
	if _, err := s.findFormByID(ctx, formID); err != nil {
		return nil, err
	}

	fields, err := normalizeFieldItems(formID, req.Fields)
	if err != nil {
		return nil, err
	}

	if err := s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("form_id = ?", formID).Delete(&FormField{}).Error; err != nil {
			return err
		}
		if len(fields) == 0 {
			return nil
		}
		return tx.Clauses(clause.OnConflict{DoNothing: true}).Create(&fields).Error
	}); err != nil {
		return nil, err
	}

	return s.ListFields(ctx, formID)
}

func (s Service) GetLayout(ctx context.Context, formID uint64, layoutType string) (FormLayoutItem, error) {
	if !isValidLayoutType(layoutType) {
		return FormLayoutItem{}, ErrInvalidLayoutType
	}
	if _, err := s.findFormByID(ctx, formID); err != nil {
		return FormLayoutItem{}, err
	}

	var layout FormLayout
	err := s.db.WithContext(ctx).
		Where("form_id = ? AND layout_type = ?", formID, layoutType).
		First(&layout).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		if layoutType != LayoutTypeDefault {
			return FormLayoutItem{
				FormID:     formID,
				LayoutType: layoutType,
				Schema:     json.RawMessage(defaultLayoutSchema),
			}, nil
		}
		return FormLayoutItem{}, ErrInvalidRequest
	}
	if err != nil {
		return FormLayoutItem{}, err
	}

	return toLayoutItem(layout), nil
}

func (s Service) UpsertLayout(ctx context.Context, formID uint64, layoutType string, req UpsertFormLayoutRequest) (FormLayoutItem, error) {
	if !isValidLayoutType(layoutType) {
		return FormLayoutItem{}, ErrInvalidLayoutType
	}
	if _, err := s.findFormByID(ctx, formID); err != nil {
		return FormLayoutItem{}, err
	}
	if !isJSONObject(req.Schema) {
		return FormLayoutItem{}, ErrInvalidRequest
	}

	layout := FormLayout{
		FormID:     formID,
		LayoutType: layoutType,
		SchemaJSON: req.Schema,
	}
	if err := s.db.WithContext(ctx).
		Where("form_id = ? AND layout_type = ?", formID, layoutType).
		Assign(FormLayout{SchemaJSON: req.Schema}).
		FirstOrCreate(&layout).Error; err != nil {
		return FormLayoutItem{}, err
	}

	return toLayoutItem(layout), nil
}

func (s Service) GetView(ctx context.Context, formID uint64) (FormViewItem, error) {
	if _, err := s.findFormByID(ctx, formID); err != nil {
		return FormViewItem{}, err
	}

	var view FormView
	err := s.db.WithContext(ctx).
		Where("form_id = ? AND is_default = ?", formID, true).
		First(&view).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return FormViewItem{
			FormID:    formID,
			Name:      "默认视图",
			Config:    json.RawMessage(defaultViewConfig),
			IsDefault: true,
		}, nil
	}
	if err != nil {
		return FormViewItem{}, err
	}

	return toViewItem(view), nil
}

func (s Service) UpsertView(ctx context.Context, formID uint64, req UpsertFormViewRequest) (FormViewItem, error) {
	if _, err := s.findFormByID(ctx, formID); err != nil {
		return FormViewItem{}, err
	}
	if !isJSONObject(req.Config) {
		return FormViewItem{}, ErrInvalidRequest
	}

	name := strings.TrimSpace(req.Name)
	if name == "" {
		name = "默认视图"
	}

	view := FormView{
		FormID:     formID,
		Name:       name,
		ConfigJSON: req.Config,
		IsDefault:  true,
	}
	if err := s.db.WithContext(ctx).
		Where("form_id = ? AND is_default = ?", formID, true).
		Assign(FormView{Name: name, ConfigJSON: req.Config, IsDefault: true}).
		FirstOrCreate(&view).Error; err != nil {
		return FormViewItem{}, err
	}

	return toViewItem(view), nil
}

func (s Service) findAppByID(ctx context.Context, appID uint64) (App, error) {
	var app App
	err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND id = ?", appID).
		First(&app).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return App{}, ErrAppNotFound
	}
	return app, err
}

func (s Service) findDirectoryByID(ctx context.Context, directoryID uint64) (AppDirectory, error) {
	var directory AppDirectory
	err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND id = ?", directoryID).
		First(&directory).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return AppDirectory{}, ErrDirectoryNotFound
	}
	return directory, err
}

func (s Service) findFormByID(ctx context.Context, formID uint64) (Form, error) {
	var form Form
	err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND id = ?", formID).
		First(&form).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return Form{}, ErrFormNotFound
	}
	return form, err
}

func isValidKey(value string) bool {
	return keyPattern.MatchString(value)
}

func isValidLayoutType(layoutType string) bool {
	switch layoutType {
	case LayoutTypeDefault, LayoutTypeNew, LayoutTypeEdit, LayoutTypeView:
		return true
	default:
		return false
	}
}

func isValidFieldType(fieldType string) bool {
	switch fieldType {
	case FieldTypeText, FieldTypeNumber, FieldTypeDate, FieldTypeSelect, FieldTypeUser, FieldTypeAttachment:
		return true
	default:
		return false
	}
}

func isJSONObject(value json.RawMessage) bool {
	if len(value) == 0 || !json.Valid(value) {
		return false
	}

	var object map[string]any
	return json.Unmarshal(value, &object) == nil
}

func normalizeFieldItems(formID uint64, items []FormFieldItem) ([]FormField, error) {
	seen := make(map[string]struct{}, len(items))
	fields := make([]FormField, 0, len(items))
	for index, item := range items {
		name := strings.TrimSpace(item.Name)
		fieldKey := strings.TrimSpace(item.FieldKey)
		fieldType := strings.TrimSpace(item.Type)
		if name == "" || fieldKey == "" || fieldType == "" {
			return nil, ErrInvalidRequest
		}
		if !isValidKey(fieldKey) {
			return nil, ErrInvalidKey
		}
		if !isValidFieldType(fieldType) {
			return nil, ErrInvalidFieldType
		}
		if _, exists := seen[fieldKey]; exists {
			return nil, ErrFieldKeyExists
		}
		seen[fieldKey] = struct{}{}

		config := item.Config
		if len(config) == 0 {
			config = json.RawMessage(`{}`)
		}
		if !isJSONObject(config) {
			return nil, ErrInvalidRequest
		}

		sortOrder := item.SortOrder
		if sortOrder == 0 {
			sortOrder = index + 1
		}

		fields = append(fields, FormField{
			FormID:     formID,
			Name:       name,
			FieldKey:   fieldKey,
			Type:       fieldType,
			IsRequired: item.IsRequired,
			ConfigJSON: config,
			SortOrder:  sortOrder,
		})
	}
	return fields, nil
}

func buildDirectoryTree(directories []AppDirectory) []DirectoryItem {
	directoriesByID := make(map[uint64]AppDirectory, len(directories))
	childIDsByParentID := make(map[uint64][]uint64, len(directories))
	rootIDs := make([]uint64, 0)

	for _, directory := range directories {
		directoriesByID[directory.ID] = directory
	}

	for _, directory := range directories {
		if directory.ParentID == nil {
			rootIDs = append(rootIDs, directory.ID)
			continue
		}

		if _, ok := directoriesByID[*directory.ParentID]; !ok {
			rootIDs = append(rootIDs, directory.ID)
			continue
		}
		childIDsByParentID[*directory.ParentID] = append(childIDsByParentID[*directory.ParentID], directory.ID)
	}

	var buildNode func(uint64) DirectoryItem
	buildNode = func(directoryID uint64) DirectoryItem {
		item := toDirectoryItem(directoriesByID[directoryID])
		for _, childID := range childIDsByParentID[directoryID] {
			item.Children = append(item.Children, buildNode(childID))
		}
		return item
	}

	roots := make([]DirectoryItem, 0, len(rootIDs))
	for _, rootID := range rootIDs {
		roots = append(roots, buildNode(rootID))
	}
	return roots
}

func toAppItem(app App) AppItem {
	return AppItem{
		ID:          app.ID,
		Name:        app.Name,
		Icon:        app.Icon,
		IsPublished: app.IsPublished,
		SortOrder:   app.SortOrder,
	}
}

func toDirectoryItem(directory AppDirectory) DirectoryItem {
	return DirectoryItem{
		ID:        directory.ID,
		AppID:     directory.AppID,
		ParentID:  directory.ParentID,
		FormID:    directory.FormID,
		Name:      directory.Name,
		SortOrder: directory.SortOrder,
		Children:  []DirectoryItem{},
	}
}

func toFormItem(form Form) FormItem {
	return FormItem{
		ID:          form.ID,
		AppID:       form.AppID,
		Name:        form.Name,
		FormKey:     form.FormKey,
		DBKey:       form.DBKey,
		Description: form.Description,
		Status:      form.Status,
	}
}

func toFieldItem(field FormField) FormFieldItem {
	return FormFieldItem{
		ID:         field.ID,
		Name:       field.Name,
		FieldKey:   field.FieldKey,
		Type:       field.Type,
		IsRequired: field.IsRequired,
		Config:     field.ConfigJSON,
		SortOrder:  field.SortOrder,
	}
}

func toLayoutItem(layout FormLayout) FormLayoutItem {
	return FormLayoutItem{
		FormID:     layout.FormID,
		LayoutType: layout.LayoutType,
		Schema:     layout.SchemaJSON,
	}
}

func toViewItem(view FormView) FormViewItem {
	return FormViewItem{
		ID:        view.ID,
		FormID:    view.FormID,
		Name:      view.Name,
		Config:    view.ConfigJSON,
		IsDefault: view.IsDefault,
	}
}
