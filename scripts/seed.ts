/**
 * PromptVault Seed Script
 * Usage: npx ts-node --skip-project scripts/seed.ts
 */
import { Pool } from '@neondatabase/serverless'
import * as path from 'path'
import * as fs from 'fs'

// Load .env.local manually
const envPath = path.resolve(__dirname, '../.env.local')
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n')
  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed && !trimmed.startsWith('#')) {
      const idx = trimmed.indexOf('=')
      if (idx > 0) {
        process.env[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim()
      }
    }
  }
}

async function seed() {
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL not found in .env.local')
    process.exit(1)
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  console.log('🌱 Seeding PromptVault database...\n')

  const { SEED_ASSETS } = await import('../src/lib/utils/seed-data')
  let inserted = 0, skipped = 0

  for (const asset of SEED_ASSETS) {
    try {
      // Check if already exists
      const existing = await pool.query(
        'SELECT id FROM assets WHERE title = $1 AND platform = $2',
        [asset.title, asset.platform]
      )
      if (existing.rows.length > 0) {
        console.log(`  ─  Already exists: ${asset.title}`)
        skipped++
        continue
      }

      await pool.query(`
        INSERT INTO assets
          (title, platform, type, content, tags, tier, rarity, source_repo, author_name, is_approved, vscode_installable)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      `, [
        asset.title, asset.platform, asset.type, asset.content,
        asset.tags || [], asset.tier, asset.rarity,
        asset.source_repo || null, asset.author_name || 'Community',
        true, asset.vscode_installable ?? false,
      ])
      console.log(`  ✓  ${asset.title}`)
      inserted++
    } catch (e: any) {
      console.log(`  ✗  ${asset.title}: ${e.message}`)
      skipped++
    }
  }

  await pool.end()
  console.log(`\n✅ Seed complete: ${inserted} inserted, ${skipped} skipped`)
  process.exit(0)
}

seed().catch(e => { console.error('❌ Fatal:', e.message); process.exit(1) })
