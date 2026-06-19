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
