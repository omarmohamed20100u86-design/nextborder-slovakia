#!/usr/bin/env python3
"""Convert the ŽSR national rail GTFS into the Next Border direct-trip contract."""
from argparse import ArgumentParser
from collections import defaultdict
from datetime import date
from pathlib import Path
import csv
import hashlib
import io
import json
import re
from zipfile import ZipFile

COUNTRY = {'22':'UA','51':'PL','54':'CZ','55':'HU','56':'SK','80':'DE','81':'AT','85':'CH'}
DISTRIBUTION = 'https://data.slovensko.sk/download?id=9f1751af-dd3d-4720-b558-12f15248ca3d'
CATALOG = 'https://data.slovensko.sk/datasety/ebeeedf1-aca2-451a-bdc0-35d536714888'
COMPAT = ('sunday','monday','tuesday','wednesday','thursday','friday','saturday')
def day(s):
    if not re.fullmatch(r'[0-9]{8}', s):
        raise ValueError(f'Invalid date {s}')
    return date(int(s[:4]),int(s[4:6]),int(s[6:])).isoformat()
def minutes(s):
    h,m,sec=map(int,s.split(':'))
    if h<0 or not 0<=m<60 or not 0<=sec<60:
        raise ValueError(f'Invalid time {s}')
    return h*60+m+(sec/60 if sec else 0)
def convert(fp, checked='2026-12-12'):
    path=Path(fp)
    date.fromisoformat(checked)
    with ZipFile(path) as z:
        def read(n):
            if n+'.txt' not in z.namelist():
                return []
            return list(csv.DictReader(io.TextIOWrapper(z.open(n+'.txt'),encoding='utf-8-sig')))
        def unique(records,key):
            result={x[key]:x for x in records}
            if len(result)!=len(records):
                raise ValueError(f'Duplicate key in table {key}')
            return result
        f=read('feed_info')[0]
        valid_start=day(f['feed_start_date'])
        valid_end=day(f['feed_end_date'])
        assert valid_start<=valid_end
        roster=unique(read('agency'),'agency_id')
        tz={x['agency_timezone'] for x in roster.values()}
        assert tz=={'Europe/Bratislava'},tz
        source={'name':'Železnice Slovenskej republiky (ŽSR) · National Open Data Catalogue',
                'url':CATALOG,'download':DISTRIBUTION,'checked':checked,
                'validFrom':valid_start,'validThrough':valid_end,
                'version':f['feed_version'],'updated':day(f['feed_version']),
                'license':'CC BY 1.0','licenseUrl':'https://creativecommons.org/licenses/by/1.0/',
                'timeZone':next(iter(tz)),'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),
                'mode':'scheduled passenger rail only; no fare or live-delay tables',
                'adaptation':'Normalized and compacted from GTFS: rail station stop IDs and scheduled local times; calendar exceptions retained.'}
        stops={}
        for k,x in unique(read('stops'),'stop_id').items():
            lat,lon=float(x['stop_lat']),float(x['stop_lon'])
            assert -90<=lat<=90 and -180<=lon<=180
            stops[k]={'id':k,'name':x['stop_name'],'country':COUNTRY.get(k[:2]),'lat':round(lat,5),'lon':round(lon,5)}
        services={sid:{'id':sid,'start':day(x['start_date']),'end':day(x['end_date']),
                       'days':[i for i,w in enumerate(COMPAT) if x[w]=='1'],'added':[],'removed':[]}
                  for sid,x in unique(read('calendar'),'service_id').items()}
        for x in read('calendar_dates'):
            sid=x['service_id']
            ex=x['exception_type']
            stamp=day(x['date'])
            assert ex in ('1','2')
            services.setdefault(sid,{'id':sid,'start':None,'end':None,'days':[],'added':[],'removed':[]})['added' if ex=='1' else 'removed'].append(stamp)
        for s in services.values():
            for k in ('added','removed'):
                s[k]=sorted(set(s[k]))
            assert not set(s['added']).intersection(s['removed'])
            assert not s['start'] or s['start']<=s['end']
        routes=unique(read('routes'),'route_id')
        trips=unique(read('trips'),'trip_id')
        calls=defaultdict(list)
        for x in read('stop_times'):
            trip_id,stop_id=x['trip_id'],x['stop_id']
            seq=int(x['stop_sequence'])
            assert trip_id in trips and stop_id in stops
            a,d=minutes(x['arrival_time']),minutes(x['departure_time'])
            assert a<=d,(trip_id,stop_id,a,d)
            packed=[stop_id,a,d]
            # No restrictions in the audited ŽSR archive; keep optional flags
            # if a later feed adds no-boarding, no-alighting or conditional calls.
            pick,drop=int(x.get('pickup_type') or 0),int(x.get('drop_off_type') or 0)
            if pick or drop:
                packed.extend([pick,drop])
            calls[trip_id].append((seq,packed))
        out_trips=[]
        omitted=[]
        for k,x in trips.items():
            ta=sorted(calls[k],key=lambda x:x[0])
            assert len(ta)>=2 and len({i for i,_ in ta})==len(ta),(k,len(ta))
            tt=[p for _,p in ta]
            if any(stops[call[0]]['country']=='UA' for call in tt):
                omitted.append(k)
                continue
            assert all(prev[2]<=after[1] for prev,after in zip(tt,tt[1:])),(k,tt)
            route=routes[x['route_id']]
            assert x['service_id'] in services and route['agency_id'] in roster
            agency=roster[route['agency_id']]
            out_trips.append({'id':k,'service':x['service_id'],'route':route['route_short_name'],
                              'routeName':route['route_long_name'],'agency':agency['agency_name'],
                              'booking':agency['agency_url'],'calls':tt})
        source['excluded']={'trips':len(omitted),'reason':'Ukraine-linked trips excluded; feed includes inconsistent clock order across time zones.'}
        used={c[0] for trip in out_trips for c in trip['calls']}
        return {'source':source,'stops':[s for k,s in stops.items() if k in used],'services':list(services.values()),'trips':out_trips}

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('zip')
    parser.add_argument('output')
    parser.add_argument('--checked',default='2026-12-12')
    args=parser.parse_args()
    d=convert(args.zip,args.checked)
    Path(args.output).write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
    print(f"{len(d['stops'])} stops ({sum(s['country']=='SK' for s in d['stops'])} Slovak), {len(d['trips'])} trips, {len(d['services'])} calendars and {sum(len(t['calls']) for t in d['trips'])} calls")

