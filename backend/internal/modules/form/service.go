package form

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"regexp"
	"sort"
	"strings"
	"time"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var keyPattern = regexp.MustCompile(`^[A-Za-z][A-Za-z0-9_]*$`)

const diyKeyPrefix = "diy_"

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

func (s Service) ListFormGroups(ctx context.Context, appID uint64) ([]FormGroupItem, error) {
	if _, err := s.findAppByID(ctx, appID); err != nil {
		return nil, err
	}

	var groups []FormGroup
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND app_id = ?", appID).
		Order("sort_order ASC, id ASC").
		Find(&groups).Error; err != nil {
		return nil, err
	}

	items := make([]FormGroupItem, 0, len(groups))
	for _, group := range groups {
		items = append(items, toFormGroupItem(group))
	}
	return items, nil
}

func (s Service) CreateFormGroup(ctx context.Context, appID uint64, req CreateFormGroupRequest, actorID uint64) (FormGroupItem, error) {
	if _, err := s.findAppByID(ctx, appID); err != nil {
		return FormGroupItem{}, err
	}

	name := strings.TrimSpace(req.Name)
	if name == "" {
		return FormGroupItem{}, ErrInvalidRequest
	}

	var maxSortOrder int
	if err := s.db.WithContext(ctx).Model(&FormGroup{}).
		Where("deleted_at IS NULL AND app_id = ?", appID).
		Select("COALESCE(MAX(sort_order), 0)").
		Scan(&maxSortOrder).Error; err != nil {
		return FormGroupItem{}, err
	}

	group := FormGroup{
		AppID:     appID,
		Name:      name,
		SortOrder: maxSortOrder + 1,
		CreatedBy: &actorID,
		UpdatedBy: &actorID,
	}
	if err := s.db.WithContext(ctx).Create(&group).Error; err != nil {
		return FormGroupItem{}, err
	}

	return toFormGroupItem(group), nil
}

func (s Service) UpdateFormGroup(ctx context.Context, groupID uint64, req UpdateFormGroupRequest, actorID uint64) (FormGroupItem, error) {
	group, err := s.findFormGroupByID(ctx, groupID)
	if err != nil {
		return FormGroupItem{}, err
	}

	name := strings.TrimSpace(req.Name)
	if name == "" {
		return FormGroupItem{}, ErrInvalidRequest
	}

	group.Name = name
	group.UpdatedBy = &actorID
	if err := s.db.WithContext(ctx).Save(&group).Error; err != nil {
		return FormGroupItem{}, err
	}

	return toFormGroupItem(group), nil
}

func (s Service) ReorderFormGroups(ctx context.Context, appID uint64, req ReorderFormGroupsRequest, actorID uint64) error {
	if _, err := s.findAppByID(ctx, appID); err != nil {
		return err
	}

	groupIDs := uniqueUint64(req.GroupIDs)
	if len(groupIDs) != len(req.GroupIDs) {
		return ErrInvalidRequest
	}

	if len(groupIDs) > 0 {
		var count int64
		if err := s.db.WithContext(ctx).Model(&FormGroup{}).
			Where("deleted_at IS NULL AND app_id = ? AND id IN ?", appID, groupIDs).
			Count(&count).Error; err != nil {
			return err
		}
		if int(count) != len(groupIDs) {
			return ErrFormGroupNotFound
		}
	}

	return s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		for index, groupID := range groupIDs {
			if err := tx.Model(&FormGroup{}).
				Where("id = ? AND app_id = ?", groupID, appID).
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

func (s Service) CreateForm(ctx context.Context, appID uint64, req CreateFormRequest, actorID uint64) (FormItem, error) {
	if _, err := s.findAppByID(ctx, appID); err != nil {
		return FormItem{}, err
	}
	if req.GroupID != nil {
		group, err := s.findFormGroupByID(ctx, *req.GroupID)
		if err != nil {
			return FormItem{}, err
		}
		if group.AppID != appID {
			return FormItem{}, ErrCrossAppBinding
		}
	}

	name := strings.TrimSpace(req.Name)
	formKey := normalizeDIYKey(req.FormKey)
	dbKey := formKey
	if name == "" || formKey == "" {
		return FormItem{}, ErrInvalidRequest
	}
	if !isValidKey(formKey) {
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
		GroupID:     req.GroupID,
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
			Name:       defaultLayoutName,
			SchemaJSON: json.RawMessage(defaultLayoutSchema),
			IsDefault:  true,
		}
		if err := tx.Create(&layout).Error; err != nil {
			return err
		}

		diyTable := DIYTable{
			FormID:    form.ID,
			TableKey:  form.DBKey,
			TableType: DIYTableTypeMain,
			Name:      form.Name,
		}
		if err := tx.Create(&diyTable).Error; err != nil {
			return err
		}

		return createDIYMainTable(tx, form.DBKey)
	}); err != nil {
		return FormItem{}, err
	}

	return toFormItem(form), nil
}

