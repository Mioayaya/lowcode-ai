package admin

import (
	"context"
	"errors"
	"strings"

	"gorm.io/gorm"
)

const DefaultUserPasswordSettingKey = "auth.default_user_password"
const defaultUserPasswordSettingValue = "password123"
const defaultUserPasswordSettingDescription = "Default password used when creating users and resetting other users in admin console."

type Service struct {
	db *gorm.DB
}

func NewService(db *gorm.DB) Service {
	return Service{db: db}
}

func (s Service) EnsureSystemSettings(ctx context.Context) error {
	if err := s.db.WithContext(ctx).AutoMigrate(&SystemSetting{}); err != nil {
		return err
	}

	setting := SystemSetting{
		Key:         DefaultUserPasswordSettingKey,
		Value:       defaultUserPasswordSettingValue,
		Description: defaultUserPasswordSettingDescription,
	}

	return s.db.WithContext(ctx).
		Where("`key` = ?", DefaultUserPasswordSettingKey).
		FirstOrCreate(&setting).Error
}

func (s Service) ListSystemSettings(ctx context.Context) ([]SystemSettingItem, error) {
	var settings []SystemSetting
	if err := s.db.WithContext(ctx).
		Order("`key` ASC").
		Find(&settings).Error; err != nil {
		return nil, err
	}

	items := make([]SystemSettingItem, 0, len(settings))
	for _, setting := range settings {
		items = append(items, SystemSettingItem{
			Key:         setting.Key,
			Value:       setting.Value,
			Description: setting.Description,
		})
	}

	return items, nil
}

func (s Service) UpdateSystemSetting(ctx context.Context, key string, req UpdateSystemSettingRequest) (SystemSettingItem, error) {
	key = strings.TrimSpace(key)
	if key == "" {
		return SystemSettingItem{}, ErrSettingNotFound
	}

	setting, err := s.findSystemSettingByKey(ctx, key)
	if err != nil {
		return SystemSettingItem{}, err
	}

	setting.Value = strings.TrimSpace(req.Value)
	if err := s.db.WithContext(ctx).Save(&setting).Error; err != nil {
		return SystemSettingItem{}, err
	}

	return SystemSettingItem{
		Key:         setting.Key,
		Value:       setting.Value,
		Description: setting.Description,
	}, nil
}

func (s Service) GetSettingValue(ctx context.Context, key string) (string, error) {
	setting, err := s.findSystemSettingByKey(ctx, key)
	if err != nil {
		return "", err
	}

	return setting.Value, nil
}

func (s Service) findSystemSettingByKey(ctx context.Context, key string) (SystemSetting, error) {
	var setting SystemSetting
	err := s.db.WithContext(ctx).
		Where("`key` = ?", key).
		First(&setting).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return SystemSetting{}, ErrSettingNotFound
	}
	return setting, err
}
