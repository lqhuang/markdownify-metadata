import * as fs from 'fs/promises'
import * as path from 'path'
import { describe, test, expect } from 'vitest'

import { load } from 'cheerio'

import { generateMDLink, makeGithubLink } from './link'

const githubFixtures = [
  {
    name: 'gqlalchemy',
    url: 'https://github.com/memgraph/gqlalchemy',
    prefix:
      '- [gh:memgraph/gqlalchemy](https://github.com/memgraph/gqlalchemy):',
    about:
      'GQLAlchemy is a library developed with the purpose of assisting in writing and running queries on Memgraph. GQLAlchemy supports high-level connection to Memgraph as well as modular query builder.',
  },
  {
    name: 'quantflow',
    url: 'https://github.com/quantmind/quantflow',
    prefix:
      '- [gh:quantmind/quantflow](https://github.com/quantmind/quantflow):',
    about: 'Quantitative finance and derivative pricing',
  },
  {
    name: 'wxt',
    url: 'https://github.com/wxt-dev/wxt',
    prefix: '- [gh:wxt-dev/wxt](https://github.com/wxt-dev/wxt):',
    about: '\u26A1 Next-gen Web Extension Framework',
  },
] as const

const readGithubFixture = async (name: string) =>
  await fs.readFile(
    path.join(process.cwd(), `tests/fixtures/github/${name}/2026-08-02.html`),
    'utf-8',
  )

describe('makeGithubLink', () => {
  test.each(githubFixtures)(
    'builds markdown from fixture: $name',
    async ({ name, prefix, about }) => {
      const html = await readGithubFixture(name)
      const doc = load(html)
      const result = makeGithubLink(doc)

      expect(result.startsWith(prefix)).toBe(true)
      expect(result).toContain(`: ${about}`)
    },
  )
})

describe('generateMDLink', () => {
  test.each(githubFixtures)(
    'routes github URL correctly for fixture: $name',
    async ({ name, url, prefix, about }) => {
      const html = await readGithubFixture(name)
      const result = generateMDLink(url, html, {})

      expect(result.startsWith(prefix)).toBe(true)
      expect(result).toContain(`: ${about}`)
    },
  )
})