func (s Service) MoveForm(ctx context.Context, formID uint64, req MoveFormRequest, actorID uint64) (FormItem, error) {
	form, err := s.findFormByID(ctx, formID)
	if err != nil {
		return FormItem{}, err
	}

	if req.GroupID != nil {
		group, err := s.findFormGroupByID(ctx, *req.GroupID)
		if err != nil {
			return FormItem{}, err
		}
		if group.AppID != form.AppID {
			return FormItem{}, ErrCrossAppBinding
		}
	}

	form.GroupID = req.GroupID
	form.UpdatedBy = &actorID
	if err := s.db.WithContext(ctx).Save(&form).Error; err != nil {
		return FormItem{}, err
	}

	return toFormItem(form), nil
}

func (s Service) UpdateFormInfo(ctx context.Context, formID uint64, req UpdateFormInfoRequest, actorID uint64) (FormItem, error) {
	form, err := s.findFormByID(ctx, formID)
	if err != nil {
		return FormItem{}, err
	}

	name := strings.TrimSpace(req.Name)
	if name == "" {
		return FormItem{}, ErrInvalidRequest
	}

	form.Name = name
	form.Description = strings.TrimSpace(req.Description)
	form.UpdatedBy = &actorID
	if err := s.db.WithContext(ctx).Save(&form).Error; err != nil {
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
	form, err := s.findFormByID(ctx, formID)
	if err != nil {
		return nil, err
	}
	diyTable, err := s.ensureMainDIYTable(ctx, form)
	if err != nil {
		return nil, err
	}

	return s.ListDIYTableFields(ctx, diyTable.ID)
}

func (s Service) ListDIYTables(ctx context.Context, formID uint64) ([]DIYTableItem, error) {
	form, err := s.findFormByID(ctx, formID)
	if err != nil {
		return nil, err
	}
	if _, err := s.ensureMainDIYTable(ctx, form); err != nil {
		return nil, err
	}

	var tables []DIYTable
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND form_id = ?", formID).
		Order("table_type ASC, id ASC").
		Find(&tables).Error; err != nil {
		return nil, err
	}

	items := make([]DIYTableItem, 0, len(tables))
	for _, table := range tables {
		items = append(items, toDIYTableItem(table))
	}
	return items, nil
}

func (s Service) CreateDetailTable(ctx context.Context, formID uint64, req CreateDetailTableRequest) (DIYTableItem, error) {
	form, err := s.findFormByID(ctx, formID)
	if err != nil {
		return DIYTableItem{}, err
	}

	name := strings.TrimSpace(req.Name)
	tableKey := normalizeDIYKey(req.TableKey)
	if name == "" || tableKey == "" {
		return DIYTableItem{}, ErrInvalidRequest
	}
	if !isValidKey(tableKey) {
		return DIYTableItem{}, ErrInvalidKey
	}

	var existingCount int64
	if err := s.db.WithContext(ctx).Model(&DIYTable{}).
		Where("deleted_at IS NULL AND table_key = ?", tableKey).
		Count(&existingCount).Error; err != nil {
		return DIYTableItem{}, err
	}
	if existingCount > 0 {
		return DIYTableItem{}, ErrDBKeyExists
	}

	mainTable, err := s.ensureMainDIYTable(ctx, form)
	if err != nil {
		return DIYTableItem{}, err
	}

	detailTable := DIYTable{
		FormID:        formID,
		TableKey:      tableKey,
		TableType:     DIYTableTypeDetail,
		ParentTableID: &mainTable.ID,
		Name:          name,
	}
	defaultField := FormField{
		FormID:     formID,
		Name:       "form_data_id",
		FieldKey:   "form_data_id",
		DBKey:      "form_data_id",
		Type:       FieldTypeNumber,
		IsRequired: true,
		ConfigJSON: json.RawMessage(`{}`),
		SortOrder:  1,
	}

	if err := s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&detailTable).Error; err != nil {
			return err
		}
		defaultField.DIYTableID = detailTable.ID
		if err := tx.Create(&defaultField).Error; err != nil {
			return err
		}
		if err := createDefaultFieldLayoutProps(tx, defaultField); err != nil {
			return err
		}
		if err := tx.Create(&DIYFormField{
			FormID:      formID,
			DIYTableID:  detailTable.ID,
			FormFieldID: defaultField.ID,
			FieldKey:    defaultField.FieldKey,
			DBKey:       defaultField.DBKey,
			ColumnType:  "BIGINT UNSIGNED",
		}).Error; err != nil {
			return err
		}
		if err := createDIYDetailTable(tx, detailTable.TableKey); err != nil {
			return err
		}
		return nil
	}); err != nil {
		return DIYTableItem{}, err
	}

	return toDIYTableItem(detailTable), nil
}

func (s Service) ListDIYTableFields(ctx context.Context, diyTableID uint64) ([]FormFieldItem, error) {
	if _, err := s.findDIYTableByID(ctx, diyTableID); err != nil {
		return nil, err
	}

	var fields []FormField
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND diy_table_id = ?", diyTableID).
		Order("sort_order ASC, id ASC").
		Find(&fields).Error; err != nil {
		return nil, err
	}

	propsByFieldID, err := s.listLayoutPropsByFieldID(ctx, fields)
	if err != nil {
		return nil, err
	}

	items := make([]FormFieldItem, 0, len(fields))
	for _, field := range fields {
		items = append(items, toFieldItem(field, propsByFieldID[field.ID]))
	}
	return items, nil
}

