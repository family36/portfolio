import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parse,total,group,csv} from './data.mjs'
const rows=parse(readFileSync(new URL('sample.csv',import.meta.url),'utf8'))
const header='month,region,actual,target\n'
test('sample totals in cents',()=>{
 assert.equal(rows.length,48)
 assert.equal(total(rows).gap,9595700)
 assert.equal(group(rows,'month').length,12)
 assert.equal(group(rows,'region').find(r=>r.name==='East').gap,-3992400)
})
test('CSV roundtrip',()=>assert.deepEqual(parse(csv(rows)),rows))
test('weighted attainment and cents',()=>{
 const result=total(parse(header+'2026-07,North,10.05,20\n2026-07,South,89.95,80'))
 assert.equal(result.rate,1)
 assert.equal(result.gap,0)
})
test('invalid rows and duplicates rejected',()=>{
 for(const line of ['2026-00,A,1,2','2026-02,A,1,0','2026-02,=1,1,2','2026-02,A,1,2\n2026-02,A,3,4','2026-02,<b>,3,4'])assert.throws(()=>parse(header+line))
})