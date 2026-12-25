import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import PreferenceSwitcher from './PreferenceSwitcher.vue'

const state = vi.hoisted(() => ({
  locale: { value: 'zh-CN' },
  themeName: { value: 'moeurlLight' },
}))

const preferenceSpies = vi.hoisted(() => ({
  saveLanguagePreference: vi.fn(),
  saveThemePreference: vi.fn(),
}))

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    locale: state.locale,
    t: (key: string) =>
      ({
        'preferences.language': '选择语言',
        'preferences.languageOptions': '语言选项',
        'preferences.groupLabel': '应用偏好',
        'preferences.theme': '选择主题',
        'preferences.themeOptions': '主题选项',
        'preferences.system': '跟随系统',
        'preferences.systemShort': '系统',
        'preferences.light': '浅色',
        'preferences.dark': '深色',
      })[key] ?? key,
  }),
}))

vi.mock('vuetify', () => ({
  useTheme: () => ({
    change: (name: string) => { state.themeName.value = name },
    global: {
      name: state.themeName,
    },
  }),
}))

vi.mock('./preferences', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./preferences')>()
  return {
    ...actual,
    loadPreferences: vi.fn(() => ({ language: 'zh-CN', theme: 'light' })),
    saveLanguagePreference: preferenceSpies.saveLanguagePreference,
    saveThemePreference: preferenceSpies.saveThemePreference,
  }
})

