package form

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"

	"lowcode/backend/internal/modules/auth"
	"lowcode/backend/internal/response"
)

type Handler struct {
	service     Service
	authService auth.Service
}

func NewHandler(service Service, authService auth.Service) Handler {
	return Handler{service: service, authService: authService}
}

func (h Handler) RegisterRoutes(router gin.IRoutes, authMiddleware gin.HandlerFunc) {
	router.GET("/apps", authMiddleware, h.requireAppFormManage, h.listApps)
	router.GET("/apps/workspace", authMiddleware, h.requireAppFormManage, h.getAppWorkspace)
	router.POST("/apps", authMiddleware, h.requireAppFormManage, h.createApp)
	router.PUT("/apps/reorder", authMiddleware, h.requireAppFormManage, h.reorderApps)
	router.PUT("/apps/:id/info", authMiddleware, h.requireAppFormManage, h.updateApp)
	router.DELETE("/apps/:id", authMiddleware, h.requireAppFormManage, h.deleteApp)
	router.POST("/app-folders", authMiddleware, h.requireAppFormManage, h.createAppFolder)
	router.PUT("/app-folders/reorder", authMiddleware, h.requireAppFormManage, h.reorderAppFolders)

	router.GET("/apps/:id/directories", authMiddleware, h.requireAppFormManage, h.listDirectories)
	router.POST("/apps/:id/directories", authMiddleware, h.requireAppFormManage, h.createDirectory)
	router.PUT("/directories/:id/link-form", authMiddleware, h.requireAppFormManage, h.linkDirectoryForm)
	router.PUT("/directories/:id/move", authMiddleware, h.requireAppFormManage, h.moveDirectory)

	router.GET("/apps/:id/forms", authMiddleware, h.requireAppFormManage, h.listForms)
	router.POST("/apps/:id/forms", authMiddleware, h.requireAppFormManage, h.createForm)
	router.GET("/apps/:id/form-groups", authMiddleware, h.requireAppFormManage, h.listFormGroups)
	router.POST("/apps/:id/form-groups", authMiddleware, h.requireAppFormManage, h.createFormGroup)
	router.PUT("/apps/:id/form-groups/reorder", authMiddleware, h.requireAppFormManage, h.reorderFormGroups)
	router.PUT("/form-groups/:id", authMiddleware, h.requireAppFormManage, h.updateFormGroup)
	router.DELETE("/forms/:id", authMiddleware, h.requireAppFormManage, h.deleteForm)
	router.GET("/forms/:id", authMiddleware, h.requireAppFormManage, h.getForm)
	router.PUT("/forms/:id/info", authMiddleware, h.requireAppFormManage, h.updateFormInfo)
	router.PUT("/forms/:id/move", authMiddleware, h.requireAppFormManage, h.moveForm)

	router.GET("/forms/:id/fields", authMiddleware, h.requireAppFormManage, h.listFields)
	router.POST("/forms/:id/fields", authMiddleware, h.requireAppFormManage, h.createField)
	router.GET("/forms/:id/diy-tables", authMiddleware, h.requireAppFormManage, h.listDIYTables)
	router.POST("/forms/:id/detail-tables", authMiddleware, h.requireAppFormManage, h.createDetailTable)
	router.GET("/diy-tables/:id/fields", authMiddleware, h.requireAppFormManage, h.listDIYTableFields)
	router.POST("/diy-tables/:id/fields", authMiddleware, h.requireAppFormManage, h.createDIYTableField)
	router.PUT("/diy-tables/:id/fields/reorder", authMiddleware, h.requireAppFormManage, h.reorderDIYTableFields)
	router.PUT("/fields/:id", authMiddleware, h.requireAppFormManage, h.updateField)
	router.PUT("/forms/:id/fields", authMiddleware, h.requireAppFormManage, h.replaceFields)

	router.GET("/forms/:id/layouts", authMiddleware, h.requireAppFormManage, h.listLayouts)
	router.POST("/forms/:id/layouts", authMiddleware, h.requireAppFormManage, h.createLayout)
	router.GET("/forms/:id/layouts/:layoutType", authMiddleware, h.requireAppFormManage, h.getLayout)
	router.PUT("/forms/:id/layouts/:layoutType", authMiddleware, h.requireAppFormManage, h.upsertLayout)
	router.PUT("/layouts/:id", authMiddleware, h.requireAppFormManage, h.updateLayout)
	router.PUT("/layouts/:id/initialize", authMiddleware, h.requireAppFormManage, h.initializeLayout)
	router.PUT("/layouts/:id/roles/:layoutType", authMiddleware, h.requireAppFormManage, h.setLayoutRole)

	router.GET("/forms/:id/views", authMiddleware, h.requireAppFormManage, h.getView)
	router.PUT("/forms/:id/views", authMiddleware, h.requireAppFormManage, h.upsertView)
}

