import { spawn } from 'child_process'
import fs from 'fs'
import path from 'path'
import { Prospect, UserReview } from './types'
import os from 'os'

export const runClaude = async (prospect: Prospect): Promise<void> => {
  const prompt = getPrompt(prospect)
  const promptFile = path.join(os.tmpdir(), `${prospect.slug}.txt`)
  fs.writeFileSync(promptFile, prompt)

  try {
    await new Promise<void>((resolve, reject) => {
      console.log('Running claude, may take a while...')
      const child = spawn('claude', ['-p', '--dangerously-skip-permissions'], { stdio: ['pipe', 'pipe', 'pipe'] })
      fs.createReadStream(promptFile).pipe(child.stdin!)

      let stdout = ''
      let stderr = ''
      child.stdout?.on('data', (d: Buffer) => { stdout += d })
      child.stderr?.on('data', (d: Buffer) => { stderr += d })

      child.on('close', code => {
        if (code === 0) {
          console.log('claude finished successfully')
          if (stdout) console.log('stdout:', stdout.trim())
          resolve()
        } else {
          console.error(`claude exited with code ${code}`)
          if (stdout) console.error('stdout:', stdout.trim())
          if (stderr) console.error('stderr:', stderr.trim())
          reject(new Error(`claude exited ${code}: ${stderr || stdout || '(no output)'}`))
        }
      })

      child.on('error', (err) => {
        console.error('failed to spawn claude:', err.message)
        reject(err)
      })
    })
  } catch (e) {
    console.error('draft generation failed')
    throw e
  }
}

const formatReviews = (reviews: UserReview[] | null): string => {
  if (!reviews || reviews.length === 0) return 'No reviews available.'
  return reviews
    .filter(r => r.Rating >= 4)
    .slice(0, 8)
    .map(r => `- ${r.Name} (${r.Rating}/5 stars): "${r.Description}"`)
    .join('\n')
}

const getPrompt = (prospect: Prospect) => {
  const formattedReviews = formatReviews(prospect.userReviews)
  return `
@CLAUDE.md

=== BUSINESS DATA ===
<business>
  <name>${prospect.title}</name>
  <category>${prospect.category}</category>
  <phone>${prospect.phone}</phone>
  <email>${prospect.emails ?? 'N/A'}</email>
  <address>${prospect.address}</address>
  <rating>${prospect.reviewRating} (${prospect.reviewCount} reviews)</rating>
  <description>${prospect.descriptions ?? 'N/A'}</description>
</business>

=== REVIEWS DATA ===
${formattedReviews}
`
}