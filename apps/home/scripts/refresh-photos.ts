import { randomUUID } from 'node:crypto'
import { rename, rm, writeFile } from 'node:fs/promises'
import { readUnsplashSettings } from '../backend/src/infrastructure/config/env.ts'
import { UnsplashPhotoRepository } from '../backend/src/infrastructure/unsplash/unsplash-photo-repository.ts'

const photos = await new UnsplashPhotoRepository(readUnsplashSettings()).listLatest(12)
if (photos.length === 0) throw new Error('Unsplash returned no photos. Kept the current snapshot.')

const snapshot = new URL('../photos.json', import.meta.url)
const temporary = new URL(`../.photos-${randomUUID()}.tmp`, import.meta.url)
try {
  await writeFile(temporary, JSON.stringify(photos, null, 2) + '\n', { flag: 'wx' })
  await rename(temporary, snapshot)
} finally {
  await rm(temporary, { force: true })
}
console.log(`Saved ${photos.length} photos to ${snapshot.pathname}`)
