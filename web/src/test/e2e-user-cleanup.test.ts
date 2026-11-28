import { expect, it } from 'vitest'
import { cleanupCreatedUser, cleanupSupplementalGroupUser, cleanupSupplementalGroupUsers, runUserCleanupSteps } from '../../e2e/helpers/user-cleanup'

it('still attempts to disable a user after migration cleanup fails', async () => {
  const calls: string[] = []
  const cleanupErrors: unknown[] = []
  const migrationError = new Error('injected migration cleanup failure')
  let disabled = false

  await runUserCleanupSteps({
    changeGroup: async () => {
      calls.push('change-group')
      throw migrationError
    },
    disable: async () => {
      calls.push('disable')
      disabled = true
    },
  }, cleanupErrors)

  expect(calls).toEqual(['change-group', 'disable'])
  expect(cleanupErrors).toEqual([migrationError])
  expect(disabled).toBe(true)
})

it('collects disable failure after a successful migration', async () => {
  const calls: string[] = []
  const cleanupErrors: unknown[] = []
  const disableError = new Error('injected disable cleanup failure')

  await runUserCleanupSteps({
    changeGroup: async () => { calls.push('change-group') },
    disable: async () => {
      calls.push('disable')
      throw disableError
    },
  }, cleanupErrors)

  expect(calls).toEqual(['change-group', 'disable'])
  expect(cleanupErrors).toEqual([disableError])
})

it('still disables a registered user when the current user-list snapshot is unavailable', async () => {
  const calls: string[] = []
  const cleanupErrors: unknown[] = []

  await cleanupCreatedUser(
    'created-user-id',
    undefined,
    async () => { calls.push('change-group') },
    async (userId) => { calls.push(`disable:${userId}`) },
    cleanupErrors,
  )

  expect(calls).toEqual(['disable:created-user-id'])
  expect(cleanupErrors).toEqual([])
})

it('records supplemental-group clear failure but still disables the created user', async () => {
  const calls: string[] = []
  const cleanupErrors: unknown[] = []
  const clearError = new Error('injected membership clear failure')

  await cleanupSupplementalGroupUser(
    'created-user-id',
    { id: 'created-user-id', group: 'admin', updatedAt: '2026-11-28T10:00:00.000001Z', supplementalGroups: [{ key: 'custom-ops' }] },
    async () => { calls.push('clear'); throw clearError },
    async () => { calls.push('read') },
    async () => { calls.push('change-group') },
    async () => { calls.push('disable') },
    cleanupErrors,
  )

  expect(calls).toEqual(['clear', 'disable'])
  expect(cleanupErrors).toEqual([clearError])
})

it('reads the fresh user revision after clearing memberships before restoring the primary group', async () => {
  const calls: string[] = []
  const cleanupErrors: unknown[] = []
  const current = { id: 'created-user-id', group: 'admin', updatedAt: '2026-11-28T10:00:00.000001Z', supplementalGroups: [{ key: 'custom-ops' }] }
  const refreshed = { id: current.id, group: 'admin', updatedAt: '2026-11-28T10:00:01.000001Z' }

  await cleanupSupplementalGroupUser(
    current.id,
    current,
    async snapshot => { calls.push(`clear:${snapshot.updatedAt}`) },
    async userId => { calls.push(`read:${userId}`); return refreshed },
    async snapshot => { calls.push(`change-group:${snapshot.updatedAt}`) },
    async userId => { calls.push(`disable:${userId}`) },
    cleanupErrors,
  )

  expect(calls).toEqual([
    'clear:2026-11-28T10:00:00.000001Z',
    'read:created-user-id',
    'change-group:2026-11-28T10:00:01.000001Z',
    'disable:created-user-id',
  ])
  expect(cleanupErrors).toEqual([])
})

it('continues fixture cleanup when one current-user snapshot read fails', async () => {
  const calls: string[] = []
  const cleanupErrors: unknown[] = []
  const readError = new Error('injected user-list failure')

  await cleanupSupplementalGroupUsers(
    [{ id: 'first-user' }, { id: 'second-user' }],
    async userId => {
      calls.push(`read:${userId}`)
      if (userId === 'first-user') throw readError
      return { id: userId, group: 'admin', updatedAt: '2026-11-28T10:00:01.000001Z', supplementalGroups: [] }
    },
    async user => { calls.push(`clear:${user.id}`) },
    async user => { calls.push(`change-group:${user.id}`) },
    async userId => { calls.push(`disable:${userId}`) },
    cleanupErrors,
  )

  expect(calls).toEqual([
    'read:first-user',
    'disable:first-user',
    'read:second-user',
    'change-group:second-user',
    'disable:second-user',
  ])
  expect(cleanupErrors).toEqual([readError])
})
