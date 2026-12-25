import type { ToolLogic } from '../types'
import { marketplaceLogic } from './marketplace'
import { financeLogic } from './finance'
import { marketingLogic } from './marketing'
import { operationsLogic } from './operations'
import { campaignLogic } from './campaign'

const bySlug = new Map<string, ToolLogic>(
    [...marketplaceLogic, ...financeLogic, ...marketingLogic, ...operationsLogic, ...campaignLogic].map((t) => [t.slug, t]),
)

export const getToolLogic = (slug: string) => bySlug.get(slug)
