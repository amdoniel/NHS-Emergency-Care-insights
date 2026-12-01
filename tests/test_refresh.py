import csv
import hashlib
import tempfile
import unittest
from pathlib import Path
from pipeline.refresh import COLUMNS, ValidationError, read_source, refresh, RAW, MANIFEST

class PipelineTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.path = Path(self.tmp.name) / 'test.csv'
        self.row = dict.fromkeys(COLUMNS, '0')
        self.row.update({'Period':'MSitAE-JANUARY-2026','Org Code':'X1','Org name':'Example','Parent Org':'Region'})
        self.total = self.row.copy(); self.total.update({'Period':'TOTAL','Org Code':'TOTAL','Org name':'TOTAL'})
    def tearDown(self): self.tmp.cleanup()
    def write(self, rows):
        with self.path.open('w',newline='',encoding='utf-8') as f:
            w=csv.DictWriter(f,fieldnames=COLUMNS); w.writeheader(); w.writerows(rows)
        return hashlib.sha256(self.path.read_bytes()).hexdigest()
    def test_valid_and_bad_checksum(self):
        digest=self.write([self.row,self.total]); self.assertEqual(len(read_source(self.path,'2026-01',digest)[0]),1)
        with self.assertRaises(ValidationError): read_source(self.path,'2026-01','wrong')
    def test_duplicate_provider_and_invalid_count(self):
        digest=self.write([self.row,self.row,self.total])
        with self.assertRaises(ValidationError): read_source(self.path,'2026-01',digest)
        self.row[COLUMNS[4]]=''; digest=self.write([self.row,self.total])
        with self.assertRaises(ValidationError): read_source(self.path,'2026-01',digest)
    def test_inconsistent_total_and_period(self):
        self.row[COLUMNS[4]]='1'; digest=self.write([self.row,self.total])
        with self.assertRaises(ValidationError): read_source(self.path,'2026-01',digest)
        self.row['Period']='MSitAE-FEBRUARY-2026'; digest=self.write([self.row,self.total])
        with self.assertRaises(ValidationError): read_source(self.path,'2026-01',digest)
    def test_real_files_reconcile(self):
        if not RAW.exists() or not all((RAW/name).exists() for name in ['February-2026-CSV-Dl8t54.csv','Monthly-AE-January-2026-revised-3dker.csv','Monthly-AE-March-2026-revised-flkg42.csv']): self.skipTest('Source files are not available locally')
        result=refresh(MANIFEST,RAW,Path(self.tmp.name)/'output')
        self.assertEqual({x['month']:x['attendance_total'] for x in result['files']},{'2026-01':2235696,'2026-02':2043572,'2026-03':2351347})

if __name__ == '__main__': unittest.main()
