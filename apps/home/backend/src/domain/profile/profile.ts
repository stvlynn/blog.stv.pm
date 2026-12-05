/** The site owner's public profile, as the avatar shows it. */
export interface Profile {
  readonly login: string
  /** Square image; accepts a size parameter (see the repository). */
  readonly avatarUrl: string
}

/** Port: where the owner's profile comes from. */
export interface ProfileRepository {
  get(login: string): Promise<Profile>
}
