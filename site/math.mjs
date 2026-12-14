export function threshold(values, alpha = .05) {
  const k = Math.ceil((values.length + 1) * (1 - alpha));
  return k <= values.length ? [...values].sort((a,b)=>a-b)[k-1] : null;
}
export function calibrate(scores, gates, policy, alpha = .05) {
  if (policy === 'population_global') return 1.6448536269514722;
  if (policy === 'three_sigma') {
    const mean = scores.reduce((a,b)=>a+b,0)/scores.length;
    return mean + 3*Math.sqrt(scores.reduce((a,b)=>a+(b-mean)**2,0)/scores.length);
  }
  return threshold(policy === 'gated_quantile' ? scores.filter((_,i)=>gates[i]) : scores, alpha);
}
export function countRows(scores, gates, labels, cutoff) {
  const n={benign:0,anomalies:0,gated_benign:0,gated_anomalies:0,false_alerts:0,true_alerts:0};
  scores.forEach((y,i)=>{
    n[labels[i]?'anomalies':'benign']++;
    if(gates[i]){
      n[labels[i]?'gated_anomalies':'gated_benign']++;
      if(cutoff!==null&&y>cutoff)n[labels[i]?'true_alerts':'false_alerts']++;
    }
  });
  return n;
}
export function world(arrays,rho,shift,policy) {
  const [x,e,z,f]=arrays,scale=Math.sqrt(1-rho*rho);
  const calibration=x.map((v,i)=>rho*v+scale*e[i]);
  const gates=z.map(v=>v>1), labels=z.map((_,i)=>i%4===0);
  const scores=z.map((v,i)=>rho*v+scale*f[i]+shift+(labels[i]?2.5:0));
  const cutoff=calibrate(calibration,x.map(v=>v>1),policy);
  return {calibration,scores,gates,labels,cutoff,counts:countRows(scores,gates,labels,cutoff)};
}
export function parseCsv(text, labeled=false) {
  const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
  if(lines.length<2)throw new Error('Provide a header and at least one data row.');
  const headers=lines[0].split(',').map(x=>x.trim());
  const wanted=labeled?['score','gate','label']:['score','gate'];
  if(headers.length!==wanted.length||headers.some((v,i)=>v!==wanted[i]))throw new Error('Header must be '+wanted.join(',')+'. Numeric CSV only; quoted fields are not supported.');
  const rows=lines.slice(1).map((line,i)=>{
    const fields=line.split(',').map(x=>x.trim());
    if(fields.length!==wanted.length||fields.some(x=>x===''))throw new Error(`Row ${i+2}: missing or extra fields.`);
    const values=fields.map(Number);
    if(!Number.isFinite(values[0])||![0,1].includes(values[1])||(labeled&&![0,1].includes(values[2])))throw new Error(`Row ${i+2}: use a finite score and 0/1 for gate and label.`);
    return values;
  });
  if(rows.length>100000)throw new Error('Limit each file to 100,000 rows.');
  return rows;
}
