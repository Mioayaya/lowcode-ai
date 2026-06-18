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
		Order("folder_id IS NOT NULL ASC, folder_id ASC, sort_order ASC, id DESC").
		Find(&apps).Error; err != nil {
		return nil, err
	}

	items := make([]AppItem, 0, len(apps))
	for _, app := range apps {
		items = append(items, toAppItem(app))
	}
	return items, nil
}

func (s Service) GetAppWorkspace(ctx context.Context) (AppWorkspaceItem, error) {
	var folders []AppFolder
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL").
		Order("sort_order ASC, id ASC").
		Find(&folders).Error; err != nil {
		return AppWorkspaceItem{}, err
	}

	var apps []App
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL").
		Order("folder_id IS NOT NULL ASC, folder_id ASC, sort_order ASC, id DESC").
		Find(&apps).Error; err != nil {
		return AppWorkspaceItem{}, err
	}

	folderItems := make([]AppFolderItem, 0, len(folders))
	folderItemsByID := make(map[uint64]*AppFolderItem, len(folders))
	for _, folder := range folders {
		item := AppFolderItem{
			ID:        folder.ID,
			Name:      folder.Name,
			SortOrder: folder.SortOrder,
			Apps:      []AppItem{},
		}
		folderItems = append(folderItems, item)
		folderItemsByID[folder.ID] = &folderItems[len(folderItems)-1]
	}

	unfiledApps := make([]AppItem, 0)
	for _, app := range apps {
		item := toAppItem(app)
		if app.FolderID == nil {
			unfiledApps = append(unfiledApps, item)
			continue
		}

		folder, ok := folderItemsByID[*app.FolderID]
		if !ok {
			unfiledApps = append(unfiledApps, item)
			continue
		}
		folder.Apps = append(folder.Apps, item)
	}

	return AppWorkspaceItem{
		Folders:     folderItems,
		UnfiledApps: unfiledApps,
	}, nil
}

func (s Service) CreateApp(ctx context.Context, req CreateAppRequest, actorID uint64) (AppItem, error) {
	name := strings.TrimSpace(req.Name)
	if name == "" {
		return AppItem{}, ErrInvalidRequest
	}
	if req.FolderID != nil {
		if _, err := s.findFolderByID(ctx, *req.FolderID); err != nil {
			return AppItem{}, err
		}
	}

	app := App{
		FolderID:    req.FolderID,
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

func (s Service) UpdateApp(ctx context.Context, appID uint64, req UpdateAppRequest, actorID uint64) (AppItem, error) {
	app, err := s.findAppByID(ctx, appID)
	if err != nil {
		return AppItem{}, err
	}

	name := strings.TrimSpace(req.Name)
	if name == "" {
		return AppItem{}, ErrInvalidRequest
	}

	app.Name = name
	app.UpdatedBy = &actorID
	if err := s.db.WithContext(ctx).Save(&app).Error; err != nil {
		return AppItem{}, err
	}

	return toAppItem(app), nil
}

func (s Service) CreateAppFolder(ctx context.Context, req CreateAppFolderRequest, actorID uint64) (AppFolderItem, error) {
	name := strings.TrimSpace(req.Name)
	if name == "" {
		return AppFolderItem{}, ErrInvalidRequest
	}

	var maxSortOrder int
	if err := s.db.WithContext(ctx).Model(&AppFolder{}).
		Where("deleted_at IS NULL").
		Select("COALESCE(MAX(sort_order), 0)").
		Scan(&maxSortOrder).Error; err != nil {
		return AppFolderItem{}, err
	}

	folder := AppFolder{
		Name:      name,
		SortOrder: maxSortOrder + 1,
		CreatedBy: &actorID,
		UpdatedBy: &actorID,
	}
	if err := s.db.WithContext(ctx).Create(&folder).Error; err != nil {
		return AppFolderItem{}, err
	}

	return AppFolderItem{
		ID:        folder.ID,
		Name:      folder.Name,
		SortOrder: folder.SortOrder,
		Apps:      []AppItem{},
	}, nil
}

func (s Service) ReorderAppFolders(ctx context.Context, req ReorderAppFolderRequest, actorID uint64) error {
	folderIDs := uniqueUint64(req.FolderIDs)
	if len(folderIDs) != len(req.FolderIDs) {
		return ErrInvalidRequest
	}

	var count int64
	if len(folderIDs) > 0 {
		if err := s.db.WithContext(ctx).Model(&AppFolder{}).
			Where("deleted_at IS NULL AND id IN ?", folderIDs).
			Count(&count).Error; err != nil {
			return err
		}
		if int(count) != len(folderIDs) {
			return ErrAppFolderNotFound
		}
	}

	return s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		for index, folderID := range folderIDs {
			if err := tx.Model(&AppFolder{}).
				Where("id = ?", folderID).
				Updates(map[string]any{
					"sort_order": index + 1,
					"updated_by": actorID,
				}).Error; err != nil {
				return err
			}
		}
		return nil
	})
}

