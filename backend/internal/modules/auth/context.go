package auth

import "github.com/gin-gonic/gin"

const currentUserIDKey = "current_user_id"

func WithCurrentUserID(ctx *gin.Context, userID uint64) {
	ctx.Set(currentUserIDKey, userID)
}

func CurrentUserID(ctx *gin.Context) (uint64, bool) {
	value, exists := ctx.Get(currentUserIDKey)
	if !exists {
		return 0, false
	}

	userID, ok := value.(uint64)
	return userID, ok
}