func (h Handler) requireAppFormManage(ctx *gin.Context) {
	userID, ok := auth.CurrentUserID(ctx)
	if !ok {
		response.Error(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "missing authentication")
		ctx.Abort()
		return
	}

	if err := h.authService.EnsureAppFormManage(ctx.Request.Context(), userID); err != nil {
		h.writeError(ctx, ErrForbidden)
		ctx.Abort()
		return
	}

	ctx.Next()
}

func (h Handler) listApps(ctx *gin.Context) {
	result, err := h.service.ListApps(ctx.Request.Context())
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) getAppWorkspace(ctx *gin.Context) {
	result, err := h.service.GetAppWorkspace(ctx.Request.Context())
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) createApp(ctx *gin.Context) {
	var req CreateAppRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	actorID, ok := currentUserID(ctx)
	if !ok {
		return
	}

	result, err := h.service.CreateApp(ctx.Request.Context(), req, actorID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) updateApp(ctx *gin.Context) {
	appID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req UpdateAppRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	actorID, ok := currentUserID(ctx)
	if !ok {
		return
	}

	result, err := h.service.UpdateApp(ctx.Request.Context(), appID, req, actorID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) createAppFolder(ctx *gin.Context) {
	var req CreateAppFolderRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	actorID, ok := currentUserID(ctx)
	if !ok {
		return
	}

	result, err := h.service.CreateAppFolder(ctx.Request.Context(), req, actorID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) reorderAppFolders(ctx *gin.Context) {
	var req ReorderAppFolderRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	actorID, ok := currentUserID(ctx)
	if !ok {
		return
	}

	if err := h.service.ReorderAppFolders(ctx.Request.Context(), req, actorID); err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, gin.H{"updated": true})
}

func (h Handler) reorderApps(ctx *gin.Context) {
	var req ReorderAppsRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	actorID, ok := currentUserID(ctx)
	if !ok {
		return
	}

	if err := h.service.ReorderApps(ctx.Request.Context(), req, actorID); err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, gin.H{"updated": true})
}

func (h Handler) deleteApp(ctx *gin.Context) {
	appID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	if err := h.service.DeleteApp(ctx.Request.Context(), appID); err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, gin.H{"deleted": true})
}

