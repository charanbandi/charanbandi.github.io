import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { adjacent, byHash, cards, categories, group, postcardHash, printPath } from '../lib/postcards'

test('twelve distinct illustrated stories, each with an existing image and a stable address',()=>{
  assert.equal(new Set(cards.map(c=>c.image)).size,12)
  assert.deepEqual(categories.map(category=>group(category).length),[5,3,4])
  for (const card of cards) {
    assert.ok(existsSync('public'+printPath(card)))
    assert.equal(byHash(postcardHash(card)),card)
    if(card.link?.[1].startsWith('#postcard/'))assert.ok(byHash(card.link[1]))
    assert.equal(adjacent(adjacent(card,1),-1),card)
    assert.equal(adjacent(card,-12),card)
  }
  assert.equal(byHash('#about'),undefined)
})

test('About me and all three disciplines are in the collection',()=>{
  assert.equal(cards[0].title,'About me')
  const urls=group('Career').map(c=>c.link?.[1])
  for(const job of ['agents','payments','vpn'])assert.ok(urls.includes('/work/'+job))
})
