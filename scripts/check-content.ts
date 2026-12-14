import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseFrontmatter } from '../src/content/frontmatter.ts'
import { entryFrontmatterSchema, type EntryFrontmatter } from '../src/content/schema.ts'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const entriesDir = resolve(root, 'content/entries')
const creditsPath = resolve(root, 'content/credits.json')
const imagesDir = resolve(root, 'public/images')

const REQUIRED_UNITS = ['Unit 2', 'Unit 3', 'Unit 4']
const PLACEHOLDER_PATTERN = /\[(QUOTE NEEDED|CITATION NEEDED|ENTRY TEXT NEEDED)[^\]]*\]|\[\.\.\.\]/g

interface ParsedEntry {
  file: string
  data: EntryFrontmatter
  body: string
  wordCount: number
}

function loadEntries(): ParsedEntry[] {
  if (!existsSync(entriesDir)) {
    console.error(`No such directory: ${entriesDir}`)
    process.exit(1)
  }
  const files = readdirSync(entriesDir).filter((f) => f.endsWith('.md'))
  const entries: ParsedEntry[] = []
  const errors: string[] = []

  for (const file of files) {
    const raw = readFileSync(resolve(entriesDir, file), 'utf-8')
    const { data, content } = parseFrontmatter(raw)
    const result = entryFrontmatterSchema.safeParse(data)
    if (!result.success) {
      errors.push(
        `${file}: invalid frontmatter\n${result.error.issues
          .map((issue) => `    ${issue.path.join('.')}: ${issue.message}`)
          .join('\n')}`,
      )
      continue
    }
    const body = content.trim()
    const wordCount = body.split(/\s+/).filter(Boolean).length
    entries.push({ file, data: result.data, body, wordCount })
  }

  if (errors.length) {
    console.error('FAIL: frontmatter errors\n' + errors.join('\n'))
    process.exit(1)
  }
  return entries
}

function loadCredits(): Record<string, unknown> {
  if (!existsSync(creditsPath)) return {}
  return JSON.parse(readFileSync(creditsPath, 'utf-8'))
}

function main() {
  const entries = loadEntries()
  const credits = loadCredits()
  const failures: string[] = []
  const warnings: string[] = []

  // FAIL: fewer than 4 entries
  if (entries.length < 4) {
    failures.push(`Only ${entries.length} entries found — rubric requires at least 4.`)
  }

  // FAIL: any required unit missing
  for (const unit of REQUIRED_UNITS) {
    if (!entries.some((e) => e.data.unit.startsWith(unit))) {
      failures.push(`No entry found for "${unit}".`)
    }
  }

  // FAIL: missing citation or source type; missing image credits
  for (const entry of entries) {
    if (!entry.data.sourceCitation || entry.data.sourceCitation.trim() === '') {
      failures.push(`${entry.file}: missing sourceCitation.`)
    }
    if (!entry.data.sourceType) {
      failures.push(`${entry.file}: missing sourceType.`)
    }
    // Every image this entry references — the hero/source-wall images AND
    // the supporting wall panel, which used to be checked for a credits
    // entry but not a real file on disk (a missing or renamed file would
    // only surface as a texture silently failing to load in the deployed
    // build, not here).
    const allImages = [...entry.data.images, ...(entry.data.supportingImage ? [entry.data.supportingImage] : [])]
    for (const image of allImages) {
      const credit = credits[image.creditId] as { licence?: string } | undefined
      if (!credit || !credit.licence) {
        failures.push(
          `${entry.file}: image "${image.file}" has no credits.json entry with a licence (creditId: ${image.creditId}).`,
        )
      }
      if (!existsSync(resolve(imagesDir, image.file))) {
        failures.push(`${entry.file}: image "${image.file}" has no matching file in public/images/.`)
      }
    }
  }

  // FAIL: fewer than 3 distinct source types
  const distinctTypes = new Set(entries.map((e) => e.data.sourceType))
  if (distinctTypes.size < 3) {
    failures.push(
      `Only ${distinctTypes.size} distinct source type(s) across the project (${[...distinctTypes].join(', ') || 'none'}) — rubric requires at least 3 of 4 (textual, material, visual, oral).`,
    )
  }

  // WARN: under 500 words
  for (const entry of entries) {
    if (entry.wordCount < 500) {
      warnings.push(`${entry.file}: ${entry.wordCount} words, under the 500-word minimum.`)
    }
  }

  // WARN: placeholder markers remaining
  for (const entry of entries) {
    const text = entry.body + JSON.stringify(entry.data)
    const matches = text.match(PLACEHOLDER_PATTERN)
    if (matches) {
      warnings.push(`${entry.file}: ${matches.length} placeholder marker(s) remaining (${[...new Set(matches)].join(', ')}).`)
    }
  }

  // WARN: unapproved generated fields
  for (const entry of entries) {
    if (entry.data.generated.length > 0) {
      warnings.push(
        `${entry.file}: generated field(s) [${entry.data.generated.join(', ')}] — confirm these are listed and approved in REVIEW.md.`,
      )
    }
  }

  // Summary table
  console.log('\nEntry summary:')
  console.log('id'.padEnd(22) + 'unit'.padEnd(10) + 'type'.padEnd(10) + 'words'.padEnd(8) + 'status')
  for (const entry of entries.sort((a, b) => a.data.order - b.data.order)) {
    const unitNum = entry.data.unit.match(/Unit (\d)/)?.[1] ?? '?'
    console.log(
      entry.data.id.padEnd(22) +
        `U${unitNum}`.padEnd(10) +
        entry.data.sourceType.padEnd(10) +
        String(entry.wordCount).padEnd(8) +
        entry.data.status,
    )
  }

  if (warnings.length) {
    console.log('\nWarnings:')
    warnings.forEach((w) => console.log(`  - ${w}`))
  }

  if (failures.length) {
    console.log('\nFAILURES:')
    failures.forEach((f) => console.log(`  - ${f}`))
    console.log(`\n${failures.length} failure(s), ${warnings.length} warning(s).`)
    process.exit(1)
  }

  console.log(`\nPASS (${warnings.length} warning(s)).`)
}

main()
