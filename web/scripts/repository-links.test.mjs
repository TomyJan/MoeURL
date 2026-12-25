// @vitest-environment node

import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { expect, it } from 'vitest'

const repositoryRoot = fileURLToPath(new URL('../../', import.meta.url))
const legacyRepositoryLink = /(?:https?:\/\/|ssh:\/\/|git@)[^\s<>"'`]*?\bTomyJan[/:]MoeURL\b/gi

it('keeps tracked repository links on the current upstream owner', () => {
  const files = execFileSync('git', ['ls-files', '-z'], {
    cwd: repositoryRoot,
    encoding: 'utf8',
  }).split('\0').filter(Boolean)
  const outdatedLinks = []

  for (const file of files) {
    const content = readFileSync(join(repositoryRoot, file))
    if (content.includes(0)) continue

    const links = content.toString('utf8').match(legacyRepositoryLink)
    if (links) outdatedLinks.push(`${file}: ${[...new Set(links)].join(', ')}`)
  }

  expect(outdatedLinks.sort()).toEqual([])
})
