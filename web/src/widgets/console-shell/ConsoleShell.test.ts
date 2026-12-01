import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'

import ConsoleShell from './ConsoleShell.vue'
import { componentStubs } from '@/test/component-stubs'

/** Holds mutable query, mutation, and router state shared by shell tests. */
const state = vi.hoisted(() => ({
  invalidateQueries: vi.fn(),
  revokeIdentity: vi.fn(),
  createShortLinkRequest: vi.fn(() => ({ shortLink: { url: 'https://go.example.com/new' } })),
  logoutRequest: vi.fn(() => undefined),
  logoutMutate: vi.fn(),
  routerPush: vi.fn(),
  queryResult: {},
  routePath: undefined as unknown as { value: string },
  routeMeta: undefined as unknown as { value: Record<string, boolean | string> },
  themeName: { value: 'moeurlLight' },
}))

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    locale: ref('zh-CN'),
    t: (key: string) => key,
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

vi.mock('vue-router', async () => {
  const { componentStubs } = await import('@/test/component-stubs')
  const { ref } = await import('vue')
  state.routePath = ref('/link')
  state.routeMeta = ref({})
  return {
    RouterLink: componentStubs.RouterLink,
    RouterView: { template: '<div data-testid="router-view" />' },
    useRoute: () => ({
      get fullPath() {
        return state.routePath.value
      },
      get path() {
        return state.routePath.value
      },
      get meta() {
        return state.routeMeta.value
      },
    }),
    useRouter: () => ({
      push: state.routerPush,
    }),
  }
})

vi.mock('@/entities/auth/api', () => ({
  logout: state.logoutRequest,
  me: vi.fn(),
}))
vi.mock('@/shared/preferences/useAccountPreferences', () => ({ revokeAccountIdentity: state.revokeIdentity }))
vi.mock('@/shared/preferences/useDomainRedirectDefaults', () => ({
  /** Supplies the existing shell fixture's direct projection without changing its logout seam. */
  useDomainRedirectDefaults: () => {
    const data = ref({ items: [{ domainId: '00000000-0000-4000-8000-000000000801', redirectMode: 'direct' }] })
    return { data, isSuccess: ref(true), isError: ref(false), refetch: vi.fn(async () => ({ data: data.value })) }
  },
}))
vi.mock('@/shared/preferences/useGroupDefaultDomain', () => ({
  useGroupDefaultDomain: () => ({ data: ref({ domainId: null, status: 'not_set' }), isSuccess: ref(true), isError: ref(false), refetch: vi.fn() }),
}))
vi.mock('@/shared/preferences/useRedirectPreference', () => ({
  useRedirectPreference: () => ({ preference: ref({ redirectMode: null, updatedAt: null }), readError: ref(false), query: { refetch: vi.fn() } }),
}))
vi.mock('@/shared/preferences/useDomainPreference', () => {
  const scope = ref({ userId: 'shell-account', epoch: 1 })
  return {
    useDomainPreference: () => ({ scope, isCurrent: (candidate: unknown) => candidate === scope.value, query: { data: ref({ domainId: null, updatedAt: null }), isSuccess: ref(true), isError: ref(false) } }),
    useAvailableDomainChoices: () => ({ data: ref({ items: [{ id: '00000000-0000-4000-8000-000000000801', host: 'https://go.example.com', displayName: 'Primary', isDefault: true }] }), isSuccess: ref(true), isError: ref(false), isPending: ref(false) }),
  }
})

vi.mock('@/entities/short-link/api', () => ({
  createShortLink: state.createShortLinkRequest,
}))

vi.mock('@tanstack/vue-query', () => ({
  useMutation: vi.fn(
    (options?: {
      mutationFn?: (variables?: unknown) => unknown
      onError?: (error: unknown) => void
      onSuccess?: (result: unknown, input?: unknown) => void
    }) => {
      const data = ref<unknown>(undefined)
      const error = ref<unknown>(undefined)
      const isPending = ref(false)
      const variables = ref<unknown>(undefined)
      return {
        data,
        error,
        isPending,
        variables,
        mutate: vi.fn((payload?: unknown) => {
          variables.value = payload
          error.value = undefined
          if (options?.mutationFn === state.logoutRequest) {
            state.logoutMutate()
          }
          const result = options?.mutationFn?.(payload)
          if (result && typeof (result as Promise<unknown>).then === 'function') {
            void (result as Promise<unknown>)
              .then((value) => {
                data.value = value
                options?.onSuccess?.(value, payload)
              })
              .catch((mutationError: unknown) => {
                error.value = mutationError
                options?.onError?.(mutationError)
              })
            return
          }
          data.value = result
          options?.onSuccess?.(result, payload)
        }),
      }
    },
  ),
  useQuery: vi.fn((options?: { queryKey?: readonly string[] }) => options?.queryKey?.[0] === 'domain'
    ? { data: ref({ items: [{ id: '00000000-0000-4000-8000-000000000801', host: 'https://go.example.com', displayName: 'Primary', isDefault: true }] }), isError: ref(false), isPending: ref(false) }
    : state.queryResult),
  useQueryClient: () => ({
    getQueryData: () => (state.queryResult as { data: { value: unknown } }).data.value,
    getQueryState: () => ({ status: 'success' }),
    invalidateQueries: state.invalidateQueries,
  }),
}))

