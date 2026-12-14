"""Independently count alert masks and finite rank positions."""
import gzip,hashlib,json,math
from pathlib import Path
R=Path(__file__).resolve().parent

def main():
    for name,digest in json.loads((R/'seal.json').read_text()).items():assert hashlib.sha256((R/name).read_bytes()).hexdigest()==digest,name
    base=json.loads(gzip.decompress((R/'data/raw.json.gz').read_bytes()));rows=json.loads((R/'analysis/results.json').read_text())['rows']
    seen=set();checks=0
    for row in rows:
        key=(row['seed'],row['rho'],row['shift']);assert key not in seen;seen.add(key)
        x,e,z,f=base[str(row['seed'])];rho=row['rho'];scale=(1-rho**2)**.5
        c=[rho*v+scale*w for v,w in zip(x,e)];g=[c[i] for i in range(4096) if x[i]>1]
        assert row['gated_calibration_count']==len(g)
        thresholds={}
        for name,values in [('global_quantile',c),('gated_quantile',g)]:
            k=math.ceil((len(values)+1)*.95);thresholds[name]=sorted(values)[k-1] if k<=len(values) else None
        mean=sum(c)/len(c);sd=(sum((v-mean)**2 for v in c)/len(c))**.5
        thresholds.update(three_sigma=mean+3*sd,population_global=1.6448536269514722)
        y=[rho*v+scale*w+row['shift']+(2.5 if i%4==0 else 0) for i,(v,w) in enumerate(zip(z,f))]
        bn={i for i in range(4096) if i%4};an=set(range(4096))-bn;gate={i for i,v in enumerate(z) if v>1}
        for name,t in thresholds.items():
            p=row['policies'][name];assert abs(p['threshold']-t)<1e-12
            alerts={i for i in gate if y[i]>t}
            expected=dict(benign=len(bn),anomalies=len(an),gated_benign=len(bn&gate),gated_anomalies=len(an&gate),false_alerts=len(alerts&bn),true_alerts=len(alerts&an))
            for k,v in expected.items():assert p[k]==v,(key,name,k)
            for k,num,den in [('gated_false_alarm_rate','false_alerts','gated_benign'),('all_benign_false_alarm_rate','false_alerts','benign'),('conditional_recall','true_alerts','gated_anomalies'),('all_anomaly_recall','true_alerts','anomalies')]:assert p[k]==expected[num]/expected[den]
            checks+=1
    assert len(seen)==192
    rank_checks=0
    for n in range(1,41):
        for alpha in [.01,.05,.1,.2]:
            k=math.ceil((n+1)*(1-alpha))
            exceeded=0
            for heldout in range(n+1):
                calibration=[v for v in range(n+1) if v!=heldout]
                threshold=calibration[k-1] if k<=n else float('inf')
                exceeded+=heldout>threshold
            assert exceeded/(n+1)<=alpha+1e-15
            rank_checks+=1
    report=dict(passed=True,worlds=192,policy_masks=checks,finite_rank_checks=rank_checks,scope='Authored fixed Gaussian scores; no guarantee under shift or operational detector validation')
    (R/'analysis/check.json').write_text(json.dumps(report,indent=2)+'\n');print(report)
if __name__=='__main__':main()