func (s Service) CreateField(ctx context.Context, formID uint64, req CreateFormFieldRequest) (FormFieldItem, error) {
	form, err := s.findFormByID(ctx, formID)
	if err != nil {
		return FormFieldItem{}, err
	}
	diyTable, err := s.ensureMainDIYTable(ctx, form)
	if err != nil {
		return FormFieldItem{}, err
	}
	req.DIYTableID = diyTable.ID
	return s.CreateDIYTableField(ctx, diyTable.ID, req)
}

func (s Service) CreateDIYTableField(ctx context.Context, diyTableID uint64, req CreateFormFieldRequest) (FormFieldItem, error) {
	diyTable, err := s.findDIYTableByID(ctx, diyTableID)
	if err != nil {
		return FormFieldItem{}, err
	}

	name := strings.TrimSpace(req.Name)
	fieldKey := strings.TrimSpace(req.FieldKey)
	fieldType := strings.TrimSpace(req.Type)
	if name == "" || fieldKey == "" || fieldType == "" {
		return FormFieldItem{}, ErrInvalidRequest
	}
	if !isValidKey(fieldKey) {
		return FormFieldItem{}, ErrInvalidKey
	}
	if !isValidFieldType(fieldType) {
		return FormFieldItem{}, ErrInvalidFieldType
	}

	config := req.Config
	if len(config) == 0 {
		config = json.RawMessage(`{}`)
	}
	if !isJSONObject(config) {
		return FormFieldItem{}, ErrInvalidRequest
	}

	var existingCount int64
	if err := s.db.WithContext(ctx).Model(&FormField{}).
		Where("deleted_at IS NULL AND diy_table_id = ? AND field_key = ?", diyTable.ID, fieldKey).
		Count(&existingCount).Error; err != nil {
		return FormFieldItem{}, err
	}
	if existingCount > 0 {
		return FormFieldItem{}, ErrFieldKeyExists
	}

	var maxSortOrder int
	if err := s.db.WithContext(ctx).Model(&FormField{}).
		Where("deleted_at IS NULL AND diy_table_id = ?", diyTable.ID).
		Select("COALESCE(MAX(sort_order), 0)").
		Scan(&maxSortOrder).Error; err != nil {
		return FormFieldItem{}, err
	}

	field := FormField{
		FormID:     diyTable.FormID,
		DIYTableID: diyTable.ID,
		Name:       name,
		FieldKey:   fieldKey,
		DBKey:      fieldKey,
		Type:       fieldType,
		IsRequired: req.IsRequired,
		ConfigJSON: config,
		SortOrder:  maxSortOrder + 1,
	}

	if err := s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&field).Error; err != nil {
			return err
		}
		if err := createDefaultFieldLayoutProps(tx, field); err != nil {
			return err
		}

		diyField := DIYFormField{
			FormID:      diyTable.FormID,
			DIYTableID:  diyTable.ID,
			FormFieldID: field.ID,
			FieldKey:    field.FieldKey,
			DBKey:       field.DBKey,
			ColumnType:  mysqlColumnTypeForField(field.Type),
		}
		if err := tx.Create(&diyField).Error; err != nil {
			return err
		}

		return addDIYColumn(tx, diyTable.TableKey, field.DBKey, field.Type)
	}); err != nil {
		return FormFieldItem{}, err
	}

	return toFieldItem(field, defaultFieldLayoutPropItems(field)), nil
}

func (s Service) UpdateField(ctx context.Context, fieldID uint64, req UpdateFormFieldRequest) (FormFieldItem, error) {
	var field FormField
	err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND id = ?", fieldID).
		First(&field).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return FormFieldItem{}, ErrFieldNotFound
	}
	if err != nil {
		return FormFieldItem{}, err
	}

	name := strings.TrimSpace(req.Name)
	fieldType := strings.TrimSpace(req.Type)
	if name == "" || fieldType == "" || req.SortOrder <= 0 {
		return FormFieldItem{}, ErrInvalidRequest
	}
	if !isValidFieldType(fieldType) {
		return FormFieldItem{}, ErrInvalidFieldType
	}

	field.Name = name
	field.Type = fieldType
	field.SortOrder = req.SortOrder
	props, err := normalizeLayoutPropItems(field, req.LayoutProps)
	if err != nil {
		return FormFieldItem{}, err
	}

	if err := s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Save(&field).Error; err != nil {
			return err
		}
		if err := tx.Model(&DIYFormField{}).
			Where("form_field_id = ?", field.ID).
			Update("column_type", mysqlColumnTypeForField(field.Type)).Error; err != nil {
			return err
		}
		if err := tx.Model(&FormFieldLayoutProp{}).
			Where("form_field_id = ?", field.ID).
			Update("sort_order", field.SortOrder).Error; err != nil {
			return err
		}
		if len(props) == 0 {
			return nil
		}
		return tx.Clauses(clause.OnConflict{
			Columns: []clause.Column{
				{Name: "form_field_id"},
				{Name: "layout_type"},
			},
			DoUpdates: clause.AssignmentColumns([]string{
				"form_id",
				"diy_table_id",
				"visible",
				"editable",
				"required",
				"sort_order",
				"updated_at",
			}),
		}).Create(&props).Error
	}); err != nil {
		return FormFieldItem{}, err
	}

	propsByFieldID, err := s.listLayoutPropsByFieldID(ctx, []FormField{field})
	if err != nil {
		return FormFieldItem{}, err
	}
	return toFieldItem(field, propsByFieldID[field.ID]), nil
}

