import assert from 'node:assert/strict'
import test from 'node:test'
import {cards} from '../lib/postcards'
import {workRows,educationRows,route,flight} from '../lib/journey'

test('Work and education each place the latest entry first',()=>{
  assert.deepEqual(route(cards[0]).map(c=>c.anchor),['about','work','payments','vpn'])
  assert.deepEqual(workRows.map(r=>r[0]),['foundry','payments','vpn','virginia','cyient'])
  assert.deepEqual(educationRows.map(r=>r[0]),['fairfax','campus'])
  assert.equal(workRows[3][1],'Backend Engineer')
  assert.equal(workRows[1][2],'June 2025 – June 2026')
  assert.ok(!JSON.stringify(cards).toLowerCase().includes('cloud services'))
})
test('Selecting any print retains About me and the three distinct roles',()=>{
  for(const card of cards){
    const pages=route(card)
    assert.equal(pages[0].card,card)
    assert.equal(new Set(pages.map(p=>p.anchor)).size,pages.length)
    for(const id of ['about','work','payments','vpn'])assert.ok(pages.some(p=>p.anchor===id))
  }
})
test('The card lifts and matches the location and velocity of the scrolling page',()=>{
  assert.equal(flight(0).lift,0)
  assert.equal(flight(.225).lift,1)
  assert.equal(flight(.225).settle,0)
  for(const t of [.92,.975,1]){
    const pose=flight(t)
    assert.equal(pose.drift,1)
    assert.equal(pose.settle,1)
    assert.equal(pose.reveal,1)
    assert.equal(pose.lift,0)
    assert.equal(pose.follow,1-t)
  }
  const delta=.0001
  const speed=(flight(.92).follow-flight(.92-delta).follow)/delta
  assert.ok(Math.abs(speed+1)<.001)
})
test('Scrolling works identically in reverse without accumulating state',()=>{
  const at=Array.from({length:101},(_,i)=>flight(i/100))
  for(let i=at.length-1;i>=0;i--)assert.deepEqual(flight(i/100),at[i])
})
