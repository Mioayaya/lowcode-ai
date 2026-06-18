package app

import (
	"context"
	"database/sql"
	"fmt"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"

	"lowcode/backend/internal/config"
	"lowcode/backend/internal/middleware"
	adminmodule "lowcode/backend/internal/modules/admin"
	"lowcode/backend/internal/modules/auth"
	formmodule "lowcode/backend/internal/modules/form"
	"lowcode/backend/internal/response"
)

type App struct {
	cfg   config.Config
	db    *gorm.DB
	sqlDB *sql.DB
}

func New(cfg config.Config) (*App, error) {
	// App 初始化时建立数据库连接。后续各业务模块共享这一份 GORM 连接。
	gormDB, err := gorm.Open(mysql.Open(cfg.Database.DSN()), &gorm.Config{})
	if err != nil {
		return nil, fmt.Errorf("connect mysql: %w", err)
	}

	sqlDB, err := gormDB.DB()
	if err != nil {
		return nil, fmt.Errorf("unwrap mysql connection: %w", err)
	}

	sqlDB.SetMaxOpenConns(cfg.Database.MaxOpenConns)
	sqlDB.SetMaxIdleConns(cfg.Database.MaxIdleConns)
	sqlDB.SetConnMaxLifetime(cfg.Database.ConnMaxLifetime)

	if err := sqlDB.Ping(); err != nil {
		return nil, fmt.Errorf("ping mysql: %w", err)
	}

	adminService := adminmodule.NewService(gormDB)
	if err := adminService.EnsureSystemSettings(context.Background()); err != nil {
		return nil, fmt.Errorf("ensure system settings: %w", err)
	}

	return &App{
		cfg:   cfg,
		db:    gormDB,
		sqlDB: sqlDB,
	}, nil
}

func (a *App) Router() http.Handler {
	switch strings.ToLower(a.cfg.GinMode) {
	case gin.DebugMode:
		gin.SetMode(gin.DebugMode)
	case gin.TestMode:
		gin.SetMode(gin.TestMode)
	default:
		gin.SetMode(gin.ReleaseMode)
	}

	// Gin 的请求处理顺序是：全局中间件 -> 命中的路由 handler。
	router := gin.New()
	router.Use(gin.Recovery())
	router.Use(middleware.CORS(a.cfg.CORSAllowedOrigins))
	router.Use(middleware.RequestID())
	if a.cfg.AccessLogEnabled {
		router.Use(middleware.AccessLog())
	}

	router.GET("/", func(ctx *gin.Context) {
		ctx.Data(http.StatusOK, "text/html; charset=utf-8", []byte(homePageHTML))
	})

	api := router.Group("/api")

	// Auth 模块在这里完成依赖组装：
	// config -> token manager -> auth middleware -> service -> handler -> routes。
	authCfg := a.cfg.Auth()
	tokenManager := auth.NewTokenManager(authCfg.JWTSecret, authCfg.JWTIssuer)
	authMiddleware := middleware.NewAuthenticator(tokenManager)
	authService := auth.NewService(a.db, authCfg)
	authHandler := auth.NewHandler(authService)
	authGroup := api.Group("/auth")
	authHandler.RegisterRoutes(authGroup, authMiddleware.RequireAuth())
	adminAuthGroup := api.Group("/admin/auth")
	authHandler.RegisterAdminRoutes(adminAuthGroup, authMiddleware.RequireAuth())
	adminService := adminmodule.NewService(a.db)
	adminHandler := adminmodule.NewHandler(adminService, authService)
	adminGroup := api.Group("/admin")
	adminHandler.RegisterRoutes(adminGroup, authMiddleware.RequireAuth())
	formService := formmodule.NewService(a.db)
	formHandler := formmodule.NewHandler(formService, authService)
	formHandler.RegisterRoutes(api, authMiddleware.RequireAuth())

	api.GET("/health/live", func(ctx *gin.Context) {
		response.OK(ctx, gin.H{"status": "ok"})
	})
	api.GET("/health/ready", func(ctx *gin.Context) {
		if err := a.sqlDB.PingContext(ctx.Request.Context()); err != nil {
			response.Error(ctx, http.StatusServiceUnavailable, "DATABASE_UNAVAILABLE", "database is unavailable")
			return
		}

		response.OK(ctx, gin.H{"status": "ok", "database": "ok"})
	})

	return router
}

func (a *App) Close() error {
	if a.sqlDB == nil {
		return nil
	}

	return a.sqlDB.Close()
}