func (h Handler) listDirectories(ctx *gin.Context) {
	appID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	result, err := h.service.ListDirectories(ctx.Request.Context(), appID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) createDirectory(ctx *gin.Context) {
	appID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req CreateDirectoryRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	actorID, ok := currentUserID(ctx)
	if !ok {
		return
	}

	result, err := h.service.CreateDirectory(ctx.Request.Context(), appID, req, actorID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) linkDirectoryForm(ctx *gin.Context) {
	directoryID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req LinkDirectoryFormRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	actorID, ok := currentUserID(ctx)
	if !ok {
		return
	}

	result, err := h.service.LinkDirectoryForm(ctx.Request.Context(), directoryID, req, actorID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) moveDirectory(ctx *gin.Context) {
	directoryID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req MoveDirectoryRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	actorID, ok := currentUserID(ctx)
	if !ok {
		return
	}

	result, err := h.service.MoveDirectory(ctx.Request.Context(), directoryID, req, actorID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) listForms(ctx *gin.Context) {
	appID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	result, err := h.service.ListForms(ctx.Request.Context(), appID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) listFormGroups(ctx *gin.Context) {
	appID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	result, err := h.service.ListFormGroups(ctx.Request.Context(), appID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) createFormGroup(ctx *gin.Context) {
	appID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req CreateFormGroupRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	actorID, ok := currentUserID(ctx)
	if !ok {
		return
	}

	result, err := h.service.CreateFormGroup(ctx.Request.Context(), appID, req, actorID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) updateFormGroup(ctx *gin.Context) {
	groupID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req UpdateFormGroupRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	actorID, ok := currentUserID(ctx)
	if !ok {
		return
	}

	result, err := h.service.UpdateFormGroup(ctx.Request.Context(), groupID, req, actorID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) reorderFormGroups(ctx *gin.Context) {
	appID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req ReorderFormGroupsRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	actorID, ok := currentUserID(ctx)
	if !ok {
		return
	}

	if err := h.service.ReorderFormGroups(ctx.Request.Context(), appID, req, actorID); err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, gin.H{"updated": true})
}

func (h Handler) createForm(ctx *gin.Context) {
	appID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req CreateFormRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	actorID, ok := currentUserID(ctx)
	if !ok {
		return
	}

	result, err := h.service.CreateForm(ctx.Request.Context(), appID, req, actorID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) deleteForm(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	if err := h.service.DeleteForm(ctx.Request.Context(), formID); err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, gin.H{"deleted": true})
}

func (h Handler) getForm(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	result, err := h.service.GetForm(ctx.Request.Context(), formID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) updateFormInfo(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req UpdateFormInfoRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	actorID, ok := currentUserID(ctx)
	if !ok {
		return
	}

	result, err := h.service.UpdateFormInfo(ctx.Request.Context(), formID, req, actorID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) moveForm(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req MoveFormRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	actorID, ok := currentUserID(ctx)
	if !ok {
		return
	}

	result, err := h.service.MoveForm(ctx.Request.Context(), formID, req, actorID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) listFields(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	result, err := h.service.ListFields(ctx.Request.Context(), formID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) createField(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req CreateFormFieldRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.CreateField(ctx.Request.Context(), formID, req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) listDIYTables(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	result, err := h.service.ListDIYTables(ctx.Request.Context(), formID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) createDetailTable(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req CreateDetailTableRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.CreateDetailTable(ctx.Request.Context(), formID, req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) listDIYTableFields(ctx *gin.Context) {
	diyTableID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	result, err := h.service.ListDIYTableFields(ctx.Request.Context(), diyTableID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) createDIYTableField(ctx *gin.Context) {
	diyTableID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req CreateFormFieldRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.CreateDIYTableField(ctx.Request.Context(), diyTableID, req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) updateField(ctx *gin.Context) {
	fieldID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req UpdateFormFieldRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.UpdateField(ctx.Request.Context(), fieldID, req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) reorderDIYTableFields(ctx *gin.Context) {
	diyTableID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req ReorderFormFieldsRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.ReorderDIYTableFields(ctx.Request.Context(), diyTableID, req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) replaceFields(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req ReplaceFormFieldsRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.ReplaceFields(ctx.Request.Context(), formID, req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) getLayout(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	result, err := h.service.GetLayout(ctx.Request.Context(), formID, ctx.Param("layoutType"))
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) listLayouts(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	result, err := h.service.ListLayouts(ctx.Request.Context(), formID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) createLayout(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req CreateFormLayoutRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.CreateLayout(ctx.Request.Context(), formID, req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) upsertLayout(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req UpsertFormLayoutRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.UpsertLayout(ctx.Request.Context(), formID, ctx.Param("layoutType"), req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) updateLayout(ctx *gin.Context) {
	layoutID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req UpsertFormLayoutRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.UpdateLayout(ctx.Request.Context(), layoutID, req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) initializeLayout(ctx *gin.Context) {
	layoutID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	result, err := h.service.InitializeLayout(ctx.Request.Context(), layoutID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) setLayoutRole(ctx *gin.Context) {
	layoutID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	result, err := h.service.SetLayoutRole(ctx.Request.Context(), layoutID, ctx.Param("layoutType"))
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) getView(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	result, err := h.service.GetView(ctx.Request.Context(), formID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) upsertView(ctx *gin.Context) {
	formID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req UpsertFormViewRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.UpsertView(ctx.Request.Context(), formID, req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) writeError(ctx *gin.Context, err error) {
	switch {
	case errors.Is(err, ErrForbidden):
		response.Error(ctx, http.StatusForbidden, "FORBIDDEN", "permission denied")
	case errors.Is(err, ErrInvalidRequest), errors.Is(err, ErrInvalidKey), errors.Is(err, ErrInvalidLayoutType), errors.Is(err, ErrInvalidFieldType), errors.Is(err, ErrFieldKeyExists), errors.Is(err, ErrDirectoryMoveCycle):
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
	case errors.Is(err, ErrFormKeyExists):
		response.Error(ctx, http.StatusConflict, "FORM_KEY_EXISTS", "form key already exists in app")
	case errors.Is(err, ErrDBKeyExists):
		response.Error(ctx, http.StatusConflict, "DB_KEY_EXISTS", "db key already exists")
	case errors.Is(err, ErrAppNotFound):
		response.Error(ctx, http.StatusNotFound, "APP_NOT_FOUND", "app not found")
	case errors.Is(err, ErrAppFolderNotFound):
		response.Error(ctx, http.StatusNotFound, "APP_FOLDER_NOT_FOUND", "app folder not found")
	case errors.Is(err, ErrFormGroupNotFound):
		response.Error(ctx, http.StatusNotFound, "FORM_GROUP_NOT_FOUND", "form group not found")
	case errors.Is(err, ErrDirectoryNotFound):
		response.Error(ctx, http.StatusNotFound, "DIRECTORY_NOT_FOUND", "directory not found")
	case errors.Is(err, ErrFormNotFound):
		response.Error(ctx, http.StatusNotFound, "FORM_NOT_FOUND", "form not found")
	case errors.Is(err, ErrLayoutNotFound):
		response.Error(ctx, http.StatusNotFound, "LAYOUT_NOT_FOUND", "layout not found")
	case errors.Is(err, ErrFieldNotFound):
		response.Error(ctx, http.StatusNotFound, "FIELD_NOT_FOUND", "field not found")
	case errors.Is(err, ErrDIYTableNotFound):
		response.Error(ctx, http.StatusNotFound, "DIY_TABLE_NOT_FOUND", "diy table not found")
	case errors.Is(err, ErrCrossAppBinding):
		response.Error(ctx, http.StatusBadRequest, "CROSS_APP_BINDING", "directory and form must belong to the same app")
	case errors.Is(err, ErrFormInUse):
		response.Error(ctx, http.StatusConflict, "FORM_IN_USE", "form is linked by directories")
	case errors.Is(err, ErrAppNotEmpty):
		response.Error(ctx, http.StatusConflict, "APP_NOT_EMPTY", "app contains forms or directories")
	default:
		response.Error(ctx, http.StatusInternalServerError, "INTERNAL_ERROR", "internal server error")
	}
}

func currentUserID(ctx *gin.Context) (uint64, bool) {
	userID, ok := auth.CurrentUserID(ctx)
	if !ok {
		response.Error(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "missing authentication")
		return 0, false
	}
	return userID, true
}

func parseIDParam(ctx *gin.Context, name string) (uint64, bool) {
	id, err := strconv.ParseUint(ctx.Param(name), 10, 64)
	if err != nil || id == 0 {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", "invalid id")
		return 0, false
	}
	return id, true
}
