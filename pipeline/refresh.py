"""Validate the selected NHS England files and build a local SQLite dataset."""
import csv
import hashlib
import json
import os
import re
import sqlite3
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / 'data/source_manifest.csv'
RAW = ROOT / 'data/raw'
OUTPUT = ROOT / 'data/processed'
COLUMNS = [
    'Period', 'Org Code', 'Parent Org', 'Org name',
    'A&E attendances Type 1', 'A&E attendances Type 2', 'A&E attendances Other A&E Department',
    'A&E attendances Booked Appointments Type 1', 'A&E attendances Booked Appointments Type 2',
    'A&E attendances Booked Appointments Other Department', 'Attendances over 4hrs Type 1',
    'Attendances over 4hrs Type 2', 'Attendances over 4hrs Other Department',
    'Attendances over 4hrs Booked Appointments Type 1', 'Attendances over 4hrs Booked Appointments Type 2',
    'Attendances over 4hrs Booked Appointments Other Department',
    'Patients who have waited 4-12 hs from DTA to admission',
    'Patients who have waited 12+ hrs from DTA to admission', 'Emergency admissions via A&E - Type 1',
    'Emergency admissions via A&E - Type 2', 'Emergency admissions via A&E - Other A&E department',
    'Other emergency admissions',
]
MONTHS = ('JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER')

class ValidationError(ValueError):
    pass

def read_source(path, month, expected_hash):
    if not re.fullmatch(r'\d{4}-(0[1-9]|1[0-2])', month):
        raise ValidationError(f'Invalid manifest month: {month}')
    if not path.is_file():
        raise ValidationError(f'Missing source: {path.name}')
    if hashlib.sha256(path.read_bytes()).hexdigest() != expected_hash:
        raise ValidationError(f'Checksum mismatch: {path.name}. Review revisions and update the manifest deliberately.')
    with path.open(encoding='utf-8-sig', newline='') as f:
        reader = csv.reader(f)
        header = next(reader, [])
        source_rows = list(reader)
    if month == '2024-09' and header == COLUMNS + ['', '', '', '', '', 'a']:
        # The September 2024 file has six empty fields after the published columns.
        if any(row[len(COLUMNS):] != [''] * 6 for row in source_rows):
            raise ValidationError(f'Unexpected values in extra columns in {path.name}')
        header = COLUMNS
        source_rows = [row[:len(COLUMNS)] for row in source_rows]
    if header != COLUMNS:
        raise ValidationError(f'Unexpected columns in {path.name}')
    if any(len(row) != len(COLUMNS) for row in source_rows):
        raise ValidationError(f'Malformed row in {path.name}')
    rows = [dict(zip(COLUMNS, row)) for row in source_rows]
    totals = [r for r in rows if (r.get('Org Code') or '').strip().upper() == 'TOTAL']
    if len(totals) != 1:
        raise ValidationError(f'Expected exactly one total row in {path.name}')
    total = totals[0]
    providers = [r for r in rows if r is not total]
    if not providers:
        raise ValidationError(f'No provider rows in {path.name}')
    expected_period = f"MSitAE-{MONTHS[int(month[5:])-1]}-{month[:4]}"
    seen = set()
    for row in rows:
        for col in COLUMNS[4:]:
            if not re.fullmatch(r'[0-9]+', row[col].strip()):
                raise ValidationError(f'Invalid or missing count in {path.name}: {col}')
        if row is total:
            continue
        code = row['Org Code'].strip()
        if not code or code in seen or not row['Org name'].strip():
            raise ValidationError(f'Missing or duplicate provider in {path.name}: {code}')
        seen.add(code)
        if row['Period'].strip() != expected_period:
            raise ValidationError(f'Unexpected period in {path.name}: {row["Period"]}')
        for attendance, breach in zip(COLUMNS[4:7], COLUMNS[10:13]):
            if int(row[breach]) > int(row[attendance]):
                raise ValidationError(f'Over-four-hour count exceeds attendance for {code} in {path.name}')
    for col in COLUMNS[4:]:
        if sum(int(r[col]) for r in providers) != int(total[col]):
            raise ValidationError(f'Provider sum does not match published total in {path.name}: {col}')
    return providers, total