func (s Service) ReorderDIYTableFields(ctx context.Context, diyTableID uint64, req ReorderFormFieldsRequest) ([]FormFieldItem, error) {
	if _, err := s.findDIYTableByID(ctx, diyTableID); err != nil {
		return nil, err
	}

	fieldIDs := uniqueUint64(req.FieldIDs)
	if len(fieldIDs) == 0 || len(fieldIDs) != len(req.FieldIDs) {
		return nil, ErrInvalidRequest
	}

	var count int64
	if err := s.db.WithContext(ctx).Model(&FormField{}).
		Where("deleted_at IS NULL AND diy_table_id = ? AND id IN ?", diyTableID, fieldIDs).
		Count(&count).Error; err != nil {
		return nil, err
	}
	if int(count) != len(fieldIDs) {
		return nil, ErrFieldNotFound
	}

	if err := s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		for index, fieldID := range fieldIDs {
			sortOrder := index + 1
			if err := tx.Model(&FormField{}).
				Where("id = ? AND diy_table_id = ?", fieldID, diyTableID).
				Update("sort_order", sortOrder).Error; err != nil {
				return err
			}
			if err := tx.Model(&FormFieldLayoutProp{}).
				Where("form_field_id = ?", fieldID).
				Update("sort_order", sortOrder).Error; err != nil {
				return err
			}
		}
		return nil
	}); err != nil {
		return nil, err
	}

	return s.ListDIYTableFields(ctx, diyTableID)
}

func (s Service) ReplaceFields(ctx context.Context, formID uint64, req ReplaceFormFieldsRequest) ([]FormFieldItem, error) {
	form, err := s.findFormByID(ctx, formID)
	if err != nil {
		return nil, err
	}
	diyTable, err := s.ensureMainDIYTable(ctx, form)
	if err != nil {
		return nil, err
	}

	fields, err := normalizeFieldItemsForTable(formID, diyTable.ID, req.Fields)
	if err != nil {
		return nil, err
	}

	if err := s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("diy_table_id = ?", diyTable.ID).Delete(&FormField{}).Error; err != nil {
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
	query := s.db.WithContext(ctx).Where("deleted_at IS NULL AND form_id = ?", formID)
	query = applyLayoutRoleFilter(query, layoutType)
	err := query.
		Order("id ASC").
		First(&layout).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		if layoutType == LayoutTypeDefault {
			return FormLayoutItem{}, ErrInvalidRequest
		}
		defaultLayout, defaultErr := s.getDefaultLayout(ctx, formID)
		if defaultErr == nil {
			return toLayoutItem(defaultLayout, layoutType), nil
		}
		if !errors.Is(defaultErr, gorm.ErrRecordNotFound) {
			return FormLayoutItem{}, defaultErr
		}
		return FormLayoutItem{
			FormID:     formID,
			LayoutType: layoutType,
			Name:       layoutDisplayName(layoutType),
			Schema:     json.RawMessage(defaultLayoutSchema),
		}, nil
	}
	if err != nil {
		return FormLayoutItem{}, err
	}

	return toLayoutItem(layout, layoutType), nil
}

func (s Service) ListLayouts(ctx context.Context, formID uint64) ([]FormLayoutItem, error) {
	if _, err := s.findFormByID(ctx, formID); err != nil {
		return nil, err
	}

	var layouts []FormLayout
	if err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND form_id = ?", formID).
		Order("id ASC").
		Find(&layouts).Error; err != nil {
		return nil, err
	}

	sortLayoutsForList(layouts)

	items := make([]FormLayoutItem, 0, len(layouts))
	for _, layout := range layouts {
		items = append(items, toLayoutItem(layout, primaryLayoutType(layout)))
	}
	return items, nil
}

func (s Service) CreateLayout(ctx context.Context, formID uint64, req CreateFormLayoutRequest) (FormLayoutItem, error) {
	if _, err := s.findFormByID(ctx, formID); err != nil {
		return FormLayoutItem{}, err
	}

	name := strings.TrimSpace(req.Name)
	if name == "" {
		name = "新建布局"
	}

	layout := FormLayout{
		FormID:     formID,
		Name:       name,
		SchemaJSON: json.RawMessage(defaultLayoutSchema),
	}
	if err := s.db.WithContext(ctx).Create(&layout).Error; err != nil {
		return FormLayoutItem{}, err
	}

	return toLayoutItem(layout, primaryLayoutType(layout)), nil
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

	var layout FormLayout
	if err := s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		query := tx.Where("deleted_at IS NULL AND form_id = ?", formID)
		query = applyLayoutRoleFilter(query, layoutType)
		err := query.Order("id ASC").First(&layout).Error
		if errors.Is(err, gorm.ErrRecordNotFound) {
			layout = FormLayout{
				FormID:     formID,
				Name:       layoutDisplayName(layoutType),
				SchemaJSON: req.Schema,
			}
			setLayoutRole(&layout, layoutType, true)
			if err := tx.Create(&layout).Error; err != nil {
				return err
			}
		} else if err != nil {
			return err
		} else {
			layout.SchemaJSON = req.Schema
			setLayoutRole(&layout, layoutType, true)
			if err := tx.Save(&layout).Error; err != nil {
				return err
			}
		}

		return normalizeLayoutRoles(tx, formID)
	}); err != nil {
		return FormLayoutItem{}, err
	}

	if err := s.db.WithContext(ctx).Where("id = ?", layout.ID).First(&layout).Error; err != nil {
		return FormLayoutItem{}, err
	}
	return toLayoutItem(layout, layoutType), nil
}

