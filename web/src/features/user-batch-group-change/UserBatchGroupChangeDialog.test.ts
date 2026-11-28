import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, expect, it, vi } from 'vitest'
import { batchAlice, batchBob, batchGroups, batchManager, confirmBatchMembership, membershipResponse, mountBatchMembership, openBatchMembership } from '@/test/user-batch-group'
import UserBatchGroupChangeDialog from './UserBatchGroupChangeDialog.vue'
import { componentStubs } from '@/test/component-stubs'
import { createI18n } from 'vue-i18n'
import { messages } from '@/app/i18n'
import { createDeferred } from '@/test/deferred'

let view: ReturnType<typeof mountBatchMembership>
afterEach(() => { cleanup(); view?.client.clear(); vi.unstubAllGlobals() })

it('requires an explicit destination, recomputes mixed counts, and clears confirmation when the destination changes', async () => {
  view = mountBatchMembership({ users: [batchAlice, { ...batchBob, group: 'admin' }] })
  const dialog = await openBatchMembership()
  expect(dialog.getByRole('button', { name: 'Save group changes' })).toHaveProperty('disabled', true)
  await confirmBatchMembership()
  expect(dialog.getByText('1 will change; 1 will remain unchanged.')).toBeTruthy()
  expect(dialog.getByRole('button', { name: 'Save group changes' })).toHaveProperty('disabled', false)
  await fireEvent.keyDown(dialog.getByRole('combobox', { name: 'Target group' }), { key: 'Enter' })
  await fireEvent.click(await screen.findByRole('option', { name: 'User' }))
  expect(dialog.getByRole('checkbox', { name: 'I confirm the group changes' })).toHaveProperty('checked', false)
  expect(dialog.getByRole('button', { name: 'Save group changes' })).toHaveProperty('disabled', true)
  expect(dialog.getByText('Switching to User removes this account’s administrative privileges.')).toBeTruthy()
  await fireEvent.click(dialog.getByRole('button', { name: 'Cancel' }))
  await fireEvent.click(screen.getByRole('button', { name: 'Change selected groups' }))
  expect(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save group changes' })).toHaveProperty('disabled', true)
  expect(screen.getByRole('checkbox', { name: 'I confirm the group changes' })).toHaveProperty('checked', false)
})

it('shows localized built-in names and preserves an unknown source group key verbatim', () => {
  render(UserBatchGroupChangeDialog, {
    props: {
      snapshot: [
        { ...batchAlice, group: 'admin' },
        { ...batchBob, group: 'user' },
        { ...batchBob, id: '44444444-4444-4444-8444-444444444444', username: 'orphan', group: 'orphan-group-key' },
      ],
      groups: [batchGroups[0]!],
      availableGroupKeys: [],
      groupsReady: true,
      pending: false,
    },
    global: { stubs: componentStubs, plugins: [createI18n({ legacy: false, locale: 'en', messages })] },
  })
  const dialog = within(screen.getByRole('dialog'))
  expect(dialog.getByText('Administrator')).toBeTruthy()
  expect(dialog.getByText('User')).toBeTruthy()
  expect(dialog.getByText('orphan-group-key')).toBeTruthy()
})

it('keeps a selected target unsaveable while the group directory is refreshing', async () => {
  const alphaKey = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
  render(UserBatchGroupChangeDialog, {
    props: {
      snapshot: [batchAlice],
      groups: [...batchGroups, { key: alphaKey, name: 'Research', description: '', builtin: false, editable: true, memberCount: 1, permissions: [], updatedAt: '2026-10-28T00:00:00Z' }],
      availableGroupKeys: [alphaKey],
      groupsReady: false,
      pending: false,
    },
    global: { stubs: componentStubs, plugins: [createI18n({ legacy: false, locale: 'en', messages })] },
  })
  const dialog = within(screen.getByRole('dialog'))
  await fireEvent.update(dialog.getByRole('combobox', { name: 'Target group' }), alphaKey)
  await fireEvent.click(dialog.getByRole('checkbox', { name: 'I confirm the group changes' }))
  expect(dialog.getByText('The group list is refreshing. Wait for it to finish before submitting.')).toBeTruthy()
  expect(dialog.getByRole('button', { name: 'Save group changes' })).toHaveProperty('disabled', true)
})

it('uses the opaque key as a safe fallback for a target missing from the frozen directory', async () => {
  render(UserBatchGroupChangeDialog, {
    props: { snapshot: [batchAlice], groups: batchGroups, availableGroupKeys: ['user', 'admin'], groupsReady: true, pending: false },
    global: {
      stubs: {
        ...componentStubs,
        VSelect: {
          props: ['disabled', 'items', 'label', 'modelValue'],
          emits: ['update:modelValue'],
          template: '<input role="combobox" :aria-label="label" :disabled="disabled" :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" />',
        },
      },
      plugins: [createI18n({ legacy: false, locale: 'en', messages })],
    },
  })
  const dialog = within(screen.getByRole('dialog'))
  await fireEvent.update(dialog.getByRole('combobox', { name: 'Target group' }), 'orphan-target-key')
  expect(dialog.getByText('This account will join “orphan-target-key” and receive that group’s currently configured permissions.')).toBeTruthy()
  expect(dialog.getByText('The selected group is no longer available. Read the latest groups or choose another target.')).toBeTruthy()
  expect(dialog.getByRole('button', { name: 'Save group changes' })).toHaveProperty('disabled', true)
})

it('refuses an all-no-op confirmation and keeps the selection on ordinary cancellation', async () => {
  view = mountBatchMembership()
  await openBatchMembership()
  await confirmBatchMembership('user')
  expect(screen.getByText('0 will change; 2 will remain unchanged.')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Save group changes' })).toHaveProperty('disabled', true)
  await fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(view.state.writes).toEqual([])
  expect(screen.getByText('2 accounts selected')).toBeTruthy()
})

it('limits selection to current eligible accounts, maintains indeterminate state, and preserves same-login nickname drafts', async () => {
  view = mountBatchMembership({ users: [batchAlice, { ...batchBob, status: 'disabled' }, { ...batchAlice, ...batchManager, supplementalGroups: [], builtin: false, status: 'active' }, { ...batchAlice, id: 'builtin', username: 'guest', builtin: true }, { ...batchAlice, id: 'future', username: 'future', group: 'custom' }] })
  await screen.findByText('alice')
  expect(screen.queryByRole('checkbox', { name: 'Select account manager' })).toBeNull()
  expect(screen.queryByRole('checkbox', { name: 'Select account guest' })).toBeNull()
  expect(screen.queryByRole('checkbox', { name: 'Select account future' })).toBeNull()
  await fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]!)
  await fireEvent.update(screen.getByRole('textbox', { name: 'Nickname' }), 'My draft')
  await fireEvent.click(screen.getByRole('checkbox', { name: 'Select account alice' }))
  expect(screen.queryByRole('textbox', { name: 'Nickname' })).toBeNull()
  expect(screen.getByRole('checkbox', { name: 'Select eligible accounts in this list' })).toHaveProperty('indeterminate', true)
  expect(screen.getAllByRole('button', { name: 'More actions' })[0]).toHaveProperty('disabled', true)
  await fireEvent.click(screen.getByRole('checkbox', { name: 'Select account bob' }))
  expect(screen.getByRole('checkbox', { name: 'Select eligible accounts in this list' })).toHaveProperty('checked', true)
  await fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }))
  await fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]!)
  expect(screen.getByRole('textbox', { name: 'Nickname' })).toHaveProperty('value', 'My draft')
  await fireEvent.click(screen.getByRole('checkbox', { name: 'Select account bob' }))
  view.state.users = [batchAlice]
  await view.client.invalidateQueries({ queryKey: ['admin-user'] })
  await waitFor(() => expect(screen.queryByText('1 account selected')).toBeNull())
})

