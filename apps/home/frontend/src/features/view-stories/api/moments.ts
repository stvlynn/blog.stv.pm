import { GitHubMomentRepository } from '@backend/infrastructure/github/github-moment-repository'
import type { Moment } from '@/entities/moment'
import { site } from '@/shared/config'

const repository = new GitHubMomentRepository(site.moments)

/**
 * The owner's open moments, read by the reader's browser straight from
 * GitHub's public API: an issue posted shows up without a deploy.
 */
export function listMoments(): Promise<Moment[]> {
  return repository.listOpen()
}
