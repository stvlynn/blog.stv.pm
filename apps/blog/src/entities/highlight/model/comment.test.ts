import { describe, expect, it } from 'vitest';
import { commentBody, parseCommentHtml } from './comment';

const post = 'https://stv.pm/blog/posts/x/';
const isPost = (url: URL) => url.origin + url.pathname === post || url.origin + url.pathname === 'https://stv.pm/blog/en/posts/x/';

/** `bodyHTML` as GitHub rendered `commentBody(…)` (checked against its markdown API). */
const rendered = `<blockquote>
<p dir="auto"><a href="https://stv.pm/blog/posts/x/?hl=1.20-1.60" rel="nofollow">独自过生日，没买蛋糕[1]</a><a href="https://stv.pm/blog/posts/x/?hl=1.20-1.60" rel="nofollow"></a></p>
</blockquote>
<p dir="auto">读者写的内容</p>
<div class="highlight highlight-source-js" dir="auto"><pre class="notranslate"><span class="pl-s1">code</span></pre></div>`;

describe('inline comment format', () => {
  it('carries the passage in an empty link at the end of the quote line', () => {
    expect(commentBody('独自过生日，没买蛋糕[1]', `${post}?hl=1.20-1.60`, ' 读者写的内容 ')).toBe(
      `> [独自过生日，没买蛋糕\\[1\\]](${post}?hl=1.20-1.60)[](${post}?hl=1.20-1.60)\n\n读者写的内容`,
    );
  });

  it('reads the passage from the meta link and leaves out the quote', () => {
    expect(parseCommentHtml(rendered, isPost)).toEqual({
      anchor: { start: { block: 1, offset: 20 }, end: { block: 1, offset: 60 } },
      html: `<p dir="auto">读者写的内容</p>
<div class="highlight highlight-source-js" dir="auto"><pre class="notranslate"><span class="pl-s1">code</span></pre></div>`,
    });
  });

  it('ignores ordinary comments, even ones quoting a link to the post', () => {
    expect(parseCommentHtml('<p dir="auto">Nice post.</p>', isPost)).toBeUndefined();
    expect(parseCommentHtml(`<blockquote><p dir="auto"><a href="${post}?hl=1.20-1.60" rel="nofollow">words</a></p></blockquote>`, isPost)).toBeUndefined();
  });

  it('ignores meta links to other posts or without a valid passage', () => {
    expect(parseCommentHtml('<p dir="auto"><a href="https://stv.pm/blog/posts/y/?hl=1.20-1.60" rel="nofollow"></a></p>', isPost)).toBeUndefined();
    expect(parseCommentHtml(`<p dir="auto"><a href="${post}?hl=2.0-1.0" rel="nofollow"></a></p>`, isPost)).toBeUndefined();
  });

  it('keeps the comment when its author has removed the quote but not the meta', () => {
    expect(parseCommentHtml(`<p dir="auto">Edited.<a href="${post}?hl=0.0-0.5" rel="nofollow"></a></p>`, isPost)).toEqual({
      anchor: { start: { block: 0, offset: 0 }, end: { block: 0, offset: 5 } },
      html: '<p dir="auto">Edited.</p>',
    });
  });
});
