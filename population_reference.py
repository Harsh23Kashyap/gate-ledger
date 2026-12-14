"""Declared independent conditional Gaussian population reference."""
import json,math
from pathlib import Path

def sf(x):return .5*math.erfc(x/math.sqrt(2))
def tail(q,rho):
    n=4096;lo=1;hi=9;h=(hi-lo)/n
    def f(x):return math.exp(-x*x/2)/math.sqrt(2*math.pi)*sf((q-rho*x)/math.sqrt(1-rho*rho))
    total=f(lo)+f(hi)
    total+=sum((4 if i%2 else 2)*f(lo+i*h) for i in range(1,n))
    return total*h/3/sf(1)
def main():
    rows=[]
    for rho in [0,.5,.9]:
        lo,hi=-5.,8.
        for _ in range(60):
            mid=(lo+hi)/2
            if tail(mid,rho)>.05:lo=mid
            else:hi=mid
        rows.append(dict(rho=rho,stationary_gated_95th_percentile=(lo+hi)/2,conditional_tail_at_global95=tail(1.6448536269514722,rho)))
    Path('analysis/population-reference.json').write_text(json.dumps({'method':'Simpson4096segments on[1,9],60stepbisection; explanatory population control, not fitted threshold','rows':rows},indent=2)+'\n')
if __name__=='__main__':main()
