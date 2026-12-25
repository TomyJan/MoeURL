import { fireEvent, render, screen, within } from '@testing-library/vue'
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, defineComponent, isRef, nextTick, ref } from 'vue'

import AdminLinksPage from './AdminLinksPage.vue'
import AdminUsersPage from './AdminUsersPage.vue'
import AnalyticsPage from './AnalyticsPage.vue'
import ConsoleOverviewPage from './ConsoleOverviewPage.vue'
import ConsolePlaceholderPage from './ConsolePlaceholderPage.vue'
import CreateUserPage from './CreateUserPage.vue'
import HomePage from './HomePage.vue'
import LoginPage from './LoginPage.vue'
import MyLinksPage from './MyLinksPage.vue'
import NotFoundPage from './NotFoundPage.vue'
import SetupPage from './SetupPage.vue'
import { componentStubs } from '@/test/component-stubs'
import { login, me } from '@/entities/auth/api'
import { getLoginMethods, type LoginMethods } from '@/entities/oidc/api'
import { setupSystem } from '@/entities/system/api'
import { getAdminShortLinkStatistics, getShortLinkOverview, getShortLinkStatistics, listAdminShortLinks, listShortLinks, updateAdminShortLink, updateShortLink } from '@/entities/short-link/api'
import type { ShortLink } from '@/entities/short-link/model'
import { updateUser } from '@/entities/user/api'
import { createDeferred } from '@/test/deferred'
import type { MutationMockResult } from '@/test/mutation-mock'
import { ApiClientError } from '@/shared/api/client'
import { toast } from 'vue-sonner'
import { deleteAdminShortLink, deleteShortLink } from '@/entities/short-link/api'
import { createUser, resetUserPassword } from '@/entities/user/api'

const state = vi.hoisted(() => ({
  listAuth: false,
  queryResult: {},
  queryResults: [] as unknown[],
  queryResultIndex: 0,
  queryKeys: [] as unknown[],
  queryFns: [] as Array<() => unknown>,
  listQueryViews: [] as Array<{ key: unknown; result: { data?: { value: unknown }; isError?: { value: boolean }; isPending?: { value: boolean }; isFetching?: { value: boolean } } }>,
  groupDirectoryUnavailable: false,
  groupDirectoryError: false,
  groupRefetch: vi.fn(),
  groupDirectoryGroups: undefined as unknown[] | undefined,
  chartConfigurations: [] as unknown[],
  chartInstances: [] as Array<{ canvas: unknown; destroy: ReturnType<typeof vi.fn> }>,
  mutationResult: {},
  routeQuery: {} as Record<string, unknown>,
  routePath: '/analytics',
  routeParams: {} as Record<string, unknown>,
  routerPush: vi.fn(),
  theme: {} as {
    global: {
      current: { value: { colors: { primary: string; 'on-surface-variant': string; outline: string } } }
      name: { value: string }
    }
    change: (name: string) => void
  },
  queryClient: {
    getQueryCache: vi.fn(),
    getQueryState: vi.fn<(key?: unknown) => { status: string; fetchStatus: string; isInvalidated: boolean }>(),
    getQueryData: vi.fn<(_key?: unknown) => unknown>(),
    cancelQueries: vi.fn(),
    removeQueries: vi.fn(),
    invalidateQueries: vi.fn(),
    setQueryData: vi.fn(),
  },
}))

const defaultShortLinkAccessConfig = {
  title: '', tags: [],
  redirectMode: 'direct' as const,
  intermediateDelaySeconds: 5,
  expiresAt: null,
  expired: false,
  passwordEnabled: false,
  maxVisits: null,
  visitsUsed: 0,
  visitsRemaining: null,
  exhausted: false,
} satisfies Pick<ShortLink, 'title' | 'tags' | 'redirectMode' | 'intermediateDelaySeconds' | 'expiresAt' | 'expired' | 'passwordEnabled' | 'maxVisits' | 'visitsUsed' | 'visitsRemaining' | 'exhausted'>

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    locale: ref('zh-CN'),
    t: (key: string) => key,
  }),
}))

vi.mock('vue-router', () => ({
  RouterLink: { props: ['to'], template: '<a :data-to="to"><slot /></a>' },
  useRoute: () => ({
    path: state.routePath,
    params: state.routeParams,
    query: state.routeQuery,
  }),
  useRouter: () => ({
    push: state.routerPush,
  }),
}))

vi.mock('vuetify', () => ({
  useTheme: () => state.theme,
}))

vi.mock('@/app/query', () => ({
  queryClient: state.queryClient,
}))

vi.mock('@/shared/preferences/useAccountPreferences', async importOriginal => ({
  ...await importOriginal<typeof import('@/shared/preferences/useAccountPreferences')>(),
  useAccountIdentity: () => ({ scope: ref({ userId: 'test-account', epoch: 1 }), isCurrent: () => true }),
}))

vi.mock('@/entities/auth/api', () => ({
  login: vi.fn(),
  me: vi.fn(async () => ({ user: { permissions: [] } })),
}))

vi.mock('@/entities/oidc/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/entities/oidc/api')>()
  return { ...actual, getLoginMethods: vi.fn() }
})

vi.mock('@/entities/short-link/api', () => ({
  deleteAdminShortLink: vi.fn(),
  deleteShortLink: vi.fn(),
  listAdminShortLinks: vi.fn(async () => ({ items: [], meta: { page: 1, pageSize: 20, total: 0 } })),
  listShortLinks: vi.fn(async () => ({ items: [], meta: { page: 1, pageSize: 20, total: 0 } })),
  updateAdminShortLink: vi.fn(),
  updateShortLink: vi.fn(),
  createShortLink: vi.fn(async () => ({
    shortLink: { slug: 'abc123', url: 'https://go.example.com/abc123' },
  })),
  getAdminShortLinkStatistics: vi.fn(),
  getShortLinkOverview: vi.fn(async () => ({ totalLinkCount: 0, activeLinkCount: 0, visitCount: 0, todayVisitCount: 0 })),
  getShortLinkStatistics: vi.fn(),
}))

vi.mock('chart.js', () => {
  class Chart {
    static register = vi.fn()
    destroy = vi.fn()
    constructor(canvas: unknown, configuration?: unknown) {
      state.chartConfigurations.push(configuration)
      state.chartInstances.push({ canvas, destroy: this.destroy })
    }
  }
  return {
    CategoryScale: class {},
    Chart,
    LineController: class {},
    LineElement: class {},
    LinearScale: class {},
    PointElement: class {},
    Tooltip: class {},
  }
})

vi.mock('@/entities/system/api', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/entities/system/api')>(),
  getInitStatus: vi.fn(async () => ({ initialized: false, setupTokenRequired: false })),
  setupSystem: vi.fn(),
}))

vi.mock('@/entities/user/api', () => ({
  createUser: vi.fn(),
  listUsers: vi.fn(async () => ({ items: [], meta: { page: 1, pageSize: 20, total: 0 } })),
  resetUserPassword: vi.fn(),
  updateUser: vi.fn(),
}))

vi.mock('@tanstack/vue-query', async () => {
  const { createMutationMock } = await import('@/test/mutation-mock')
  const { QueryCache } = await vi.importActual<typeof import('@tanstack/vue-query')>('@tanstack/vue-query')
  // The general page fixture does not open notes; real note lifecycles have dedicated QueryClient tests.
  state.queryClient.getQueryCache.mockReturnValue(new QueryCache())
  return {
    QueryClient: class {
      getDefaultOptions = vi.fn()
      invalidateQueries = vi.fn()
    },
    useMutation: createMutationMock({
      fields: { isError: true, reset: true, variables: true },
      getResult: () => state.mutationResult as MutationMockResult,
      resolveSynchronousResult: (_result, input) => ({
        initialized: true,
        shortLink: { slug: 'abc123', url: 'https://go.example.com/abc123' },
        user: { username: 'alice' },
        input,
      }),
    }),
    useQuery: vi.fn((options?: { enabled?: unknown; queryFn?: (context: { queryKey: unknown }) => unknown; queryKey?: unknown }) => {
      const key = isRef(options?.queryKey) ? options.queryKey.value : options?.queryKey
      if (Array.isArray(key) && key[0] === 'home-content' && key[1] === 'public') {
        return { data: ref({ title: '', summary: '' }), isSuccess: ref(true), isFetchedAfterMount: ref(true), isFetching: ref(false) }
      }
      if (Array.isArray(key) && key[0] === 'domain-redirect-defaults') {
        const data = ref({ items: [{ domainId: '00000000-0000-4000-8000-000000000801', redirectMode: 'direct' }] })
        return { data, isSuccess: ref(true), isError: ref(false), refetch: vi.fn(async () => ({ data: data.value })) }
      }
      if (Array.isArray(key) && key[0] === 'group-default-domain') {
        return { data: ref({ domainId: null, status: 'not_set' }), isSuccess: ref(true), isError: ref(false), refetch: vi.fn() }
      }
      if (Array.isArray(key) && key[0] === 'admin-user-groups') {
        if (state.groupDirectoryUnavailable) return { data: ref(undefined), isSuccess: ref(false), isError: ref(false), isPending: ref(true), isFetching: ref(false), refetch: state.groupRefetch }
        if (state.groupDirectoryError) return { data: ref(undefined), isSuccess: ref(false), isError: ref(true), isPending: ref(false), isFetching: ref(false), refetch: state.groupRefetch }
        const groups = state.groupDirectoryGroups ?? [
          { key: 'guest', name: 'Guest', description: '', builtin: true, editable: false, memberCount: 0, permissions: [], updatedAt: '2026-10-27T01:02:03Z' },
          { key: 'user', name: 'User', description: '', builtin: true, editable: true, memberCount: 0, permissions: [], updatedAt: '2026-10-27T01:02:03Z' },
          { key: 'admin', name: 'Administrator', description: '', builtin: true, editable: true, memberCount: 1, permissions: ['admin:access'], updatedAt: '2026-10-27T01:02:03Z' },
        ]
        return { data: ref({ groups }), isSuccess: ref(true), isError: ref(false), isPending: ref(false), isFetching: ref(false), refetch: state.groupRefetch }
      }
      if (Array.isArray(key) && key[0] === 'user' && key[1] === 'domain-preference') {
        return { data: ref({ domainId: null, updatedAt: null }), isSuccess: ref(true), isError: ref(false) }
      }
      if (Array.isArray(key) && key[0] === 'user' && key[1] === 'list-preference') {
        return { data: ref({ userId: 'test-account', epoch: 1, preference: { pageSize: null, updatedAt: null } }), error: ref(null), isFetching: ref(false), isPending: ref(false) }
      }
      if (Array.isArray(key) && key[0] === 'domain' && key[1] === 'available') {
        return { data: ref({ items: [{ id: '00000000-0000-4000-8000-000000000801', host: 'https://go.example.com', displayName: 'Primary', isDefault: true }] }), isSuccess: ref(true), isError: ref(false), isPending: ref(false) }
      }
      const isAuthQuery = Array.isArray(key) && key[0] === 'auth' && key[1] === 'me'
      const configuredAuthResult = isAuthQuery
        ? state.queryResults.find((candidate) => {
          if (typeof candidate !== 'object' || candidate === null || !('data' in candidate) || !isRef(candidate.data)) return false
          const data = candidate.data.value
          return typeof data === 'object' && data !== null && 'user' in data
        })
        : undefined
      if (isAuthQuery && state.listAuth) {
        state.listAuth = false
        return { data: ref(state.queryClient.getQueryData()), isSuccess: ref(true), isPending: ref(false) }
      }
      if (isAuthQuery && configuredAuthResult) {
        state.queryKeys.push(options?.queryKey)
        state.queryResultIndex += 1
        return configuredAuthResult
      }
      state.queryKeys.push(options?.queryKey)
      if (Array.isArray(options?.queryKey) && options.queryKey[0] === 'domain' && options.queryKey[1] === 'available') {
        return { data: ref({ items: [{ id: '00000000-0000-4000-8000-000000000801', host: 'https://go.example.com', displayName: 'Primary', isDefault: true }] }), isError: ref(false), isPending: ref(false) }
      }
      if (isRef(options?.queryKey)) {
        void options.queryKey.value
      }
      const enabled = isRef(options?.enabled) ? options.enabled.value : options?.enabled
      if (enabled !== false && options?.queryFn) {
        const runQuery = () => options.queryFn!({ queryKey: isRef(options.queryKey) ? options.queryKey.value : options.queryKey })
        state.queryFns.push(runQuery)
        void runQuery()
      }
      const result = state.queryResults[state.queryResultIndex] ?? state.queryResult
      state.queryResultIndex += 1
      if (Array.isArray(key) && (key[0] === 'short-link' || key[0] === 'admin-short-link')) {
        state.listQueryViews.push({ key: options?.queryKey, result: result as (typeof state.listQueryViews)[number]['result'] })
      }
      return result
    }),
    useQueryClient: () => state.queryClient,
  }
})

/** Mounts a page component with the shared router and component stubs. */
function mount(component: object, extraStubs: Record<string, object> = {}) {
  state.listAuth = component === MyLinksPage || component === AdminLinksPage || component === AnalyticsPage || component === AdminUsersPage || component === CreateUserPage
  return render(component, {
    global: {
      // Export and bulk-create lifecycles have real QueryClient coverage in their dedicated page tests.
      stubs: { ...componentStubs, AnalyticsExportButton: true, ShortLinkListExportButton: true, VisitRecordsPanel: true, BulkCreateDialog: true, PersonalTagBrowser: true, AdminTagBrowser: true, ...extraStubs },
    },
  })
}

/** Configures one query result returned by the page test mock. */
function setQueryResult(value: Partial<{
  data: ReturnType<typeof ref>
  error: ReturnType<typeof ref>
  isError: ReturnType<typeof ref>
  isFetching: ReturnType<typeof ref>
  isLoading: ReturnType<typeof ref>
  isPending: ReturnType<typeof ref>
  refetch: ReturnType<typeof vi.fn>
}>) {
  state.queryResult = {
    data: completeListData(value.data),
    error: value.error ?? ref(null),
    isError: value.isError ?? ref(false),
    isFetching: value.isFetching ?? ref(false),
    isLoading: value.isLoading ?? ref(false),
    isPending: value.isPending ?? ref(false),
    isSuccess: computed(() => !value.isError?.value && !value.isPending?.value),
    refetch: value.refetch ?? vi.fn(),
  }
}

/** Mirrors the real list client's complete pagination metadata in legacy page fixtures. */
function completeListData(data = ref<unknown>(undefined)) {
  const initial = data.value
  if (!initial || typeof initial !== 'object' || !('items' in initial) || !Array.isArray(initial.items)) return data
  return computed(() => {
    const value = data.value
    if (!value || typeof value !== 'object' || !('items' in value) || !Array.isArray(value.items)) return value
    const meta = 'meta' in value && value.meta && typeof value.meta === 'object' ? value.meta : {}
    return { ...value, meta: { page: 1, pageSize: 20, total: value.items.length, ...meta } }
  })
}

/** Configures an ordered sequence of query results for one page render. */
function setQueryResults(...values: Array<Parameters<typeof setQueryResult>[0]>) {
  state.queryResults = values.map((value) => ({
    data: completeListData(value.data),
    error: value.error ?? ref(null),
    isError: value.isError ?? ref(false),
    isFetching: value.isFetching ?? ref(false),
    isLoading: value.isLoading ?? ref(false),
    isPending: value.isPending ?? ref(false),
    isSuccess: computed(() => !value.isError?.value && !value.isPending?.value),
    refetch: value.refetch ?? vi.fn(),
  }))
}

/** Configures the shared mutation result returned by page tests. */
function setMutationResult(value: Partial<{
  data: ReturnType<typeof ref>
  error: ReturnType<typeof ref>
  isError: ReturnType<typeof ref>
  isPending: ReturnType<typeof ref>
  mutate: ReturnType<typeof vi.fn>
  variables: ReturnType<typeof ref>
}> = {}) {
  state.mutationResult = {
    data: completeListData(value.data),
    error: value.error ?? ref(undefined),
    isError: value.isError ?? ref(false),
    isPending: value.isPending ?? ref(false),
    variables: value.variables ?? ref(undefined),
    ...(value.mutate ? { mutate: value.mutate } : {}),
  }
}

