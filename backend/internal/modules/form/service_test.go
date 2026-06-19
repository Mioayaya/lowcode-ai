package form

import (
	"errors"
	"testing"
)

func TestIsValidKey(t *testing.T) {
	tests := []struct {
		name  string
		value string
		want  bool
	}{
		{name: "letters", value: "supplier", want: true},
		{name: "letters numbers underscores", value: "supplier_2026", want: true},
		{name: "starts with number", value: "1supplier", want: false},
		{name: "contains dash", value: "supplier-name", want: false},
		{name: "empty", value: "", want: false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := isValidKey(tt.value); got != tt.want {
				t.Fatalf("isValidKey(%q) = %v, want %v", tt.value, got, tt.want)
			}
		})
	}
}

func TestNormalizeDIYKeyAddsPrefix(t *testing.T) {
	if got := normalizeDIYKey("customer"); got != "diy_customer" {
		t.Fatalf("expected diy_customer, got %s", got)
	}
	if got := normalizeDIYKey("diy_customer"); got != "diy_customer" {
		t.Fatalf("expected existing prefix to be preserved, got %s", got)
	}
}

func TestNormalizeFieldItemsRejectsDuplicateFieldKey(t *testing.T) {
	_, err := normalizeFieldItems(1, []FormFieldItem{
		{Name: "Name", FieldKey: "name", Type: FieldTypeText},
		{Name: "Name 2", FieldKey: "name", Type: FieldTypeText},
	})
	if !errors.Is(err, ErrFieldKeyExists) {
		t.Fatalf("expected duplicate field key error, got %v", err)
	}
}

func TestNormalizeFieldItemsRejectsInvalidFieldType(t *testing.T) {
	_, err := normalizeFieldItems(1, []FormFieldItem{
		{Name: "Name", FieldKey: "name", Type: "unknown"},
	})
	if !errors.Is(err, ErrInvalidFieldType) {
		t.Fatalf("expected invalid field type error, got %v", err)
	}
}

func TestNormalizeFieldItemsDefaultsConfigAndSortOrder(t *testing.T) {
	fields, err := normalizeFieldItems(9, []FormFieldItem{
		{Name: "Name", FieldKey: "name", Type: FieldTypeText},
	})
	if err != nil {
		t.Fatalf("normalize fields: %v", err)
	}
	if len(fields) != 1 {
		t.Fatalf("expected one field, got %d", len(fields))
	}
	if fields[0].FormID != 9 {
		t.Fatalf("expected form id 9, got %d", fields[0].FormID)
	}
	if fields[0].SortOrder != 1 {
		t.Fatalf("expected default sort order 1, got %d", fields[0].SortOrder)
	}
	if fields[0].DBKey != "name" {
		t.Fatalf("expected db key to follow field key, got %s", fields[0].DBKey)
	}
	if string(fields[0].ConfigJSON) != "{}" {
		t.Fatalf("expected default config {}, got %s", string(fields[0].ConfigJSON))
	}
}

func TestBuildDirectoryTreeKeepsDeepChildren(t *testing.T) {
	parentID := uint64(1)
	childID := uint64(2)

	tree := buildDirectoryTree([]AppDirectory{
		{ID: 1, AppID: 10, Name: "Root"},
		{ID: 2, AppID: 10, ParentID: &parentID, Name: "Child"},
		{ID: 3, AppID: 10, ParentID: &childID, Name: "Grandchild"},
	})

	if len(tree) != 1 {
		t.Fatalf("expected one root, got %d", len(tree))
	}
	if len(tree[0].Children) != 1 {
		t.Fatalf("expected one child, got %d", len(tree[0].Children))
	}
	if len(tree[0].Children[0].Children) != 1 {
		t.Fatalf("expected one grandchild, got %d", len(tree[0].Children[0].Children))
	}
}

func TestNormalizeLayoutRoleStateClearsDuplicateRoles(t *testing.T) {
	layouts := normalizeLayoutRoleState([]FormLayout{
		{ID: 1, IsView: true, IsCreate: true, IsEdit: true},
		{ID: 2, IsView: true, IsCreate: true, IsEdit: true},
	})

	if !layouts[0].IsView || !layouts[0].IsCreate || !layouts[0].IsEdit {
		t.Fatalf("expected first layout to keep explicit roles: %+v", layouts[0])
	}
	if layouts[1].IsView || layouts[1].IsCreate || layouts[1].IsEdit {
		t.Fatalf("expected duplicate explicit roles to be cleared: %+v", layouts[1])
	}
}

func TestNormalizeLayoutRoleStateClearsDefaultWhenAllExplicitRolesExist(t *testing.T) {
	layouts := normalizeLayoutRoleState([]FormLayout{
		{ID: 1, IsDefault: true},
		{ID: 2, IsView: true},
		{ID: 3, IsCreate: true},
		{ID: 4, IsEdit: true},
	})

	for _, layout := range layouts {
		if layout.IsDefault {
			t.Fatalf("expected default flag to be cleared when view/create/edit all exist: %+v", layouts)
		}
	}
}

func TestNormalizeLayoutRoleStateKeepsSingleDefaultWhenRolesAreMissing(t *testing.T) {
	layouts := normalizeLayoutRoleState([]FormLayout{
		{ID: 1, IsDefault: true},
		{ID: 2, IsDefault: true},
		{ID: 3, IsView: true},
	})

	if !layouts[0].IsDefault {
		t.Fatalf("expected first default layout to be kept: %+v", layouts[0])
	}
	if layouts[1].IsDefault {
		t.Fatalf("expected duplicate default layout to be cleared: %+v", layouts[1])
	}
}

func TestAssignLayoutRoleStateGivesTargetRole(t *testing.T) {
	layouts := assignLayoutRoleState([]FormLayout{
		{ID: 1, IsView: true},
		{ID: 2},
	}, 2, LayoutTypeView)

	if layouts[0].IsView {
		t.Fatalf("expected previous view layout to be cleared: %+v", layouts[0])
	}
	if !layouts[1].IsView {
		t.Fatalf("expected target layout to become view layout: %+v", layouts[1])
	}
}

func TestAssignLayoutRoleStateClearsDefaultWhenAllExplicitRolesExist(t *testing.T) {
	layouts := assignLayoutRoleState([]FormLayout{
		{ID: 1, IsDefault: true},
		{ID: 2, IsView: true},
		{ID: 3, IsCreate: true},
		{ID: 4},
	}, 4, LayoutTypeEdit)

	for _, layout := range layouts {
		if layout.IsDefault {
			t.Fatalf("expected default flag to be cleared after edit role completes explicit roles: %+v", layouts)
		}
	}
	if !layouts[3].IsEdit {
		t.Fatalf("expected target layout to become edit layout: %+v", layouts[3])
	}
}

func TestSortLayoutsForListPinsRoleLayouts(t *testing.T) {
	layouts := []FormLayout{
		{ID: 5},
		{ID: 4, IsEdit: true},
		{ID: 3, IsCreate: true},
		{ID: 2, IsView: true},
		{ID: 1, IsDefault: true},
	}

	sortLayoutsForList(layouts)

	wantIDs := []uint64{1, 2, 3, 4, 5}
	for index, wantID := range wantIDs {
		if layouts[index].ID != wantID {
			t.Fatalf("layout at index %d = %d, want %d; got %+v", index, layouts[index].ID, wantID, layouts)
		}
	}
}
