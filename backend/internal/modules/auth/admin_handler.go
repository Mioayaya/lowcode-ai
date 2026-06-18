package auth

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"

	"lowcode/backend/internal/response"
)

func (h Handler) RegisterAdminRoutes(router gin.IRoutes, authMiddleware gin.HandlerFunc) {
	router.GET("/users", authMiddleware, h.requireSystemAdmin, h.listUsers)
	router.POST("/users", authMiddleware, h.requireSystemAdmin, h.createUser)
	router.DELETE("/users/:id", authMiddleware, h.requireSystemAdmin, h.deleteUser)
	router.POST("/users/:id/reset-password", authMiddleware, h.requireSystemAdmin, h.resetUserPassword)
	router.PUT("/users/:id/roles", authMiddleware, h.requireSystemAdmin, h.assignUserRoles)

	router.GET("/roles", authMiddleware, h.requireSystemAdmin, h.listRoles)
	router.POST("/roles", authMiddleware, h.requireSystemAdmin, h.createRole)
	router.PUT("/roles/:id", authMiddleware, h.requireSystemAdmin, h.updateRole)
	router.DELETE("/roles/:id", authMiddleware, h.requireSystemAdmin, h.deleteRole)
	router.PUT("/roles/:id/permissions", authMiddleware, h.requireSystemAdmin, h.assignRolePermissions)

	router.GET("/permissions", authMiddleware, h.requireBackendConsoleAccess, h.listAllPermissions)
	router.POST("/permissions", authMiddleware, h.requireSystemAdmin, h.createPermission)
	router.PUT("/permissions/:id", authMiddleware, h.requireSystemAdmin, h.updatePermission)
	router.DELETE("/permissions/:id", authMiddleware, h.requireSystemAdmin, h.deletePermission)
}

func (h Handler) requireBackendConsoleAccess(ctx *gin.Context) {
	userID, ok := CurrentUserID(ctx)
	if !ok {
		response.Error(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "missing authentication")
		ctx.Abort()
		return
	}

	if err := h.service.EnsureBackendConsoleAccess(ctx.Request.Context(), userID); err != nil {
		h.writeError(ctx, err)
		ctx.Abort()
		return
	}

	ctx.Next()
}

func (h Handler) requireSystemAdmin(ctx *gin.Context) {
	userID, ok := CurrentUserID(ctx)
	if !ok {
		response.Error(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "missing authentication")
		ctx.Abort()
		return
	}

	if err := h.service.EnsureSystemAdmin(ctx.Request.Context(), userID); err != nil {
		h.writeError(ctx, err)
		ctx.Abort()
		return
	}

	ctx.Next()
}

func (h Handler) listUsers(ctx *gin.Context) {
	result, err := h.service.ListUsers(ctx.Request.Context())
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) createUser(ctx *gin.Context) {
	var req CreateAdminUserRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.CreateUser(ctx.Request.Context(), req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, result)
}

func (h Handler) deleteUser(ctx *gin.Context) {
	userID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	currentUserID, ok := CurrentUserID(ctx)
	if !ok {
		response.Error(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "missing authentication")
		return
	}
	if userID == currentUserID {
		h.writeError(ctx, ErrProtectedUser)
		return
	}

	if err := h.service.DeleteUser(ctx.Request.Context(), userID); err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, gin.H{"deleted": true})
}

func (h Handler) resetUserPassword(ctx *gin.Context) {
	userID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	if err := h.service.ResetUserPassword(ctx.Request.Context(), userID); err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, gin.H{"updated": true})
}

func (h Handler) assignUserRoles(ctx *gin.Context) {
	userID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req AssignUserRolesRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	if err := h.service.AssignUserRoles(ctx.Request.Context(), userID, req.RoleIDs); err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, gin.H{"updated": true})
}

func (h Handler) listRoles(ctx *gin.Context) {
	result, err := h.service.ListRoles(ctx.Request.Context())
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) createRole(ctx *gin.Context) {
	var req CreateRoleRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.CreateRole(ctx.Request.Context(), req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, result)
}

func (h Handler) updateRole(ctx *gin.Context) {
	roleID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req UpdateRoleRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.UpdateRole(ctx.Request.Context(), roleID, req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, result)
}

func (h Handler) deleteRole(ctx *gin.Context) {
	roleID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	if err := h.service.DeleteRole(ctx.Request.Context(), roleID); err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, gin.H{"deleted": true})
}

func (h Handler) assignRolePermissions(ctx *gin.Context) {
	roleID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req AssignRolePermissionsRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	if err := h.service.AssignRolePermissions(ctx.Request.Context(), roleID, req.PermissionIDs); err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, gin.H{"updated": true})
}

func (h Handler) listAllPermissions(ctx *gin.Context) {
	result, err := h.service.ListPermissions(ctx.Request.Context())
	if err != nil {
		h.writeError(ctx, err)
		return
	}
	response.OK(ctx, result)
}

func (h Handler) createPermission(ctx *gin.Context) {
	var req CreatePermissionRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.CreatePermission(ctx.Request.Context(), req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, result)
}

func (h Handler) updatePermission(ctx *gin.Context) {
	permissionID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	var req UpdatePermissionRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", err.Error())
		return
	}

	result, err := h.service.UpdatePermission(ctx.Request.Context(), permissionID, req)
	if err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, result)
}

func (h Handler) deletePermission(ctx *gin.Context) {
	permissionID, ok := parseIDParam(ctx, "id")
	if !ok {
		return
	}

	if err := h.service.DeletePermission(ctx.Request.Context(), permissionID); err != nil {
		h.writeError(ctx, err)
		return
	}

	response.OK(ctx, gin.H{"deleted": true})
}

func parseIDParam(ctx *gin.Context, name string) (uint64, bool) {
	id, err := strconv.ParseUint(ctx.Param(name), 10, 64)
	if err != nil || id == 0 {
		response.Error(ctx, http.StatusBadRequest, "INVALID_REQUEST", "invalid id")
		return 0, false
	}

	return id, true
}
