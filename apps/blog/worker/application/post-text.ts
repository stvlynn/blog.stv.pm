import type { Env } from '../env';
import { blogBasePath, postTextPath, type PostText } from '../domain/highlight';
import { readSiteJson } from '../infrastructure/assets';

/** A post's text blocks as the build published them, or `undefined` for no such post. */
export const readPostText = (env: Env, origin: string, id: string) => readSiteJson<PostText>(env, origin, postTextPath(blogBasePath, id));
