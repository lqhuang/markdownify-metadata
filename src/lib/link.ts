import type { CheerioAPI } from 'cheerio'

import { load } from 'cheerio'
import { getMetaData } from '../metadata'

const getGithubAboutText = (doc: CheerioAPI) => {
  const aboutFromSection = doc('h2[data-component="Heading"]')
    .filter((_, el) => doc(el).text().trim() === 'About')
    .first()
    .parent()
    .find('p[data-component="Text"]')
    .first()
    .text()
    .trim()

  if (aboutFromSection) {
    return aboutFromSection
  }

  const fromOg = doc('meta[property="og:description"]').attr('content')?.trim()
  const fromMeta = doc('meta[name="description"]').attr('content')?.trim()
  const aboutFromMeta = fromOg ?? fromMeta ?? ''

  console.error(aboutFromMeta)

  return aboutFromMeta
    .replace(/\s*Contribute to .*? by creating an account on GitHub\.\s*$/i, '')
    .trim()
}

const getGithubAboutHref = (doc: CheerioAPI) => {
  const section = doc('h2[data-component="Heading"]')
    .filter((_, el) => doc(el).text().trim() === 'About')
    .first()
    .parent()

  const hrefs = section
    .find('a[href]')
    .map((_, el) => doc(el).attr('href') ?? '')
    .get()

  return hrefs.find(
    href => /^https?:\/\//.test(href) && !href.includes('github.com'),
  )
}

export const makeGithubLink = (doc: CheerioAPI) => {
  // const title = getMetaData('title', doc)
  const url = getMetaData('url', doc)
  const short = url.substring(19)

  const about = getGithubAboutText(doc)
  const href = getGithubAboutHref(doc)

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
