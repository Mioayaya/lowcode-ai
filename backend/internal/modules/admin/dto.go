package admin

type SystemSettingItem struct {
	Key         string `json:"key"`
	Value       string `json:"value"`
	Description string `json:"description"`
}

type UpdateSystemSettingRequest struct {
	Value string `json:"value" binding:"required"`
}
