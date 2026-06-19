package form

const (
	LayoutTypeDefault = "default"
	LayoutTypeNew     = "new"
	LayoutTypeEdit    = "edit"
	LayoutTypeView    = "view"

	FieldTypeText       = "text"
	FieldTypeTextarea   = "textarea"
	FieldTypeNumber     = "number"
	FieldTypeDate       = "date"
	FieldTypeSelect     = "select"
	FieldTypeUser       = "user"
	FieldTypeAttachment = "attachment"

	FormStatusDraft = "draft"

	DIYTableTypeMain   = "main"
	DIYTableTypeDetail = "detail"
)

const defaultLayoutSchema = `{"version":1,"widgets":[]}`
const defaultLayoutName = "默认布局"
const defaultViewConfig = `{"version":1,"columns":[],"searchFields":[],"sort":[]}`
