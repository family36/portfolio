export function parse(text){
 const lines=text.trim().split(/\r?\n/)
 if(lines.shift().trim().toLowerCase()!=='month,region,actual,target')throw Error('Use the four column names from the sample CSV.')
 if(!lines.length||lines.length>5000)throw Error('Provide 1 to 5,000 rows.')
 const seen=new Set()
 return lines.map((line,i)=>{
  const parts=line.split(',').map(x=>x.trim().replace(/^"([^"]*)"$/,'$1'))
  const [month,region,a,t]=parts
  const number=s=>/^\d{1,9}(\.\d{1,2})?$/.test(s)
  if(parts.length!==4||!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||!/^[\p{L}\d][\p{L}\d .&'_-]{0,39}$/u.test(region)||!number(a)||!number(t)||+t<=0)throw Error('Check row '+(i+2)+'. Use YYYY-MM, a region, nonnegative sales and a positive target.')
  const key=month+region.toLowerCase()
  if(seen.has(key))throw Error('Duplicate month and region at row '+(i+2)+'.')
  seen.add(key)
  return {month,region,actual:Math.round(a*100),target:Math.round(t*100)}
 }).sort((a,b)=>a.month.localeCompare(b.month))
}
export function total(rows){
 let a=0,t=0
 for(const r of rows){a+=r.actual;t+=r.target}
 return {actual:a,target:t,gap:a-t,rate:a/t}
}
export function group(rows,key){
 const groups=new Map()
 for(const r of rows){
  if(!groups.has(r[key]))groups.set(r[key],[])
  groups.get(r[key]).push(r)
 }
 return Array.from(groups,([name,items])=>({name,...total(items)}))
}
export function csv(rows){
 return ['month,region,actual,target',...rows.map(r=>[r.month,r.region,(r.actual/100).toFixed(2),(r.target/100).toFixed(2)].join(','))].join('\r\n')
}