/** Mounts the console shell with the shared query and router stubs. */
function mountShell() {
  return render(ConsoleShell, {
    slots: {
      default: '<section>console content</section>',
    },
    global: {
      stubs: componentStubs,
    },
  })
}

/** Configures the current-user query result for the next shell render. */
function setCurrentUser(user: {
  username: string
  nickname?: string
  group: string
  permissions: string[]
}) {
  const data = ref({ user })
  state.queryResult = {
    data,
    isError: ref(false),
    isPending: ref(false),
  }
  return data
}

describe('ConsoleShell', () => {
  it.each(['statistics:read_all', 'audit:read'])('shows insight navigation only at the complete intersection and redirects after %s is revoked', async (capability) => {
    const data = setCurrentUser({ username: 'admin', group: 'admin', permissions: ['admin:access', capability] })
    state.routePath.value = capability === 'audit:read' ? '/admin/audit' : '/admin/dashboard'
    state.routeMeta.value = { requiresAdmin: true, insightCapability: capability }
    mountShell()
    expect(screen.getByText(capability === 'audit:read' ? 'audit.title' : 'dashboard.title')).toBeTruthy()
    expect(screen.queryByText(capability === 'audit:read' ? 'dashboard.title' : 'audit.title')).toBeNull()
    data.value.user.permissions = ['admin:access']
    await waitFor(() => expect(state.routerPush).toHaveBeenCalledWith('/'))
    expect(screen.queryByText('dashboard.title')).toBeNull()
    expect(screen.queryByText('audit.title')).toBeNull()
  })

  beforeEach(() => {
    document.body.style.overflow = ''
    state.createShortLinkRequest.mockClear()
    state.createShortLinkRequest.mockReturnValue({ shortLink: { url: 'https://go.example.com/new' } })
    state.invalidateQueries.mockReset()
    state.logoutRequest.mockReset()
    state.logoutRequest.mockReturnValue(undefined)
    state.logoutMutate.mockReset()
    state.revokeIdentity.mockReset()
    state.routerPush.mockReset()
    state.routePath.value = '/link'
    state.routeMeta.value = {}
    setCurrentUser({
      username: 'alice',
      nickname: 'Alice',
      group: 'user',
      permissions: ['short_link:create', 'domain:use_default', 'short_link:read_own'],
    })
  })

  it('renders desktop navigation and account inside the sidebar for regular users', () => {
    const { container } = mountShell()

    expect(container.querySelector('.console-shell__workspace')).toBeTruthy()
    expect(screen.getByText('console content')).toBeTruthy()
    const sidebarUtilities = screen.getByTestId('console-sidebar-utilities')
    expect(within(sidebarUtilities).getByTestId('console-sidebar-home')).toBeTruthy()
    expect(within(sidebarUtilities).getByRole('group', { name: 'preferences.groupLabel' })).toBeTruthy()
    expect(screen.queryByText('short links')).toBeNull()
    expect(screen.getByText('console.nav.workspace')).toBeTruthy()
    expect(screen.getByText('nav.links')).toBeTruthy()
    expect(screen.queryByTestId('console-nav-planned-badge')).toBeNull()
    expect(screen.queryByText('nav.admin')).toBeNull()
    expect(screen.queryByText('nav.users')).toBeNull()
    expect(screen.queryByText('page.createUser')).toBeNull()
    expect(within(screen.getByTestId('console-account')).getByText('Alice')).toBeTruthy()
    expect(within(screen.getByTestId('console-account')).getByText('nav.profile').closest('button')?.getAttribute('data-to')).toBe('/profile')
    expect(screen.getAllByRole('group', { name: 'preferences.groupLabel' }).length).toBeGreaterThan(0)
  })

  it('keeps the links section active only for slash-delimited child routes', async () => {
    state.routePath.value = '/link/link-id/analytics'
    const { container } = mountShell()
    expect(container.querySelector('[data-to="/link"]')?.classList.contains('console-nav-list__item--section-active')).toBe(true)

    state.routePath.value = '/link-extra/analytics'
    await nextTick()
    expect(container.querySelector('[data-to="/link"]')?.classList.contains('console-nav-list__item--section-active')).toBe(false)
  })

  it('shows administrator navigation as grouped two-level sections without create-user nav', async () => {
    setCurrentUser({
      username: 'admin',
      nickname: 'Admin',
      group: 'admin',
      permissions: ['short_link:create', 'domain:use_default', 'short_link:read_own', 'admin:access', 'domain:manage', 'system:manage'],
    })

    mountShell()

    expect(screen.getByText('nav.links')).toBeTruthy()
    expect(screen.getByText('nav.overview')).toBeTruthy()
    expect(screen.getAllByText('nav.admin').length).toBeGreaterThan(0)
    expect(screen.getAllByRole('button', { name: 'console.nav.userManagement' }).length).toBeGreaterThan(0)
    expect(screen.getAllByTestId('console-nav-primary-item').length).toBeGreaterThan(4)
    expect(screen.getAllByTestId('console-nav-parent-item').length).toBeGreaterThan(0)
    expect(screen.queryByText('nav.users')).toBeNull()
    expect(screen.queryByTestId('console-nav-planned-badge')).toBeNull()
    await fireEvent.click(screen.getAllByRole('button', { name: 'console.nav.userManagement' })[0])
    expect(screen.getByText('nav.users')).toBeTruthy()
    expect(screen.getByText('nav.userGroups')).toBeTruthy()
    expect(screen.getAllByTestId('console-nav-child-item').length).toBeGreaterThan(1)
    expect(screen.queryByTestId('console-nav-planned-badge')).toBeNull()
    expect(screen.queryByText('page.createUser')).toBeNull()
    expect(screen.queryByText('nav.analytics')).toBeNull()
    expect(screen.getByText('nav.settings')).toBeTruthy()
    expect(screen.getByText('nav.domains')).toBeTruthy()
  })

  it.each([
    ['admin:access'],
    ['domain:manage'],
  ])('hides domain management navigation when either permission is missing: %s', (permission) => {
    setCurrentUser({
      username: 'admin',
      group: 'admin',
      permissions: ['short_link:read_own', permission],
    })
    mountShell()
    expect(screen.queryByText('nav.domains')).toBeNull()
  })

  it.each([
    ['admin:access'],
    ['system:manage'],
  ])('hides system settings navigation when either permission is missing: %s', (permission) => {
    setCurrentUser({ username: 'admin', group: 'admin', permissions: ['short_link:read_own', permission] })
    mountShell()
    expect(screen.queryByText('nav.settings')).toBeNull()
  })

  it('expands the matching two-level navigation group for child routes', () => {
    state.routePath.value = '/admin/user/group'
    setCurrentUser({
      username: 'admin',
      nickname: 'Admin',
      group: 'admin',
      permissions: ['short_link:create', 'domain:use_default', 'short_link:read_own', 'admin:access'],
    })

    mountShell()

    expect(screen.getByText('nav.userGroups')).toBeTruthy()
  })

  it('opens short link creation dialog from the console action', async () => {
    mountShell()

    const opener = screen.getAllByText('console.newShortLink')[0] as HTMLElement
    opener.focus()
    await fireEvent.click(opener)

    const dialog = screen.getByRole('dialog', { name: 'console.createShortLink' })
    expect(dialog.contains(document.activeElement)).toBe(true)
    expect(screen.getByTestId('console-create-transition')).toBeTruthy()
    expect(screen.getByText('console.createShortLink')).toBeTruthy()
    expect(screen.getByText('shortLinkCreate.submit')).toBeTruthy()

    await fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByTestId('console-create-transition')).toBeNull()
    expect(document.activeElement).toBe(opener)
  })

  it('keeps short-link creation mutations separate from logout tracking', async () => {
    mountShell()

    await fireEvent.click(screen.getAllByText('console.newShortLink')[0])
    await fireEvent.update(screen.getByLabelText('shortLinkCreate.targetLabel'), 'https://example.com')
    await fireEvent.click(screen.getByRole('button', { name: 'shortLinkCreate.submit' }))

    expect(state.createShortLinkRequest).toHaveBeenCalledWith({ targetUrl: 'https://example.com' })
    expect(state.logoutMutate).not.toHaveBeenCalled()
  })

  it('closes overlays from backdrop click and Escape while locking background scroll', async () => {
    mountShell()

    await fireEvent.click(screen.getAllByText('console.newShortLink')[0])
    expect(screen.getByTestId('console-create-transition')).toBeTruthy()
    expect(document.body.style.overflow).toBe('hidden')

    await fireEvent.click(screen.getByRole('dialog'))
    expect(screen.queryByTestId('console-create-transition')).toBeNull()
    expect(document.body.style.overflow).toBe('')

    await fireEvent.click(screen.getByLabelText('console.openMenu'))
    expect(screen.getByTestId('console-mobile-nav')).toBeTruthy()
    expect(document.body.style.overflow).toBe('hidden')

    await fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByTestId('console-mobile-nav')).toBeNull()
    expect(document.body.style.overflow).toBe('')
  })

  it('keeps keyboard focus inside the mobile navigation overlay and restores the opener', async () => {
    mountShell()

    const opener = screen.getByLabelText('console.openMenu') as HTMLElement
    opener.focus()
    await fireEvent.click(opener)

    const mobileNav = screen.getByTestId('console-mobile-nav')
    const panel = screen.getByTestId('console-drawer-transition')
    expect(mobileNav.contains(document.activeElement)).toBe(true)

    const focusable = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
    focusable[0]?.focus()
    await fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(focusable.at(-1))

    focusable.at(-1)?.focus()
    await fireEvent.keyDown(document, { key: 'Tab' })
    expect(document.activeElement).toBe(focusable[0])

    await fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByTestId('console-mobile-nav')).toBeNull()
    expect(document.activeElement).toBe(opener)
  })

  it('opens mobile navigation from the hamburger button', async () => {
    mountShell()

    expect(screen.queryByTestId('console-mobile-nav')).toBeNull()
    expect(within(screen.getByLabelText('console.openMenu')).getByTestId('console-icon-menu')).toBeTruthy()

    await fireEvent.click(screen.getByLabelText('console.openMenu'))

    expect(screen.getByTestId('console-mobile-nav')).toBeTruthy()
    expect(screen.getByTestId('console-drawer-transition')).toBeTruthy()
    const mobileUtilities = within(screen.getByTestId('console-mobile-nav')).getByTestId('console-mobile-utilities')
    expect(within(mobileUtilities).getByTestId('console-mobile-home')).toBeTruthy()
    expect(within(mobileUtilities).getByRole('group', { name: 'preferences.groupLabel' })).toBeTruthy()
    expect(within(screen.getByTestId('console-mobile-nav')).getByText('nav.links')).toBeTruthy()
  })

  it('opens the mobile account menu and logs out from the topbar avatar', async () => {
    mountShell()

    await fireEvent.click(screen.getByLabelText('console.openAccountMenu'))

    expect(screen.getByTestId('console-mobile-account-menu')).toBeTruthy()
    expect(within(screen.getByTestId('console-mobile-account-menu')).getByText('Alice')).toBeTruthy()
    expect(within(screen.getByTestId('console-mobile-account-menu')).getByText('nav.profile').closest('button')?.getAttribute('data-to')).toBe('/profile')

    await fireEvent.click(within(screen.getByTestId('console-mobile-account-menu')).getByText('nav.logout'))

    expect(state.logoutMutate).toHaveBeenCalled()
    expect(state.revokeIdentity).toHaveBeenCalled()
    expect(state.routerPush).toHaveBeenCalledWith('/login')
  })

  it('closes the mobile account menu on outside click and Escape', async () => {
    mountShell()

    await fireEvent.click(screen.getByLabelText('console.openAccountMenu'))
    expect(screen.getByTestId('console-mobile-account-menu')).toBeTruthy()

    await fireEvent.pointerDown(document.body)
    expect(screen.queryByTestId('console-mobile-account-menu')).toBeNull()

    await fireEvent.click(screen.getByLabelText('console.openAccountMenu'))
    expect(screen.getByTestId('console-mobile-account-menu')).toBeTruthy()

    await fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByTestId('console-mobile-account-menu')).toBeNull()
  })

  it('closes mobile navigation after choosing a route item', async () => {
    mountShell()

    await fireEvent.click(screen.getByLabelText('console.openMenu'))
    await fireEvent.click(within(screen.getByTestId('console-mobile-nav')).getByText('nav.links'))

    expect(screen.queryByTestId('console-mobile-nav')).toBeNull()
  })

  it('logs out from the sidebar account area', async () => {
    mountShell()

    await fireEvent.click(within(screen.getByTestId('console-account')).getByText('nav.logout'))

    expect(state.logoutMutate).toHaveBeenCalled()
    expect(state.revokeIdentity).toHaveBeenCalled()
    expect(state.routerPush).toHaveBeenCalledWith('/login')
  })

  it('shows an error when logout fails instead of silently doing nothing', async () => {
    state.logoutRequest.mockRejectedValueOnce(new Error('network'))
    mountShell()

    await fireEvent.click(within(screen.getByTestId('console-account')).getByText('nav.logout'))

    expect(state.logoutMutate).toHaveBeenCalled()
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('console.logoutFailed'))
    expect(state.routerPush).not.toHaveBeenCalledWith('/login')
  })

  it('redirects to login when the current user query fails in the shell', () => {
    state.routePath.value = '/admin/user?tab=profile'
    state.queryResult = {
      data: ref(undefined),
      isError: ref(true),
      isPending: ref(false),
    }

    mountShell()

    expect(state.routerPush).toHaveBeenCalledWith({
      path: '/login',
      query: { redirect: '/admin/user?tab=profile' },
    })
  })

  it('redirects to login when the current user query resolves to guest', () => {
    state.routePath.value = '/link?status=active'
    setCurrentUser({
      username: 'guest',
      nickname: 'Guest',
      group: 'guest',
      permissions: [],
    })

    mountShell()

    expect(state.routerPush).toHaveBeenCalledWith({
      path: '/login',
      query: { redirect: '/link?status=active' },
    })
  })

  it.each([
    ['admin:access'],
    ['system:manage'],
  ])('leaves system settings when refreshed identity loses %s', async (revokedPermission) => {
    state.routePath.value = '/admin/setting'
    state.routeMeta.value = {
      requiresConsole: true,
      requiresAdmin: true,
      requiresSystemManage: true,
    }
    const permissions = ['short_link:read_own', 'admin:access', 'system:manage']
    const currentUserData = setCurrentUser({
      username: 'admin',
      group: 'admin',
      permissions,
    })

    mountShell()
    expect(state.routerPush).not.toHaveBeenCalled()

    currentUserData.value = {
      user: {
        username: 'admin',
        group: 'admin',
        permissions: permissions.filter((permission) => permission !== revokedPermission),
      },
    }

    await waitFor(() => expect(state.routerPush).toHaveBeenCalledWith('/'))
  })

  it('keeps parent expansion visually separate from active child navigation', () => {
    state.routePath.value = '/admin/user'
    setCurrentUser({
      username: 'admin',
      nickname: 'Admin',
      group: 'admin',
      permissions: ['short_link:create', 'domain:use_default', 'short_link:read_own', 'admin:access'],
    })

    mountShell()

    const parent = screen.getAllByRole('button', { name: 'console.nav.userManagement' })[0]
    const childPanelId = parent.getAttribute('aria-controls')
    expect(parent.getAttribute('aria-expanded')).toBe('true')
    expect(childPanelId).toBeTruthy()
    expect(document.getElementById(childPanelId ?? '')).toBeTruthy()
    expect(parent.classList.contains('console-nav-list__item--parent')).toBe(true)
    expect(within(parent).getByText('console.nav.userManagement')).toBeTruthy()
    expect(screen.getByText('nav.users')).toBeTruthy()
    expect(screen.getByText('nav.userGroups')).toBeTruthy()
    expect(screen.queryByTestId('console-nav-planned-badge')).toBeNull()
  })

  it('rebuilds expanded navigation groups from the current route instead of accumulating old matches', async () => {
    state.routePath.value = '/admin/user'
    setCurrentUser({
      username: 'admin',
      nickname: 'Admin',
      group: 'admin',
      permissions: ['short_link:create', 'domain:use_default', 'short_link:read_own', 'admin:access'],
    })

    mountShell()

    const expandedParent = screen.getAllByRole('button', { name: 'console.nav.userManagement' })[0]
    expect(expandedParent.getAttribute('aria-expanded')).toBe('true')

    state.routePath.value = '/admin/link'
    await nextTick()

    const collapsedParent = screen.getAllByRole('button', { name: 'console.nav.userManagement' })[0]
    expect(collapsedParent.getAttribute('aria-expanded')).toBe('false')
  })
})
