import { isLive, type MomentRepository } from '../domain/moment/moment.ts'

/**
 * Closes the issue behind every moment whose time is up. An issue that is
 * both a note and a story closes once both have expired. Returns the closed
 * issue numbers.
 */
export async function expireMoments(repository: MomentRepository, now: Date): Promise<number[]> {
  const moments = await repository.listOpen()
  const live = new Set(moments.filter((moment) => isLive(moment, now)).map(({ id }) => id))
  const expired = [...new Set(moments.map(({ id }) => id))].filter((id) => !live.has(id))
  for (const id of expired) await repository.close(id)
  return expired
}
