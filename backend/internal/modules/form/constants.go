package form

const (
	LayoutTypeDefault = "default"
	LayoutTypeNew     = "new"
	LayoutTypeEdit    = "edit"
	LayoutTypeView    = "view"

	FieldTypeText       = "text"
	FieldTypeNumber     = "number"
	FieldTypeDate       = "date"
	FieldTypeSelect     = "select"
	FieldTypeUser       = "user"
	FieldTypeAttachment = "attachment"

	FormStatusDraft = "draft"
)

const defaultLayoutSchema = `{"version":1,"widgets":[]}`
const defaultViewConfig = `{"version":1,"columns":[],"searchFields":[],"sort":[]}`