func (s Service) UpdateLayout(ctx context.Context, layoutID uint64, req UpsertFormLayoutRequest) (FormLayoutItem, error) {
	layout, err := s.findLayoutByID(ctx, layoutID)
	if err != nil {
		return FormLayoutItem{}, err
	}
	if !isJSONObject(req.Schema) {
		return FormLayoutItem{}, ErrInvalidRequest
	}

	layout.SchemaJSON = req.Schema
	layout.IsInitialized = true
	if err := s.db.WithContext(ctx).Save(&layout).Error; err != nil {
		return FormLayoutItem{}, err
	}

	return toLayoutItem(layout, primaryLayoutType(layout)), nil
}

func (s Service) InitializeLayout(ctx context.Context, layoutID uint64) (FormLayoutItem, error) {
	layout, err := s.findLayoutByID(ctx, layoutID)
	if err != nil {
		return FormLayoutItem{}, err
	}

	layout.IsInitialized = true
	if !isJSONObject(layout.SchemaJSON) {
		layout.SchemaJSON = json.RawMessage(defaultLayoutSchema)
	}
	if err := s.db.WithContext(ctx).Save(&layout).Error; err != nil {
		return FormLayoutItem{}, err
	}

	return toLayoutItem(layout, primaryLayoutType(layout)), nil
}

func (s Service) SetLayoutRole(ctx context.Context, layoutID uint64, layoutType string) (FormLayoutItem, error) {
	if !isValidLayoutType(layoutType) {
		return FormLayoutItem{}, ErrInvalidLayoutType
	}

	layout, err := s.findLayoutByID(ctx, layoutID)
	if err != nil {
		return FormLayoutItem{}, err
	}

	if err := s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var layouts []FormLayout
		if err := tx.
			Where("deleted_at IS NULL AND form_id = ?", layout.FormID).
			Order("id ASC").
			Find(&layouts).Error; err != nil {
			return err
		}

		layouts = assignLayoutRoleState(layouts, layoutID, layoutType)
		for _, item := range layouts {
			if err := tx.Model(&FormLayout{}).
				Where("id = ?", item.ID).
				Updates(map[string]any{
					"is_default": item.IsDefault,
					"is_view":    item.IsView,
					"is_create":  item.IsCreate,
					"is_edit":    item.IsEdit,
				}).Error; err != nil {
				return err
			}
		}
		return nil
	}); err != nil {
		return FormLayoutItem{}, err
	}

	if err := s.db.WithContext(ctx).Where("id = ?", layoutID).First(&layout).Error; err != nil {
		return FormLayoutItem{}, err
	}
	return toLayoutItem(layout, layoutType), nil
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

func (s Service) findFormGroupByID(ctx context.Context, groupID uint64) (FormGroup, error) {
	var group FormGroup
	err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND id = ?", groupID).
		First(&group).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return FormGroup{}, ErrFormGroupNotFound
	}
	return group, err
}

func (s Service) findDIYTableByID(ctx context.Context, diyTableID uint64) (DIYTable, error) {
	var table DIYTable
	err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND id = ?", diyTableID).
		First(&table).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return DIYTable{}, ErrDIYTableNotFound
	}
	return table, err
}

func (s Service) ensureMainDIYTable(ctx context.Context, form Form) (DIYTable, error) {
	var table DIYTable
	err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND form_id = ? AND table_type = ?", form.ID, DIYTableTypeMain).
		First(&table).Error
	if err == nil {
		return table, nil
	}
	if !errors.Is(err, gorm.ErrRecordNotFound) {
		return DIYTable{}, err
	}

	table = DIYTable{
		FormID:    form.ID,
		TableKey:  form.DBKey,
		TableType: DIYTableTypeMain,
		Name:      form.Name,
	}
	if err := s.db.WithContext(ctx).Create(&table).Error; err != nil {
		return DIYTable{}, err
	}
	if err := createDIYMainTable(s.db.WithContext(ctx), form.DBKey); err != nil {
		return DIYTable{}, err
	}
	if err := s.db.WithContext(ctx).Model(&FormField{}).
		Where("deleted_at IS NULL AND form_id = ? AND diy_table_id = 0", form.ID).
		Update("diy_table_id", table.ID).Error; err != nil {
		return DIYTable{}, err
	}
	return table, nil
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

func (s Service) findLayoutByID(ctx context.Context, layoutID uint64) (FormLayout, error) {
	var layout FormLayout
	err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND id = ?", layoutID).
		First(&layout).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return FormLayout{}, ErrLayoutNotFound
	}
	return layout, err
}

