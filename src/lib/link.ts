import type { CheerioAPI } from 'cheerio'

import { load } from 'cheerio'
import { getMetaData } from '../metadata'

const getGithubAboutData = (doc: CheerioAPI) => {
  const json = doc(
    'react-app[app-name="code-view"] > script[data-target="react-app.embeddedData"]',
  )
    .first()
    .text()
  if (!json) return

  try {
    const data = JSON.parse(json) as {
      payload?: { sidebarAbout?: { description?: unknown; website?: unknown } }
    } | null
    return data?.payload?.sidebarAbout
  } catch {
    // The rendered About section is still usable without the JSON payload.
    return
  }
}

const getGithubMetaDescription = (doc: CheerioAPI) => {
  const fromOg = doc('meta[property="og:description"]').attr('content')?.trim()
  const fromMeta = doc('meta[name="description"]').attr('content')?.trim()

  return (fromOg || fromMeta || '')
    .replace(/\s*Contribute to .*? by creating an account on GitHub\.\s*$/i, '')
    .trim()
}

export const makeGithubLink = (doc: CheerioAPI) => {
  // Signed-in pages omit og:url, but both variants carry the repo name here.
  const short =
    doc('meta[name="octolytics-dimension-repository_nwo"]').attr('content') ??
    getMetaData('url', doc).substring(19)
  const url = `https://github.com/${short}`
  const { description, website } = getGithubAboutData(doc) ?? {}
  const section = doc('h2')
    .not('article h2')
    .filter((_, el) => doc(el).text().trim() === 'About')
    .first()
    .parent()

  const about =
    section.find('p').first().text().trim() ||
    (typeof description === 'string' && description.trim()) ||
    getGithubMetaDescription(doc)
  const href =
    typeof website === 'string' && /^https?:\/\//i.test(website)
      ? website
      : section
          .find('.octicon-link')
          .parent()
          .find('a[href^="https://"], a[href^="http://"]')
          .attr('href')

  return href
    ? `- [gh:${short}](${url}): ${about} <${href}>`
    : `- [gh:${short}](${url}): ${about}`
}

/**
 * Test cases
 *
 * 1. https://codeberg.org/ziglang/zig
 */
export const makeCodebergLink = (doc: CheerioAPI) => {
  const url = getMetaData('url', doc)
  const short = url.substring(21)

  const about = doc('div#repo-desc > span.description').text()?.trim()
  const href = doc('div#repo-desc > a').attr('href')
  // console.log('href:', href)

  return href
    ? `- [codeberg:${short}](${url}): ${about} <${href}>`
    : `- [codeberg:${short}](${url}): ${about}`
}

/**
 * Test cases
 *
 * 1. https://gitlab.com/antora/antora
 */
export const makeGitlabLink = (doc: CheerioAPI) => {
  const url = getMetaData('url', doc)
  const short = url.substring(19)

  const about = doc('div.read-more-content').text()?.trim()
  // const href = doc('div#repo-desc > a').attr('href')
  // console.log('href:', href)

  return `- [gitlab:${short}](${url}): ${about}`
}

export const generateMDLink = (url: string, html: string, options: object) => {
  const doc = load(html)
  if (url.startsWith('https://github.com')) {
    return makeGithubLink(doc)
  } else if (url.startsWith('https://codeberg.org')) {
    return makeCodebergLink(doc)
  } else if (url.startsWith('https://gitlab.com')) {
    return makeGitlabLink(doc)
  } else {
    const title = getMetaData('title', doc)
    const description = getMetaData('description', doc)
    return `- [${title}](${url}): ${description}`
  }
}
