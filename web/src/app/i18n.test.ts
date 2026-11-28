import { describe, expect, it } from 'vitest'

import permissionCatalog from '@/test/fixtures/permission-catalog.json'

import { i18n, messages } from './i18n'
import { timeZonePresets } from '@/entities/time-zone-preference/api'

/** Loads the checked-in snapshot generated from the backend permission catalog. */
function readBackendPermissionCatalog(): Array<{ key: string }> {
  return permissionCatalog
}

describe('i18n', () => {
  it('does not claim conflict readback completed before the page reads the latest state', () => {
    expect(messages['zh-CN'].supplementalMembership.conflict).toBe('账号已被其他操作修改；本次编辑已取消，请读取并核对最新状态。')
    expect(messages.en.supplementalMembership.conflict).toBe('This account changed elsewhere. The edit was canceled. Read and verify the latest state before continuing.')
  })

  it('labels time-zone choices and safe device fallbacks in both actual locales', () => {
    for (const locale of ['zh-CN', 'en'] as const) {
      for (const key of ['title', 'description', 'zone', 'device', 'save', 'saved', 'retry', 'reload', 'conflict', 'loadFailed', 'saveFailed', 'unavailable', 'invalid', 'usingDevice', 'displayUnavailable', 'unsupported']) {
        expect(i18n.global.te('timeZonePreference.' + key, locale)).toBe(true)
      }
      for (const zone of timeZonePresets) {
        const key = 'timeZonePreference.zones.' + zone
        expect(i18n.global.t(key, {}, { locale })).not.toBe(key)
      }
      expect(i18n.global.t('timeZonePreference.current', { zone: 'Asia/Tokyo' }, { locale })).toContain('Asia/Tokyo')
      expect(messages[locale].insights.occurredAt).not.toContain('UTC')
      expect(messages[locale].insights.appliedRange).toContain('UTC')
    }
  })
  it('resolves custom slug controls and safe conflict feedback in both locales', () => {
    for (const locale of ['zh-CN', 'en'] as const) {
      for (const name of ['customSlug', 'customSlugHint', 'customSlugInvalid', 'customSlugConflict', 'customSlugReserved', 'domainOrPermissionsChanged']) {
        const key = `shortLinkCreate.${name}`
        expect(i18n.global.te(key, locale), `${locale}: ${key}`).toBe(true)
        expect(i18n.global.t(key, {}, { locale })).not.toBe(key)
      }
    }
    expect(i18n.global.t('shortLinkCreate.customSlug', {}, { locale: 'zh-CN' })).toBe('自定义短码')
    expect(i18n.global.t('shortLinkCreate.customSlugConflict', {}, { locale: 'zh-CN' })).toBe('这个短码已被占用，请更换或留空使用随机短码。')
    expect(i18n.global.t('shortLinkCreate.customSlugReserved', {}, { locale: 'zh-CN' })).toBe('这个短码是系统保留路径，请选择其他短码。')
    expect(i18n.global.t('shortLinkCreate.domainOrPermissionsChanged', {}, { locale: 'zh-CN' })).toBe('当前域名或权限已变化，请刷新后重试。')
    expect(i18n.global.t('shortLinkCreate.domainOrPermissionsChanged', {}, { locale: 'en' })).toBe('The available domains or permissions have changed. Refresh the page and try again.')
  })
  it('resolves overview content and recoverable states in both actual locales', () => {
    const keys = [
      'summary', 'viewAllLinks', 'metricsLabel', 'metricsLoadFailed', 'retryMetrics',
      'recentTitle', 'recentDescription', 'recentLoadFailed', 'retryRecent', 'emptyTitle', 'emptyDescription',
      'createFromHome', 'createdAt', 'metrics.totalLinkCount', 'metrics.activeLinkCount',
      'metrics.visitCount', 'metrics.todayVisitCount',
    ]
    for (const locale of ['zh-CN', 'en'] as const) {
      for (const name of keys) {
        const key = `overview.${name}`
        expect(i18n.global.te(key, locale), `${locale}: ${key}`).toBe(true)
        expect(i18n.global.t(key, {}, { locale })).not.toBe(key)
      }
    }
  })
  it('resolves contextual analytics headings, navigation, and retry labels in both actual locales', () => {
    for (const locale of ['zh-CN', 'en'] as const) {
      for (const key of ['analytics.ownTitle', 'analytics.adminTitle', 'analytics.description', 'analytics.backToLinks', 'analytics.backToAdminLinks', 'analytics.retry']) {
        expect(i18n.global.te(key, locale), `${locale}: ${key}`).toBe(true)
        expect(i18n.global.t(key, {}, { locale })).not.toBe(key)
      }
    }
  })
  it('labels domain administration and selection in both locales', () => {
    expect(messages['zh-CN'].domains.title).toBeTruthy()
    expect(messages.en.domains.title).toBeTruthy()
    expect(messages['zh-CN'].shortLinkCreate.domainLabel).toBeTruthy()
    expect(messages.en.shortLinkCreate.domainLabel).toBeTruthy()
  })
  it('labels the OIDC provider list in both supported locales', () => {
    expect(messages['zh-CN'].oidc.providerListLabel).toBe('OIDC 提供商列表')
    expect(messages.en.oidc.providerListLabel).toBe('OIDC providers')
  })
  it('defines default and fallback locales', () => {
    expect(i18n.global.locale.value).toBe('zh-CN')
    expect(i18n.global.fallbackLocale.value).toBe('en')
  })

  it('contains navigation labels for supported locales', () => {
    expect(messages['zh-CN'].nav.home).toBe('首页')
    expect(messages.en.nav.home).toBe('Home')
  })

  it('keeps English preference system labels distinct for full and compact UI', () => {
    expect(messages.en.preferences.system).toBe('System default')
    expect(messages.en.preferences.systemShort).toBe('System')
  })

  it('defines bilingual advanced short-link settings', () => {
    expect(messages['zh-CN'].shortLinkCreate.advanced).toBe('高级设置')
    expect(messages['zh-CN'].shortLinkCreate.redirectModes.intermediate).toBe('中间页')
    expect(messages['zh-CN'].shortLinkCreate.redirectModes.confirmation).toBe('确认页')
    expect(messages['zh-CN'].shortLinkCreate.expiresAt).toBe('过期时间（设备本地时间）')
    expect(messages['zh-CN'].shortLinkSettings.expiresAt).toBe('过期时间（设备本地时间）')
    expect(messages['zh-CN'].shortLinkCreate.expirationFuture).toBe('过期时间必须晚于当前时间')
    expect(messages.en.shortLinkCreate.advanced).toBe('Advanced settings')
    expect(messages.en.shortLinkCreate.redirectModes.intermediate).toBe('Intermediate page')
    expect(messages.en.shortLinkCreate.redirectModes.confirmation).toBe('Confirmation page')
    expect(messages.en.shortLinkCreate.expiresAt).toBe('Expiration time (device local time)')
    expect(messages.en.shortLinkSettings.expiresAt).toBe('Expiration time (device local time)')
    expect(messages.en.shortLinkCreate.expirationFuture).toBe('Expiration must be in the future')
    expect(messages['zh-CN'].shortLinkCreate.qrCode).toBe('二维码')
    expect(messages.en.shortLinkCreate.qrCode).toBe('QR code')
    expect(messages['zh-CN'].shortLinkQr.download).toBe('下载 PNG')
    expect(messages.en.shortLinkQr.generateFailed).toBe('Failed to generate the QR code. Try again.')
    expect(messages['zh-CN'].redirect.continue).toBe('立即前往')
    expect(messages['zh-CN'].redirect.expired).toBe('该短链已过期。')
    expect(messages['zh-CN'].redirect.confirmationTitle).toBe('确认访问外部网站')
    expect(messages['zh-CN'].redirect.shortCode).toBe('短码')
    expect(messages['zh-CN'].redirect.expiresAt).toBe('有效期至')
    expect(messages.en.redirect.confirmationContinue).toBe('Continue to site')
    expect(messages.en.redirect.shortCode).toBe('Short code')
    expect(messages.en.redirect.expiresAt).toBe('Expires at')
    expect(messages.en.redirect.unavailable).toBe('This short link is no longer available.')
    expect(messages.en.redirect.loadFailed).toBe('Unable to load this short link. Try again.')
  })

  it('reuses the shared password-length validation copy', () => {
    expect(messages['zh-CN'].shortLinkCreate.passwordInvalid).toBe('@:validation.passwordLength')
    expect(messages['zh-CN'].shortLinkSettings.passwordInvalid).toBe('@:validation.passwordLength')
    expect(messages.en.shortLinkCreate.passwordInvalid).toBe('@:validation.passwordLength')
    expect(messages.en.shortLinkSettings.passwordInvalid).toBe('@:validation.passwordLength')
    expect(i18n.global.t('shortLinkCreate.passwordInvalid')).toBe(messages['zh-CN'].validation.passwordLength)
    expect(i18n.global.t('shortLinkSettings.passwordInvalid')).toBe(messages['zh-CN'].validation.passwordLength)

    const originalLocale = i18n.global.locale.value
    try {
      i18n.global.locale.value = 'en'
      expect(i18n.global.t('shortLinkCreate.passwordInvalid')).toBe(messages.en.validation.passwordLength)
      expect(i18n.global.t('shortLinkSettings.passwordInvalid')).toBe(messages.en.validation.passwordLength)
    } finally {
      i18n.global.locale.value = originalLocale
    }
  })

  it('keeps placeholder copy limited to capabilities that are still planned', () => {
    expect(messages['zh-CN'].placeholder.overview.items).not.toHaveProperty('analytics')
    expect(messages.en.placeholder.overview.items).not.toHaveProperty('analytics')
    expect(JSON.stringify(messages['zh-CN'].placeholder)).not.toMatch(/v\d+\.\d+\.\d+/)
    expect(JSON.stringify(messages.en.placeholder)).not.toMatch(/v\d+\.\d+\.\d+/)
  })

  it('keeps deployment-managed domains separate from frontend theme preferences', () => {
    expect(messages['zh-CN'].placeholder.settings.description).toBe(
      '系统设置页暂不开放表单；短链域名可在域名管理页维护，系统访问域名仍通过初始化或部署配置维护。主题偏好由前端控制，并保留跟随系统、浅色和深色模式切换。',
    )
    expect(messages.en.placeholder.settings.description).toBe(
      'The settings page does not expose forms yet. Short-link domains are managed on the domain management page; the system access domain remains configured during setup or deployment. Theme preferences stay in the frontend with system, light, and dark modes.',
    )
    expect(messages['zh-CN'].placeholder.settings.items.domains).toBe('短链域名可在域名管理页维护；系统访问域名仍通过初始化或部署配置维护。')
    expect(messages.en.placeholder.settings.items.domains).toBe('Short-link domains are managed on the domain management page; the system access domain remains configured during setup or deployment.')
  })

  it('defines bilingual setup-token guidance and errors', () => {
    expect(messages['zh-CN'].setup.setupToken).toBe('初始化 Token')
    expect(messages['zh-CN'].setup.setupTokenHelp).toBeTruthy()
    expect(messages['zh-CN'].setup.setupTokenInvalid).toBeTruthy()
    expect(messages.en.setup.setupToken).toBe('Setup token')
    expect(messages.en.setup.setupTokenHelp).toBeTruthy()
    expect(messages.en.setup.setupTokenInvalid).toBeTruthy()
  })

  it('defines the complete bilingual user-group permission interface', () => {
    const permissionKeys = new Set(readBackendPermissionCatalog().map(({ key }) => key))

    for (const locale of ['zh-CN', 'en'] as const) {
      const userGroups = messages[locale].userGroups
      expect(userGroups.title).toBeTruthy()
      expect(userGroups.builtin).toBeTruthy()
      expect(userGroups.dataStale).toBeTruthy()
      expect(userGroups.conflictReloadFailed).toBeTruthy()
      expect(userGroups.categories.short_link_basic).toBeTruthy()
      expect(userGroups.categories.short_link_access).toBeTruthy()
      expect(userGroups.categories.domain).toBeTruthy()
      expect(userGroups.categories.administration).toBeTruthy()
      expect(userGroups.presets.restricted).toBeTruthy()
      expect(userGroups.presets.basic).toBeTruthy()
      expect(userGroups.presets.standard).toBeTruthy()
      expect(userGroups.protected).toBe(locale === 'zh-CN' ? '受保护，不可编辑' : 'Protected, cannot be edited')
      expect(new Set(Object.keys(userGroups.permissions))).toEqual(permissionKeys)
      for (const permission of Object.values(userGroups.permissions)) {
        expect(permission.label).toBeTruthy()
        expect(permission.description).toBeTruthy()
      }
      expect(userGroups.conflict).toBeTruthy()
      expect(userGroups.saveSuccess).toBeTruthy()
    }
  })

  it('keeps locale message trees aligned', () => {
    /** Flattens nested locale messages into comparable dotted keys. */
    function flattenKeys(value: unknown, prefix = ''): string[] {
      if (!value || typeof value !== 'object') {
        return [prefix]
      }

      return Object.entries(value).flatMap(([key, child]) => flattenKeys(child, prefix ? `${prefix}.${key}` : key))
    }

    expect(flattenKeys(messages.en).sort()).toEqual(flattenKeys(messages['zh-CN']).sort())
  })
})
