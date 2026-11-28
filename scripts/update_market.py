#!/usr/bin/env python3
"""Refresh comparable VND deposit quotes from official public bank sources."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime
from html import unescape
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
VCB_URL = 'https://www.vietcombank.com.vn/vi-VN/KHCN/Cong-cu-Tien-ich/KHCN---Lai-suat'
MB_URL = 'https://www.mbbank.com.vn/'
BIDV_URL = 'https://bidv.com.vn/vn/ca-nhan/cong-cu-tien-ich/lai-suat'
VCB_API = 'https://www.vietcombank.com.vn/vi-VN/api/interestrates?accountType=Personal'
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
    if not (rates.keys() >= {1, 3, 6, 12, 24} and all(0 <= r <= 100 for r in rates.values())):
        raise ValueError('Incomplete or invalid core tenors')
    if not date(2000, 1, 1) <= date.fromisoformat(published) <= date.fromisoformat(verified):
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


def record(dataset, bank_id, channel, terms, today):
    for term, rate in terms.items():
        series = next((s for s in dataset['series'] if
                       (s['bank'], s['channel'], s['term']) == (bank_id, channel, int(term))), None)
        if series is None:
            series = {'bank': bank_id, 'channel': channel, 'term': int(term), 'points': []}
            dataset['series'].append(series)
        points = {point['date']: point['rate'] for point in series['points']}
        points[today] = rate
        series['points'] = [{'date': when, 'rate': points[when]} for when in sorted(points)[-366:]]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--previous', type=Path)
    args = parser.parse_args()
    previous = args.previous or ROOT / 'data/market.json'
    dataset = json.loads(previous.read_text(encoding='utf-8')) if previous.exists() else initial()
    now = datetime.now(ZoneInfo('Asia/Ho_Chi_Minh'))
    today = now.date().isoformat()
    sources = {'mb': (MB_URL, None, mb), 'vcb': (VCB_API, None, vcb), 'bidv': (BIDV_API, b'', bidv)}
    errors = []
    with ThreadPoolExecutor(max_workers=3) as pool:
        pending = {key: pool.submit(fetch, url, body) for key, (url, body, _) in sources.items()}
        for entry in dataset['banks']:
            key = entry['id']
            try:
                incoming = sources[key][2](pending[key].result(), today)
                for channel, current in incoming.items():
                    prior = entry['quotes'].get(channel)
                    if prior and current['date'] < prior['date']:
                        raise ValueError('Source date moved backwards')
                entry['quotes'].update(incoming)
                for channel, current in incoming.items():
                    record(dataset, key, channel, current['rates'], today)
                print(f'{key}: verified {len(incoming)} channel(s)')
            except (KeyError, TypeError, ValueError, OSError) as err:
                print(f'{key}: {err}')
                errors.append(key)
    dataset.update(checked=today, checkedAt=now.isoformat(timespec='seconds'), errors=errors)
    out = json.dumps(dataset, ensure_ascii=False, separators=(',', ':'))
    for path, content in [(ROOT / 'data/market.json', out), (ROOT / 'data/banks.js', 'window.bankData = ' + out + ';')]:
        temp = path.with_suffix('.tmp')
        temp.write_text(content + '\n', encoding='utf-8')
        temp.replace(path)
    if len(errors) == len(sources):
        print('No source returned usable data. Preserved the last verified quotes.')


if __name__ == '__main__':
    main()
