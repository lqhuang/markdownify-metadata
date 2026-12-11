import * as fs from 'fs/promises'
import * as path from 'path'

import { describe, test, expect } from 'vitest'

import { load } from 'cheerio'

import { generateMDLink, makeGithubLink } from './link'

const githubFixtureDir = path.join(process.cwd(), 'tests', 'fixtures', 'github')

const githubFixtures = [
  {
    repo: 'memgraph/gqlalchemy',
    about:
      'GQLAlchemy is a library developed with the purpose of assisting in writing and running queries on Memgraph. GQLAlchemy supports high-level connection to Memgraph as well as modular query builder.',
    website: 'https://pypi.org/project/gqlalchemy/',
  },
  {
    repo: 'quantmind/quantflow',
    about: 'Quantitative finance and derivative pricing',
    website: 'https://quantflow.quantmind.com',
  },
  {
    repo: 'wxt-dev/wxt',
    about: '\u26A1 Next-gen Web Extension Framework',
    website: 'https://wxt.dev',
  },
  {
    repo: 'github/docs',
    about: 'The open-source repo for docs.github.com',
    website: 'https://docs.github.com',
  },
] as const

describe('makeGithubLink', () => {
  test.each(githubFixtures)(
    'reads repository data without a rendered sidebar: $repo',
    async ({ repo, about, website }) => {
      const fixtureFiles = fs.glob(path.join(githubFixtureDir, repo, '*.html'))
      const url = `https://github.com/${repo}`
      const prefix = `- [gh:${repo}](${url}):`

      for await (const fpath of fixtureFiles) {
        const html = await fs.readFile(fpath, 'utf-8')
        const doc = load(html)
        doc('[data-target="react-app.reactRoot"]').empty()

        expect(makeGithubLink(doc)).toBe(`${prefix} ${about} <${website}>`)
      }
    },
  )

  test('does not mistake a link in the description for a homepage', () => {
    const doc = load(`
      <meta property="og:url" content="https://github.com/example/repo">
      <article><h2>About</h2><p>README introduction</p></article>
      <aside><h2>About</h2><p>Read the <a href="https://example.org/paper">paper</a>.</p></aside>
    `)

    expect(makeGithubLink(doc)).toBe(
      '- [gh:example/repo](https://github.com/example/repo): Read the paper.',
    )
  })
})

describe('generateMDLink', () => {
  test.each(githubFixtures)(
    'routes github URL correctly for fixture: $repo',
    async ({ repo, about, website }) => {
      const fixtureFiles = fs.glob(path.join(githubFixtureDir, repo, '*.html'))
      const url = `https://github.com/${repo}`
      const prefix = `- [gh:${repo}](${url}):`

      for await (const fpath of fixtureFiles) {
        const html = await fs.readFile(fpath, 'utf-8')
        const result = generateMDLink(url, html, {})

        expect(result).toBe(`${prefix} ${about} <${website}>`)
      }
    },
  )
})
