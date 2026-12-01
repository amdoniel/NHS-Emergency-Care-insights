"""Export dashboard data from the validated SQLite snapshot."""
import json
import sqlite3
from contextlib import closing

from pipeline.refresh import OUTPUT, ROOT

DESTINATION = ROOT / 'dashboard-data.js'


def export():
    database = OUTPUT / 'activity.sqlite'
    with closing(sqlite3.connect(database.as_uri() + '?mode=ro', uri=True)) as db:
        sources = dict(db.execute(
            'SELECT month, publication_page FROM source_file ORDER BY month'
        ))
        providers = dict(db.execute("""
            SELECT a.provider_code, a.provider_name FROM activity a
            WHERE a.department_type = 'Type 1' AND a.month = (
                SELECT MAX(b.month) FROM activity b WHERE b.provider_code = a.provider_code
            )
            ORDER BY a.provider_name, a.provider_code
        """))
        rows = list(db.execute("""
            SELECT month, provider_code, department_type,
                   attendances + booked_attendances,
                   over_four_hours + booked_over_four_hours
            FROM activity ORDER BY month, provider_code, department_type
        """))
    if any(not 0 <= over <= total for _, _, _, total, over in rows):
        raise ValueError('Invalid combined attendance counts')
    data = {'sources': sources, 'providers': providers, 'rows': rows}
    encoded = json.dumps(data, ensure_ascii=True, separators=(',', ':'))
    DESTINATION.write_text('const dashboardData = ' + encoded + ';\n', encoding='utf-8')


if __name__ == '__main__':
    export()