describe('pages', () => {
  it.each([
    [MyLinksPage, updateShortLink, deleteShortLink],
    [AdminLinksPage, updateAdminShortLink, deleteAdminShortLink],
  ])('reports failed link writes without invalidating the list', async (page, update, remove) => {
    const notify = vi.spyOn(toast, 'error')
    vi.mocked(update).mockRejectedValueOnce(new Error('internal detail'))
    vi.mocked(remove).mockRejectedValueOnce(new Error('internal detail'))
    setQueryResult({ data: ref({ meta: { total: 1 }, items: [{
      ...defaultShortLinkAccessConfig, id: 'link-id', slug: 'abc123', url: 'https://go.example.com/abc123',
      targetUrl: 'https://example.com', status: 'active', createdAt: '2026-08-01T00:00:00Z',
    }] }) })
    mount(page)
    await fireEvent.click(screen.getByRole('button', { name: 'links.actions.more' }))
    await fireEvent.click(screen.getByRole('menuitem', { name: 'links.actions.disable' }))
    await vi.waitFor(() => expect(notify).toHaveBeenCalledWith('feedback.failed'))
    notify.mockClear()
    await fireEvent.click(screen.getByRole('button', { name: 'links.actions.more' }))
    await fireEvent.click(screen.getByRole('menuitem', { name: 'links.actions.delete' }))
    await vi.waitFor(() => expect(notify).toHaveBeenCalledWith('feedback.failed'))
    expect(state.queryClient.invalidateQueries).not.toHaveBeenCalled()
    const success = vi.spyOn(toast, 'success')
    vi.mocked(remove).mockResolvedValueOnce(undefined)
    await fireEvent.click(screen.getByRole('button', { name: 'links.actions.more' }))
    await fireEvent.click(screen.getByRole('menuitem', { name: 'links.actions.delete' }))
    await vi.waitFor(() => expect(success).toHaveBeenCalledWith('feedback.deleted'))
    expect(state.queryClient.invalidateQueries).toHaveBeenCalled()
    success.mockRestore()
    notify.mockRestore()
  })

  it('reports failed user updates and password resets without discarding input', async () => {
    const notify = vi.spyOn(toast, 'error')
    vi.mocked(updateUser).mockRejectedValueOnce(new Error('internal detail'))
    vi.mocked(resetUserPassword).mockRejectedValueOnce(new Error('internal detail'))
    setQueryResult({ data: ref({ meta: { total: 1 }, items: [{
      id: 'user-id', username: 'alice', nickname: 'Alice', group: 'user', status: 'active', builtin: false,
      createdAt: '2026-06-08T00:00:00Z', updatedAt: '2026-06-08T00:00:00Z',
    }] }) })
    mount(AdminUsersPage)
    await fireEvent.click(screen.getByRole('button', { name: 'adminUsers.actions.more' }))
    await fireEvent.click(screen.getByText('adminUsers.actions.disable'))
    await vi.waitFor(() => expect(notify).toHaveBeenCalledWith('feedback.failed'))
    notify.mockClear()
    const input = screen.getByLabelText('adminUsers.labels.newPassword')
    await fireEvent.update(input, 'a correct password')
    await fireEvent.click(screen.getByText('adminUsers.resetPassword'))
    await vi.waitFor(() => expect(notify).toHaveBeenCalledWith('feedback.failed'))
    expect(state.queryClient.invalidateQueries).not.toHaveBeenCalled()
    expect((input as HTMLInputElement).value).toBe('a correct password')
    notify.mockRestore()
  })

  it('reports user creation failures without exposing raw errors', async () => {
    vi.mocked(createUser).mockRejectedValueOnce(new Error('internal detail'))
    mount(CreateUserPage)
    await fireEvent.click(screen.getByText('createUser.submit'))
    await screen.findByText('feedback.failed')
    expect(screen.queryByText('internal detail')).toBeNull()
  })
  beforeEach(() => {
    setQueryResult({})
    state.queryResults = []
    state.queryResultIndex = 0
    setMutationResult()
    state.queryKeys = []
    state.queryFns = []
    state.listQueryViews = []
    state.groupDirectoryUnavailable = false
    state.groupDirectoryError = false
    state.groupRefetch.mockReset()
    state.groupDirectoryGroups = undefined
    // Cache reads must distinguish the current list from auth, including same-tick ref changes.
    const currentList = (key: unknown) => state.listQueryViews.find(view => JSON.stringify(isRef(view.key) ? view.key.value : view.key) === JSON.stringify(key))
    state.queryClient.getQueryData.mockReset().mockImplementation((key?: unknown) => {
      if (Array.isArray(key) && (key[0] === 'short-link' || key[0] === 'admin-short-link')) return currentList(key)?.result.data?.value
      return { user: { id: 'test-account', username: 'test-account', group: 'user', permissions: ['short_link:read_own', 'short_link:update_own', 'short_link:delete_own', 'admin:access', 'short_link:read_all', 'short_link:update_all', 'short_link:delete_all'] } }
    })
    state.queryClient.getQueryState.mockReset().mockImplementation((key?: unknown) => {
      const query = currentList(key)?.result
      return { status: query?.isError?.value ? 'error' : query?.isPending?.value ? 'pending' : 'success', fetchStatus: query?.isFetching?.value ? 'fetching' : 'idle', isInvalidated: false }
    })
    state.chartConfigurations = []
    state.chartInstances = []
    state.routeQuery = {}
    state.routePath = '/analytics'
    state.routeParams = {}
    state.routerPush.mockReset()
    state.queryClient.invalidateQueries.mockReset()
    state.queryClient.setQueryData.mockReset()
    vi.mocked(getAdminShortLinkStatistics).mockReset()
    vi.mocked(getShortLinkOverview).mockClear()
    vi.mocked(getShortLinkStatistics).mockReset()
    vi.mocked(updateAdminShortLink).mockReset()
    vi.mocked(getLoginMethods).mockReset()
    vi.mocked(getLoginMethods).mockResolvedValue({ local: { enabled: true }, oidc: [] })
    vi.mocked(updateShortLink).mockReset()
    vi.mocked(updateUser).mockReset()
    vi.mocked(login).mockReset()
    vi.mocked(me).mockReset()
    vi.mocked(setupSystem).mockReset()
    vi.mocked(me).mockResolvedValue({ user: { permissions: [] } } as never)
    state.theme = {
      global: {
        current: ref({ colors: { primary: '#315f8c', 'on-surface-variant': '#617184', outline: '#e1e7ee' } }),
        name: ref('moeurlLight'),
      },
      change: (name: string) => { state.theme.global.name.value = name },
    }
    Object.defineProperty(window.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn() },
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('renders not found page title', () => {
    mount(NotFoundPage)

    expect(screen.getByText('page.notFound')).toBeTruthy()
  })

  it('renders remaining planned console placeholder pages without fake data', () => {
    render(ConsolePlaceholderPage, {
      props: {
        kind: 'userGroups',
      },
    })

    expect(screen.getByTestId('console-page-placeholder-userGroups')).toBeTruthy()
    expect(screen.getByText('page.userGroups')).toBeTruthy()
    expect(screen.queryByText('pageMeta.workspaceEyebrow')).toBeNull()
    expect(screen.getByText('placeholder.status')).toBeTruthy()
    expect(screen.getByText('placeholder.userGroups.items.groups')).toBeTruthy()
  })

  it('renders personal overview metrics and recent links from independent queries', () => {
    setQueryResults(
      {
        data: ref({ totalLinkCount: 12, activeLinkCount: 9, visitCount: 840, todayVisitCount: 31 }),
      },
      {
        data: ref({
          items: [{
            id: 'link-id',
            url: 'https://go.example.com/abc123',
            slug: 'abc123',
            targetUrl: 'https://example.com/recent',
            status: 'active' as const,
            ...defaultShortLinkAccessConfig,
            createdAt: '2026-07-30T04:30:00Z',
            stats: { visitCount: 20, todayVisitCount: 3, lastVisitedAt: null },
          }],
          meta: { page: 1, pageSize: 5, total: 12 },
        }),
      },
    )

    mount(ConsoleOverviewPage)

    expect(screen.getByTestId('console-page-overview')).toBeTruthy()
    const recentTable = screen.getByRole('table')
    expect(within(recentTable).getByRole('columnheader', { name: 'links.shortUrl' })).toBeTruthy()
    expect(within(recentTable).getByRole('columnheader', { name: 'adminUsers.headers.status' })).toBeTruthy()
    expect(within(recentTable).getByRole('columnheader', { name: 'links.stats.visitCount' })).toBeTruthy()
    expect(within(recentTable).getByRole('columnheader', { name: 'overview.createdAt' })).toBeTruthy()
    expect(screen.getByText('840')).toBeTruthy()
    expect(screen.getByText('31')).toBeTruthy()
    expect(screen.getByText('abc123')).toBeTruthy()
    expect(screen.getByText('https://example.com/recent')).toBeTruthy()
    expect(screen.getByText('2026年7月30日')).toBeTruthy()
    expect(screen.getByText('overview.viewAllLinks').closest('button')?.getAttribute('data-to')).toBe('/link')
    expect(screen.queryByText('overview.viewAnalytics')).toBeNull()
    expect(screen.getByText('links.actions.analytics').closest('button')?.getAttribute('data-to')).toBe('/link/link-id/analytics')
    expect(getShortLinkOverview).toHaveBeenCalledTimes(1)
    expect(listShortLinks).toHaveBeenCalledWith({ page: 1, pageSize: 5 })
  })

  it('shows disabled recent links with their status and retained visit statistics', () => {
    setQueryResults(
      { data: ref({ totalLinkCount: 1, activeLinkCount: 0, visitCount: 12, todayVisitCount: 2 }) },
      {
        data: ref({
          items: [{
            ...defaultShortLinkAccessConfig,
            id: 'disabled-recent-link',
            url: 'https://go.example.com/disabled1',
            slug: 'disabled1',
            targetUrl: 'https://example.com/disabled',
            status: 'disabled' as const,
            createdAt: '2026-07-30T04:30:00Z',
            stats: { visitCount: 12, todayVisitCount: 2, lastVisitedAt: null },
          }],
          meta: { page: 1, pageSize: 5, total: 1 },
        }),
      },
    )

    mount(ConsoleOverviewPage)

    const table = screen.getByRole('table')
    const row = within(table).getByRole('link', { name: 'disabled1' }).closest('tr')!
    const cells = within(row).getAllByRole('cell')
    expect(within(cells[1]!).getByText('links.status.disabled')).toBeTruthy()
    expect(within(row).queryByText('links.status.active')).toBeNull()
    expect(cells[2]!.textContent).toBe('12')
    expect(cells[3]!.textContent).toBe('2')
    expect(within(row).getByRole('button', { name: 'links.actions.analytics' }).getAttribute('data-to')).toBe('/link/disabled-recent-link/analytics')
  })

  it('keeps an invalid recent-link creation timestamp visible', () => {
    setQueryResults(
      { data: ref({ totalLinkCount: 1, activeLinkCount: 1, visitCount: 0, todayVisitCount: 0 }) },
      {
        data: ref({
          items: [{
            id: 'invalid-date-link',
            url: 'https://go.example.com/invalid',
            slug: 'invalid',
            targetUrl: 'https://example.com/invalid',
            status: 'active' as const,
            ...defaultShortLinkAccessConfig,
            createdAt: 'invalid-date',
          }],
          meta: { page: 1, pageSize: 5, total: 1 },
        }),
      },
    )

    mount(ConsoleOverviewPage)

    expect(screen.getByText('invalid-date')).toBeTruthy()
  })

  it('renders shared loading indicators for overview metrics and recent links', () => {
    setQueryResults(
      { isPending: ref(true) },
      { isPending: ref(true) },
    )

    mount(ConsoleOverviewPage)

    expect(screen.getByTestId('overview-metrics-loading')).toBeTruthy()
    expect(screen.getByTestId('overview-recent-loading')).toBeTruthy()
    expect(screen.getAllByRole('progressbar')).toHaveLength(2)
    expect(screen.queryByTestId('overview-empty')).toBeNull()
  })

  it('keeps successful overview regions visible and retries each failed query independently', async () => {
    const retryOverview = vi.fn()
    setQueryResults(
      { isError: ref(true), refetch: retryOverview },
      {
        data: ref({
          items: [{ id: 'link-id', url: 'https://go.example.com/abc123', slug: 'abc123', targetUrl: 'https://example.com', status: 'active' as const, ...defaultShortLinkAccessConfig, createdAt: '2026-08-01T00:00:00Z' }],
          meta: { page: 1, pageSize: 5, total: 1 },
        }),
      },
    )

    const firstRender = mount(ConsoleOverviewPage)
    expect(screen.getByTestId('overview-metrics-error')).toBeTruthy()
    expect(screen.getByText('abc123')).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'overview.retryMetrics' }))
    expect(retryOverview).toHaveBeenCalledTimes(1)
    firstRender.unmount()

    state.queryResultIndex = 0
    const retryRecent = vi.fn()
    setQueryResults(
      { data: ref({ totalLinkCount: 12, activeLinkCount: 9, visitCount: 840, todayVisitCount: 31 }) },
      { isError: ref(true), refetch: retryRecent },
    )
    mount(ConsoleOverviewPage)
    expect(screen.getByText('840')).toBeTruthy()
    expect(screen.getByTestId('overview-recent-error')).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'overview.retryRecent' }))
    expect(retryRecent).toHaveBeenCalledTimes(1)
  })

  it('renders zero-value fallbacks and existing create-entry guidance when no links exist', () => {
    setQueryResults(
      { data: ref(undefined) },
      { data: ref(undefined) },
    )

    mount(ConsoleOverviewPage)

    expect(within(screen.getByLabelText('overview.metricsLabel')).getAllByText('0')).toHaveLength(4)
    expect(screen.getByTestId('overview-empty')).toBeTruthy()
    expect(screen.getByText('overview.emptyDescription')).toBeTruthy()
    expect(screen.getByText('overview.createFromHome').closest('button')?.getAttribute('data-to')).toBe('/')
    expect(screen.queryByTestId('short-link-create-panel')).toBeNull()
  })

  it('renders analytics data, chart, and dimension summaries for a selected link', async () => {
    state.routeParams = { shortLinkId: 'link-id' }
    const analytics = ref<undefined | {
      shortLink: { id: string; url: string; slug: string; targetUrl: string; status: 'active'; redirectMode: 'direct'; intermediateDelaySeconds: number; expiresAt: null; expired: false; passwordEnabled: boolean; createdAt: string }
      range: { startDate: string; endDate: string; timeZone: 'UTC' }
      stats: { rangeVisitCount: number; visitCount: number; todayVisitCount: number; lastVisitedAt: string; trend: Array<{ date: string; visitCount: number }>; referrers: Array<{ value: string; visitCount: number }>; devices: Array<{ value: string; visitCount: number }>; countries: Array<{ value: string; visitCount: number }> }
    }>(undefined)
    setQueryResult({ data: analytics })
    vi.mocked(me).mockResolvedValue({ user: { permissions: [] } } as never)
    vi.mocked(getShortLinkStatistics).mockResolvedValue({
      shortLink: { id: 'link-id', url: 'https://go.example.com/abc123', slug: 'abc123', targetUrl: 'https://example.com', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-07-01T00:00:00Z' },
      range: { startDate: '2026-07-11', endDate: '2026-07-17', timeZone: 'UTC' },
      stats: { rangeVisitCount: 5, visitCount: 5, todayVisitCount: 2, lastVisitedAt: '2026-07-17T00:00:00Z', trend: [{ date: '2026-07-17', visitCount: 2 }], referrers: [{ value: 'search.example', visitCount: 3 }], devices: [{ value: 'mobile', visitCount: 4 }], countries: [{ value: 'unknown', visitCount: 1 }] },
    })

    mount(AnalyticsPage)
    await state.queryFns[0]?.()
    analytics.value = {
      range: { startDate: '2026-07-11', endDate: '2026-07-17', timeZone: 'UTC' },
      shortLink: { id: 'link-id', url: 'https://go.example.com/abc123', slug: 'abc123', targetUrl: 'https://example.com', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-07-01T00:00:00Z' },
      stats: {
        rangeVisitCount: 5,
        visitCount: 5,
        todayVisitCount: 2,
        lastVisitedAt: '2026-07-17T00:00:00Z',
        trend: [{ date: '2026-07-17', visitCount: 2 }],
        referrers: [{ value: 'search.example', visitCount: 3 }],
        devices: [{ value: 'mobile', visitCount: 4 }],
        countries: [{ value: 'unknown', visitCount: 1 }],
      },
    }
    await nextTick()

    expect(await screen.findByTestId('analytics-trend-chart')).toBeTruthy()
    expect(screen.getByTestId('analytics-summary')).toBeTruthy()
    expect(screen.getByText('search.example')).toBeTruthy()
    expect(screen.getByText('analytics.unknown')).toBeTruthy()
    expect(state.queryFns).toHaveLength(1)
    expect(state.chartConfigurations).toContainEqual(expect.objectContaining({
      data: expect.objectContaining({
        datasets: [expect.objectContaining({ borderColor: '#315f8c', backgroundColor: '#315f8c' })],
      }),
      options: expect.objectContaining({
        scales: {
          x: { ticks: { color: '#617184' }, grid: { color: '#e1e7ee' }, border: { color: '#e1e7ee' } },
          y: { min: 0, suggestedMax: 1, ticks: { color: '#617184', precision: 0 }, grid: { color: '#e1e7ee' }, border: { color: '#e1e7ee' } },
        },
      }),
    }))

    state.theme.global.current.value = { colors: { primary: '#8ab8e8', 'on-surface-variant': '#9aabbe', outline: '#2c3a4c' } }
    await nextTick()
    expect(state.chartConfigurations).toContainEqual(expect.objectContaining({
      data: expect.objectContaining({
        datasets: [expect.objectContaining({ borderColor: '#8ab8e8', backgroundColor: '#8ab8e8' })],
      }),
    }))

    state.theme.global.current.value.colors['on-surface-variant'] = '#b0bfd0'
    state.theme.global.current.value.colors.outline = '#3c4a5c'
    await nextTick()
    expect(state.chartConfigurations.at(-1)).toEqual(expect.objectContaining({
      options: expect.objectContaining({
        scales: {
          x: { ticks: { color: '#b0bfd0' }, grid: { color: '#3c4a5c' }, border: { color: '#3c4a5c' } },
          y: { min: 0, suggestedMax: 1, ticks: { color: '#b0bfd0', precision: 0 }, grid: { color: '#3c4a5c' }, border: { color: '#3c4a5c' } },
        },
      }),
    }))

    analytics.value.stats.lastVisitedAt = null as never
    await nextTick()
    expect(screen.getByText('links.stats.neverVisited')).toBeTruthy()

    analytics.value = undefined
    await nextTick()
    expect(screen.queryByTestId('analytics-summary')).toBeNull()
  })

  it('recreates the chart after retrying an error with the same cached statistics', async () => {
    state.routeParams = { shortLinkId: 'link-id' }
    const data = ref({
      range: { startDate: '2026-07-26', endDate: '2026-08-01', timeZone: 'UTC' },
      shortLink: { id: 'link-id', url: 'https://go.example.com/abc123', slug: 'abc123', targetUrl: 'https://example.com', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-08-01T00:00:00Z' },
      stats: { rangeVisitCount: 1, visitCount: 1, todayVisitCount: 1, lastVisitedAt: null, trend: [{ date: '2026-08-01', visitCount: 1 }], referrers: [], devices: [], countries: [] },
    })
    const cachedStatistics = data.value
    const isError = ref(false)
    const refetch = vi.fn(() => { isError.value = false })
    setQueryResult({ data, isError, refetch })

    const view = mount(AnalyticsPage)
    await nextTick()
    const originalCanvas = screen.getByTestId('analytics-trend-chart')
    const originalChart = state.chartInstances[0]!
    expect(originalChart.canvas).toBe(originalCanvas)

    isError.value = true
    await nextTick()
    expect(screen.queryByTestId('analytics-trend-chart')).toBeNull()
    expect(originalChart.destroy).toHaveBeenCalledTimes(1)

    await fireEvent.click(screen.getByRole('button', { name: 'analytics.retry' }))
    expect(data.value).toBe(cachedStatistics)
    const restoredCanvas = screen.getByTestId('analytics-trend-chart')
    expect(restoredCanvas).not.toBe(originalCanvas)
    expect(state.chartInstances).toHaveLength(2)
    const restoredChart = state.chartInstances[1]!
    expect(restoredChart.canvas).toBe(restoredCanvas)
    expect(restoredChart.destroy).not.toHaveBeenCalled()

    view.unmount()
    expect(restoredChart.destroy).toHaveBeenCalledTimes(1)
  })

  it('does not create a chart while retained statistics are hidden by an error', async () => {
    state.routeParams = { shortLinkId: 'link-id' }
    setQueryResult({
      isError: ref(true),
      data: ref({
        shortLink: { id: 'link-id', url: 'https://go.example.com/abc123', slug: 'abc123', targetUrl: 'https://example.com', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-08-01T00:00:00Z' },
        range: { startDate: '2026-07-26', endDate: '2026-08-01', timeZone: 'UTC' },
        stats: { rangeVisitCount: 1, visitCount: 1, todayVisitCount: 1, lastVisitedAt: null, trend: [], referrers: [], devices: [], countries: [] },
      }),
    })

    mount(AnalyticsPage)
    await nextTick()
    expect(screen.getByText('analytics.loadFailed')).toBeTruthy()
    expect(screen.queryByTestId('analytics-trend-chart')).toBeNull()
    expect(state.chartInstances).toHaveLength(0)
  })

  it('does not create a chart after the page unmounts before its first draw', async () => {
    state.routeParams = { shortLinkId: 'link-id' }
    setQueryResult({
      data: ref({
        shortLink: { id: 'link-id', url: 'https://go.example.com/abc123', slug: 'abc123', targetUrl: 'https://example.com', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-08-01T00:00:00Z' },
        range: { startDate: '2026-07-26', endDate: '2026-08-01', timeZone: 'UTC' },
        stats: { rangeVisitCount: 1, visitCount: 1, todayVisitCount: 1, lastVisitedAt: null, trend: [], referrers: [], devices: [], countries: [] },
      }),
    })

    const view = mount(AnalyticsPage)
    const chartCountBeforeUnmount = state.chartInstances.length
    view.unmount()
    await nextTick()
    expect(state.chartInstances).toHaveLength(chartCountBeforeUnmount)
    expect(state.chartInstances.every(({ destroy }) => destroy.mock.calls.length === 1)).toBe(true)
  })

  it('uses personal analytics for an administrator viewing an owned link', async () => {
    state.routeParams = { shortLinkId: 'link-id' }
    state.routePath = '/link/link-id/analytics'
    setQueryResult({})
    vi.mocked(me).mockResolvedValue({ user: { permissions: ['admin:access'] } } as never)
    vi.mocked(getAdminShortLinkStatistics).mockResolvedValue({} as never)

    mount(AnalyticsPage)
    await state.queryFns[0]?.()

    expect(getShortLinkStatistics).toHaveBeenCalledWith('link-id', { days: 7 })
    expect(getAdminShortLinkStatistics).not.toHaveBeenCalled()
  })

  it('uses administrative analytics only on an administrative link route', async () => {
    state.routeQuery = {}
    state.routeParams = { shortLinkId: 'link-id' }
    state.routePath = '/admin/link/link-id/analytics'
    setQueryResult({})
    vi.mocked(me).mockResolvedValue({ user: { permissions: ['admin:access'] } } as never)
    vi.mocked(getAdminShortLinkStatistics).mockResolvedValue({} as never)

    mount(AnalyticsPage)
    await state.queryFns[0]?.()

    expect(getAdminShortLinkStatistics).toHaveBeenCalledWith('link-id', { days: 7 })
    expect(getShortLinkStatistics).not.toHaveBeenCalled()
  })

  it('renders selected-link, loading, and error analytics states with retry', async () => {
    mount(AnalyticsPage)
    expect(screen.getByTestId('console-page-analytics')).toBeTruthy()
    expect(state.queryFns).toHaveLength(0)
    expect(me).not.toHaveBeenCalled()

    state.routeParams = { shortLinkId: 'link-id' }
    setQueryResult({ isPending: ref(true) })
    mount(AnalyticsPage)
    expect(screen.getByRole('progressbar')).toBeTruthy()

    const retryStatistics = vi.fn()
    setQueryResult({ isError: ref(true), isFetching: ref(false), refetch: retryStatistics })
    mount(AnalyticsPage)
    expect(screen.getByText('analytics.loadFailed')).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'analytics.retry' }))
    expect(retryStatistics).toHaveBeenCalledTimes(1)
  })

  it('renders empty analytics dimensions and normalizes other labels', () => {
    state.routeParams = { shortLinkId: 'link-id' }
    setQueryResult({
      data: ref({
        shortLink: { id: 'link-id', url: 'https://go.example.com/abc123', slug: 'abc123', targetUrl: 'https://example.com', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-08-01T00:00:00Z' },
        range: { startDate: '2026-07-26', endDate: '2026-08-01', timeZone: 'UTC' },
        stats: {
          visitCount: 1,
          rangeVisitCount: 1,
          todayVisitCount: 0,
          lastVisitedAt: 'not-a-date',
          trend: [],
          referrers: [],
          devices: [{ value: 'other', visitCount: 1 }],
          countries: [],
        },
      }),
    })

    mount(AnalyticsPage)

    expect(screen.getAllByText('analytics.emptyDimension')).toHaveLength(2)
    expect(screen.getByText('analytics.other')).toBeTruthy()
    expect(screen.getByText('links.stats.neverVisited')).toBeTruthy()
  })

  it('ellipsizes the displayed short URL while preserving the full value in its title', async () => {
    state.routeParams = { shortLinkId: 'link-id' }
    const url = 'https://go.example.com/a-very-long-path?with=query&another=value'
    setQueryResult({
      data: ref({
        shortLink: { id: 'link-id', url, slug: 'abc123', targetUrl: 'https://example.com', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-08-01T00:00:00Z' },
        range: { startDate: '2026-07-26', endDate: '2026-08-01', timeZone: 'UTC' },
        stats: { rangeVisitCount: 0, visitCount: 0, todayVisitCount: 0, lastVisitedAt: null, trend: [], referrers: [], devices: [], countries: [] },
      }),
    })

    const view = mount(AnalyticsPage)
    const displayedUrl = view.container.querySelector('.analytics-page__url')
    expect(displayedUrl?.textContent).toBe(url)
    expect(displayedUrl?.getAttribute('title')).toBe(url)
  })

  it('submits login credentials, maps invalid credentials, and follows redirect query after success', async () => {
    setQueryResult({ data: ref({ local: { enabled: true }, oidc: [] }) })
    const mutate = vi.fn()
    state.routeQuery = { redirect: '/admin/user' }
    setMutationResult({
      error: ref({ code: 110101, message: 'Invalid username or password' }),
      isError: ref(true),
      mutate,
    })
    const invalid = mount(LoginPage)

    expect(screen.getByTestId('auth-page-login')).toBeTruthy()
    expect(screen.getByTestId('auth-panel')).toBeTruthy()
    expect(screen.queryByText('auth.privateConsole')).toBeNull()
    await fireEvent.update(screen.getByLabelText('auth.username'), 'alice')
    await fireEvent.update(screen.getByLabelText('auth.password'), 'secret')
    await fireEvent.click(screen.getByText('auth.loginSubmit'))

    expect(screen.getByTestId('auth-error-toast')).toBeTruthy()
    expect(screen.getByText('auth.loginFailed')).toBeTruthy()
    expect(screen.queryByText('Invalid username or password')).toBeNull()
    expect(mutate).toHaveBeenCalledWith({ username: 'alice', password: 'secret' })
    expect(state.queryClient.setQueryData).not.toHaveBeenCalled()
    expect(state.routerPush).not.toHaveBeenCalled()

    invalid.unmount()
    setQueryResult({ data: ref({ local: { enabled: true }, oidc: [] }) })
    setMutationResult()
    mount(LoginPage)
    await fireEvent.update(screen.getByLabelText('auth.username'), 'alice')
    await fireEvent.update(screen.getByLabelText('auth.password'), 'secret')
    await fireEvent.click(screen.getByText('auth.loginSubmit'))

    expect(login).toHaveBeenCalledWith({ username: 'alice', password: 'secret' })
    expect(state.queryClient.cancelQueries).toHaveBeenCalledWith({ queryKey: ['auth', 'me'] })
    expect(state.queryClient.setQueryData).toHaveBeenCalledWith(
      ['auth', 'me'],
      expect.objectContaining({ user: expect.objectContaining({ username: 'alice' }) }),
    )
    expect(state.routerPush).toHaveBeenCalledWith('/admin/user')
  })

  it('shows enabled OIDC providers and maps only bounded callback errors', () => {
    setQueryResult({ data: ref({ local: { enabled: true }, oidc: [{ key: 'company', displayName: 'Company SSO' }] }) })
    state.routeQuery = { redirect: '/analytics?shortLinkId=abc', oidcError: 'identity_not_allowed' }
    mount(LoginPage)

    expect(screen.getByRole('button', { name: 'Company SSO' }).getAttribute('data-href')).toBe(
      '/api/v1/auth/oidc/company/start?returnTo=%2Fanalytics%3FshortLinkId%3Dabc',
    )
    expect(screen.getByText('auth.oidcErrors.identityNotAllowed')).toBeTruthy()
    expect(screen.queryByText('identity_not_allowed')).toBeNull()
  })

  it('keeps local login unavailable until methods load and retries failures', async () => {
    const refetch = vi.fn()
    setQueryResult({ isError: ref(true), refetch })
    mount(LoginPage)

    expect(screen.getByText('auth.oidcErrors.providerUnavailable')).toBeTruthy()
    expect(screen.queryByLabelText('auth.username')).toBeNull()
    expect(screen.queryByLabelText('auth.password')).toBeNull()
    expect(screen.queryByText('auth.loginSubmit')).toBeNull()

    await fireEvent.click(screen.getByRole('button', { name: 'oidc.retry' }))
    expect(refetch).toHaveBeenCalledTimes(1)
  })

  it('shows only configured OIDC methods when local login is disabled', () => {
    setQueryResult({ data: ref({ local: { enabled: false }, oidc: [{ key: 'company', displayName: 'Company SSO' }] }) })
    mount(LoginPage)

    expect(screen.queryByLabelText('auth.username')).toBeNull()
    expect(screen.queryByLabelText('auth.password')).toBeNull()
    expect(screen.queryByText('auth.loginSubmit')).toBeNull()
    expect(screen.getByRole('button', { name: 'Company SSO' })).toBeTruthy()
  })

  it('ignores inherited OIDC callback error keys', () => {
    state.routeQuery = { oidcError: 'constructor' }
    mount(LoginPage)

    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByText('constructor')).toBeNull()
  })

	it('shows progress while authentication methods are loading', () => {
		setQueryResult({ isPending: ref(true) })
		mount(LoginPage)
		expect(screen.getByRole('progressbar')).toBeTruthy()
		expect(screen.queryByText('auth.loginSubmit')).toBeNull()
	})

  it('lets users dismiss the login error toast without clearing form state', async () => {
    setQueryResult({ data: ref({ local: { enabled: true }, oidc: [] }) })
    setMutationResult({
      error: ref({ code: 110101, message: 'Invalid username or password' }),
      isError: ref(true),
      mutate: vi.fn(),
    })
    mount(LoginPage)

    expect(screen.getByTestId('auth-error-toast')).toBeTruthy()

    expect(screen.getByRole('button', { name: 'auth.dismissError' })).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'auth.dismissError' }))

    expect(screen.queryByTestId('auth-error-toast')).toBeNull()
  })

  it('localizes the login rate-limit business error', () => {
    setQueryResult({ data: ref({ local: { enabled: true }, oidc: [] }) })
    const rateLimitError = Object.assign(new Error('Login temporarily unavailable'), { code: 110103 })
    setMutationResult({
      error: ref(rateLimitError),
      isError: ref(true),
      mutate: vi.fn(),
    })
    mount(LoginPage)

    expect(screen.getByText('auth.loginRateLimited')).toBeTruthy()
    expect(screen.queryByText('Login temporarily unavailable')).toBeNull()
  })

  it('refreshes methods after disabled local login and replaces the stale form', async () => {
    const methods = ref<LoginMethods>({ local: { enabled: true }, oidc: [] })
    const refresh = createDeferred<{ isError: boolean }>()
    const refetch = vi.fn(async () => {
      const result = await refresh.promise
      methods.value = { local: { enabled: false }, oidc: [{ key: 'company', displayName: 'Company SSO' }] }
      return result
    })
    const mutate = vi.fn()
    setQueryResult({ data: methods, refetch })
    setMutationResult({
      error: ref(Object.assign(new Error('disabled'), { code: 110104 })),
      isError: ref(true),
      mutate,
    })
    mount(LoginPage)

    await vi.waitFor(() => expect(refetch).toHaveBeenCalledTimes(1))
    expect(screen.getByText('auth.localLoginUnavailable')).toBeTruthy()
    expect(screen.queryByLabelText('auth.username')).toBeNull()
    refresh.resolve({ isError: false })
    await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Company SSO' })).toBeTruthy())
    expect(screen.queryByLabelText('auth.username')).toBeNull()
    expect(screen.queryByText('auth.loginSubmit')).toBeNull()
    expect(mutate).not.toHaveBeenCalled()
  })

  it('keeps the stale local-login form closed when methods refresh fails', async () => {
    const refetch = vi.fn(async () => ({ isError: true }))
    const mutate = vi.fn()
    setQueryResult({ data: ref<LoginMethods>({ local: { enabled: true }, oidc: [] }), refetch })
    setMutationResult({
      error: ref(Object.assign(new Error('disabled'), { code: 110104 })),
      isError: ref(true),
      mutate,
    })
    mount(LoginPage)

    await vi.waitFor(() => expect(refetch).toHaveBeenCalledTimes(1))
    expect(screen.getByText('auth.localLoginUnavailable')).toBeTruthy()
    expect(screen.queryByLabelText('auth.username')).toBeNull()
    expect(screen.queryByText('auth.loginSubmit')).toBeNull()
    await fireEvent.submit(document.querySelector('form')!)
    expect(mutate).not.toHaveBeenCalled()
  })

  it('keeps login business error codes named', () => {
    const source = readFileSync('src/pages/LoginPage.vue', 'utf8')

    expect(source).toContain('INVALID_CREDENTIAL_ERROR_CODE')
    expect(source).toContain('LOGIN_RATE_LIMITED_ERROR_CODE')
    expect(source).toContain('LOGIN_METHOD_UNAVAILABLE_ERROR_CODE')
    expect(source).not.toContain('=== 110101')
    expect(source).not.toContain('=== 110103')
    expect(source).not.toContain('=== 110104')
  })

  it('shows non-auth login errors and ignores unsafe redirect targets', async () => {
    setQueryResult({ data: ref({ local: { enabled: true }, oidc: [] }) })
    const mutate = vi.fn()
    state.routeQuery = { redirect: 'https://evil.example' }
    setMutationResult({
      error: ref(new Error('network unavailable')),
      isError: ref(true),
      mutate,
    })
    const failed = mount(LoginPage)

    await fireEvent.update(screen.getByLabelText('auth.username'), 'alice')
    await fireEvent.update(screen.getByLabelText('auth.password'), 'secret')
    await fireEvent.click(screen.getByText('auth.loginSubmit'))

    expect(screen.getByText('auth.loginFailed')).toBeTruthy()
    expect(screen.queryByText('network unavailable')).toBeNull()
    expect(mutate).toHaveBeenCalledWith({ username: 'alice', password: 'secret' })
    expect(state.routerPush).not.toHaveBeenCalled()

    failed.unmount()
    setQueryResult({ data: ref({ local: { enabled: true }, oidc: [] }) })
    state.routerPush.mockReset()
    setMutationResult()
    state.routeQuery = { redirect: '//evil.example' }
    mount(LoginPage)
    await fireEvent.update(screen.getByLabelText('auth.username'), 'alice')
    await fireEvent.update(screen.getByLabelText('auth.password'), 'secret')
    await fireEvent.click(screen.getByText('auth.loginSubmit'))
    expect(state.routerPush).toHaveBeenCalledWith('/')
  })

  it('renders setup loading, initialized, and submit states', async () => {
    setQueryResult({ isLoading: ref(true) })
    const loading = mount(SetupPage)
    expect(screen.getByTestId('auth-page-setup')).toBeTruthy()
    expect(screen.getByText('setup.loading')).toBeTruthy()
    loading.unmount()

    setQueryResult({ data: ref({ initialized: true }) })
    const initialized = mount(SetupPage)
    expect(screen.getByText('setup.initialized')).toBeTruthy()
    expect(screen.getByTestId('setup-completion')).toBeTruthy()
    initialized.unmount()

    const mutate = vi.fn()
    setQueryResult({ data: ref({ initialized: false }) })
    setMutationResult({
      error: ref(new Error('setup failed')),
      isError: ref(true),
      mutate,
    })
    mount(SetupPage)

    expect(screen.getByTestId('auth-panel')).toBeTruthy()
    expect(screen.getByTestId('setup-wizard')).toBeTruthy()
    expect(screen.queryByText('setup.eyebrow')).toBeNull()
    expect(screen.getAllByTestId('setup-step-card')).toHaveLength(3)
    for (const testId of [
      'setup-admin-username',
      'setup-admin-password',
      'setup-admin-nickname',
      'setup-site-name',
      'setup-system-domain',
      'setup-short-link-domain',
      'setup-submit',
    ]) {
      expect(screen.getByTestId(testId)).toBeTruthy()
    }
    expect(screen.getByText('setup.steps.admin')).toBeTruthy()
    expect(screen.getByText('setup.steps.domain')).toBeTruthy()
    expect(screen.getByText('setup.steps.preference')).toBeTruthy()
    expect(screen.getByText('setup.failed')).toBeTruthy()
    await fireEvent.update(screen.getByLabelText('setup.adminUsername'), 'admin')
    await fireEvent.update(screen.getByLabelText('setup.adminPassword'), 'password123')
    await fireEvent.update(screen.getByLabelText('setup.adminNickname'), 'Admin')
    await fireEvent.update(screen.getByLabelText('setup.siteName'), 'MoeURL Test')
    await fireEvent.update(screen.getByLabelText('setup.systemDomain'), 'example.com')
    await fireEvent.update(screen.getByLabelText('setup.shortLinkDomain'), 'go.example.com')
    await fireEvent.update(screen.getByLabelText('setup.defaultLanguage'), 'en')
    await fireEvent.update(screen.getByLabelText('setup.defaultTheme'), 'dark')
    await fireEvent.click(screen.getByText('setup.submit'))

    expect(screen.queryByText('setup.initialized')).toBeNull()
    expect(mutate).toHaveBeenCalledWith(expect.objectContaining({ adminUsername: 'admin', defaultLanguage: 'en', defaultTheme: 'dark' }))
  })

  it('keeps setup unavailable and exposes retry when initialization status fails', async () => {
    const refetch = vi.fn()
    const mutate = vi.fn()
    setQueryResult({ data: ref(undefined), isError: ref(true), refetch })
    setMutationResult({ mutate })
    mount(SetupPage)

    expect(screen.getByText('setup.loadFailed')).toBeTruthy()
    expect(screen.queryByTestId('setup-wizard')).toBeNull()
    expect(screen.queryByTestId('setup-submit')).toBeNull()
    expect(mutate).not.toHaveBeenCalled()

    await fireEvent.click(screen.getByRole('button', { name: 'setup.retry' }))
    expect(refetch).toHaveBeenCalledTimes(1)
    expect(mutate).not.toHaveBeenCalled()
  })

  it('rejects submission when a previously loaded initialization status becomes unavailable', async () => {
    const status = ref<{ initialized: boolean; setupTokenRequired: boolean } | undefined>({
      initialized: false,
      setupTokenRequired: false,
    })
    const mutate = vi.fn()
    setQueryResult({ data: status })
    setMutationResult({ mutate })
    mount(SetupPage)
    const form = screen.getByTestId('setup-wizard')

    status.value = undefined
    await fireEvent.submit(form)

    expect(mutate).not.toHaveBeenCalled()
    expect(screen.getByText('setup.loadFailed')).toBeTruthy()
    expect(screen.queryByTestId('setup-wizard')).toBeNull()
  })

  it('shows the password setup-token field only when required by status', () => {
    setQueryResult({ data: ref({ initialized: false, setupTokenRequired: true }) })
    const production = mount(SetupPage)

    const tokenInput = screen.getByLabelText('setup.setupToken') as HTMLInputElement
    expect(screen.getByTestId('setup-token')).toBeTruthy()
    expect(screen.getByTestId('setup-token-help')).toBeTruthy()
    expect(tokenInput.type).toBe('password')
    production.unmount()

    setQueryResult({ data: ref({ initialized: false, setupTokenRequired: false }) })
    mount(SetupPage)
    expect(screen.queryByTestId('setup-token')).toBeNull()
    expect(screen.queryByText('setup.setupTokenHelp')).toBeNull()
  })

  it('submits the setup-token snapshot and clears the form and mutation variables after success', async () => {
    const deferred = createDeferred<{ initialized: boolean }>()
    const variables = ref<unknown>(undefined)
    vi.mocked(setupSystem).mockReturnValueOnce(deferred.promise)
    setQueryResult({ data: ref({ initialized: false, setupTokenRequired: true }) })
    setMutationResult({ variables })
    mount(SetupPage)

    const tokenInput = screen.getByLabelText('setup.setupToken') as HTMLInputElement
    await fireEvent.update(tokenInput, 'correct-production-token')
    await fireEvent.update(screen.getByLabelText('setup.adminUsername'), 'admin')
    await fireEvent.update(screen.getByLabelText('setup.adminPassword'), 'password123')
    await fireEvent.update(screen.getByLabelText('setup.adminNickname'), 'Admin')
    await fireEvent.click(screen.getByText('setup.submit'))

    expect(setupSystem).toHaveBeenCalledWith(expect.objectContaining({ setupToken: 'correct-production-token' }))
    expect(variables.value).toEqual(expect.objectContaining({ setupToken: 'correct-production-token' }))
    await fireEvent.submit(screen.getByTestId('setup-wizard'))
    expect(setupSystem).toHaveBeenCalledTimes(1)

    deferred.resolve({ initialized: false })
    await vi.waitFor(() => expect(tokenInput.value).toBe(''))
    expect(variables.value).not.toHaveProperty('setupToken')
  })

  it.each<[string, Error]>([
    ['business', new ApiClientError(900102, 'Setup authentication failed')],
    ['infrastructure', new Error('network unavailable')],
  ])('clears setup-token state after a %s failure while retaining the error UI', async (_kind, error) => {
    const variables = ref<unknown>(undefined)
    vi.mocked(setupSystem).mockRejectedValueOnce(error)
    setQueryResult({ data: ref({ initialized: false, setupTokenRequired: true }) })
    setMutationResult({ variables })
    mount(SetupPage)

    const tokenInput = screen.getByLabelText('setup.setupToken') as HTMLInputElement
    await fireEvent.update(tokenInput, 'failed-production-token')
    await fireEvent.update(screen.getByLabelText('setup.adminUsername'), 'admin')
    await fireEvent.update(screen.getByLabelText('setup.adminPassword'), 'password123')
    await fireEvent.update(screen.getByLabelText('setup.adminNickname'), 'Admin')
    await fireEvent.click(screen.getByText('setup.submit'))

    await vi.waitFor(() => expect(tokenInput.value).toBe(''))
    expect(variables.value).not.toHaveProperty('setupToken')
    expect(screen.getByText(error instanceof ApiClientError ? 'setup.setupTokenInvalid' : 'setup.failed')).toBeTruthy()
  })

  it('uses a named business error code for an invalid setup token', () => {
    const source = readFileSync('src/pages/SetupPage.vue', 'utf8')

    expect(source).toContain('INVALID_SETUP_TOKEN_ERROR_CODE')
    expect(source).not.toContain('error.code === 900102')
  })

  it('uses primary color semantics for setup step indexes', () => {
    const source = readFileSync('src/pages/SetupPage.vue', 'utf8')
    const stepIndexBlock = source.match(/\.setup-wizard__step-index\s*{[^}]+}/)?.[0] ?? ''

    expect(stepIndexBlock).toContain('rgb(var(--v-theme-primary))')
    expect(stepIndexBlock).not.toContain('rgb(var(--v-theme-secondary))')
  })

  it('blocks guest creation and creates short links for authorized users', async () => {
    const guestMutate = vi.fn()
    setQueryResult({ data: ref({ user: { username: 'guest', nickname: 'Guest', group: 'guest', permissions: [] } }) })
    setMutationResult({ mutate: guestMutate })
    const guest = mount(HomePage)

    expect(screen.getByTestId('home-hero-panel')).toBeTruthy()
    expect(screen.getByText('nav.login')).toBeTruthy()
    expect(screen.getByText('home.heroTitle')).toBeTruthy()
    expect(screen.getByText('homeIntro.permission.title')).toBeTruthy()
    expect(screen.getByText('shortLinkCreate.permissionRequired')).toBeTruthy()
    await fireEvent.click(screen.getByText('shortLinkCreate.submit'))
    expect(guestMutate).not.toHaveBeenCalled()
    expect(screen.queryByTestId('short-link-create-result')).toBeNull()
    guest.unmount()

    const mutate = vi.fn()
    setQueryResult({ data: ref({ user: { username: 'alice', nickname: 'Alice', group: 'user', permissions: ['short_link:create', 'domain:use_default'] } }) })
    setMutationResult({
      data: ref(undefined),
      error: ref(new Error('invalid target')),
      isError: ref(true),
      isPending: ref(false),
      mutate,
    })
    mount(HomePage)

    await fireEvent.update(screen.getByLabelText('shortLinkCreate.targetLabel'), 'https://example.com')
    await fireEvent.click(screen.getByText('shortLinkCreate.submit'))

    expect(screen.getByText('shortLinkCreate.failed')).toBeTruthy()
    expect(screen.queryByText('invalid target')).toBeNull()
    expect(mutate).toHaveBeenCalledWith({ targetUrl: 'https://example.com' })
  })

  it('shows fallback create error message', () => {
    setQueryResult({ data: ref({ user: { username: 'alice', nickname: 'Alice', group: 'user', permissions: ['short_link:create', 'domain:use_default'] } }) })
    setMutationResult({
      data: ref(undefined),
      error: ref({}),
      isError: ref(true),
      mutate: vi.fn(),
    })
    mount(HomePage)

    expect(screen.getByText('shortLinkCreate.failed')).toBeTruthy()
  })

  it('shows created short link actions', async () => {
    setQueryResult({ data: ref({ user: { username: 'alice', nickname: 'Alice', group: 'user', permissions: ['short_link:create', 'domain:use_default'] } }) })
    setMutationResult()
    mount(HomePage)

    const cached = state.queryClient.getQueryData() as { user: { permissions: string[] } }
    state.queryClient.getQueryData.mockReturnValueOnce({ user: { ...cached.user, permissions: [...cached.user.permissions, 'short_link:create', 'domain:use_default'] } })

    await fireEvent.update(screen.getByLabelText('shortLinkCreate.targetLabel'), 'https://example.com')
    await fireEvent.click(screen.getByText('shortLinkCreate.submit'))

    expect(await screen.findByText('https://go.example.com/abc123')).toBeTruthy()
    await fireEvent.click(screen.getByText('shortLinkCreate.qrCode'))
    expect(within(screen.getByTestId('short-link-qr-dialog-stub')).getByText('abc123')).toBeTruthy()
    await fireEvent.click(screen.getByLabelText('short-link-qr-close'))
    await fireEvent.click(screen.getByText('shortLinkCreate.copy'))
    expect(window.navigator.clipboard.writeText).toHaveBeenCalledWith('https://go.example.com/abc123')
    await fireEvent.click(screen.getByText('shortLinkCreate.reset'))
  })

  it('renders home as guest when current user is missing', () => {
    setQueryResult({ data: ref({}) })
    mount(HomePage)

    expect(screen.getByText('nav.login')).toBeTruthy()
    expect(screen.getByText('shortLinkCreate.permissionRequired')).toBeTruthy()
  })

  it('routes authenticated users from home account entry to profile', async () => {
    setQueryResult({
      data: ref({
        user: {
          username: 'alice',
          nickname: 'Alice',
          group: 'user',
          permissions: ['short_link:create', 'domain:use_default'],
        },
      }),
    })
    mount(HomePage)

    await fireEvent.click(screen.getByText('Alice'))

    expect(state.routerPush).toHaveBeenCalledWith('/profile')
  })

  it('renders own links states and row actions', async () => {
    setQueryResult({ isError: ref(true) })
    const error = mount(MyLinksPage)
    expect(screen.getByText('links.loadFailed')).toBeTruthy()
    error.unmount()

    setQueryResult({ isPending: ref(true) })
    const pending = mount(MyLinksPage)
    expect(screen.getByRole('progressbar')).toBeTruthy()
    pending.unmount()

    setQueryResult({ data: ref({ items: [] }) })
    const empty = mount(MyLinksPage)
    expect(screen.getByText('links.emptyTitle')).toBeTruthy()
    expect(screen.getByText('links.emptyOwnDescription')).toBeTruthy()
    expect(empty.container.querySelector('.console-page__empty')).toBeTruthy()
    expect(empty.container.querySelector('.console-page__empty-mark')).toBeNull()
    empty.unmount()

    setQueryResult({ data: ref(undefined) })
    const missingData = mount(MyLinksPage)
    expect(screen.getByText('links.emptyTitle')).toBeTruthy()
    missingData.unmount()

    const update = vi.fn()
    setMutationResult({ mutate: update })
    setQueryResult({
      data: ref({
        items: [
          {
            id: 'link-id',
            url: 'https://go.example.com/abc123',
            slug: 'abc123',
            targetUrl: 'https://example.com',
            status: 'active',
            ...defaultShortLinkAccessConfig,
            redirectMode: 'intermediate',
            intermediateDelaySeconds: 7,
            expiresAt: '2026-08-10T00:00:00Z',
            expired: false,
            stats: { visitCount: 2, todayVisitCount: 1, lastVisitedAt: '2026-07-16T05:00:00Z' },
          },
          {
            id: 'link-disabled',
            url: 'https://go.example.com/def456',
            slug: 'def456',
            targetUrl: 'https://example.org',
            status: 'disabled',
            ...defaultShortLinkAccessConfig,
            redirectMode: 'direct',
            intermediateDelaySeconds: 5,
            expiresAt: '2026-07-01T00:00:00Z',
            expired: true,
            stats: { visitCount: 0, todayVisitCount: 0, lastVisitedAt: 'invalid-date' },
          },
          {
            id: 'link-confirmation',
            url: 'https://go.example.com/confirm1',
            slug: 'confirm1',
            targetUrl: 'https://example.net/confirm',
            status: 'active',
            ...defaultShortLinkAccessConfig,
            redirectMode: 'confirmation',
            intermediateDelaySeconds: null,
            expiresAt: null,
            expired: false,
            stats: { visitCount: 0, todayVisitCount: 0, lastVisitedAt: null },
          },
        ],
      }),
    })
    mount(MyLinksPage)

    expect(screen.getByTestId('console-page-links')).toBeTruthy()
    expect(screen.queryByText('pageMeta.linksEyebrow')).toBeNull()
    expect(screen.getByTestId('console-data-panel')).toBeTruthy()
    expect(screen.getByTestId('console-page-toolbar')).toBeTruthy()
    expect(screen.getByTestId('console-link-list')).toBeTruthy()
    const rows = screen.getAllByTestId('console-link-row')
    const activeRow = rows.find((row) => within(row).queryByText('https://go.example.com/abc123'))
    const disabledRow = rows.find((row) => within(row).queryByText('https://go.example.com/def456'))
    const confirmationRow = rows.find((row) => within(row).queryByText('https://go.example.com/confirm1'))
    if (!activeRow || !disabledRow || !confirmationRow) {
      throw new Error('expected short link rows')
    }
    expect(within(activeRow).getByText('links.stats.visitCount')).toBeTruthy()
    expect(within(activeRow).getByText('2')).toBeTruthy()
    expect(within(activeRow).getByText('links.stats.todayVisitCount')).toBeTruthy()
    expect(within(activeRow).getByText('1')).toBeTruthy()
    expect(within(activeRow).getByText('links.stats.lastVisitedAt')).toBeTruthy()
    expect(within(disabledRow).getByText('links.stats.neverVisited')).toBeTruthy()
    expect(within(activeRow).getByText('shortLinkCreate.redirectModes.intermediate')).toBeTruthy()
    expect(within(confirmationRow).getByText('shortLinkCreate.redirectModes.confirmation')).toBeTruthy()
    const expiration = new Date('2026-08-10T00:00:00Z')
    const expirationText = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short', hourCycle: 'h23' }).format(expiration)
    expect(within(activeRow).getByText(expirationText)).toBeTruthy()
    expect(within(disabledRow).getByText('links.expired')).toBeTruthy()

    await fireEvent.click(within(activeRow).getByRole('button', { name: 'links.actions.more' }))
    expect(within(activeRow).getByRole('button', { name: 'links.actions.more' }).getAttribute('aria-haspopup')).toBe('menu')
    expect(within(activeRow).getByRole('button', { name: 'links.actions.more' }).getAttribute('aria-expanded')).toBe('true')
    expect(within(activeRow).getAllByRole('menuitem').map(item => item.textContent)).toEqual(['links.actions.open', 'links.actions.configure', 'linkNote.action', 'links.actions.qrCode', 'links.actions.disable', 'links.actions.delete'])
    await fireEvent.click(within(activeRow).getByRole('menuitem', { name: 'links.actions.qrCode' }))
    expect(screen.getByTestId('short-link-qr-dialog-stub').textContent).toContain('https://go.example.com/abc123')
    await fireEvent.click(screen.getByLabelText('short-link-qr-close'))
    expect(screen.queryByTestId('short-link-qr-dialog-stub')).toBeNull()
    await fireEvent.click(within(activeRow).getByRole('button', { name: 'links.actions.more' }))
    await fireEvent.click(within(activeRow).getByRole('menuitem', { name: 'links.actions.disable' }))
    await fireEvent.click(within(disabledRow).getByRole('button', { name: 'links.actions.more' }))
    expect(within(activeRow).getByRole('button', { name: 'links.actions.more' }).getAttribute('aria-expanded')).toBe('false')
    await fireEvent.click(within(disabledRow).getByRole('menuitem', { name: 'links.actions.enable' }))
    await fireEvent.click(within(activeRow).getByRole('button', { name: 'links.actions.copy' }))
    await fireEvent.click(within(activeRow).getByRole('button', { name: 'links.actions.more' }))
    await fireEvent.click(within(activeRow).getByRole('menuitem', { name: 'links.actions.delete' }))
    expect(screen.getByLabelText('filter.status')).toBeTruthy()
    expect(listShortLinks).toHaveBeenCalledWith({ page: 1, pageSize: 20, status: '', q: '', tag: '' })
    expect(update).toHaveBeenCalledWith({ id: 'link-id', status: 'disabled' })
    expect(update).toHaveBeenCalledWith({ id: 'link-disabled', status: 'active' })
    expect(update).toHaveBeenCalledWith('link-id')
    expect(updateShortLink).not.toHaveBeenCalled()
    expect(window.navigator.clipboard.writeText).toHaveBeenCalledWith('https://go.example.com/abc123')
  })

  it('updates own link settings through the personal endpoint and invalidates the personal list', async () => {
    const update = createDeferred<unknown>()
    vi.mocked(updateShortLink).mockReturnValueOnce(update.promise as never)
    setQueryResults(
      {
        data: ref({
          items: [{
            id: 'link-id',
            url: 'https://go.example.com/abc123',
            slug: 'abc123',
            targetUrl: 'https://example.com/original',
            status: 'active',
            ...defaultShortLinkAccessConfig,
            redirectMode: 'direct',
            intermediateDelaySeconds: 5,
            expiresAt: '2026-08-10T00:00:00Z',
            expired: false,
            createdAt: '2026-08-01T00:00:00Z',
          }],
        }),
      },
      {
        data: ref({ user: { permissions: ['short_link:use_intermediate', 'short_link:set_expiration'] } }),
      },
    )
    const view = mount(MyLinksPage)
    const row = screen.getByTestId('console-link-row')
    await fireEvent.click(within(row).getByRole('button', { name: 'links.actions.more' }))
    await fireEvent.click(within(row).getByRole('menuitem', { name: 'links.actions.configure' }))
    await fireEvent.update(screen.getByLabelText('shortLinkSettings.targetUrl'), 'https://example.com/updated')
    await fireEvent.click(screen.getByLabelText('shortLinkSettings.expirationEnabled'))
    await fireEvent.click(screen.getByRole('button', { name: 'shortLinkSettings.save' }))

    expect(updateShortLink).toHaveBeenCalledWith({
      id: 'link-id',
      targetUrl: 'https://example.com/updated',
      redirectMode: 'direct',
      expiration: { mode: 'never' },
    })
    expect((screen.getByRole('button', { name: 'shortLinkSettings.save' }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByText('shortLinkSettings.title')).toBeTruthy()
    expect(state.queryClient.invalidateQueries).not.toHaveBeenCalled()

    update.resolve({ shortLink: { id: 'link-id' } })
    await vi.waitFor(() => {
      expect(state.queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: ['short-link'] })
      expect(screen.queryByText('shortLinkSettings.title')).toBeNull()
    })
    view.unmount()
  })

  it('renders password protection state and invalidates personal links after a successful status update', async () => {
    setQueryResult({
      data: ref({
        items: [
          {
            id: 'link-id',
            url: 'https://go.example.com/abc123',
            slug: 'abc123',
            targetUrl: 'https://example.com',
            status: 'active',
            ...defaultShortLinkAccessConfig,
            passwordEnabled: true,
            createdAt: '2026-08-01T00:00:00Z',
          },
          {
            id: 'link-unprotected',
            url: 'https://go.example.com/public',
            slug: 'public',
            targetUrl: 'https://example.com/public',
            status: 'active',
            ...defaultShortLinkAccessConfig,
            createdAt: '2026-08-01T00:00:00Z',
          },
        ],
      }),
    })
    mount(MyLinksPage)

    const [protectedRow, unprotectedRow] = screen.getAllByTestId('console-link-row')
    expect(within(protectedRow!).getByText('links.passwordProtected')).toBeTruthy()
    expect(within(unprotectedRow!).queryByText('links.passwordProtected')).toBeNull()
    await fireEvent.click(within(protectedRow!).getByRole('button', { name: 'links.actions.more' }))
    await fireEvent.click(within(protectedRow!).getByRole('menuitem', { name: 'links.actions.disable' }))

    expect(updateShortLink).toHaveBeenCalledWith({ id: 'link-id', status: 'disabled' })
    expect(state.queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: ['short-link'] })
  })

  it('keeps personal settings errors in the dialog and closes them from cancel', async () => {
    const update = createDeferred<unknown>()
    const retry = createDeferred<unknown>()
    vi.mocked(updateShortLink)
      .mockReturnValueOnce(update.promise as never)
      .mockReturnValueOnce(retry.promise as never)
    setQueryResults(
      {
        data: ref({
          items: [{
            id: 'link-id',
            url: 'https://go.example.com/abc123',
            slug: 'abc123',
            targetUrl: 'https://example.com/original',
            status: 'active',
            ...defaultShortLinkAccessConfig,
            createdAt: '2026-08-01T00:00:00Z',
          }],
        }),
      },
      {
        data: ref({ user: { permissions: ['short_link:use_intermediate', 'short_link:set_expiration'] } }),
      },
    )
    mount(MyLinksPage)
    const row = screen.getByTestId('console-link-row')

    await fireEvent.click(within(row).getByRole('button', { name: 'links.actions.more' }))
    await fireEvent.click(within(row).getByRole('menuitem', { name: 'links.actions.configure' }))
    await fireEvent.update(screen.getByLabelText('shortLinkSettings.targetUrl'), 'https://example.com/failed')
    await fireEvent.click(screen.getByRole('button', { name: 'shortLinkSettings.save' }))

    update.reject(new Error('personal settings failed'))
    await vi.waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('links.settingsSaveFailed')
      expect(screen.getByText('shortLinkSettings.title')).toBeTruthy()
      expect(state.queryClient.invalidateQueries).not.toHaveBeenCalled()
    })

    await fireEvent.click(screen.getByRole('button', { name: 'shortLinkSettings.save' }))
    retry.reject({ code: 200103 })
    await vi.waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('links.settingsSaveFailed')
      expect(screen.getByText('shortLinkSettings.title')).toBeTruthy()
    })

    await fireEvent.click(screen.getByRole('button', { name: 'shortLinkSettings.cancel' }))
    expect(screen.queryByText('shortLinkSettings.title')).toBeNull()
  })

  it('scopes own link updating state to the active row', async () => {
    setQueryResult({
      data: ref({
        items: [
          { id: 'link-id', url: 'https://go.example.com/abc123', slug: 'abc123', targetUrl: 'https://example.com', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-08-01T00:00:00Z' },
          { id: 'link-other', url: 'https://go.example.com/def456', slug: 'def456', targetUrl: 'https://example.org', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-08-01T00:00:00Z' },
        ],
      }),
    })
    setMutationResult({
      isPending: ref(true),
      variables: ref({ id: 'link-id', status: 'disabled' }),
    })
    mount(MyLinksPage)

    const rows = screen.getAllByTestId('console-link-row')
    const activeRow = rows.find((row) => within(row).queryByText('https://go.example.com/abc123'))
    const otherRow = rows.find((row) => within(row).queryByText('https://go.example.com/def456'))
    if (!activeRow || !otherRow) {
      throw new Error('expected short link rows')
    }

    await fireEvent.click(within(activeRow).getByRole('button', { name: 'links.actions.more' }))
    expect(within(activeRow).getByRole('menuitem', { name: 'links.actions.disable' }).getAttribute('aria-disabled')).toBe('true')

    await fireEvent.click(within(otherRow).getByRole('button', { name: 'links.actions.more' }))
    expect(within(otherRow).getByRole('menuitem', { name: 'links.actions.disable' }).getAttribute('aria-disabled')).toBe('false')
  })

  it('scopes own link deleting state to the active row', async () => {
    setQueryResult({
      data: ref({
        items: [
          { id: 'link-id', url: 'https://go.example.com/abc123', slug: 'abc123', targetUrl: 'https://example.com', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-08-01T00:00:00Z' },
          { id: 'link-other', url: 'https://go.example.com/def456', slug: 'def456', targetUrl: 'https://example.org', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-08-01T00:00:00Z' },
        ],
      }),
    })
    setMutationResult({
      isPending: ref(true),
      variables: ref('link-id'),
    })
    mount(MyLinksPage)

    const rows = screen.getAllByTestId('console-link-row')
    const activeRow = rows.find((row) => within(row).queryByText('https://go.example.com/abc123'))
    const otherRow = rows.find((row) => within(row).queryByText('https://go.example.com/def456'))
    if (!activeRow || !otherRow) {
      throw new Error('expected short link rows')
    }

    await fireEvent.click(within(activeRow).getByRole('button', { name: 'links.actions.more' }))
    expect(within(activeRow).getByRole('menuitem', { name: 'links.actions.delete' }).getAttribute('aria-disabled')).toBe('true')

    await fireEvent.click(within(otherRow).getByRole('button', { name: 'links.actions.more' }))
    expect(within(otherRow).getByRole('menuitem', { name: 'links.actions.delete' }).getAttribute('aria-disabled')).toBe('false')
  })

  it('toggles link and user action panels closed on repeated clicks', async () => {
    setMutationResult({ mutate: vi.fn() })
    setQueryResult({
      data: ref({
        items: [{ id: 'link-id', url: 'https://go.example.com/abc123', slug: 'abc123', targetUrl: 'https://example.com', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-08-01T00:00:00Z' }],
      }),
    })
    const links = mount(MyLinksPage)
    const linkRow = screen.getByTestId('console-link-row')
    await fireEvent.click(within(linkRow).getByRole('button', { name: 'links.actions.more' }))
    const deleteButton = within(linkRow).getByRole('menuitem', { name: 'links.actions.delete' })
    expect(deleteButton).toBeTruthy()
    await fireEvent.click(within(linkRow).getByRole('button', { name: 'links.actions.more' }))
    expect(within(linkRow).queryByRole('menuitem', { name: 'links.actions.delete' })).toBeNull()
    links.unmount()

    setQueryResult({
      data: ref({
        meta: { total: 1 },
        items: [
          {
            id: 'user-id',
            username: 'alice',
            nickname: 'Alice',
            group: 'user',
            status: 'active',
            builtin: false,
            createdAt: '2026-06-08T00:00:00Z',
            updatedAt: '2026-06-08T00:00:00Z',
          },
        ],
      }),
    })
    mount(AdminUsersPage)
    const editButton = screen.getByRole('button', { name: 'adminUsers.actions.edit' })
    const moreButton = screen.getByRole('button', { name: 'adminUsers.actions.more' })
    expect(editButton.getAttribute('aria-haspopup')).toBeNull()
    expect(editButton.getAttribute('aria-expanded')).toBe('false')
    expect(moreButton.getAttribute('aria-haspopup')).toBeNull()
    expect(moreButton.getAttribute('aria-expanded')).toBe('false')
    await fireEvent.click(editButton)
    expect(editButton.getAttribute('aria-expanded')).toBe('true')
    expect(document.getElementById(editButton.getAttribute('aria-controls') ?? '')).toBeTruthy()
    expect(moreButton.getAttribute('aria-expanded')).toBe('false')
    expect(screen.getByTestId('console-user-edit-panel')).toBeTruthy()
    await fireEvent.click(editButton)
    expect(editButton.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByTestId('console-user-edit-panel')).toBeNull()
    await fireEvent.click(editButton)
    await fireEvent.click(moreButton)
    expect(editButton.getAttribute('aria-expanded')).toBe('false')
    expect(moreButton.getAttribute('aria-expanded')).toBe('true')
    expect(document.getElementById(moreButton.getAttribute('aria-controls') ?? '')).toBeTruthy()
    expect(screen.queryByTestId('console-user-edit-panel')).toBeNull()
    expect(screen.getByTestId('console-user-actions')).toBeTruthy()
    await fireEvent.click(moreButton)
    expect(moreButton.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByTestId('console-user-actions')).toBeNull()
  })

  it('queries own links with status filter state', async () => {
    setQueryResult({ data: ref({ items: [] }) })
    mount(MyLinksPage)

    await fireEvent.update(screen.getByLabelText('filter.status'), 'disabled')
    const queryKey = state.queryKeys[0]
    state.queryFns[0]?.()

    expect(isRef(queryKey) ? queryKey.value : queryKey).toEqual(['short-link', 'disabled', '', '', 'test-account', 1, expect.any(Number), '', 1, '', 20])
    expect(listShortLinks).toHaveBeenCalledWith({ page: 1, pageSize: 20, status: 'disabled', q: '', tag: '' })
  })

  it.each([
    ['own', MyLinksPage, listShortLinks, 'short-link'],
    ['admin', AdminLinksPage, listAdminShortLinks, 'admin-short-link'],
  ] as const)('debounces %s keyword and exact tag filters, rejecting invalid input before querying', async (_name, component, load, key) => {
    vi.useFakeTimers()
    setQueryResult({ data: ref({ meta: { total: 0 }, items: [] }) })
    const view = mount(component)
    const keyword = screen.getByLabelText('filter.keyword')
    const tag = screen.getByLabelText('filter.tag')
    await fireEvent.update(keyword, 'discarded')
    await fireEvent.update(keyword, ' %_文档\\ ')
    await fireEvent.update(tag, '\u0085Release 计划\u3000')
    await vi.advanceTimersByTimeAsync(499)
    state.queryFns[0]?.()
    expect(load).toHaveBeenLastCalledWith({ page: 1, pageSize: 20, status: '', q: '', tag: '' })
    await vi.advanceTimersByTimeAsync(1)
    state.queryFns[0]?.()
    expect(load).toHaveBeenLastCalledWith({ page: 1, pageSize: 20, status: '', q: '%_文档\\', tag: 'Release 计划' })
    const queryKey = state.queryKeys[0]
    expect(isRef(queryKey) ? queryKey.value : queryKey).toEqual([key, '', '%_文档\\', 'Release 计划', 'test-account', 1, expect.any(Number), '', 1, '', 20])
    await fireEvent.update(keyword, '😀'.repeat(201))
    await fireEvent.update(tag, 'bad\u0000tag')
    expect(screen.getByText('linkMetadata.keywordInvalid')).toBeTruthy()
    expect(screen.getByText('linkMetadata.tagFilterInvalid')).toBeTruthy()
    await vi.advanceTimersByTimeAsync(500)
    state.queryFns[0]?.()
    expect(load).toHaveBeenLastCalledWith({ page: 1, pageSize: 20, status: '', q: '%_文档\\', tag: 'Release 计划' })
    await fireEvent.update(keyword, '')
    await fireEvent.update(tag, '')
    await vi.advanceTimersByTimeAsync(500)
    state.queryFns[0]?.()
    expect(load).toHaveBeenLastCalledWith({ page: 1, pageSize: 20, status: '', q: '', tag: '' })
    await fireEvent.update(tag, 'pending')
    view.unmount()
    await vi.runAllTimersAsync()
  })

  it('renders admin links states and row actions', async () => {
    setQueryResult({
      data: ref({
        meta: { total: 1 },
        items: [
          {
            id: 'link-id',
            url: 'https://go.example.com/abc123',
            slug: 'abc123',
            targetUrl: 'https://example.com',
            status: 'disabled',
            ...defaultShortLinkAccessConfig,
            redirectMode: 'direct',
            intermediateDelaySeconds: 5,
            expiresAt: 'invalid-date',
            expired: false,
            owner: { id: 'owner-id', username: 'alice', nickname: '' },
          },
          {
            id: 'link-active',
            url: 'https://go.example.com/active',
            slug: 'active',
            targetUrl: 'https://example.net',
            status: 'active',
            ...defaultShortLinkAccessConfig,
            redirectMode: 'intermediate',
            intermediateDelaySeconds: 6,
            expiresAt: '2026-08-12T00:00:00Z',
            expired: false,
            owner: { id: 'owner-2', username: 'bob', nickname: 'Bobby' },
          },
        ],
      }),
    })
    const mutate = vi.fn()
    setMutationResult({ mutate })
    mount(AdminLinksPage)

    expect(screen.getByTestId('console-page-admin-links')).toBeTruthy()
    expect(screen.queryByText('pageMeta.adminEyebrow')).toBeNull()
    expect(screen.getByTestId('console-data-panel')).toBeTruthy()
    expect(screen.getByTestId('console-link-list')).toBeTruthy()
    expect(screen.getByText('adminLinks.total')).toBeTruthy()
    expect(screen.getAllByText('owner-id').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Bobby').length).toBeGreaterThan(0)
    const rows = screen.getAllByTestId('console-link-row')
    const disabledRow = rows.find((row) => within(row).queryByText('https://go.example.com/abc123'))
    const activeRow = rows.find((row) => within(row).queryByText('https://go.example.com/active'))
    if (!disabledRow || !activeRow) {
      throw new Error('expected admin short link rows')
    }
    expect(within(disabledRow).getByText('links.neverExpires')).toBeTruthy()

    await fireEvent.click(within(disabledRow).getByRole('button', { name: 'links.actions.more' }))
    expect(within(disabledRow).getAllByRole('menuitem').map(item => item.textContent)).toEqual(['links.actions.open', 'links.actions.configure', 'linkNote.action', 'transfer.action', 'links.actions.qrCode', 'links.actions.enable', 'links.actions.delete'])
    await fireEvent.click(within(disabledRow).getByRole('menuitem', { name: 'links.actions.qrCode' }))
    expect(screen.getByTestId('short-link-qr-dialog-stub').textContent).toContain('https://go.example.com/abc123')
    await fireEvent.click(screen.getByLabelText('short-link-qr-close'))
    await fireEvent.click(within(disabledRow).getByRole('button', { name: 'links.actions.more' }))
    await fireEvent.click(within(disabledRow).getByRole('menuitem', { name: 'links.actions.enable' }))
    await fireEvent.click(within(activeRow).getByRole('button', { name: 'links.actions.more' }))
    await fireEvent.click(within(activeRow).getByRole('menuitem', { name: 'links.actions.disable' }))
    await fireEvent.click(within(disabledRow).getByRole('button', { name: 'links.actions.copy' }))
    await fireEvent.click(within(disabledRow).getByRole('button', { name: 'links.actions.more' }))
    await fireEvent.click(within(disabledRow).getByRole('menuitem', { name: 'links.actions.delete' }))
    expect(screen.getByLabelText('filter.status')).toBeTruthy()
    expect(screen.getByLabelText('filter.keyword')).toBeTruthy()
    expect(listAdminShortLinks).toHaveBeenCalledWith({ page: 1, pageSize: 20, status: '', q: '', tag: '' })
    expect(mutate).toHaveBeenCalledWith({ id: 'link-id', status: 'active' })
    expect(mutate).toHaveBeenCalledWith({ id: 'link-active', status: 'disabled' })
    expect(mutate).toHaveBeenCalledWith('link-id')
  })

  it('updates admin link settings through the administrator endpoint and invalidates the admin list', async () => {
    const update = createDeferred<unknown>()
    vi.mocked(updateAdminShortLink).mockReturnValueOnce(update.promise as never)
    setQueryResults(
      {
        data: ref({
          meta: { total: 1 },
          items: [{
            id: 'link-id',
            url: 'https://go.example.com/abc123',
            slug: 'abc123',
            targetUrl: 'https://example.com/original',
            status: 'active',
            ...defaultShortLinkAccessConfig,
            redirectMode: 'direct',
            intermediateDelaySeconds: 5,
            expiresAt: null,
            expired: false,
            createdAt: '2026-08-01T00:00:00Z',
            owner: { id: 'owner-id', username: 'alice', nickname: '' },
          }],
        }),
      },
      {
        data: ref({ user: { permissions: ['short_link:use_intermediate', 'short_link:set_expiration'] } }),
      },
    )
    const view = mount(AdminLinksPage)
    const row = screen.getByTestId('console-link-row')

    await fireEvent.click(within(row).getByRole('button', { name: 'links.actions.more' }))
    await fireEvent.click(within(row).getByRole('menuitem', { name: 'links.actions.configure' }))
    await fireEvent.update(screen.getByLabelText('shortLinkSettings.targetUrl'), 'https://example.com/admin-updated')
    await fireEvent.click(screen.getByRole('button', { name: 'shortLinkSettings.save' }))

    expect(updateAdminShortLink).toHaveBeenCalledWith({
      id: 'link-id',
      targetUrl: 'https://example.com/admin-updated',
      redirectMode: 'direct',
      expiration: { mode: 'never' },
    })
    expect((screen.getByRole('button', { name: 'shortLinkSettings.save' }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByText('shortLinkSettings.title')).toBeTruthy()
    expect(state.queryClient.invalidateQueries).not.toHaveBeenCalled()

    update.resolve({ shortLink: { id: 'link-id' } })
    await vi.waitFor(() => {
      expect(state.queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: ['admin-short-link'] })
      expect(screen.queryByText('shortLinkSettings.title')).toBeNull()
    })
    view.unmount()
  })

  it('invalidates admin links after a successful status update', async () => {
    setQueryResult({
      data: ref({
        meta: { total: 1 },
        items: [{
          id: 'link-id',
          url: 'https://go.example.com/abc123',
          slug: 'abc123',
          targetUrl: 'https://example.com',
          status: 'active',
          ...defaultShortLinkAccessConfig,
          createdAt: '2026-08-01T00:00:00Z',
          owner: { id: 'owner-id', username: 'alice', nickname: '' },
        }],
      }),
    })
    mount(AdminLinksPage)

    const row = screen.getByTestId('console-link-row')
    await fireEvent.click(within(row).getByRole('button', { name: 'links.actions.more' }))
    await fireEvent.click(within(row).getByRole('menuitem', { name: 'links.actions.disable' }))

    expect(updateAdminShortLink).toHaveBeenCalledWith({ id: 'link-id', status: 'disabled' })
    expect(state.queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: ['admin-short-link'] })
  })

  it('keeps administrator settings errors in the dialog and closes them from cancel', async () => {
    const update = createDeferred<unknown>()
    const retry = createDeferred<unknown>()
    vi.mocked(updateAdminShortLink)
      .mockReturnValueOnce(update.promise as never)
      .mockReturnValueOnce(retry.promise as never)
    setQueryResults(
      {
        data: ref({
          meta: { total: 1 },
          items: [{
            id: 'link-id',
            url: 'https://go.example.com/abc123',
            slug: 'abc123',
            targetUrl: 'https://example.com/original',
            status: 'active',
            ...defaultShortLinkAccessConfig,
            createdAt: '2026-08-01T00:00:00Z',
            owner: { id: 'owner-id', username: 'alice', nickname: '' },
          }],
        }),
      },
      {
        data: ref({ user: { permissions: ['short_link:use_intermediate', 'short_link:set_expiration'] } }),
      },
    )
    mount(AdminLinksPage)
    const row = screen.getByTestId('console-link-row')

    await fireEvent.click(within(row).getByRole('button', { name: 'links.actions.more' }))
    await fireEvent.click(within(row).getByRole('menuitem', { name: 'links.actions.configure' }))
    await fireEvent.update(screen.getByLabelText('shortLinkSettings.targetUrl'), 'https://example.com/failed')
    await fireEvent.click(screen.getByRole('button', { name: 'shortLinkSettings.save' }))

    update.reject({ code: 200103 })
    await vi.waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('links.settingsSaveFailed')
      expect(screen.getByText('shortLinkSettings.title')).toBeTruthy()
      expect(state.queryClient.invalidateQueries).not.toHaveBeenCalled()
    })

    await fireEvent.click(screen.getByRole('button', { name: 'shortLinkSettings.save' }))
    retry.reject(new Error('administrator settings failed'))
    await vi.waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('links.settingsSaveFailed')
      expect(screen.getByText('shortLinkSettings.title')).toBeTruthy()
    })

    await fireEvent.click(screen.getByRole('button', { name: 'shortLinkSettings.cancel' }))
    expect(screen.queryByText('shortLinkSettings.title')).toBeNull()
  })

  it('scopes admin link deleting state to the active row', async () => {
    setQueryResult({
      data: ref({
        meta: { total: 2 },
        items: [
          { id: 'link-id', url: 'https://go.example.com/abc123', slug: 'abc123', targetUrl: 'https://example.com', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-08-01T00:00:00Z', owner: { id: 'owner-id', username: 'alice', nickname: '' } },
          { id: 'link-other', url: 'https://go.example.com/def456', slug: 'def456', targetUrl: 'https://example.org', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-08-01T00:00:00Z', owner: { id: 'owner-2', username: 'bob', nickname: '' } },
        ],
      }),
    })
    setMutationResult({
      isPending: ref(true),
      variables: ref('link-id'),
    })
    mount(AdminLinksPage)

    const rows = screen.getAllByTestId('console-link-row')
    const activeRow = rows.find((row) => within(row).queryByText('https://go.example.com/abc123'))
    const otherRow = rows.find((row) => within(row).queryByText('https://go.example.com/def456'))
    if (!activeRow || !otherRow) {
      throw new Error('expected admin short link rows')
    }

    await fireEvent.click(within(activeRow).getByRole('button', { name: 'links.actions.more' }))
    expect(within(activeRow).getByRole('menuitem', { name: 'links.actions.delete' }).getAttribute('aria-disabled')).toBe('true')

    await fireEvent.click(within(otherRow).getByRole('button', { name: 'links.actions.more' }))
    expect(within(otherRow).getByRole('menuitem', { name: 'links.actions.delete' }).getAttribute('aria-disabled')).toBe('false')
  })

  it('does not mark admin link rows as deleting for non-delete mutation variables', async () => {
    setQueryResult({
      data: ref({
        meta: { total: 1 },
        items: [
          { id: 'link-id', url: 'https://go.example.com/abc123', slug: 'abc123', targetUrl: 'https://example.com', status: 'active', ...defaultShortLinkAccessConfig, createdAt: '2026-08-01T00:00:00Z', owner: { id: 'owner-id', username: 'alice', nickname: '' } },
        ],
      }),
    })
    setMutationResult({
      isPending: ref(true),
      variables: ref({ id: 'link-id', status: 'disabled' }),
    })
    mount(AdminLinksPage)

    const row = screen.getByTestId('console-link-row')
    await fireEvent.click(within(row).getByRole('button', { name: 'links.actions.more' }))

    expect(within(row).getByRole('menuitem', { name: 'links.actions.delete' }).getAttribute('aria-disabled')).toBe('false')
  })

  it('queries admin links with filter state', async () => {
    vi.useFakeTimers()
    setQueryResult({ data: ref({ meta: { total: 0 }, items: [] }) })
    mount(AdminLinksPage)

    await fireEvent.update(screen.getByLabelText('filter.status'), 'active')
    await fireEvent.update(screen.getByLabelText('filter.keyword'), 'alice')
    vi.advanceTimersByTime(500)
    const queryKey = state.queryKeys[0]
    state.queryFns[0]?.()

    expect(isRef(queryKey) ? queryKey.value : queryKey).toEqual(['admin-short-link', 'active', 'alice', '', 'test-account', 1, expect.any(Number), '', 1, '', 20])
    expect(listAdminShortLinks).toHaveBeenCalledWith({ page: 1, pageSize: 20, status: 'active', q: 'alice', tag: '' })
  })

  it('renders admin links error, loading, and empty states', () => {
    setQueryResult({ isError: ref(true) })
    const error = mount(AdminLinksPage)
    expect(screen.getByText('adminLinks.loadFailed')).toBeTruthy()
    expect(screen.queryByText('links.emptyTitle')).toBeNull()
    error.unmount()

    setQueryResult({ isPending: ref(true) })
    const pending = mount(AdminLinksPage)
    expect(screen.getByRole('progressbar')).toBeTruthy()
    pending.unmount()

    setQueryResult({ data: ref({ meta: { total: 0 }, items: [] }) })
    const empty = mount(AdminLinksPage)
    expect(screen.getByText('links.emptyTitle')).toBeTruthy()
    expect(screen.getByText('adminLinks.emptyDescription')).toBeTruthy()
    expect(screen.getByText('adminLinks.total')).toBeTruthy()
    expect(empty.container.querySelector('.console-page__empty')).toBeTruthy()
    expect(empty.container.querySelector('.console-page__empty-mark')).toBeNull()
    empty.unmount()

    setQueryResult({ data: ref(undefined) })
    mount(AdminLinksPage)
    expect(screen.getByText('links.emptyTitle')).toBeTruthy()
  })

  it('renders setup form error and successful initialized state', async () => {
    setQueryResult({ data: ref({ initialized: false }) })
    setMutationResult({
      error: ref(new Error('setup failed')),
      isError: ref(true),
    })
    mount(SetupPage)

    expect(screen.getByText('setup.failed')).toBeTruthy()
    expect(screen.getByTestId('setup-wizard')).toBeTruthy()
    await fireEvent.update(screen.getByLabelText('setup.adminUsername'), 'admin')
    await fireEvent.update(screen.getByLabelText('setup.adminPassword'), 'password123')
    await fireEvent.update(screen.getByLabelText('setup.adminNickname'), 'Admin')
    await fireEvent.click(screen.getByText('setup.submit'))

    expect(screen.getByText('setup.initialized')).toBeTruthy()
    expect(state.queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: ['system', 'public-config'] })
  })

  it('renders fallback error messages', () => {
    setQueryResult({ data: ref({ local: { enabled: true }, oidc: [] }) })
    setMutationResult({
      error: ref({}),
      isError: ref(true),
      mutate: vi.fn(),
    })
    const login = mount(LoginPage)
    expect(screen.getByTestId('auth-error-toast')).toBeTruthy()
    expect(screen.getByText('auth.loginFailed')).toBeTruthy()
    login.unmount()

    setQueryResult({ data: ref({ initialized: false }) })
    setMutationResult({
      error: ref({}),
      isError: ref(true),
      mutate: vi.fn(),
    })
    mount(SetupPage)
    expect(screen.getByText('setup.failed')).toBeTruthy()
  })

  it('submits create user form and shows created username', async () => {
    setMutationResult()
    mount(CreateUserPage)

    expect(screen.getByTestId('console-page-create-user')).toBeTruthy()
    expect(screen.getByTestId('console-form-panel')).toBeTruthy()
    expect(screen.getAllByTestId('console-form-group')).toHaveLength(2)
    expect(screen.getByText('createUser.title')).toBeTruthy()
    expect(screen.queryByText('pageMeta.createUserEyebrow')).toBeNull()
    expect(screen.queryByText('createUser.mark')).toBeNull()
    await fireEvent.update(screen.getByLabelText('createUser.username'), 'alice')
    await fireEvent.update(screen.getByLabelText('createUser.password'), 'password123')
    await fireEvent.update(screen.getByLabelText('createUser.nickname'), 'Alice')
    await fireEvent.update(screen.getByLabelText('createUser.group'), 'admin')
    await fireEvent.update(screen.getByLabelText('createUser.status'), 'disabled')
    await fireEvent.click(screen.getByText('createUser.submit'))

    expect(screen.getByText('feedback.created · alice')).toBeTruthy()
    expect((screen.getByLabelText('createUser.username') as HTMLInputElement).value).toBe('')
    expect((screen.getByLabelText('createUser.password') as HTMLInputElement).value).toBe('')
    expect((screen.getByLabelText('createUser.nickname') as HTMLInputElement).value).toBe('')
    expect((screen.getByLabelText('createUser.group') as HTMLSelectElement).value).toBe('user')
    expect((screen.getByLabelText('createUser.status') as HTMLSelectElement).value).toBe('active')
  })

  it('renders admin users list and submits user actions', async () => {
    setQueryResult({
      data: ref({
        meta: { total: 2 },
        items: [
          {
            id: 'user-id',
            username: 'alice',
            nickname: 'Alice',
            group: 'user',
            status: 'active',
            builtin: false,
            createdAt: '2026-06-08T00:00:00Z',
            updatedAt: '2026-06-08T00:00:00Z',
          },
          {
            id: 'guest-id',
            username: 'guest',
            nickname: 'Guest',
            group: 'guest',
            status: 'active',
            builtin: true,
            createdAt: '2026-06-08T00:00:00Z',
            updatedAt: '2026-06-08T00:00:00Z',
          },
          {
            id: 'legacy-id',
            username: 'legacy',
            nickname: 'Legacy',
            group: 'user',
            status: 'active',
            builtin: true,
            createdAt: 'legacy-date',
            updatedAt: 'legacy-date',
          },
        ],
      }),
    })
    const mutate = vi.fn()
    setMutationResult({ mutate })
    mount(AdminUsersPage)

    expect(screen.getByTestId('console-page-admin-users')).toBeTruthy()
    const table = screen.getByRole('table')
    for (const header of ['username', 'group', 'status', 'createdAt', 'actions']) {
      expect(within(table).getByRole('columnheader', { name: `adminUsers.headers.${header}` })).toBeTruthy()
    }
    expect(screen.queryByText('pageMeta.identityEyebrow')).toBeNull()
    expect(screen.getByTestId('console-data-panel')).toBeTruthy()
    expect(screen.getAllByTestId('console-user-row')).toHaveLength(3)
    expect(screen.getAllByTestId('console-user-row').every((row) => row.tagName === 'TR')).toBe(true)
    expect(screen.getAllByTestId('console-user-summary-actions')).toHaveLength(3)
    expect(screen.getByText('adminUsers.total')).toBeTruthy()
    expect(screen.getByText('alice')).toBeTruthy()
    expect(screen.getAllByText('adminUsers.type.builtin').length).toBeGreaterThan(0)
    expect(screen.getAllByText('2026年6月8日').length).toBeGreaterThan(0)
    expect(screen.queryByText(/2026-06-08T00:00:00Z/)).toBeNull()
    expect(screen.getByText('legacy-date')).toBeTruthy()
    expect(screen.queryByLabelText('adminUsers.labels.nickname')).toBeNull()

    expect(screen.getByText('adminUsers.paginationNotice')).toBeTruthy()

    await fireEvent.click(screen.getAllByRole('button', { name: 'adminUsers.actions.more' })[0])
    await fireEvent.click(screen.getAllByText('adminUsers.actions.disable')[0])
    await vi.waitFor(() => expect(screen.getAllByRole('button', { name: 'adminUsers.actions.edit' })[0]).toHaveProperty('disabled', false))
    await fireEvent.click(screen.getAllByRole('button', { name: 'adminUsers.actions.edit' })[0])
    await fireEvent.update(screen.getAllByLabelText('adminUsers.labels.nickname')[0], 'Alice Renamed')
    await fireEvent.click(screen.getAllByText('adminUsers.saveNickname')[0])
    await vi.waitFor(() => expect(screen.getAllByRole('button', { name: 'adminUsers.actions.more' })[0]).toHaveProperty('disabled', false))
    await fireEvent.click(screen.getAllByRole('button', { name: 'adminUsers.actions.more' })[0])
    const replacementPassword = '  特殊"\\$<>&密码  '
    await fireEvent.update(screen.getAllByLabelText('adminUsers.labels.newPassword')[0], replacementPassword)
    await fireEvent.click(screen.getAllByText('adminUsers.resetPassword')[0])

    expect(updateUser).toHaveBeenCalledWith({ id: 'user-id', nickname: 'Alice', status: 'disabled' })
    expect(updateUser).toHaveBeenCalledWith({ id: 'user-id', nickname: 'Alice Renamed', status: 'active' })
    expect(resetUserPassword).toHaveBeenCalledWith({ id: 'user-id', password: replacementPassword })
  })

  it('requires an explicit list read after a successful status update', async () => {
    setQueryResult({
      data: ref({
        meta: { total: 1 },
        items: [{
          id: 'user-id',
          username: 'alice',
          nickname: 'Alice',
          group: 'user',
          status: 'active',
          builtin: false,
          createdAt: '2026-06-08T00:00:00Z',
          updatedAt: '2026-06-08T00:00:00Z',
        }],
      }),
    })
    mount(AdminUsersPage)

    await fireEvent.click(screen.getByRole('button', { name: 'adminUsers.actions.more' }))
    await fireEvent.click(screen.getByText('adminUsers.actions.disable'))

    expect(updateUser).toHaveBeenCalledWith({ id: 'user-id', nickname: 'Alice', status: 'disabled' })
    expect((state.queryResult as { refetch: unknown }).refetch).toHaveBeenCalledWith({ throwOnError: true })
  })

  it('formats admin user dates with local date components', () => {
    setQueryResult({
      data: ref({
        meta: { total: 1 },
        items: [
          {
            id: 'user-id',
            username: 'alice',
            nickname: 'Alice',
            group: 'user',
            status: 'active',
            builtin: false,
            createdAt: '2026-06-07T23:30:00Z',
            updatedAt: '2026-06-07T23:30:00Z',
          },
        ],
      }),
    })

    mount(AdminUsersPage)

    const expected = new Date('2026-06-07T23:30:00Z')
    const localDate = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium' }).format(expected)
    expect(screen.getByText(localDate)).toBeTruthy()
    expect(screen.queryByText('2026-06-07T23:30:00Z')).toBeNull()
  })

  it('renders admin user avatar text with shared Unicode-safe initials', () => {
    setQueryResult({
      data: ref({
        meta: { total: 1 },
        items: [
          {
            id: 'user-id',
            username: '  😀alice',
            nickname: '',
            group: 'user',
            status: 'active',
            builtin: false,
            createdAt: '2026-06-08T00:00:00Z',
            updatedAt: '2026-06-08T00:00:00Z',
          },
        ],
      }),
    })

    const { container } = mount(AdminUsersPage)

    expect(container.querySelector('.user-table__avatar')?.textContent).toBe('😀')
  })

  it('locks competing rows while a user profile request is actually pending', async () => {
    setQueryResult({
      data: ref({
        meta: { total: 2 },
        items: [
          {
            id: 'user-id',
            username: 'alice',
            nickname: 'Alice',
            group: 'user',
            status: 'active',
            builtin: false,
            createdAt: '2026-06-08T00:00:00Z',
            updatedAt: '2026-06-08T00:00:00Z',
          },
          {
            id: 'other-id',
            username: 'bob',
            nickname: 'Bob',
            group: 'user',
            status: 'active',
            builtin: false,
            createdAt: '2026-06-08T00:00:00Z',
            updatedAt: '2026-06-08T00:00:00Z',
          },
        ],
      }),
    })
    const pending = createDeferred<never>()
    vi.mocked(updateUser).mockReturnValueOnce(pending.promise)

    mount(AdminUsersPage)

    const rows = screen.getAllByTestId('console-user-row')
    const aliceRow = rows.find((row) => within(row).queryByText('alice'))
    const bobRow = rows.find((row) => within(row).queryByText('bob'))
    if (!aliceRow || !bobRow) {
      throw new Error('expected user rows')
    }

    await fireEvent.click(within(bobRow).getByRole('button', { name: 'adminUsers.actions.edit' }))
    expect((within(screen.getByTestId('console-user-edit-panel')).getByRole('button', { name: 'adminUsers.saveNickname' }) as HTMLButtonElement).disabled).toBe(false)

    await fireEvent.click(within(aliceRow).getByRole('button', { name: 'adminUsers.actions.edit' }))
    await fireEvent.click(within(screen.getByTestId('console-user-edit-panel')).getByRole('button', { name: 'adminUsers.saveNickname' }))
    expect((within(screen.getByTestId('console-user-edit-panel')).getByRole('button', { name: 'adminUsers.saveNickname' }) as HTMLButtonElement).disabled).toBe(true)
    expect(within(bobRow).getByRole('button', { name: 'adminUsers.actions.edit' })).toHaveProperty('disabled', true)
    await fireEvent.click(within(bobRow).getByRole('button', { name: 'adminUsers.actions.more' }))
    await fireEvent.click(within(aliceRow).getByRole('button', { name: 'adminUsers.actions.edit' }))
    await fireEvent.click(screen.getByRole('button', { name: 'adminUsers.saveNickname' }))
    expect(updateUser).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('console-user-actions')).toBeNull()
    pending.reject(new Error('controlled profile failure'))
    await vi.waitFor(() => expect(within(bobRow).getByRole('button', { name: 'adminUsers.actions.edit' })).toHaveProperty('disabled', false))
  })

  it('locks competing rows while a real password reset request is pending', async () => {
    setQueryResult({
      data: ref({
        meta: { total: 2 },
        items: [
          {
            id: 'user-id',
            username: 'alice',
            nickname: 'Alice',
            group: 'user',
            status: 'active',
            builtin: false,
            createdAt: '2026-06-08T00:00:00Z',
            updatedAt: '2026-06-08T00:00:00Z',
          },
          {
            id: 'other-id',
            username: 'bob',
            nickname: 'Bob',
            group: 'user',
            status: 'active',
            builtin: false,
            createdAt: '2026-06-08T00:00:00Z',
            updatedAt: '2026-06-08T00:00:00Z',
          },
        ],
      }),
    })
    const pending = createDeferred<never>()
    vi.mocked(resetUserPassword).mockReturnValueOnce(pending.promise)

    mount(AdminUsersPage)

    const rows = screen.getAllByTestId('console-user-row')
    const aliceRow = rows.find((row) => within(row).queryByText('alice'))
    const bobRow = rows.find((row) => within(row).queryByText('bob'))
    if (!aliceRow || !bobRow) {
      throw new Error('expected user rows')
    }

    await fireEvent.click(within(bobRow).getByRole('button', { name: 'adminUsers.actions.more' }))
    expect((within(screen.getByTestId('console-user-actions')).getByRole('button', { name: 'adminUsers.resetPassword' }) as HTMLButtonElement).disabled).toBe(false)

    await fireEvent.click(within(aliceRow).getByRole('button', { name: 'adminUsers.actions.more' }))
    await fireEvent.update(screen.getByLabelText('adminUsers.labels.newPassword'), 'new-password')
    await fireEvent.click(within(screen.getByTestId('console-user-actions')).getByRole('button', { name: 'adminUsers.resetPassword' }))
    expect((within(screen.getByTestId('console-user-actions')).getByRole('button', { name: 'adminUsers.resetPassword' }) as HTMLButtonElement).disabled).toBe(true)
    expect(within(bobRow).getByRole('button', { name: 'adminUsers.actions.more' })).toHaveProperty('disabled', true)
    await fireEvent.click(screen.getByRole('button', { name: 'membership.title' }))
    await fireEvent.click(screen.getByRole('button', { name: 'adminUsers.resetPassword' }))
    expect(resetUserPassword).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).toBeNull()
    pending.reject(new Error('controlled password failure'))
    await vi.waitFor(() => expect(within(bobRow).getByRole('button', { name: 'adminUsers.actions.more' })).toHaveProperty('disabled', false))
  })

  it('submits admin user fallback actions for disabled users', async () => {
    setQueryResult({
      data: ref({
        meta: { total: 1 },
        items: [
          {
            id: 'user-id',
            username: 'bob',
            nickname: 'Bob',
            group: 'user',
            status: 'disabled',
            builtin: false,
            createdAt: '2026-06-08T00:00:00Z',
            updatedAt: '2026-06-08T00:00:00Z',
          },
        ],
      }),
    })
    const mutate = vi.fn()
    setMutationResult({ mutate })
    mount(AdminUsersPage)

    await fireEvent.click(screen.getByRole('button', { name: 'adminUsers.actions.more' }))
    await fireEvent.click(screen.getByText('adminUsers.actions.enable'))
    await vi.waitFor(() => expect(screen.getByRole('button', { name: 'adminUsers.actions.edit' })).toHaveProperty('disabled', false))
    await fireEvent.click(screen.getByRole('button', { name: 'adminUsers.actions.edit' }))
    await fireEvent.update(screen.getByLabelText('adminUsers.labels.nickname'), '')
    await fireEvent.click(screen.getByText('adminUsers.saveNickname'))
    await vi.waitFor(() => expect(screen.getByRole('button', { name: 'adminUsers.actions.more' })).toHaveProperty('disabled', false))
    await fireEvent.click(screen.getByRole('button', { name: 'adminUsers.actions.more' }))
    await fireEvent.update(screen.getByLabelText('adminUsers.labels.newPassword'), '')
    await fireEvent.click(screen.getByText('adminUsers.resetPassword'))

    expect(updateUser).toHaveBeenCalledWith({ id: 'user-id', nickname: 'Bob', status: 'active' })
    expect(updateUser).toHaveBeenCalledWith({ id: 'user-id', nickname: 'Bob', status: 'disabled' })
    expect(resetUserPassword).not.toHaveBeenCalledWith({ id: 'user-id', password: '' })
    expect(screen.getByText('adminUsers.passwordRequired')).toBeTruthy()
  })

  it('validates admin reset password length before submitting', async () => {
    setQueryResult({
      data: ref({
        meta: { total: 1 },
        items: [
          {
            id: 'user-id',
            username: 'bob',
            nickname: 'Bob',
            group: 'user',
            status: 'disabled',
            builtin: false,
            createdAt: '2026-06-08T00:00:00Z',
            updatedAt: '2026-06-08T00:00:00Z',
          },
        ],
      }),
    })
    const mutate = vi.fn()
    setMutationResult({ mutate })
    mount(AdminUsersPage)

    await fireEvent.click(screen.getByRole('button', { name: 'adminUsers.actions.more' }))
    await fireEvent.update(screen.getByLabelText('adminUsers.labels.newPassword'), ' short ')
    await fireEvent.click(screen.getByText('adminUsers.resetPassword'))

    expect(mutate).not.toHaveBeenCalledWith({ id: 'user-id', password: 'short' })
    expect(screen.getByText('adminUsers.passwordMinLength')).toBeTruthy()
  })

  it('renders admin users error, loading, and empty states', () => {
    setQueryResult({ isError: ref(true) })
    const error = mount(AdminUsersPage)
    expect(screen.getByText('adminUsers.loadFailed')).toBeTruthy()
    expect(screen.queryByText('adminUsers.noUsers')).toBeNull()
    error.unmount()

    setQueryResult({ isPending: ref(true) })
    const pending = mount(AdminUsersPage)
    expect(screen.getByRole('progressbar')).toBeTruthy()
    pending.unmount()

    setQueryResult({ data: ref({ meta: { total: 0 }, items: [] }) })
    const empty = mount(AdminUsersPage)
    expect(screen.getByText('adminUsers.noUsers')).toBeTruthy()
    expect(screen.getByText('adminUsers.total')).toBeTruthy()
    expect(empty.container.querySelector('.console-page__empty')).toBeTruthy()
    expect(empty.container.querySelector('.console-page__empty-mark')).toBeNull()
    empty.unmount()

    setQueryResult({ data: ref(undefined) })
    mount(AdminUsersPage)
    expect(screen.getByText('adminUsers.noUsers')).toBeTruthy()
  })

  it('keeps batch membership closed while the current group catalog has no data', () => {
    setQueryResult({ data: ref({ meta: { total: 1 }, items: [{
      id: 'user-id', username: 'alice', nickname: 'Alice', group: 'user', status: 'active', builtin: false,
      createdAt: '2026-06-08T00:00:00Z', updatedAt: '2026-06-08T00:00:00Z',
    }] }) })
    state.groupDirectoryUnavailable = true
    mount(AdminUsersPage)
    expect(screen.getAllByRole('checkbox').every(checkbox => (checkbox as HTMLInputElement).disabled)).toBe(true)
    expect(screen.getByRole('button', { name: 'batchMembership.open' })).toHaveProperty('disabled', true)
  })

  it('renders a group-directory read failure and retries that directory', async () => {
    setQueryResult({ data: ref({ meta: { total: 1 }, items: [{
      id: 'user-id', username: 'alice', nickname: 'Alice', group: 'user', status: 'active', builtin: false,
      createdAt: '2026-06-08T00:00:00Z', updatedAt: '2026-06-08T00:00:00Z',
    }] }) })
    state.groupDirectoryError = true
    mount(AdminUsersPage)

    expect(screen.getByText('batchMembership.groupsLoadFailed')).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'batchMembership.retryGroups' }))
    expect(state.groupRefetch).toHaveBeenCalledTimes(1)
  })

  it('does not open supplemental membership while the group directory is unavailable', async () => {
    setQueryResult({ data: ref({ meta: { total: 1 }, items: [{
      id: 'user-id', username: 'alice', nickname: 'Alice', group: 'user', status: 'active', builtin: false,
      createdAt: '2026-06-08T00:00:00Z', updatedAt: '2026-06-08T00:00:00Z',
    }] }) })
    state.groupDirectoryUnavailable = true
    mount(AdminUsersPage)

    await fireEvent.click(screen.getByRole('button', { name: 'adminUsers.actions.more' }))
    const manage = screen.getByRole('button', { name: 'supplementalMembership.manage' }) as HTMLButtonElement
    expect(manage).toHaveProperty('disabled', true)
    manage.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })

  it('forwards a supplemental dialog group retry to the owning query', async () => {
    setQueryResult({ data: ref({ meta: { total: 1 }, items: [{
      id: 'user-id', username: 'alice', nickname: 'Alice', group: 'user', status: 'active', builtin: false,
      createdAt: '2026-06-08T00:00:00Z', updatedAt: '2026-06-08T00:00:00Z', supplementalGroups: [{ key: 'custom-support', name: 'Support' }],
    }] }) })
    // eslint-disable-next-line vue/one-component-per-file -- isolated event stub for parent callback coverage
    const retryStub = defineComponent({
      emits: ['retry-groups'],
      template: '<button @click="$emit(\'retry-groups\')">supplementalMembership.retryGroups</button>',
    })
    mount(AdminUsersPage, { SupplementalGroupMembershipDialog: retryStub })

    await fireEvent.click(screen.getByRole('button', { name: 'adminUsers.actions.more' }))
    await fireEvent.click(screen.getByRole('button', { name: 'supplementalMembership.manage' }))
    await fireEvent.click(screen.getByRole('button', { name: 'supplementalMembership.retryGroups' }))
    expect(state.groupRefetch).toHaveBeenCalledTimes(1)
  })

  it('reads back successful supplemental membership changes and reports a readback failure', async () => {
    const listData = ref({ meta: { total: 1 }, items: [{
      id: 'user-id', username: 'alice', nickname: 'Alice', group: 'user', status: 'active', builtin: false,
      createdAt: '2026-06-08T00:00:00Z', updatedAt: '2026-11-26T01:02:03.123456789Z', supplementalGroups: [],
    }] })
    const listRefetch = vi.fn()
      .mockResolvedValueOnce({ isError: true })
      .mockResolvedValue({ isError: false })
    setQueryResults(
      { data: listData, refetch: listRefetch },
      { data: ref({ user: { id: 'test-account', permissions: ['admin:access'] } }) },
    )
    state.groupDirectoryGroups = [
      { key: 'guest', name: 'Guest', description: '', builtin: true, editable: false, memberCount: 0, permissions: [], updatedAt: '2026-10-27T01:02:03Z' },
      { key: 'user', name: 'User', description: '', builtin: true, editable: true, memberCount: 0, permissions: [], updatedAt: '2026-10-27T01:02:03Z' },
      { key: 'admin', name: 'Administrator', description: '', builtin: true, editable: true, memberCount: 1, permissions: ['admin:access'], updatedAt: '2026-10-27T01:02:03Z' },
      { key: 'custom-support', name: 'Support', description: '', builtin: false, editable: true, memberCount: 0, permissions: [], updatedAt: '2026-10-27T01:02:03Z' },
    ]
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ code: 0, message: 'OK', data: { user: {
      ...listData.value.items[0], supplementalGroups: [{ key: 'custom-support', name: 'Support' }],
    } }, meta: {} })))
    vi.stubGlobal('fetch', fetcher)
    mount(AdminUsersPage)

    await fireEvent.click(screen.getByRole('button', { name: 'adminUsers.actions.more' }))
    await fireEvent.click(screen.getByRole('button', { name: 'supplementalMembership.manage' }))
    await fireEvent.click(screen.getByRole('checkbox', { name: 'Support' }))
    await fireEvent.click(screen.getByRole('checkbox', { name: 'supplementalMembership.confirm' }))
    await fireEvent.click(screen.getByRole('button', { name: 'supplementalMembership.save' }))

    await vi.waitFor(() => expect(screen.getByText('supplementalMembership.readFailed')).toBeTruthy())
    expect(screen.getByRole('button', { name: 'supplementalMembership.retryRead' })).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'supplementalMembership.retryRead' }))
    await vi.waitFor(() => expect(screen.queryByText('supplementalMembership.readFailed')).toBeNull())
    expect(listRefetch).toHaveBeenCalledWith({ throwOnError: true })
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it('drops a readback completion when the page unmounts during the request', async () => {
    const readback = createDeferred<{ isError: boolean }>()
    const listRefetch = vi.fn().mockReturnValue(readback.promise)
    setQueryResult({ data: ref({ meta: { total: 1 }, items: [{
      id: 'user-id', username: 'alice', nickname: 'Alice', group: 'user', status: 'active', builtin: false,
      createdAt: '2026-06-08T00:00:00Z', updatedAt: '2026-11-26T01:02:03.123456789Z',
    }] }), refetch: listRefetch })
    // eslint-disable-next-line vue/one-component-per-file -- isolated event stub for unmount race coverage
    const refreshStub = defineComponent({
      emits: ['refresh'],
      template: '<button @click="$emit(\'refresh\', true)">refresh-supplemental</button>',
    })
    const view = mount(AdminUsersPage, { SupplementalGroupMembershipDialog: refreshStub })
    await fireEvent.click(screen.getByRole('button', { name: 'adminUsers.actions.more' }))
    await fireEvent.click(screen.getByRole('button', { name: 'supplementalMembership.manage' }))
    await fireEvent.click(screen.getByRole('button', { name: 'refresh-supplemental' }))
    expect(listRefetch).toHaveBeenCalledWith({ throwOnError: true })
    view.unmount()
    const successToast = vi.spyOn(toast, 'success')
    try {
      readback.resolve({ isError: false })
      await new Promise<void>(resolve => setImmediate(resolve))
      await nextTick()
      expect(successToast).not.toHaveBeenCalled()
    } finally {
      successToast.mockRestore()
    }
  })

  it.each(['success', 'conflict'])('keeps a pending membership request alive across a target revision change and unlocks only after readback: %s', async outcome => {
    const listData = ref({ meta: { total: 1 }, items: [{
      id: 'user-id', username: 'alice', nickname: 'Alice', group: 'user', status: 'active', builtin: false,
      createdAt: '2026-06-08T00:00:00Z', updatedAt: '2026-11-26T01:02:03.123456789Z', supplementalGroups: [],
    }] })
    const write = createDeferred<Response>()
    const readback = createDeferred<{ isError: boolean }>()
    const listRefetch = vi.fn().mockReturnValue(readback.promise)
    setQueryResults(
      { data: listData, refetch: listRefetch },
      { data: ref({ user: { id: 'test-account', permissions: ['admin:access'] } }) },
    )
    state.groupDirectoryGroups = [
      { key: 'user', name: 'User', description: '', builtin: true, editable: true, memberCount: 1, permissions: [], updatedAt: '2026-10-27T01:02:03Z' },
      { key: 'custom-support', name: 'Support', description: '', builtin: false, editable: true, memberCount: 0, permissions: [], updatedAt: '2026-10-27T01:02:03Z' },
    ]
    const fetcher = vi.fn(() => write.promise)
    vi.stubGlobal('fetch', fetcher)
    mount(AdminUsersPage)
    await fireEvent.click(screen.getByRole('button', { name: 'adminUsers.actions.more' }))
    await fireEvent.click(screen.getByRole('button', { name: 'supplementalMembership.manage' }))
    await fireEvent.click(screen.getByRole('checkbox', { name: 'Support' }))
    await fireEvent.click(screen.getByRole('checkbox', { name: 'supplementalMembership.confirm' }))
    await fireEvent.click(screen.getByRole('button', { name: 'supplementalMembership.save' }))
    await vi.waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1))
    listData.value = { ...listData.value, items: [{ ...listData.value.items[0]!, updatedAt: '2026-11-26T01:03:03.123456789Z' }] }
    await nextTick()
    expect(screen.getByRole('button', { name: 'supplementalMembership.save' })).toHaveProperty('disabled', true)
    expect(listRefetch).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'adminUsers.createUser' })).toHaveProperty('disabled', true)
    write.resolve(new Response(JSON.stringify(outcome === 'success'
      ? { code: 0, message: 'OK', data: { user: { ...listData.value.items[0], supplementalGroups: [{ key: 'custom-support', name: 'Support' }] } }, meta: {} }
      : { code: 300105, message: 'Conflict', data: null, meta: {} })))
    await vi.waitFor(() => expect(listRefetch).toHaveBeenCalledWith({ throwOnError: true }))
    expect(screen.getByRole('button', { name: 'adminUsers.createUser' })).toHaveProperty('disabled', true)
    readback.resolve({ isError: false })
    await vi.waitFor(() => expect(screen.getByRole('button', { name: 'adminUsers.createUser' })).toHaveProperty('disabled', false))
    expect(screen.queryByRole('button', { name: 'supplementalMembership.save' })).toBeNull()
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it('refreshes membership readback when the open target revision changes in the list', async () => {
    const listData = ref({ meta: { total: 1 }, items: [{
      id: 'user-id', username: 'alice', nickname: 'Alice', group: 'user', status: 'active', builtin: false,
      createdAt: '2026-06-08T00:00:00Z', updatedAt: '2026-11-26T01:02:03.123456789Z', supplementalGroups: [],
    }] })
    const readback = createDeferred<{ isError: boolean }>()
    const listRefetch = vi.fn().mockReturnValue(readback.promise)
    setQueryResults(
      { data: listData, refetch: listRefetch },
      { data: ref({ user: { id: 'test-account', permissions: ['admin:access'] } }) },
    )
    mount(AdminUsersPage)

    await fireEvent.click(screen.getByRole('button', { name: 'adminUsers.actions.more' }))
    await fireEvent.click(screen.getByRole('button', { name: 'supplementalMembership.manage' }))
    listData.value = { ...listData.value, items: [{ ...listData.value.items[0]! }] }
    await nextTick()
    listData.value = {
      ...listData.value,
      items: [{ ...listData.value.items[0]!, updatedAt: '2026-11-26T01:03:03.123456789Z' }],
    }
    await nextTick()
    await vi.waitFor(() => expect(screen.getByText('supplementalMembership.readRequired')).toBeTruthy())
    expect(listRefetch).toHaveBeenCalledWith({ throwOnError: true })
    readback.resolve({ isError: false })
  })

  it('shows supplemental group membership and keeps builtin accounts out of the manager action', async () => {
    setQueryResult({ data: ref({ meta: { total: 2 }, items: [
      {
        id: 'ordinary-admin-id', username: 'ordinary-admin', nickname: 'Ops', group: 'admin', status: 'active', builtin: false,
        createdAt: '2026-06-08T00:00:00Z', updatedAt: '2026-11-26T01:02:03.123456789Z',
        supplementalGroups: [{ key: 'custom-ops', name: 'Operations' }],
      },
      {
        id: 'builtin-admin-id', username: 'system-admin', nickname: 'System', group: 'admin', status: 'active', builtin: true,
        createdAt: '2026-06-08T00:00:00Z', updatedAt: '2026-11-26T01:02:03Z', supplementalGroups: [],
      },
    ] }) })
    mount(AdminUsersPage)

    const rows = screen.getAllByTestId('console-user-row')
    const ordinaryAdmin = rows.find(row => within(row).queryByText('ordinary-admin'))
    const builtinAdmin = rows.find(row => within(row).queryByText('system-admin'))
    if (!ordinaryAdmin || !builtinAdmin) throw new Error('expected both account rows')
    expect(within(ordinaryAdmin).getByText('Operations')).toBeTruthy()
    expect(within(builtinAdmin).queryByText('Operations')).toBeNull()

    await fireEvent.click(within(ordinaryAdmin).getByRole('button', { name: 'adminUsers.actions.more' }))
    expect(within(screen.getByTestId('console-user-actions')).getByRole('button', { name: 'supplementalMembership.manage' })).toBeTruthy()
    await fireEvent.click(within(builtinAdmin).getByRole('button', { name: 'adminUsers.actions.more' }))
    expect(screen.queryByRole('button', { name: 'supplementalMembership.manage' })).toBeNull()
  })

})
