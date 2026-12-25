import 'server-only'
import type { ToolContent } from '../types'
import { marketplaceContent } from './marketplace'
import { financeContent } from './finance'
import { marketingContent } from './marketing'
import { campaignContent } from './campaign'
import { operationsContent } from './operations'

const all: Record<string, ToolContent> = {
    ...marketplaceContent, ...financeContent, ...marketingContent, ...campaignContent, ...operationsContent,
}

export const getToolContent = (slug: string): ToolContent | undefined => all[slug]