func (s Service) ReorderApps(ctx context.Context, req ReorderAppsRequest, actorID uint64) error {
	if len(req.Items) == 0 {
		return ErrInvalidRequest
	}

	appIDs := make([]uint64, 0, len(req.Items))
	folderIDs := make([]uint64, 0)
	for _, item := range req.Items {
		if item.ID == 0 {
			return ErrInvalidRequest
		}
		appIDs = append(appIDs, item.ID)
		if item.FolderID != nil {
			folderIDs = append(folderIDs, *item.FolderID)
		}
	}
	if len(uniqueUint64(appIDs)) != len(appIDs) {
		return ErrInvalidRequest
	}

	var appCount int64
	if err := s.db.WithContext(ctx).Model(&App{}).
		Where("deleted_at IS NULL AND id IN ?", appIDs).
		Count(&appCount).Error; err != nil {
		return err
	}
	if int(appCount) != len(appIDs) {
		return ErrAppNotFound
	}

	uniqueFolderIDs := uniqueUint64(folderIDs)
	if len(uniqueFolderIDs) > 0 {
		var folderCount int64
		if err := s.db.WithContext(ctx).Model(&AppFolder{}).
			Where("deleted_at IS NULL AND id IN ?", uniqueFolderIDs).
			Count(&folderCount).Error; err != nil {
			return err
		}
		if int(folderCount) != len(uniqueFolderIDs) {
			return ErrAppFolderNotFound
		}
	}

	sortOrderByFolder := make(map[uint64]int)
	unfiledSortOrder := 0
	return s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		for _, item := range req.Items {
			sortOrder := 0
			if item.FolderID == nil {
				unfiledSortOrder++
				sortOrder = unfiledSortOrder
			} else {
				sortOrderByFolder[*item.FolderID]++
				sortOrder = sortOrderByFolder[*item.FolderID]
			}

			if err := tx.Model(&App{}).
				Where("id = ?", item.ID).
				Updates(map[string]any{
					"folder_id":  item.FolderID,
					"sort_order": sortOrder,
					"updated_by": actorID,
				}).Error; err != nil {
				return err
			}
		}
		return nil
	})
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

func (s Service) findFolderByID(ctx context.Context, folderID uint64) (AppFolder, error) {
	var folder AppFolder
	err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND id = ?", folderID).
		First(&folder).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return AppFolder{}, ErrAppFolderNotFound
	}
	return folder, err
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

func (s Service) MoveDirectory(ctx context.Context, directoryID uint64, req MoveDirectoryRequest, actorID uint64) (DirectoryItem, error) {
	directory, err := s.findDirectoryByID(ctx, directoryID)
	if err != nil {
		return DirectoryItem{}, err
	}

	if req.ParentID != nil {
		if *req.ParentID == directory.ID {
			return DirectoryItem{}, ErrDirectoryMoveCycle
		}

		parent, err := s.findDirectoryByID(ctx, *req.ParentID)
		if err != nil {
			return DirectoryItem{}, err
		}
		if parent.AppID != directory.AppID {
			return DirectoryItem{}, ErrCrossAppBinding
		}

		isDescendant, err := s.isDirectoryDescendant(ctx, parent.ID, directory.ID)
		if err != nil {
			return DirectoryItem{}, err
		}
		if isDescendant {
			return DirectoryItem{}, ErrDirectoryMoveCycle
		}
	}

	directory.ParentID = req.ParentID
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

func (s Service) isDirectoryDescendant(ctx context.Context, directoryID uint64, ancestorID uint64) (bool, error) {
	currentID := directoryID
	visited := make(map[uint64]bool)

	for currentID != 0 {
		if currentID == ancestorID {
			return true, nil
		}
		if visited[currentID] {
			return true, nil
		}
		visited[currentID] = true

		current, err := s.findDirectoryByID(ctx, currentID)
		if err != nil {
			return false, err
		}
		if current.ParentID == nil {
			return false, nil
		}
		currentID = *current.ParentID
	}

	return false, nil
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
		FolderID:    app.FolderID,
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
