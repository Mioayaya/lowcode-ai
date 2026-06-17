package admin

import (
	"errors"
	"net/http"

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
	router.GET("/settings", authMiddleware, h.requireSystemAdmin, h.listSettings)
	router.PUT("/settings/:key", authMiddleware, h.requireSystemAdmin, h.updateSetting)
}

func (h Handler) requireSystemAdmin(ctx *gin.Context) {
	userID, ok := auth.CurrentUserID(ctx)
	if !ok {
		response.Error(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "missing authentication")
		ctx.Abort()
		return
	}

	if err := h.authService.EnsureSystemAdmin(ctx.Request.Context(), userID); err != nil {
		response.Error(ctx, http.StatusForbidden, "FORBIDDEN", "permission denied")
		ctx.Abort()
		return
	}

	ctx.Next()
}

func (h Handler) listSettings(ctx *gin.Context) {
	result, err := h.service.ListSystemSettings(ctx.Request.Context())
	if err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, result)
}

func (h Handler) updateSetting(ctx *gin.Context) {
	var req UpdateSystemSettingRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.UpdateSystemSetting(ctx.Request.Context(), ctx.Param("key"), req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, result)
}

func (h Handler) writeError(ctx *gin.Context, err error) {
	switch {
	case errors.Is(err, ErrSettingNotFound):
		response.Error(ctx, http.StatusNotFound, "SETTING_NOT_FOUND", "setting not found")
	default:
		response.Error(ctx, http.StatusInternalServerError, "INTERNAL_ERROR", "internal server error")
	}
}
