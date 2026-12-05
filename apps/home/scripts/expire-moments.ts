import { expireMoments } from '../backend/src/application/expire-moments.ts'
import { ConfigurationError } from '../backend/src/domain/shared/errors.ts'
import { GitHubMomentRepository } from '../backend/src/infrastructure/github/github-moment-repository.ts'
import { site } from '../frontend/src/shared/config/site.ts'

// Run on a schedule by .github/workflows/moments.yml with the workflow's token.
const token = process.env.GITHUB_TOKEN?.trim()
if (!token) throw new ConfigurationError('GITHUB_TOKEN is required to close expired moments.')

const repository = new GitHubMomentRepository({ ...site.moments, token })
const closed = await expireMoments(repository, new Date())
console.log(
  closed.length > 0
    ? `Closed expired moments: ${closed.map((id) => `#${id}`).join(', ')}`
    : 'No moment has expired.'
)