func (s Service) getDefaultLayout(ctx context.Context, formID uint64) (FormLayout, error) {
	var layout FormLayout
	err := s.db.WithContext(ctx).
		Where("deleted_at IS NULL AND form_id = ? AND is_default = ?", formID, true).
		Order("id ASC").
		First(&layout).Error
	return layout, err
}

func normalizeLayoutRoles(tx *gorm.DB, formID uint64) error {
	var layouts []FormLayout
	if err := tx.
		Where("deleted_at IS NULL AND form_id = ?", formID).
		Order("id ASC").
		Find(&layouts).Error; err != nil {
		return err
	}

	normalizedLayouts := normalizeLayoutRoleState(layouts)
	for _, layout := range normalizedLayouts {
		if err := tx.Model(&FormLayout{}).
			Where("id = ?", layout.ID).
			Updates(map[string]any{
				"is_default": layout.IsDefault,
				"is_view":    layout.IsView,
				"is_create":  layout.IsCreate,
				"is_edit":    layout.IsEdit,
			}).Error; err != nil {
			return err
		}
	}

	return nil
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

func applyLayoutRoleFilter(query *gorm.DB, layoutType string) *gorm.DB {
	switch layoutType {
	case LayoutTypeDefault:
		return query.Where("is_default = ?", true)
	case LayoutTypeView:
		return query.Where("is_view = ?", true)
	case LayoutTypeNew:
		return query.Where("is_create = ?", true)
	case LayoutTypeEdit:
		return query.Where("is_edit = ?", true)
	default:
		return query
	}
}

func setLayoutRole(layout *FormLayout, layoutType string, value bool) {
	switch layoutType {
	case LayoutTypeDefault:
		layout.IsDefault = value
	case LayoutTypeView:
		layout.IsView = value
	case LayoutTypeNew:
		layout.IsCreate = value
	case LayoutTypeEdit:
		layout.IsEdit = value
	}
}

func layoutDisplayName(layoutType string) string {
	switch layoutType {
	case LayoutTypeView:
		return "查看布局"
	case LayoutTypeNew:
		return "新建布局"
	case LayoutTypeEdit:
		return "编辑布局"
	default:
		return defaultLayoutName
	}
}

func normalizeLayoutRoleState(layouts []FormLayout) []FormLayout {
	viewAssigned := false
	createAssigned := false
	editAssigned := false
	defaultAssigned := false

	for index := range layouts {
		if layouts[index].IsView {
			if viewAssigned {
				layouts[index].IsView = false
			}
			viewAssigned = true
		}
		if layouts[index].IsCreate {
			if createAssigned {
				layouts[index].IsCreate = false
			}
			createAssigned = true
		}
		if layouts[index].IsEdit {
			if editAssigned {
				layouts[index].IsEdit = false
			}
			editAssigned = true
		}
	}

	allExplicitRolesExist := viewAssigned && createAssigned && editAssigned
	for index := range layouts {
		if allExplicitRolesExist {
			layouts[index].IsDefault = false
			continue
		}
		if layouts[index].IsDefault {
			if defaultAssigned {
				layouts[index].IsDefault = false
			}
			defaultAssigned = true
		}
	}

	return layouts
}

func assignLayoutRoleState(layouts []FormLayout, layoutID uint64, layoutType string) []FormLayout {
	for index := range layouts {
		isTarget := layouts[index].ID == layoutID
		switch layoutType {
		case LayoutTypeDefault:
			layouts[index].IsDefault = isTarget
		case LayoutTypeView:
			layouts[index].IsView = isTarget
		case LayoutTypeNew:
			layouts[index].IsCreate = isTarget
		case LayoutTypeEdit:
			layouts[index].IsEdit = isTarget
		}
	}

	return normalizeLayoutRoleState(layouts)
}

func sortLayoutsForList(layouts []FormLayout) {
	sort.SliceStable(layouts, func(i, j int) bool {
		leftPriority := layoutListPriority(layouts[i])
		rightPriority := layoutListPriority(layouts[j])
		if leftPriority != rightPriority {
			return leftPriority < rightPriority
		}
		if leftPriority == ordinaryLayoutPriority && !layouts[i].UpdatedAt.Equal(layouts[j].UpdatedAt) {
			return layouts[i].UpdatedAt.After(layouts[j].UpdatedAt)
		}
		return layouts[i].ID < layouts[j].ID
	})
}

const ordinaryLayoutPriority = 4

func layoutListPriority(layout FormLayout) int {
	switch {
	case layout.IsDefault:
		return 0
	case layout.IsView:
		return 1
	case layout.IsCreate:
		return 2
	case layout.IsEdit:
		return 3
	default:
		return ordinaryLayoutPriority
	}
}

func primaryLayoutType(layout FormLayout) string {
	switch {
	case layout.IsDefault:
		return LayoutTypeDefault
	case layout.IsView:
		return LayoutTypeView
	case layout.IsCreate:
		return LayoutTypeNew
	case layout.IsEdit:
		return LayoutTypeEdit
	default:
		return ""
	}
}

func isValidFieldType(fieldType string) bool {
	switch fieldType {
	case FieldTypeText, FieldTypeTextarea, FieldTypeNumber, FieldTypeDate, FieldTypeSelect, FieldTypeUser, FieldTypeAttachment:
		return true
	default:
		return false
	}
}

func normalizeDIYKey(value string) string {
	key := strings.TrimSpace(value)
	if key == "" {
		return ""
	}
	if strings.HasPrefix(key, diyKeyPrefix) {
		return key
	}
	return diyKeyPrefix + key
}

func quoteIdentifier(value string) (string, error) {
	if !isValidKey(value) {
		return "", ErrInvalidKey
	}
	return "`" + value + "`", nil
}

func createDIYMainTable(tx *gorm.DB, tableKey string) error {
	tableName, err := quoteIdentifier(tableKey)
	if err != nil {
		return err
	}

	sql := fmt.Sprintf(`CREATE TABLE IF NOT EXISTS %s (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  KEY idx_deleted_at (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`, tableName)

	return tx.Exec(sql).Error
}

func createDIYDetailTable(tx *gorm.DB, tableKey string) error {
	tableName, err := quoteIdentifier(tableKey)
	if err != nil {
		return err
	}

	sql := fmt.Sprintf(`CREATE TABLE IF NOT EXISTS %s (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  form_data_id BIGINT UNSIGNED NOT NULL,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  KEY idx_form_data_id (form_data_id),
  KEY idx_deleted_at (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`, tableName)

	return tx.Exec(sql).Error
}

func addDIYColumn(tx *gorm.DB, tableKey string, columnKey string, fieldType string) error {
	tableName, err := quoteIdentifier(tableKey)
	if err != nil {
		return err
	}
	columnName, err := quoteIdentifier(columnKey)
	if err != nil {
		return err
	}

	sql := fmt.Sprintf(
		"ALTER TABLE %s ADD COLUMN %s %s NULL",
		tableName,
		columnName,
		mysqlColumnTypeForField(fieldType),
	)
	return tx.Exec(sql).Error
}

func mysqlColumnTypeForField(fieldType string) string {
	switch fieldType {
	case FieldTypeTextarea:
		return "TEXT"
	case FieldTypeNumber:
		return "DECIMAL(20,6)"
	case FieldTypeDate:
		return "DATETIME(3)"
	case FieldTypeSelect, FieldTypeUser:
		return "VARCHAR(128)"
	default:
		return "VARCHAR(255)"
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
	return normalizeFieldItemsForTable(formID, 0, items)
}

func normalizeFieldItemsForTable(formID uint64, diyTableID uint64, items []FormFieldItem) ([]FormField, error) {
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
			DIYTableID: diyTableID,
			Name:       name,
			FieldKey:   fieldKey,
			DBKey:      fieldKey,
			Type:       fieldType,
			IsRequired: item.IsRequired,
			ConfigJSON: config,
			SortOrder:  sortOrder,
		})
	}
	return fields, nil
}

