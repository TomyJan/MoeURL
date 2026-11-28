export interface UserCleanupSteps {
  changeGroup?: () => Promise<unknown>
  disable: () => Promise<unknown>
}

export interface UserCleanupSnapshot {
  id: string
  group: string
  updatedAt: string
}

export interface SupplementalUserCleanupSnapshot extends UserCleanupSnapshot {
  supplementalGroups: Array<{ key: string }>
}

export interface CreatedUserCleanupTarget {
  id: string
}

/** Runs test-fixture migration and disable cleanup while collecting failures. */
export async function runUserCleanupSteps(steps: UserCleanupSteps, cleanupErrors: unknown[]): Promise<void> {
  if (steps.changeGroup) {
    try {
      await steps.changeGroup()
    } catch (error) {
      cleanupErrors.push(error)
    }
  }

  try {
    await steps.disable()
  } catch (error) {
    cleanupErrors.push(error)
  }
}

/** Attempts to disable every registered fixture even when the latest user snapshot cannot be read. */
export async function cleanupCreatedUser(
  createdUserId: string,
  currentUser: UserCleanupSnapshot | undefined,
  changeGroup: (user: UserCleanupSnapshot) => Promise<unknown>,
  disable: (userId: string) => Promise<unknown>,
  cleanupErrors: unknown[],
): Promise<void> {
  await runUserCleanupSteps({
    changeGroup: currentUser && currentUser.group !== 'user' ? () => changeGroup(currentUser) : undefined,
    disable: () => disable(createdUserId),
  }, cleanupErrors)
}

/** Clears supplemental memberships, refreshes the CAS revision, then always attempts to disable the fixture. */
export async function cleanupSupplementalGroupUser(
  createdUserId: string,
  currentUser: SupplementalUserCleanupSnapshot | undefined,
  clearSupplementalGroups: (user: SupplementalUserCleanupSnapshot) => Promise<unknown>,
  readCurrentUser: (userId: string) => Promise<UserCleanupSnapshot | undefined>,
  changeGroup: (user: UserCleanupSnapshot) => Promise<unknown>,
  disable: (userId: string) => Promise<unknown>,
  cleanupErrors: unknown[],
): Promise<void> {
  let cleanupSnapshot: UserCleanupSnapshot | undefined = currentUser
  if (currentUser?.supplementalGroups.length) {
    try {
      await clearSupplementalGroups(currentUser)
      cleanupSnapshot = await readCurrentUser(createdUserId)
      if (!cleanupSnapshot) throw new Error('Could not read user revision after clearing supplemental groups')
    } catch (error) {
      cleanupErrors.push(error)
      cleanupSnapshot = undefined
    }
  }

  await cleanupCreatedUser(createdUserId, cleanupSnapshot, changeGroup, disable, cleanupErrors)
}

/** Reads and cleans each registered supplemental-group fixture independently so one read failure cannot skip other users. */
export async function cleanupSupplementalGroupUsers(
  createdUsers: readonly CreatedUserCleanupTarget[],
  readCurrentUser: (userId: string) => Promise<SupplementalUserCleanupSnapshot | undefined>,
  clearSupplementalGroups: (user: SupplementalUserCleanupSnapshot) => Promise<unknown>,
  changeGroup: (user: UserCleanupSnapshot) => Promise<unknown>,
  disable: (userId: string) => Promise<unknown>,
  cleanupErrors: unknown[],
): Promise<void> {
  for (const { id } of createdUsers) {
    let currentUser: SupplementalUserCleanupSnapshot | undefined
    try {
      currentUser = await readCurrentUser(id)
    } catch (error) {
      cleanupErrors.push(error)
    }
    await cleanupSupplementalGroupUser(id, currentUser, clearSupplementalGroups, readCurrentUser, changeGroup, disable, cleanupErrors)
  }
}
