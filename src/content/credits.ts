import creditsData from '../../content/credits.json'

export interface ImageCredit {
  title: string
  holder: string
  via: string
  licence: string
  label?: string
}

const credits = creditsData as Record<string, ImageCredit>

export function getCredit(creditId: string): ImageCredit | undefined {
  return credits[creditId]
}
