"""Recompute frozen score outcomes without replacing saved observations."""
import gzip,hashlib,json,shutil,subprocess,sys,tempfile
from pathlib import Path
R=Path(__file__).resolve().parent

def main():
    for name,digest in json.loads((R/'seal.json').read_text()).items():assert hashlib.sha256((R/name).read_bytes()).hexdigest()==digest,name
    expected=(R/'data/raw-sha256.txt').read_text().split()[0]
    assert hashlib.sha256((R/'data/raw.json.gz').read_bytes()).hexdigest()==expected
    with tempfile.TemporaryDirectory(prefix='gate-ledger-') as td:
        dest=Path(td)
        for name in ['PROTOCOL.md','generate.py','study.py','check.py','population_reference.py','seal.json']:shutil.copy2(R/name,dest/name)
        shutil.copytree(R/'data',dest/'data');(dest/'analysis').mkdir()
        for script in ['study.py','check.py','population_reference.py']:subprocess.run([sys.executable,script],cwd=dest,check=True)
        assert (dest/'analysis/results.json').read_bytes()==(R/'analysis/results.json').read_bytes()
        saved=json.loads((R/'analysis/population-reference.json').read_text())['rows'];fresh=json.loads((dest/'analysis/population-reference.json').read_text())['rows']
        for a,b in zip(saved,fresh):
            for name in a:assert abs(a[name]-b[name])<1e-10
    print('All frozen files and raw-input hash passed; isolated outcomes byte-identical; population reference agrees within1e-10.')
if __name__=='__main__':main()