describe('PreferenceSwitcher', () => {
  beforeEach(() => {
    state.locale.value = 'zh-CN'
    state.themeName.value = 'moeurlLight'
    preferenceSpies.saveLanguagePreference.mockReset()
    preferenceSpies.saveThemePreference.mockReset()
  })

  it('selects language and theme from two dropdown menus', async () => {
    render(PreferenceSwitcher)

    expect(screen.getByRole('group', { name: '应用偏好' })).toBeTruthy()

    const languageButton = screen.getByRole('button', { name: '选择语言' })
    const themeButton = screen.getByRole('button', { name: '选择主题' })

    expect(languageButton.getAttribute('aria-haspopup')).toBe('menu')
    expect(themeButton.getAttribute('aria-haspopup')).toBe('menu')
    expect(languageButton.classList.contains('preference-switcher__trigger--icon')).toBe(true)
    expect(themeButton.classList.contains('preference-switcher__trigger--icon')).toBe(true)
    expect(languageButton.textContent).not.toContain('Aa')
    expect(within(languageButton).getByTestId('preference-icon-language')).toBeTruthy()
    expect(within(themeButton).getByTestId('preference-icon-theme-light')).toBeTruthy()
    await fireEvent.click(languageButton)
    expect(screen.getByRole('menu', { name: '语言选项' })).toBeTruthy()
    await fireEvent.click(screen.getByRole('menuitemradio', { name: 'English' }))
    expect(languageButton.textContent).not.toContain('Aa')
    expect(within(languageButton).getByTestId('preference-icon-language')).toBeTruthy()
    expect(state.locale.value).toBe('en')
    expect(preferenceSpies.saveLanguagePreference).toHaveBeenCalledWith('en')
    await fireEvent.click(languageButton)
    await fireEvent.click(screen.getByRole('menuitemradio', { name: '中文' }))
    expect(languageButton.textContent).not.toContain('Aa')
    expect(state.locale.value).toBe('zh-CN')
    expect(preferenceSpies.saveLanguagePreference).toHaveBeenCalledWith('zh-CN')

    expect(themeButton.textContent).not.toContain('浅色')
    await fireEvent.click(themeButton)
    expect(screen.getByRole('menu', { name: '主题选项' })).toBeTruthy()
    expect(screen.getAllByTestId('theme-choice')).toHaveLength(3)
    expect(screen.getByTestId('preference-icon-theme-option-system')).toBeTruthy()
    expect(screen.getByTestId('preference-icon-theme-option-light')).toBeTruthy()
    expect(screen.getByTestId('preference-icon-theme-option-dark')).toBeTruthy()
    await fireEvent.click(screen.getByRole('menuitemradio', { name: '深色' }))
    expect(within(themeButton).getByTestId('preference-icon-theme-dark')).toBeTruthy()
    expect(state.themeName.value).toBe('moeurlDark')
    expect(preferenceSpies.saveThemePreference).toHaveBeenCalledWith('dark')

    await fireEvent.click(themeButton)
    await fireEvent.click(screen.getByRole('menuitemradio', { name: '跟随系统' }))
    expect(within(themeButton).getByTestId('preference-icon-theme-system')).toBeTruthy()
    expect(preferenceSpies.saveThemePreference).toHaveBeenCalledWith('system')
  })

  it('adapts to sidebar placement without changing preference behavior', async () => {
    const { container } = render(PreferenceSwitcher, {
      props: {
        density: 'compact',
        placement: 'sidebar',
      },
    })

    expect(container.querySelector('.preference-switcher--compact')).toBeTruthy()
    expect(container.querySelector('.preference-switcher--sidebar')).toBeTruthy()

    await fireEvent.click(screen.getByRole('button', { name: '选择语言' }))
    await fireEvent.click(screen.getByRole('menuitemradio', { name: 'English' }))

    await waitFor(() => {
      expect(preferenceSpies.saveLanguagePreference).toHaveBeenCalledWith('en')
    })
  })

  it('closes open menus from outside click and Escape', async () => {
    render(PreferenceSwitcher)

    await fireEvent.click(screen.getByRole('button', { name: '选择语言' }))
    expect(screen.getByRole('menu', { name: '语言选项' })).toBeTruthy()

    await fireEvent.pointerDown(document.body)
    expect(screen.queryByRole('menu', { name: '语言选项' })).toBeNull()

    await fireEvent.click(screen.getByRole('button', { name: '选择主题' }))
    expect(screen.getByRole('menu', { name: '主题选项' })).toBeTruthy()

    await fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('menu', { name: '主题选项' })).toBeNull()
  })

  it('uses familiar icon affordances instead of text-only or custom-drawn marks', () => {
    const { container } = render(PreferenceSwitcher)

    expect(screen.getByTestId('preference-icon-language')).toBeTruthy()
    expect(
      screen.queryByTestId('preference-icon-theme-light') ??
        screen.queryByTestId('preference-icon-theme-dark') ??
        screen.queryByTestId('preference-icon-theme-system'),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: '选择语言' }).textContent).not.toContain('Aa')
    expect(container.querySelector('.preference-switcher__mark--theme')).toBeTruthy()
  })

  it('uses theme tokens for theme preview icon colors', () => {
    const source = readFileSync('src/shared/preferences/PreferenceSwitcher.vue', 'utf8')
    const lightMarkBlock = source.match(/\.preference-switcher__mark--light\s*{[^}]+}/)?.[0] ?? ''
    const lightGraphicBlock = source.match(/\.preference-switcher__theme-graphic--light\s*{[^}]+}/)?.[0] ?? ''
    const hoverBlock = source.match(/\.preference-switcher__trigger:hover,[\s\S]+?{[^}]+}/)?.[0] ?? ''
    const selectedBlock = source.match(/\.preference-switcher__option\[aria-checked="true"\],[\s\S]+?{[^}]+}/)?.[0] ?? ''
    const selectedDotBlock =
      source.match(/\.preference-switcher__option\[aria-checked="true"\] \.preference-switcher__option-check,[\s\S]+?{[^}]+}/)?.[0] ?? ''

    expect(source).toContain('.preference-switcher__mark--light')
    expect(source).toContain('rgb(var(--v-theme-primary))')
    expect(lightMarkBlock).toContain('rgb(var(--v-theme-primary))')
    expect(lightMarkBlock).not.toContain('rgb(var(--v-theme-secondary))')
    expect(lightGraphicBlock).toContain('rgb(var(--v-theme-primary))')
    expect(lightGraphicBlock).not.toContain('rgb(var(--v-theme-secondary))')
    expect(hoverBlock).toContain('rgb(var(--v-theme-primary))')
    expect(hoverBlock).not.toContain('rgb(var(--v-theme-secondary))')
    expect(selectedBlock).toContain('rgb(var(--v-theme-primary))')
    expect(selectedBlock).not.toContain('rgb(var(--v-theme-secondary))')
    expect(selectedDotBlock).toContain('rgb(var(--v-theme-primary))')
    expect(selectedDotBlock).not.toContain('rgb(var(--v-theme-secondary))')
    expect(source).not.toContain('color: #c47a4a')
    expect(source).not.toContain('color: #8ab8e8')
  })
})