func (s Service) listLayoutPropsByFieldID(ctx context.Context, fields []FormField) (map[uint64][]FieldLayoutPropItem, error) {
	propsByFieldID := make(map[uint64][]FieldLayoutPropItem, len(fields))
	if len(fields) == 0 {
		return propsByFieldID, nil
	}

	fieldIDs := make([]uint64, 0, len(fields))
	fieldsByID := make(map[uint64]FormField, len(fields))
	for _, field := range fields {
		fieldIDs = append(fieldIDs, field.ID)
		fieldsByID[field.ID] = field
	}

	var props []FormFieldLayoutProp
	if err := s.db.WithContext(ctx).
		Where("form_field_id IN ?", fieldIDs).
		Order("layout_type ASC").
		Find(&props).Error; err != nil {
		return nil, err
	}

	for _, prop := range props {
		propsByFieldID[prop.FormFieldID] = append(propsByFieldID[prop.FormFieldID], toLayoutPropItem(prop))
	}
	for _, field := range fields {
		if len(propsByFieldID[field.ID]) == 0 {
			propsByFieldID[field.ID] = defaultFieldLayoutPropItems(field)
		}
	}
	return propsByFieldID, nil
}

func normalizeLayoutPropItems(field FormField, items []FieldLayoutPropItem) ([]FormFieldLayoutProp, error) {
	if len(items) == 0 {
		return nil, nil
	}

	seen := make(map[string]struct{}, len(items))
	props := make([]FormFieldLayoutProp, 0, len(items))
	for _, item := range items {
		layoutType := strings.TrimSpace(item.LayoutType)
		if layoutType == "" || !isValidFieldLayoutType(layoutType) {
			return nil, ErrInvalidLayoutType
		}
		if _, exists := seen[layoutType]; exists {
			return nil, ErrInvalidRequest
		}
		seen[layoutType] = struct{}{}

		prop := FormFieldLayoutProp{
			FormFieldID: field.ID,
			FormID:      field.FormID,
			DIYTableID:  field.DIYTableID,
			LayoutType:  layoutType,
			Visible:     item.Visible,
			Editable:    item.Editable,
			Required:    item.Required,
			SortOrder:   item.SortOrder,
			UpdatedAt:   time.Now().UTC(),
		}
		if prop.SortOrder <= 0 {
			prop.SortOrder = field.SortOrder
		}
		props = append(props, prop)
	}
	return props, nil
}