it('rejects a queued cancellation and submission after the parent marks the request pending', async () => {
  // The presentation-only button double deliberately delivers a previously queued click even when disabled.
  const dialog = render(UserBatchGroupChangeDialog, { props: { snapshot: [batchAlice], groups: batchGroups, availableGroupKeys: ['user', 'admin'], groupsReady: true, pending: false }, global: { stubs: componentStubs, plugins: [createI18n({ legacy: false, locale: 'en', messages })] } })
  await fireEvent.click(screen.getByRole('button', { name: 'Save group changes' }))
  expect(dialog.emitted().submit).toBeUndefined()
  await dialog.rerender({ snapshot: [batchAlice], pending: true })
  await fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(dialog.emitted().close).toBeUndefined()
})

it('manages a normal admin primary account supplemental group and rereads its row', async () => {
  view = mountBatchMembership({
    users: [{ ...batchAlice, group: 'admin', supplementalGroups: [] }],
    customGroups: [{ key: 'custom-ops', name: 'Operations' }],
  })
  await screen.findByText('alice')
  await fireEvent.click(screen.getByRole('button', { name: 'More actions' }))
  await fireEvent.click(screen.getByRole('button', { name: 'Manage supplemental groups' }))
  const dialog = within(screen.getByRole('dialog'))
  await fireEvent.click(dialog.getByRole('checkbox', { name: 'Operations' }))
  await fireEvent.click(dialog.getByRole('checkbox', { name: 'I verified the account and complete supplemental group set, and approve revoking all existing sessions' }))
  await fireEvent.click(dialog.getByRole('button', { name: 'Save supplemental groups' }))
  await waitFor(() => expect(screen.getByText('Operations')).toBeTruthy())
  expect(view.state.writes).toContainEqual({ path: '/api/v1/admin/user/update-group-memberships', input: { id: batchAlice.id, groupKeys: ['custom-ops'], expectedUpdatedAt: batchAlice.updatedAt } })
})

