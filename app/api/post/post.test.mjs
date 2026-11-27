// Samples of the door POST /api/post (`npm run test:post`): exit code 1 on any miss.
import { handle } from './post.mjs'

let failures = 0
const check = (label, ok, detail = '') => {
  if (!ok) failures++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${ok ? '' : `\n     ${detail}`}`)
}
const count = (text) => text.split(/\s+/).filter(Boolean).length

const a = await handle({ title: 'Как выбрать ноутбук', words: 150 })
check('150 words asked → 150 words', a.status === 200 && count(a.body.text) === 150, JSON.stringify(a).slice(0, 200))
check('the title words appear in the text', a.status === 200 && a.body.text.toLowerCase().includes('ноутбук'))
const b = await handle({ title: 'Как выбрать ноутбук', words: 150 })
check('the same input → the same text', JSON.stringify(a) === JSON.stringify(b))
const d = await handle({ title: 'Default length' })
check('no words → 100 words', d.status === 200 && d.body.words === 100 && count(d.body.text) === 100, JSON.stringify(d).slice(0, 200))
const m = await handle({ title: 'Edge', words: 500 })
check('500 words → 500 words', m.status === 200 && count(m.body.text) === 500)
for (const [label, input] of [['99 words', { title: 'x', words: 99 }], ['600 words', { title: 'x', words: 600 }], ['words 150.5', { title: 'x', words: 150.5 }], ['words "150"', { title: 'x', words: '150' }]]) {
  const r = await handle(input)
  check(`${label} → 422 words-out-of-range`, r.status === 422 && r.body.error === 'words-out-of-range', JSON.stringify(r))
}
for (const [label, input] of [['no title', {}], ['empty title', { title: '  ' }], ['a title of 201 characters', { title: 'a'.repeat(201) }]]) {
  const r = await handle(input)
  check(`${label} → 422 title-required`, r.status === 422 && r.body.error === 'title-required', JSON.stringify(r))
}

if (failures) { console.error(`===TEST_POST_FAILED=== ${failures}`); process.exit(1) }
console.log('===TEST_POST_OK===')