def refresh(manifest=MANIFEST, raw=RAW, output=OUTPUT):
    with manifest.open(encoding='utf-8-sig', newline='') as f:
        entries = list(csv.DictReader(f))
    if not entries:
        raise ValidationError('Source manifest is empty')
    loaded = []
    months = set()
    for e in entries:
        name, month = e['filename'], e['reporting_month']
        if Path(name).name != name or month in months:
            raise ValidationError(f'Invalid filename or duplicate month: {name}, {month}')
        months.add(month)
        providers, total = read_source(raw / name, month, e['sha256'])
        loaded.append((e, providers, total))
    output.mkdir(parents=True, exist_ok=True)
    fd, temp = tempfile.mkstemp(prefix='.activity-', suffix='.sqlite', dir=output)
    os.close(fd)
    try:
        db = sqlite3.connect(temp)
        with db:
            db.executescript('''
              CREATE TABLE source_file (month TEXT PRIMARY KEY, filename TEXT NOT NULL, publication_page TEXT NOT NULL, sha256 TEXT NOT NULL, revision_note TEXT, downloaded_at TEXT);
              CREATE TABLE activity (month TEXT NOT NULL, provider_code TEXT NOT NULL, provider_name TEXT NOT NULL, parent_org TEXT NOT NULL, department_type TEXT NOT NULL, attendances INTEGER NOT NULL, over_four_hours INTEGER NOT NULL, booked_attendances INTEGER NOT NULL, booked_over_four_hours INTEGER NOT NULL, PRIMARY KEY(month, provider_code, department_type), FOREIGN KEY(month) REFERENCES source_file(month));
              CREATE TABLE published_total (month TEXT NOT NULL, department_type TEXT NOT NULL, attendances INTEGER NOT NULL, over_four_hours INTEGER NOT NULL, PRIMARY KEY(month, department_type));
            ''')
            for e, providers, total in loaded:
                month=e['reporting_month']
                db.execute('INSERT INTO source_file VALUES (?,?,?,?,?,?)', (month,e['filename'],e['publication_page'],e['sha256'],e['revision_note'],e['downloaded_at']))
                for row in providers:
                    for i, typ in enumerate(('Type 1','Type 2','Other')):
                        db.execute('INSERT INTO activity VALUES (?,?,?,?,?,?,?,?,?)',(month,row['Org Code'].strip(),row['Org name'].strip(),row['Parent Org'].strip(),typ,*[int(row[COLUMNS[j+i]]) for j in (4,10,7,13)]))
                for i, typ in enumerate(('Type 1','Type 2','Other')):
                    db.execute('INSERT INTO published_total VALUES (?,?,?,?)',(month,typ,int(total[COLUMNS[4+i]]),int(total[COLUMNS[10+i]])))
        db.close()
        os.replace(temp, output / 'activity.sqlite')
    finally:
        if os.path.exists(temp): os.unlink(temp)
    report = {'status':'passed', 'files':[{'month':e['reporting_month'],'filename':e['filename'],'provider_rows':len(p),'attendance_total':sum(int(t[c]) for c in COLUMNS[4:10]),'sha256':e['sha256']} for e,p,t in loaded], 'note':'Provider sums reconciled to totals in the same files. Attendance totals include booked appointments. See docs/dashboard-methodology.md for the separate commentary comparison.'}
    (output/'validation_report.json').write_text(json.dumps(report,indent=2)+'\n')
    return report

if __name__ == '__main__':
    try:
        print(json.dumps(refresh(), indent=2))
    except (ValidationError, OSError, KeyError, csv.Error) as exc:
        raise SystemExit(f'Refresh failed: {exc}')