it('does not expose the supplemental manager for a builtin account', async () => {
  view = mountBatchMembership({ users: [{ ...batchAlice, id: 'builtin-id', username: 'system', builtin: true }], customGroups: [{ key: 'custom-ops', name: 'Operations' }] })
  await screen.findByText('system')
  expect((screen.getByRole('button', { name: 'More actions' }) as HTMLButtonElement).disabled).toBe(true)
})

it.each(['users', 'groups'] as const)('keeps the page barrier until both supplemental reads finish (%s first)', async firstRead => {
  const initialUser: typeof batchAlice = { ...batchAlice, group: 'admin', supplementalGroups: [] }
  const updatedUser: typeof batchAlice = {
    ...initialUser,
    updatedAt: '2026-10-28T01:02:03.123457Z',
    supplementalGroups: [{ key: 'custom-ops', name: 'Operations' }],
  }
  const userReadback = createDeferred<Response>()
  const groupReadback = createDeferred<Response>()
  const userListPath = '/api/v1/admin/user/list?page=1&pageSize=20'
  const groupListPath = '/api/v1/admin/user-group/list'
  let userListCalls = 0
  let groupListCalls = 0
  const userListResponse = (items: typeof batchAlice[]) => membershipResponse(
    { items }, 0, 200, { page: 1, pageSize: 20, total: items.length },
  )
  const groupListResponse = (extraGroups: { key: string; name: string }[] = []) => membershipResponse({
    groups: [
      ...batchGroups,
      { key: 'custom-ops', name: 'Operations', description: '', builtin: false, editable: true, memberCount: 0, permissions: [], updatedAt: '2026-10-28T00:00:00Z' },
      ...extraGroups.map(({ key, name }) => ({
        key, name, description: '', builtin: false, editable: true, memberCount: 0, permissions: [], updatedAt: '2026-10-28T00:00:00Z',
      })),
    ],
    permissions: [{ key: 'admin:access', category: 'administration', protected: true }],
    presets: (['restricted', 'basic', 'standard'] as const).map(key => ({ key, applicableGroups: ['user', 'admin'], permissions: [] })),
  })
  view = mountBatchMembership({
    users: [initialUser],
    customGroups: [{ key: 'custom-ops', name: 'Operations' }],
    overrides: {
      [userListPath]: () => ++userListCalls === 1 ? userListResponse([initialUser]) : userReadback.promise,
      [groupListPath]: () => ++groupListCalls === 1 ? groupListResponse() : groupReadback.promise,
    },
  })
  await screen.findByText('alice')
  const row = screen.getByTestId('console-user-row')
  await fireEvent.click(within(row).getByRole('button', { name: 'More actions' }))
  await fireEvent.click(screen.getByRole('button', { name: 'Manage supplemental groups' }))
  const dialog = within(screen.getByRole('dialog'))
  await fireEvent.click(dialog.getByRole('checkbox', { name: 'Operations' }))
  await fireEvent.click(dialog.getByRole('checkbox', { name: 'I verified the account and complete supplemental group set, and approve revoking all existing sessions' }))
  await fireEvent.click(dialog.getByRole('button', { name: 'Save supplemental groups' }))
  await waitFor(() => {
    expect(userListCalls).toBe(2)
    expect(groupListCalls).toBe(2)
  })
  const actions = within(row).getByRole('button', { name: 'More actions' }) as HTMLButtonElement
  expect(actions.disabled).toBe(true)

  const readGroupKeys = () => {
    const query = view.client.getQueryCache().getAll().find(item => item.queryKey[0] === 'admin-user-groups')
    const data = query?.state.data as { groups: Array<{ key: string }> } | undefined
    return data?.groups.map(group => group.key) ?? []
  }
  const releaseUsers = async () => {
    userReadback.resolve(userListResponse([updatedUser]))
    await waitFor(() => expect(within(row).getByText('Operations')).toBeTruthy())
  }
  const releaseGroups = async () => {
    groupReadback.resolve(groupListResponse([{ key: 'custom-quality', name: 'Quality' }]))
    await waitFor(() => expect(readGroupKeys()).toContain('custom-quality'))
  }
  if (firstRead === 'users') {
    await releaseUsers()
    expect(actions.disabled).toBe(true)
    await releaseGroups()
  } else {
    await releaseGroups()
    expect(actions.disabled).toBe(true)
    await releaseUsers()
  }
  await waitFor(() => expect(actions.disabled).toBe(false))
  expect(readGroupKeys()).toContain('custom-quality')
  expect(view.state.writes.filter(write => write.path === '/api/v1/admin/user/update-group-memberships')).toHaveLength(1)
})
