import copy
import json
import re
import unittest
from pathlib import Path

from scripts import refresh_merchants as m

ROOT = Path(__file__).resolve().parents[1]
ROWS = json.loads((ROOT/'config/location-corrections.json').read_text(encoding='utf-8'))['rows']


class LocationCorrections(unittest.TestCase):
    def wrong(self, row):
        return {'id': row['station_id'], 'address': '광주광역시 북구 ' + row['road_key'].replace('로', '로 ', 1),
                'lat': row['source_lat'], 'lng': row['source_lng']}

    def test_known_wrong_source_coordinate_is_replaced(self):
        for row in ROWS:
            fixed = m.apply_location_corrections([self.wrong(row)])[0]
            self.assertEqual((fixed['lat'], fixed['lng']), (row['lat'], row['lng']))

    def test_moved_address_or_updated_source_is_left_alone(self):
        row = ROWS[0]
        moved = {**self.wrong(row), 'address': '광주광역시 북구 다른로 1'}
        updated = {**self.wrong(row), 'lat': 35.2, 'lng': 126.95}
        before = copy.deepcopy([moved, updated])
        self.assertEqual(m.apply_location_corrections([moved, updated]), before)

    def test_published_data_and_map_use_the_corrected_location(self):
        stations = {s['id']: s for s in json.loads((ROOT/'output/gas_stations.json').read_text(encoding='utf-8'))}
        html = (ROOT/'output/map.html').read_text(encoding='utf-8')
        embedded = {s['id']: s for s in json.loads(re.search(r'const STATIONS = (\[.*?\]);', html, re.S)[1])}
        for row in ROWS:
            for source in (stations, embedded):
                self.assertEqual((source[row['station_id']]['lat'], source[row['station_id']]['lng']), (row['lat'], row['lng']))


if __name__ == '__main__':
    unittest.main()
