"""Export dashboard data from the validated SQLite snapshot."""
import json
import sqlite3
from contextlib import closing

from pipeline.refresh import OUTPUT, ROOT

DESTINATION = ROOT / 'dashboard-data.js'


def export():
    databases = [OUTPUT / 'benchmark/activity.sqlite', OUTPUT / 'activity.sqlite']
    sources = {}
    names = {}
    rows = []
    for database in databases:
        with closing(sqlite3.connect(database.as_uri() + '?mode=ro', uri=True)) as db:
            for month, page in db.execute('SELECT month, publication_page FROM source_file ORDER BY month'):
                if month in sources:
                    raise ValueError(f'Duplicate reporting month: {month}')
                sources[month] = page
            for month, code, name in db.execute(
                "SELECT month, provider_code, provider_name FROM activity WHERE department_type = 'Type 1' ORDER BY month"
            ):
                if code not in names or month > names[code][0]:
                    names[code] = (month, name)
            rows.extend(db.execute("""
                SELECT month, provider_code, department_type,
                       attendances + booked_attendances,
                       over_four_hours + booked_over_four_hours
                FROM activity ORDER BY month, provider_code, department_type
            """))
    if any(not 0 <= over <= total for _, _, _, total, over in rows):
        raise ValueError('Invalid combined attendance counts')
    providers = {code: value[1] for code, value in sorted(names.items(), key=lambda item: item[1][1])}
    data = {'sources': dict(sorted(sources.items())), 'providers': providers, 'rows': rows}
    encoded = json.dumps(data, ensure_ascii=True, separators=(',', ':'))
    DESTINATION.write_text('const dashboardData = ' + encoded + ';\n', encoding='utf-8')


if __name__ == '__main__':
    export()
