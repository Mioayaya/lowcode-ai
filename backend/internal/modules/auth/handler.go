package auth

import (
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"

	"lowcode/backend/internal/response"
)

type Handler struct {
	service Service
}

func NewHandler(service Service) Handler {
	return Handler{service: service}
}

func (h Handler) RegisterRoutes(router gin.IRoutes, authMiddleware gin.HandlerFunc) {
	// Handler 层只处理 HTTP 入参/出参，不直接写业务规则。
	// 需要登录的接口在路由上显式挂 authMiddleware。
	router.POST("/register", h.register)
	router.POST("/login", h.login)
	router.POST("/reset-password", h.resetPassword)
	router.GET("/profile", authMiddleware, h.profile)
	router.GET("/permissions", authMiddleware, h.permissions)
}

func (h Handler) register(ctx *gin.Context) {
	var req RegisterRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	// 业务逻辑交给 Service；Handler 只把 Service 的结果翻译成统一响应。
	result, err := h.service.Register(ctx.Request.Context(), req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, result)
}

func (h Handler) login(ctx *gin.Context) {
	var req LoginRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}
	if req.Account == "" && req.Username == "" {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", "account is required")
		return
	}

	result, err := h.service.Login(ctx.Request.Context(), req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, result)
}

func (h Handler) resetPassword(ctx *gin.Context) {
	var req ResetPasswordRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	if err := h.service.ResetPassword(ctx.Request.Context(), req); err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, gin.H{"updated": true})
}

func (h Handler) profile(ctx *gin.Context) {
	// RequireAuth 中间件解析 JWT 后，会把当前用户 ID 写入 gin.Context。
	userID, ok := CurrentUserID(ctx)
	if !ok {
		response.Error(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "missing authentication")
		return
	}

	result, err := h.service.Profile(ctx.Request.Context(), userID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, result)
}

func (h Handler) permissions(ctx *gin.Context) {
	userID, ok := CurrentUserID(ctx)
	if !ok {
		response.Error(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "missing authentication")
		return
	}

	result, err := h.service.Permissions(ctx.Request.Context(), userID)
	if err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, result)
}

func (h Handler) writeError(ctx *gin.Context, err error) {
	switch {
	case errors.Is(err, ErrInvalidCredentials):
		response.Error(ctx, http.StatusUnauthorized, "INVALID_CREDENTIALS", "account or password is incorrect")
	case errors.Is(err, ErrInvalidRequest):
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
	case errors.Is(err, ErrUserExists):
		response.Error(ctx, http.StatusConflict, "USER_ALREADY_EXISTS", "username or email already exists")
	case errors.Is(err, ErrWeakPassword):
		response.Error(ctx, http.StatusBadRequest, "WEAK_PASSWORD", "password does not meet requirements")
	case errors.Is(err, ErrForbidden):
		response.Error(ctx, http.StatusForbidden, "FORBIDDEN", "permission denied")
	case errors.Is(err, ErrProtectedRole):
		response.Error(ctx, http.StatusBadRequest, "PROTECTED_ROLE", "system administrator role cannot be deleted")
	case errors.Is(err, ErrProtectedPermission):
		response.Error(ctx, http.StatusBadRequest, "PROTECTED_PERMISSION", "system administrator permission cannot be changed")
	case errors.Is(err, ErrProtectedUser):
		response.Error(ctx, http.StatusBadRequest, "PROTECTED_USER", "protected user cannot be changed")
	case errors.Is(err, ErrUserNotFound):
		response.Error(ctx, http.StatusNotFound, "USER_NOT_FOUND", "user not found")
	case errors.Is(err, ErrRoleNotFound):
		response.Error(ctx, http.StatusNotFound, "ROLE_NOT_FOUND", "role not found")
	case errors.Is(err, ErrPermissionNotFound):
		response.Error(ctx, http.StatusNotFound, "PERMISSION_NOT_FOUND", "permission not found")
	default:
		response.Error(ctx, http.StatusInternalServerError, "INTERNAL_ERROR", "internal server error")
	}
}
