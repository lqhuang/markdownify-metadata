import type { CheerioAPI } from 'cheerio'
import type { RuleSet } from './types'

import { maxBy } from 'es-toolkit'

import { metadataRules } from './rules'

export type RuleName = keyof typeof metadataRules

const defaultScorer = <T extends string>(
  result: T | undefined,
  index: number,
) => (result ? result.length - index : 0)

const defaultProcessor = <T extends string>(
  value: T | undefined,
  context: unknown,
) => value as T

export const runRule = <T extends string>(
  ruleSet: RuleSet<T>,
  doc: CheerioAPI,
): T => {
  const processor = ruleSet.processor ?? defaultProcessor
  const scorer = ruleSet.scorer ?? defaultScorer

  const scored = ruleSet.rules.map((rule, index) => {
    const result = processor(rule(doc), {})
    return {
      score: scorer(result, index),
      content: result,
    }
  })

  const best = maxBy(scored, item => item.score)!
  return best.content
}

const getMetaData = (name: RuleName, doc: CheerioAPI) => {
  const result = runRule(metadataRules[name], doc)
  return result
}

export { getMetaData }
