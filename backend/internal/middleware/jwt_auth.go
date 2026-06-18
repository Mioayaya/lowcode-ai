package middleware

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"

	"lowcode/backend/internal/modules/auth"
	"lowcode/backend/internal/response"
)

type Authenticator struct {
	tokens auth.TokenManager
}

func NewAuthenticator(tokens auth.TokenManager) Authenticator {
	return Authenticator{tokens: tokens}
}

func (a Authenticator) RequireAuth() gin.HandlerFunc {
	return func(ctx *gin.Context) {
		// 受保护接口必须携带：Authorization: Bearer <accessToken>。
		header := strings.TrimSpace(ctx.GetHeader("Authorization"))
		if header == "" {
			response.Error(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "missing authorization header")
			ctx.Abort()
			return
		}

		if !strings.HasPrefix(header, "Bearer ") {
			response.Error(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "invalid authorization header")
			ctx.Abort()
			return
		}

		token := strings.TrimSpace(strings.TrimPrefix(header, "Bearer "))
		if token == "" {
			response.Error(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "invalid authorization header")
			ctx.Abort()
			return
		}

		claims, err := a.tokens.Parse(token)
		if err != nil {
			response.Error(ctx, http.StatusUnauthorized, "UNAUTHORIZED", "invalid or expired token")
			ctx.Abort()
			return
		}

		// token 校验通过后，只把用户 ID 放进上下文；具体权限判断由业务模块继续完成。
		auth.WithCurrentUserID(ctx, claims.Sub)
		ctx.Next()
	}
}
