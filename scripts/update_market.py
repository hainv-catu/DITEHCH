#!/usr/bin/env python3
"""Refresh comparable VND deposit quotes from official public bank sources."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime
from html import unescape
import json
from pathlib import Path
import re
import subprocess
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
VCB_URL = 'https://www.vietcombank.com.vn/vi-VN/KHCN/Cong-cu-Tien-ich/KHCN---Lai-suat'
MB_URL = 'https://www.mbbank.com.vn/'
BIDV_URL = 'https://bidv.com.vn/vn/ca-nhan/cong-cu-tien-ich/lai-suat'
VCB_API = 'https://www.vietcombank.com.vn/vi-VN/api/interestrates?accountType=Personal'
ACB_URL = 'https://acb.com.vn/lai-suat-tien-gui'
STB_URL = 'https://www.sacombank.com.vn/cong-cu/lai-suat.html'
TCB_PDF = 'https://techcombank.com/content/dam/techcombank/public-site/documents/tcb-bieu-lai-suat-tien-gui-tiet-kiem-tien-gui-co-ky-han-20261024.pdf'
VPB_PDF = 'https://www.vpbank.com.vn/-/media/vpbank-latest/tai-lieu-bieu-mau/lai-suat-huy-dong/khcn/2026/2.-20261114-Phu-luc-BLS-niem-yet.pdf'
BIDV_API = 'https://bidv.com.vn/ServicesBIDV/InterestDetailServlet'


def fetch(url, body=None):
    headers = {'User-Agent': 'Mozilla/5.0 (compatible; DITECH public rate monitor)'}
    if body is not None:
        headers['Content-Type'] = 'application/x-www-form-urlencoded'
        headers['Referer'] = BIDV_URL
    request = Request(url, data=body, headers=headers)
    try:
        return read_response(request)
    except TimeoutError:
        return read_response(request)


def read_response(request):
    with urlopen(request, timeout=12) as response:
        content = response.read(5_000_001)
    if len(content) > 5_000_000:
        raise ValueError('Source exceeded size limit')
    return content.decode('utf-8-sig')


def quote(rates, published, verified, label, source, max_exclusive=None):
    if not (rates.keys() >= {1, 3, 6, 12} and all(0 <= r <= 100 for r in rates.values())):
        raise ValueError('Incomplete or invalid core tenors')
    if published is not None and not date(2000, 1, 1) <= date.fromisoformat(published) <= date.fromisoformat(verified):
        raise ValueError('Invalid source date')
    return {'rates': rates, 'date': published, 'verified': verified, 'label': label,
            'source': source, 'maxExclusive': max_exclusive}


def vcb(raw, today):
    data = json.loads(raw)
    if data['AccountType'] != 'Personal':
        raise ValueError('Unexpected account type')
    published = datetime.fromisoformat(data['UpdatedDate']).date().isoformat()
    quotes = {}
    for kind, channel, label in [('Savings', 'counter', ['Tiết kiệm tại quầy', 'Branch savings']),
                                 ('Online', 'online', ['Tiền gửi trực tuyến', 'Online deposits'])]:
        rates = {}
        for item in data['Data']:
            term = re.fullmatch(r'(\d+)-months', item['tenor'])
            if term and item['tenorType'] == kind and item['currencyCode'] == 'VND':
                rates[int(term.group(1))] = round(float(item['rates']) * 100, 4)
        quotes[channel] = quote(rates, published, today, label, VCB_URL)
    return quotes


def bank_date(value):
    return datetime.strptime(value, '%d/%m/%Y').date().isoformat()


def mb(raw, today):
    section = re.search(r'LÃI SUẤT TIỀN GỬI.{0,4000}?(<table\b.*?</table>)(.{0,10000}?)Cập nhật mới nhất ngày\s*(\d{2}/\d{2}/\d{4})',
                        raw, re.I | re.S)
    if not section:
        raise ValueError('Deposit table or source date missing')
    table, after, source_date = section.groups()
    clean = lambda value: unescape(re.sub('<[^>]*>', '', value)).strip()
    header = clean(table.split('</tr>', 1)[0])
    if not re.search(r'<\s*1\s*tỷ\s*VNĐ', header, re.I) or not re.search(r'Tiền gửi số truyền thống', clean(after), re.I):
        raise ValueError('MB product or amount tier could not be confirmed')
    rates = {}
    for row in re.findall(r'<tr\b[^>]*>(.*?)</tr>', table, re.I | re.S):
        cells = [clean(cell) for cell in re.findall(r'<td\b[^>]*>(.*?)</td>', row, re.I | re.S)]
        if len(cells) != 3:
            continue
        match = re.fullmatch(r'(\d+)\s*tháng', cells[0], re.I)
        value = re.fullmatch(r'(\d+(?:[.,]\d+)?)\s*%', cells[1])
        if match and value:
            rates[int(match.group(1))] = float(value.group(1).replace(',', '.'))
    return {'online': quote(rates, bank_date(source_date), today,
                            ['Tiền gửi số truyền thống dưới 1 tỷ VND', 'Traditional digital deposit below VND 1 billion'],
                            MB_URL, 1_000_000_000)}


def bidv(raw, today):
    hcm = json.loads(raw)['hcm']
    rates = {}
    for item in hcm['data']:
        match = re.fullmatch(r'(\d+)\s*tháng', item['title_vi'].strip(), re.I)
        if match:
            rates[int(match.group(1))] = float(item['VND'].replace(',', '.'))
    return {'counter': quote(rates, bank_date(hcm['day_vi']), today,
                              ['Tiền gửi tại quầy · TP.HCM', 'Branch deposits · Ho Chi Minh City'], BIDV_URL)}


def bank(id_, name, url):
    return {'id': id_, 'name': name, 'url': url, 'quotes': {}}



def html_text(value):
    return ' '.join(unescape(re.sub('<[^>]*>', ' ', value)).split())


def acb(raw, today):
    tables = re.findall(r'<table\b.*?</table>', raw, re.I | re.S)
    table = next(t for t in tables if 'Tiền gửi Online (LCK)' in html_text(t))
    rows = re.findall(r'<tr\b.*?</tr>', table, re.I | re.S)
    for row in rows:
        cells = [html_text(cell) for cell in re.findall(r'<t[dh]\b[^>]*>(.*?)</t[dh]>', row, re.I | re.S)]
        if cells and cells[0] == '< 200' and len(cells) == 8:
            terms = [1, 2, 3, 6, 9, 12]
            rates = dict(zip(terms, (float(v.replace(',', '.')) for v in cells[2:]), strict=True))
            return {'online': quote(rates, None, today, ['Online cuối kỳ dưới 200 triệu VND',
                          'Online, paid at maturity, below VND 200 million'], ACB_URL, 200_000_000)}
    raise ValueError('Expected online deposit tier missing')


# Values transcribed from the dated official schedules. A stored PDF rate is
# displayed with its effective date and stays outside the current ranking.
ARCHIVE = {
    'tcb': ('Techcombank', TCB_PDF, '2026-10-24', {
        'counter': (1_000_000_000, {1:4.05, 2:4.05, 3:4.35, 6:5.55, 9:5.55, 12:5.75, 18:4.85, 24:4.85, 36:4.85}),
        'online': (1_000_000_000, {1:4.25, 2:4.25, 3:4.55, 6:6.05, 9:6.05, 12:6.25, 18:5.35, 24:5.35, 36:5.35})}),
    'vpb': ('VPBank', VPB_PDF, '2026-11-14', {
        'counter': (1_000_000_000, {1:4.45, 2:4.45, 3:4.65, 6:6.3, 9:6.3, 12:6.4, 18:6.5, 24:6.7, 36:5.8}),
        'online': (1_000_000_000, {1:4.65, 2:4.65, 3:4.65, 6:6.6, 9:6.6, 12:6.7, 18:7.1, 24:6.9, 36:6.0})}),
    'stb': ('Sacombank', STB_URL, '2026-10-20', {
        'counter': (500_000_000, {1:4.5, 2:4.5, 3:4.5, 6:5.7, 9:5.7, 12:5.4, 18:5.5, 24:6.2, 36:6.2}),
        'online': (50_000_000, {1:4.5, 2:4.5, 3:4.5, 6:6.3, 9:6.3, 12:6.5, 18:6.5, 24:6.7, 36:6.7})})
}


def archive_quotes(bank_id, verified):
    _, url, published, channels = ARCHIVE[bank_id]
    quotes = {}
    for channel, (limit, rates) in channels.items():
        text = '1 tỷ' if limit == 1_000_000_000 else f'{limit // 1_000_000} triệu'
        eligible = bank_id == 'stb' and verified is not None
        quotes[channel] = quote(rates, published, verified or published,
                               [f'Cuối kỳ dưới {text} VND', f'Paid at maturity, below VND {limit:,}'], url, limit)
        if not eligible:
            quotes[channel]['archived'] = True
    return quotes


def sacombank(raw, today):
    row = next((html_text(row) for row in re.findall(r'<tr\b.*?</tr>', raw, re.I | re.S)
                if 'Lãi suất huy động dành cho Khách hàng Cá nhân' in html_text(row)), '')
    published = re.search(r'\b\d{2}/\d{2}/\d{4}\b', row)
    if not published or bank_date(published.group()) != ARCHIVE['stb'][2]:
        raise ValueError('Individual schedule changed or could not be confirmed')
    return archive_quotes('stb', today)


def add_banks(dataset):
    entries = {entry['id']: entry for entry in dataset['banks']}
    for key, name, url in [('acb','ACB',ACB_URL)] + [(k, v[0], v[1]) for k, v in ARCHIVE.items()]:
        if key in entries:
            continue
        entry = bank(key, name, url)
        if key in ARCHIVE:
            entry['quotes'].update(archive_quotes(key, None))
        dataset['banks'].append(entry)


def article(bank_name, vi, en, desc_vi, desc_en, url):
    return {'bank': bank_name, 'title': {'vi': vi, 'en': en}, 'desc': {'vi': desc_vi, 'en': desc_en}, 'url': url}


def initial():
    return {'banks': [bank('mb', 'MB Bank', MB_URL), bank('vcb', 'Vietcombank', VCB_URL), bank('bidv', 'BIDV', BIDV_URL)],
            'series': [], 'news': [
                article('MB Bank', 'Tiết kiệm online và tại quầy', 'Online vs branch savings',
                        'Điều kiện mở khoản gửi và cách tất toán.', 'Opening requirements and closing options.',
                        'https://www.mbbank.com.vn/tin-tuc/blog/so-sanh-gui-tiet-kiem-online-va-tai-quay'),
                article('Vietcombank', 'Tin tức Vietcombank', 'Vietcombank newsroom',
                        'Công bố và cập nhật dịch vụ từ Vietcombank.', 'Announcements and service updates from Vietcombank.',
                        'https://www.vietcombank.com.vn/vi-VN/Trang-thong-tin-dien-tu'),
                article('BIDV', 'Biểu lãi suất và khu vực áp dụng', 'Deposits by region',
                        'Tra cứu biểu theo địa bàn và đọc điều kiện áp dụng.', 'Look up regional schedules and product conditions.', BIDV_URL),
                article('MB Bank', 'Cách tính lãi tiền gửi', 'How deposit interest is calculated',
                        'Hướng dẫn và ví dụ tính lãi của MB.', 'MB’s guide and deposit interest examples.',
                        'https://www.mbbank.com.vn/tin-tuc/danh-sach-tin-tuc/tin-san-pham-dich-vu/tien-gui-cach-tinh-lai-suat-tien-gui-tiet-kiem-mb'),
                article('Techcombank', 'Thông báo Techcombank', 'Techcombank announcements',
                        'Thông báo về sản phẩm, dịch vụ và hệ thống.', 'Product, service and system announcements.',
                        'https://techcombank.com/thong-tin/thong-bao'),
                article('Techcombank', 'Công thức lãi tiết kiệm', 'Savings interest formulas',
                        'Ví dụ tính lãi theo kỳ hạn và số ngày gửi.', 'Examples using terms and actual deposit days.',
                        'https://techcombank.com/thong-tin/blog/cach-tinh-lai-suat-tien-gui-tiet-kiem')
            ]}


def record(dataset, bank_id, channel, terms, today, stamp, published):
    for term, rate in terms.items():
        series = next((s for s in dataset['series'] if
                       (s['bank'], s['channel'], s['term']) == (bank_id, channel, int(term))), None)
        if series is None:
            series = {'bank': bank_id, 'channel': channel, 'term': int(term), 'points': []}
            dataset['series'].append(series)
        points = {point['date']: point['rate'] for point in series['points']}
        points[today] = rate
        series['points'] = [{'date': when, 'rate': points[when]} for when in sorted(points)]
        rounds = series.setdefault('rounds', [])
        if not rounds or rounds[-1]['at'] != stamp:
            rounds.append({'at': stamp, 'rate': rate, 'published': published})



def restore_history(dataset, repository):
    """Recover observations from archived snapshots, without filling missing dates."""
    marker = dataset.get('historyRecoveredThrough')
    head = subprocess.check_output(['git', '-C', str(repository), 'rev-parse', 'HEAD'], text=True).strip()
    if marker:
        return
    revision = head
    commits = subprocess.check_output(
        ['git', '-C', str(repository), 'log', '--reverse', '--format=%H', revision, '--', 'market.json'],
        text=True).splitlines()
    series = {(s['bank'], s['channel'], s['term']): s for s in dataset['series']}
    points = {}
    rounds = {}
    for commit in commits:
        snapshot = json.loads(subprocess.check_output(
            ['git', '-C', str(repository), 'show', f'{commit}:market.json']))
        for item in snapshot.get('series', []):
            key = item['bank'], item['channel'], item['term']
            series.setdefault(key, {'bank': key[0], 'channel': key[1], 'term': key[2]})
            points.setdefault(key, {}).update((p['date'], p) for p in item['points'])
            rounds.setdefault(key, {}).update((r['at'], r) for r in item.get('rounds', []))
    for key, item in series.items():
        daily = points.get(key, {})
        daily.update((p['date'], p) for p in item.get('points', []))
        sessions = rounds.get(key, {})
        sessions.update((r['at'], r) for r in item.get('rounds', []))
        item['points'] = [daily[day] for day in sorted(daily)]
        item['rounds'] = [sessions[at] for at in sorted(sessions)]
    dataset['series'] = list(series.values())
    if not marker:
        dataset['historyRecoveredThrough'] = head


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--previous', type=Path)
    parser.add_argument('--history-repo', type=Path)
    args = parser.parse_args()
    previous = args.previous or ROOT / 'data/market.json'
    dataset = json.loads(previous.read_text(encoding='utf-8')) if previous.exists() else initial()
    if args.history_repo:
        restore_history(dataset, args.history_repo)
    now = datetime.now(ZoneInfo('Asia/Ho_Chi_Minh'))
    today = now.date().isoformat()
    stamp = now.isoformat(timespec='seconds')
    add_banks(dataset)
    sources = {'mb': (MB_URL, None, mb), 'vcb': (VCB_API, None, vcb), 'bidv': (BIDV_API, b'', bidv),
               'acb': (ACB_URL, None, acb), 'stb': (STB_URL, None, sacombank)}
    errors = []
    with ThreadPoolExecutor(max_workers=len(sources)) as pool:
        pending = {key: pool.submit(fetch, url, body) for key, (url, body, _) in sources.items()}
        for entry in dataset['banks']:
            key = entry['id']
            if key not in sources:
                continue
            try:
                incoming = sources[key][2](pending[key].result(), today)
                for channel, current in incoming.items():
                    prior = entry['quotes'].get(channel)
                    if prior and prior['date'] and current['date'] and current['date'] < prior['date']:
                        raise ValueError('Source date moved backwards')
                entry['quotes'].update(incoming)
                for channel, current in incoming.items():
                    record(dataset, key, channel, current['rates'], today, stamp, current['date'])
                print(f'{key}: verified {len(incoming)} channel(s)')
            except (KeyError, TypeError, ValueError, OSError, StopIteration) as err:
                print(f'{key}: {err}')
                errors.append(key)
    dataset.update(checked=today, checkedAt=stamp, errors=errors)
    out = json.dumps(dataset, ensure_ascii=False, separators=(',', ':'))
    for path, content in [(ROOT / 'data/market.json', out), (ROOT / 'data/banks.js', 'window.bankData = ' + out + ';')]:
        temp = path.with_suffix('.tmp')
        temp.write_text(content + '\n', encoding='utf-8')
        temp.replace(path)
    if len(errors) == len(sources):
        print('No source returned usable data. Preserved the last verified quotes.')


if __name__ == '__main__':
    main()
