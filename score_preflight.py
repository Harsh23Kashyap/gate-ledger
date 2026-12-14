"""Local CSV receipt for a gate-matched benign calibration set."""
import argparse,csv,json,math
from pathlib import Path

def read(path,labeled=False):
    if path.stat().st_size>5_000_000:raise ValueError('Each CSV must be at most5MB')
    with path.open(newline='',encoding='utf-8-sig') as stream:
        reader=csv.reader(stream);header=next(reader,[]);wanted=['score','gate','label'] if labeled else ['score','gate']
        if header!=wanted:raise ValueError('Header must be '+','.join(wanted))
        rows=[]
        for line,fields in enumerate(reader,2):
            if len(fields)!=len(wanted) or any(not x.strip() for x in fields):raise ValueError(f'Row{line}: missing or extra fields')
            try:values=[float(x) for x in fields]
            except ValueError:raise ValueError(f'Row{line}: fields must be numeric') from None
            if not math.isfinite(values[0]) or values[1] not in (0,1) or (labeled and values[2] not in (0,1)):raise ValueError(f'Row{line}: invalid score, gate or label')
            rows.append(values)
            if len(rows)>100000:raise ValueError('At most100000rows perfile')
    if not rows:raise ValueError('No data rows')
    return rows

def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('calibration',type=Path);parser.add_argument('evaluation',type=Path);a=parser.parse_args()
    try:
        cal=read(a.calibration);test=read(a.evaluation,True);gated=sorted(r[0] for r in cal if r[1]==1);k=math.ceil((len(gated)+1)*.95);cutoff=gated[k-1] if k<=len(gated) else None
        n=dict(benign=0,anomalies=0,gated_benign=0,gated_anomalies=0,false_alerts=0,true_alerts=0)
        for score,gate,label in test:
            n['anomalies' if label else 'benign']+=1
            if gate:
                n['gated_anomalies' if label else 'gated_benign']+=1
                if cutoff is not None and score>cutoff:n['true_alerts' if label else 'false_alerts']+=1
        print(json.dumps(dict(scope='Local score receipt; labels and stationarity unverified, no safety certification',alpha=.05,calibration_count=len(cal),gated_calibration_count=len(gated),cutoff=cutoff,cutoff_null_means='Positive infinity; no-alert fallback',counts=n),indent=2,allow_nan=False))
    except (ValueError,OSError) as e:parser.error(str(e))
if __name__=='__main__':main()
