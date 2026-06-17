package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"lowcode/backend/internal/app"
	"lowcode/backend/internal/config"
)

func main() {
	// main 只负责进程级工作：加载配置、创建 App、启动 HTTP 服务、处理退出信号。
	// 具体路由和业务模块在 internal/app 与 internal/modules 中组装。
	cfg, err := config.Load(".env")
	if err != nil {
		slog.Error("load config failed", "error", err)
		os.Exit(1)
	}

	application, err := app.New(cfg)
	if err != nil {
		slog.Error("init application failed", "error", err)
		os.Exit(1)
	}

	server := &http.Server{
		Addr:              cfg.HTTPAddr,
		Handler:           application.Router(),
		ReadHeaderTimeout: 5 * time.Second,
	}

	go func() {
		slog.Info("backend server started", "addr", cfg.HTTPAddr, "env", cfg.AppEnv)
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			slog.Error("backend server stopped unexpectedly", "error", err)
			os.Exit(1)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	// 收到 Ctrl+C 或系统停止信号时，给已有请求最多 10 秒完成，避免直接断连接。
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := server.Shutdown(ctx); err != nil {
		slog.Error("backend server shutdown failed", "error", err)
		os.Exit(1)
	}

	if err := application.Close(); err != nil {
		slog.Warn("close application resources failed", "error", err)
	}

	slog.Info("backend server stopped")
}
