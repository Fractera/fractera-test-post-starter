// The work of the door POST /api/post: returns a post of the asked word count for a title.
// A TEST starter of the Fractera marketplace (core step 862-7): no model, no key, no network — the text is built from the title by a
// fixed rule, so the same input always gives the same text and the count of words is exact. Pure: route.ts checks the key.
const FILLER = ['about', 'this', 'topic', 'the', 'post', 'tells', 'a', 'short', 'story', 'with', 'one', 'clear', 'idea', 'and',
  'a', 'simple', 'example', 'for', 'every', 'reader', 'who', 'wants', 'to', 'learn', 'more']
export const MIN_WORDS = 100
export const MAX_WORDS = 500

export function makePost(title, words) {
  const own = title.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
  const out = []
  for (let i = 0; out.length < words; i += 1) {
    // Every third word comes from the title, the rest from the filler: the topic stays visible, the rule stays fixed.
    out.push(own.length && i % 3 === 0 ? own[(i / 3) % own.length] : FILLER[i % FILLER.length])
  }
  const sentences = []
  for (let i = 0; i < out.length; i += 10) {
    const part = out.slice(i, i + 10)
    part[0] = part[0][0].toUpperCase() + part[0].slice(1)
    sentences.push(`${part.join(' ')}.`)
  }
  return sentences.join(' ')
}

export async function handle(input, caller) { // caller: who called (route.ts) — this test door answers everyone with the node key the same
  const title = typeof input?.title === 'string' ? input.title.trim() : ''
  if (!title || title.length > 200) return { status: 422, body: { error: 'title-required', reason: 'title: a non-empty string of at most 200 characters' } }
  const words = input?.words === undefined ? MIN_WORDS : input.words
  if (!Number.isInteger(words) || words < MIN_WORDS || words > MAX_WORDS) {
    return { status: 422, body: { error: 'words-out-of-range', reason: `words: an integer from ${MIN_WORDS} to ${MAX_WORDS}` } }
  }
  return { status: 200, body: { title, words, text: makePost(title, words) } }
}
