import 'dotenv/config'
import * as ftp from 'basic-ftp'
import fs from 'node:fs/promises'
import path from 'node:path'
import { Prospect } from './types'
import { runClaude as runClaude } from './run-claude'

const main = async () => {
    const ftpClient = new ftp.Client()
    try {
        await ftpClient.access({
            host: 'hotsoft.pl',
            port: 21,
            user: process.env.FTP_USER,
            password: process.env.FTP_PASSWORD,
            secure: false,
        })

        await ftpClient.downloadTo('companies.json', '/companies.json')
        const raw = await fs.readFile('companies.json', 'utf8')
        const prospects = JSON.parse(raw) as Prospect[]

        for (let i = 0; i < prospects.length; i++) {
            const prospect = prospects[i]
            console.log(`Processing ${prospect.domain} (${i + 1}/${prospects.length} prospects)`)

            const alreadyGenerated = await ftpClient.size(`/${prospect.slug}.html`)
                .then(() => true, () => false).catch(() => false)
            if (alreadyGenerated) {
                console.log('Arleady generated')
                continue
            }

            await ftpClient.downloadTo('old-website.html', `/old-${prospect.slug}.html`)
            const rawHtml = await fs.readFile('old-website.html', 'utf8')
            const optimizedHtml = rawHtml
                .replace(/<style[\s\S]*?<\/style>/gi, '')
                .replace(/<script[\s\S]*?<\/script>/gi, '')
                .replace(/<!--[\s\S]*?-->/g, '')
                .replace(/<(meta|link|noscript)[^>]*>/gi, '')
                .replace(/\s{2,}/g, ' ')
                .trim()
            await fs.writeFile('old-website.html', optimizedHtml, 'utf8')
            await ftpClient.downloadTo('old-screenshot.jpg', `/${prospect.slug}.jpg`)
            await fs.cp(path.join(__dirname, 'template-website.html'), 'new-website.html')

            try {
                await runClaude(prospect)
                await ftpClient.uploadFrom(`new-website.html`, `/${prospect.slug}.html`)
                console.log(`Success: https://demo.hotsoft.pl/${prospect.slug}`)
            } catch (e) {
                console.error(e)
                if (e.toString().includes("You're out of extra usage")) {
                    console.log('Sleep 20 min.')
                    await new Promise(r => setTimeout(r, 60_000 * 20))
                    i--;
                }
            }
        }
    } catch (e) {
        console.error(e)
    } finally {
        await fs.rm('new-website.html', { force: true }).catch(() => { })
        await fs.rm('old-website.html', { force: true }).catch(() => { })
        await fs.rm('old-screenshot.jpg', { force: true }).catch(() => { })
        await fs.rm('companies.json', { force: true }).catch(() => { })
        ftpClient.close()
    }
}

main()