package response

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

type Body struct {
	Code      string `json:"code"`
	Message   string `json:"message"`
	Data      any    `json:"data,omitempty"`
	RequestID string `json:"requestId,omitempty"`
}

func OK(ctx *gin.Context, data any) {
	ctx.JSON(http.StatusOK, Body{
		Code:      "OK",
		Message:   "ok",
		Data:      data,
		RequestID: requestID(ctx),
	})
}

func Error(ctx *gin.Context, status int, code string, message string) {
	ctx.JSON(status, Body{
		Code:      code,
		Message:   message,
		RequestID: requestID(ctx),
	})
}

func requestID(ctx *gin.Context) string {
	value, exists := ctx.Get("request_id")
	if !exists {
		return ""
	}

	requestID, _ := value.(string)
	return requestID
}
