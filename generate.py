"""Generate only the predeclared authored Gaussian score inputs."""
import gzip,json,random
from pathlib import Path
R=Path(__file__).resolve().parent

def main():
    dest=R/'data/raw.json.gz'
    if dest.exists():raise SystemExit('Refusing to overwrite frozen inputs')
    base={}
    for seed in range(1000,1032):
        a=random.Random(seed*2);b=random.Random(seed*2+1)
        base[str(seed)]=[[a.gauss(0,1) for _ in range(4096)],[a.gauss(0,1) for _ in range(4096)],[b.gauss(0,1) for _ in range(4096)],[b.gauss(0,1) for _ in range(4096)]]
    dest.parent.mkdir(exist_ok=True)
    dest.write_bytes(gzip.compress((json.dumps(base,separators=(',',':'),allow_nan=False)+'\n').encode(),mtime=0))
    print('Generated32seeds with independent calibration/test streams; authored inputs only.')
if __name__=='__main__':main()