func createDefaultFieldLayoutProps(tx *gorm.DB, field FormField) error {
	props := defaultFieldLayoutProps(field)
	return tx.Clauses(clause.OnConflict{DoNothing: true}).Create(&props).Error
}

func defaultFieldLayoutProps(field FormField) []FormFieldLayoutProp {
	return []FormFieldLayoutProp{
		{
			FormFieldID: field.ID,
			FormID:      field.FormID,
			DIYTableID:  field.DIYTableID,
			LayoutType:  LayoutTypeNew,
			Visible:     true,
			Editable:    true,
			Required:    field.IsRequired,
			SortOrder:   field.SortOrder,
		},
		{
			FormFieldID: field.ID,
			FormID:      field.FormID,
			DIYTableID:  field.DIYTableID,
			LayoutType:  LayoutTypeEdit,
			Visible:     true,
			Editable:    true,
			Required:    field.IsRequired,
			SortOrder:   field.SortOrder,
		},
		{
			FormFieldID: field.ID,
			FormID:      field.FormID,
			DIYTableID:  field.DIYTableID,
			LayoutType:  LayoutTypeView,
			Visible:     true,
			Editable:    false,
			Required:    false,
			SortOrder:   field.SortOrder,
		},
	}
}

func defaultFieldLayoutPropItems(field FormField) []FieldLayoutPropItem {
	return toLayoutPropItems(defaultFieldLayoutProps(field), field)
}

func sortOrderFromLayoutProps(props []FormFieldLayoutProp, fallback int) int {
	for _, prop := range props {
		if prop.LayoutType == LayoutTypeNew && prop.SortOrder > 0 {
			return prop.SortOrder
		}
	}
	for _, prop := range props {
		if prop.SortOrder > 0 {
			return prop.SortOrder
		}
	}
	return fallback
}

func isValidFieldLayoutType(layoutType string) bool {
	switch layoutType {
	case LayoutTypeNew, LayoutTypeEdit, LayoutTypeView:
		return true
	default:
		return false
	}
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

func toFormGroupItem(group FormGroup) FormGroupItem {
	return FormGroupItem{
		ID:        group.ID,
		AppID:     group.AppID,
		Name:      group.Name,
		SortOrder: group.SortOrder,
	}
}

func toFormItem(form Form) FormItem {
	return FormItem{
		ID:          form.ID,
		AppID:       form.AppID,
		GroupID:     form.GroupID,
		Name:        form.Name,
		FormKey:     form.FormKey,
		DBKey:       form.DBKey,
		Description: form.Description,
		Status:      form.Status,
	}
}

func toDIYTableItem(table DIYTable) DIYTableItem {
	return DIYTableItem{
		ID:            table.ID,
		FormID:        table.FormID,
		TableKey:      table.TableKey,
		TableType:     table.TableType,
		ParentTableID: table.ParentTableID,
		Name:          table.Name,
		CreatedAt:     table.CreatedAt.Format(time.RFC3339Nano),
		UpdatedAt:     table.UpdatedAt.Format(time.RFC3339Nano),
	}
}

func toFieldItem(field FormField, layoutProps []FieldLayoutPropItem) FormFieldItem {
	return FormFieldItem{
		ID:          field.ID,
		FormFieldID: field.ID,
		FormID:      field.FormID,
		DIYTableID:  field.DIYTableID,
		Name:        field.Name,
		FieldKey:    field.FieldKey,
		DBKey:       field.DBKey,
		Type:        field.Type,
		IsRequired:  field.IsRequired,
		Config:      field.ConfigJSON,
		SortOrder:   field.SortOrder,
		LayoutProps: layoutProps,
		CreatedAt:   field.CreatedAt.Format(time.RFC3339Nano),
		UpdatedAt:   field.UpdatedAt.Format(time.RFC3339Nano),
	}
}

func toLayoutPropItem(prop FormFieldLayoutProp) FieldLayoutPropItem {
	return FieldLayoutPropItem{
		LayoutType: prop.LayoutType,
		Visible:    prop.Visible,
		Editable:   prop.Editable,
		Required:   prop.Required,
		SortOrder:  prop.SortOrder,
	}
}

func toLayoutPropItems(props []FormFieldLayoutProp, field FormField) []FieldLayoutPropItem {
	if len(props) == 0 {
		return defaultFieldLayoutPropItems(field)
	}

	items := make([]FieldLayoutPropItem, 0, len(props))
	for _, prop := range props {
		items = append(items, toLayoutPropItem(prop))
	}
	return items
}

func toLayoutItem(layout FormLayout, layoutType string) FormLayoutItem {
	return FormLayoutItem{
		ID:            layout.ID,
		FormID:        layout.FormID,
		Name:          layout.Name,
		LayoutType:    layoutType,
		Schema:        layout.SchemaJSON,
		IsDefault:     layout.IsDefault,
		IsView:        layout.IsView,
		IsCreate:      layout.IsCreate,
		IsEdit:        layout.IsEdit,
		IsInitialized: layout.IsInitialized,
		CreatedAt:     layout.CreatedAt.Format(time.RFC3339Nano),
		UpdatedAt:     layout.UpdatedAt.Format(time.RFC3339Nano),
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
