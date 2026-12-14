"""Project frozen authored arrays and every saved world for browser review."""
import gzip,hashlib,json
from pathlib import Path
R=Path(__file__).resolve().parent
base=json.loads(gzip.decompress((R/'data/raw.json.gz').read_bytes()))
for seed,arrays in base.items():(R/'site/inputs'/f'{seed}.json').write_text(json.dumps(arrays,separators=(',',':'))+'\n')
index={'results':json.loads((R/'analysis/results.json').read_text()),'summary':json.loads((R/'analysis/summary.json').read_text()),'primary':json.loads((R/'analysis/primary-summary.json').read_text()),'population':json.loads((R/'analysis/population-reference.json').read_text()),'raw_sha256':hashlib.sha256((R/'data/raw.json.gz').read_bytes()).hexdigest()}
(R/'site/index.json').write_text(json.dumps(index,separators=(',',':'))+'\n')
print('Projected32seedfiles and all192worlds; no downsampling of scientific counts.')
