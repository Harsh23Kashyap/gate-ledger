"""Evaluate the prospectively declared authored score/gate diagnostic."""
import gzip,hashlib,json,math,random,statistics
from pathlib import Path
R=Path(__file__).resolve().parent
ALPHA=.05

def quantile(values):
    k=math.ceil((len(values)+1)*(1-ALPHA))
    return sorted(values)[k-1] if k<=len(values) else None

def scores(raw,rho,shift=0):
    return [rho*x+math.sqrt(1-rho*rho)*e+shift for x,e in zip(raw[0],raw[1])]

def evaluate(base):
    rows=[]
    for seed,raw in base.items():
        for rho in [0,.5,.9]:
            calibration=scores(raw[:2],rho)
            gated=[y for x,y in zip(raw[0],calibration) if x>1]
            thresholds={'three_sigma':statistics.mean(calibration)+3*statistics.pstdev(calibration),'global_quantile':quantile(calibration),'gated_quantile':quantile(gated),'population_global':1.6448536269514722}
            for shift in [0,.75]:
                benign=scores(raw[2:],rho,shift)
                test=[y+(2.5 if i%4==0 else 0) for i,y in enumerate(benign)]
                counts={}
                for policy,threshold in thresholds.items():
                    n=dict(benign=0,anomalies=0,gated_benign=0,gated_anomalies=0,false_alerts=0,true_alerts=0)
                    for i,(x,y) in enumerate(zip(raw[2],test)):
                        anomaly=i%4==0;gate=x>1
                        n['anomalies' if anomaly else 'benign']+=1
                        if gate:
                            n['gated_anomalies' if anomaly else 'gated_benign']+=1
                            if threshold is not None and y>threshold:n['true_alerts' if anomaly else 'false_alerts']+=1
                    n.update(threshold=threshold,gated_false_alarm_rate=n['false_alerts']/n['gated_benign'],all_benign_false_alarm_rate=n['false_alerts']/n['benign'],conditional_recall=n['true_alerts']/n['gated_anomalies'],all_anomaly_recall=n['true_alerts']/n['anomalies'])
                    counts[policy]=n
                rows.append(dict(id=f'S{seed}-R{rho}-D{shift}',seed=int(seed),rho=rho,shift=shift,calibration_count=len(calibration),gated_calibration_count=len(gated),policies=counts))
    return rows

def main():
    for name,digest in json.loads((R/'seal.json').read_text()).items():assert hashlib.sha256((R/name).read_bytes()).hexdigest()==digest,name
    raw=json.loads(gzip.decompress((R/'data/raw.json.gz').read_bytes()))
    rows=evaluate(raw)
    (R/'analysis').mkdir(exist_ok=True)
    (R/'analysis/results.json').write_text(json.dumps({'scope':'Authored Gaussian scores and fixed trigger, not original network data or GMM reproduction','rows':rows},indent=2,allow_nan=False)+'\n')
    print('Saved',len(rows),'worlds. No model fit, packet transmission or paper trace reproduction.')
if __name__=='__main__':main()
