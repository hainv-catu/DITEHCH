'use strict';
const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const copy = {
  languageChoice:['Chọn ngôn ngữ','Choose language'],
  interestMethod:['Phương pháp tính lãi','Interest method'],
  termShortcuts:['Chọn nhanh kỳ hạn','Term shortcuts'],
  actualBasis:['Số ngày thực tế / 365','Actual days / 365'],
  fxCredit:['Nguồn tỷ giá: ExchangeRate-API','Rates by ExchangeRate-API'],
  depositCalendar:['Lịch tính lãi chi tiết','Detailed interest schedule'],
  period:['Kỳ (tháng)','Period (month)'], periodStart:['Từ ngày','From date'], periodEnd:['Đến ngày','To date'],
  calendarDays:['Số ngày thực tế','Calendar days'], addedAtEnd:['Góp cuối kỳ','Contribution at end'],
  closingBalance:['Số dư cuối kỳ','Closing balance'], periodEarned:['Lãi phát sinh trong kỳ','Interest accrued this period'],
  scheduleActual:['Tính theo số ngày thực tế chia 365.','Uses actual calendar days divided by 365.'],
  scheduleMonthly:['Mỗi kỳ tính bằng 1/12 năm. Cột số ngày là ngày thực tế để đối chiếu.','Each period counts as 1/12 of a year. The day column shows actual days for reference.'],
  scheduleBounds:['Tính cả ngày đầu kỳ, đến hết ngày liền trước ngày cuối kỳ. Khoản góp cuối kỳ bắt đầu sinh lãi từ kỳ tiếp theo.','Each period includes its start date and excludes its end date. End-of-period contributions begin earning interest in the following period.'],
  scheduleAccrued:['Lãi phát sinh là số tính dồn trong kỳ. Ngày ngân hàng thực trả lãi theo điều kiện khoản gửi.','Accrued interest shows what was earned during the period. Payment dates depend on your deposit terms.'],

  historyView:['Xem lịch sử theo','History frequency'], historyRounds:['Từng đợt kiểm tra','Each check'], historyDays:['Theo ngày','Daily'],
  observedOn:['Thời điểm ghi nhận','Observed at'], rateChange:['Thay đổi','Change'], archivedRate:['Biểu lãi suất đã công bố · chưa được theo dõi tự động','Published schedule · not automatically tracked'],
  noPublished:['Nguồn không ghi ngày','Source does not specify a date'],
  workspace:['Công cụ tài chính','Finance tools'], calculator:['Tính lãi tiết kiệm','Savings calculator'], goals:['Mục tiêu tích lũy','Savings goals'], rates:['Lãi suất ngân hàng','Bank rates'], fx:['Quy đổi tiền tệ','Currency converter'], insights:['Phân tích & dự báo','Insights & forecast'], news:['Tin ngân hàng','Bank news'],
  toolkit:['Công cụ tiết kiệm','Savings tools'], alerts:['Thông báo lãi suất','Rate alerts'],
  calcTitle:['Tính lãi tiết kiệm','Savings calculator'], calcDesc:['Ước tính tiền lãi, số dư đáo hạn và dòng tiền theo từng tháng.','Estimate interest, maturity value and month-by-month cash flow.'],
  depositSetup:['Thiết lập khoản gửi','Deposit details'], depositSetupDesc:['Điều chỉnh kỳ hạn và giả định tính lãi.','Set your term and interest assumptions.'], simple:['Lãi đơn','Simple interest'], compound:['Lãi kép','Compound interest'], principal:['Số tiền ban đầu','Starting balance'], currency:['Tiền tệ','Currency'], annual:['Lãi suất (%/năm)','Annual rate (%)'], term:['Kỳ hạn','Term'], months:['tháng','months'], month:['Tháng','Month'], start:['Ngày bắt đầu','Start date'], frequency:['Kỳ nhập lãi','Compounding'], monthly:['Hàng tháng','Monthly'], quarterly:['Hàng quý','Quarterly'], semiannual:['Mỗi 6 tháng','Semiannually'], yearly:['Hàng năm','Annually'], advanced:['Thiết lập nâng cao','Advanced settings'], contribution:['Góp thêm cuối tháng','End-of-month contribution'], basis:['Cơ sở tính lãi','Day-count basis'], monthBasis:['Số tháng / 12','Months / 12'], calculate:['Tính kết quả','Calculate'], maturityValue:['Tổng tiền khi đáo hạn','Maturity balance'], maturity:['Ngày đáo hạn','Maturity date'], paid:['Tổng vốn đã góp','Total contributions'], totalReturn:['Lãi / Tổng vốn góp','Interest / Contributions'], balance:['Số dư','Balance'], interest:['Lãi lũy kế','Cumulative interest'], periodInterest:['Lãi trong tháng','Interest this month'], growth:['Tăng trưởng số dư','Balance growth'], growthDesc:['Diễn biến theo lịch tích lũy','Projected balance by month'], schedule:['Lịch dòng tiền','Cash-flow schedule'], date:['Ngày','Date'], expand:['Xem tất cả','Show all'], collapse:['Thu gọn','Show fewer'], scheduleNote:['Số dư tính theo thông tin đã nhập · Góp thêm cuối tháng.','Projected balances · Contributions at each month-end.'],
  planning:['Kế hoạch tài chính','Financial planning'], goalsTitle:['Lập kế hoạch tích lũy','Plan your savings'], goalsDesc:['Tìm số vốn cần có hôm nay (PV), số dư dự kiến (FV) và mốc đạt mục tiêu.','Find the starting capital (PV), future value (FV) and date you reach your target.'], goalInputs:['Thông tin mục tiêu','Goal details'], goalInputsDesc:['Giả định lãi suất cố định, nhập lãi và góp tiền cuối mỗi tháng. Kỳ hạn tính theo tháng.','Assumes a fixed nominal rate, monthly compounding and month-end contributions.'], target:['Mục tiêu tích lũy','Target balance'], goalEta:['Thời gian đạt mục tiêu','Time to goal'], pv:['PV · Vốn ban đầu cần có','PV · Starting capital needed'], fv:['FV · Số dư cuối kỳ','FV · End balance'], noGoal:['Chưa đạt trong 600 tháng','Not reached within 600 months'], goalNow:['Đã đạt mục tiêu','Goal already reached'], estimatedProfit:['Lãi dự kiến tại mốc này','Estimated interest at this point'],
  market:['Theo dõi thị trường','Market monitor'], ratesTitle:['Lãi suất ngân hàng','Bank deposit rates'], ratesDesc:['Đối chiếu lãi suất tiền gửi VND theo cùng kỳ hạn và kênh gửi.','Compare VND deposit rates for the same term and deposit channel.'], compare:['Bảng so sánh','Rate comparison'], channel:['Kênh gửi','Channel'], counter:['Tại quầy','At branch'], online:['Trực tuyến','Online'], sort:['Sắp xếp','Sort'], highest:['Cao đến thấp','Highest first'], lowest:['Thấp đến cao','Lowest first'], bank:['Ngân hàng','Bank'], published:['Mốc dữ liệu','As of'], source:['Nguồn','Source'], action:['Thao tác','Action'], refresh:['Kiểm tra cập nhật','Check updates'], official:['Nguồn chính thức','Official source'], applyRate:['Dùng mức này','Use rate'], best:['Mức tham khảo cao nhất','Highest reference rate'], lowestRate:['thấp nhất','lowest'], noRates:['Chưa có mức lãi suất phù hợp để so sánh.','No comparable rates for this selection.'], compareAmount:['Số tiền gửi (VND)','Deposit amount (VND)'], outsideTier:['Ngoài nhóm số tiền','Outside amount tier'], enterBankAmount:['Nhập số tiền gửi để xem xếp hạng và dùng lãi suất trong máy tính.','Enter a deposit amount to view the ranking and use a rate in the calculator.'], rateNote:['Chỉ xếp hạng các mức phù hợp với số tiền đã nhập và đã đối chiếu nguồn trong 7 ngày gần nhất. Hãy kiểm tra thêm điều kiện sản phẩm và khu vực trước khi gửi.','Ranking uses quotes that match the entered amount tier and were checked within 7 days. Confirm product and regional terms before depositing.'], notRanked:['Ngoài xếp hạng','Unranked'], noFresh:['Cần ít nhất hai ngân hàng có mức phù hợp và đã kiểm tra nguồn gần đây để xếp hạng.','Ranking requires at least two eligible, recently checked bank quotes.'], old:['Chưa đối chiếu lại trong 7 ngày','Not rechecked within 7 days'], verified:['Đối chiếu','Checked'], latestCheck:['Lần kiểm tra nguồn','Last source check'], offline:['Đang dùng bản dữ liệu kèm website.','Using the data bundled with the site.'], sourceUnavailable:['Một số nguồn chưa trả dữ liệu hợp lệ. Bảng giữ mốc công bố gần nhất đã xác minh.','Some sources could not be verified. Their last verified rates are retained.'], noAlerts:['Chưa có thay đổi lãi suất được ghi nhận.','No recorded rate changes yet.'], dayChange:['Thay đổi lãi suất gần đây','Recent rate changes'],
  fxTitle:['Quy đổi tiền tệ','Currency converter'], fxDesc:['Tính giá trị quy đổi theo tỷ giá tham chiếu và xem thời điểm cập nhật.','Convert using reference exchange rates with a published update time.'], fxInputs:['Số tiền cần quy đổi','Conversion details'], amount:['Số tiền','Amount'], from:['Từ','From'], to:['Sang','To'], swap:['Đổi chỗ hai loại tiền','Swap currencies'], convert:['Quy đổi','Convert'], conversion:['Giá trị quy đổi','Converted amount'], fxLoading:['Đang tải tỷ giá…','Loading rates…'], fxUnavailable:['Chưa tải được tỷ giá. Thử lại khi có mạng.','Rates unavailable. Retry when connected.'], fxReference:['Tỷ giá tham chiếu, có thể khác tỷ giá giao dịch.','Reference rate, which may differ from a transaction quote.'],
  analysis:['Phân tích dữ liệu','Data analysis'], insightsTitle:['Phân tích & dự báo','Insights & forecast'], insightsDesc:['Xem biến động lãi suất và ước tính chi phí rút trước hạn.','Explore rate changes and estimate the cost of early withdrawal.'], marketTrend:['Xu hướng lãi suất','Rate trends'], trendDesc:['Chọn ngân hàng, kỳ hạn và kênh để xem dữ liệu theo thời gian.','Choose a bank, term and channel to inspect the time series.'], noHistory:['Chưa có lịch sử cho lựa chọn này.','No history for this selection.'], noForecast:['Chưa đủ dữ liệu để dự báo. Cần ít nhất 8 ngày quan sát trải trên tối thiểu 28 ngày.','Forecast unavailable. At least 8 observation dates spanning 28 days are required.'], forecast30:['Dự báo hồi quy tuyến tính 30 ngày','30-day linear regression forecast'], modelError:['Sai số tuyệt đối trung bình (MAE) khi kiểm định cuốn chiếu','Walk-forward MAE'], naive:['Giữ nguyên mức gần nhất','Last-observation baseline'], pp:['điểm %','pp'], baselineWins:['Mô hình chưa tốt hơn cách giữ lãi suất gần nhất trong kiểm định.','The model did not outperform the last-rate baseline in validation.'],
  withdrawTitle:['Gửi tiếp hay rút trước hạn?','Keep the deposit or withdraw?'], withdrawDesc:['Tính tiền lãi khi rút toàn bộ khoản gửi trả lãi cuối kỳ. Nhập lãi suất rút trước hạn do ngân hàng áp dụng.','Calculate interest for a full early withdrawal using the rates quoted by your bank.'], withdrawDate:['Ngày dự kiến rút','Withdrawal date'], earlyRate:['Lãi suất rút sớm (%/năm)','Early rate (%/year)'], withdrawSource:['Quy định rút trước hạn · 34/VBHN-NHNN ↗','Early withdrawal rules · 34/VBHN-NHNN ↗'], invalidWithdraw:['Ngày bắt đầu phải trước ngày đáo hạn. Chọn ngày rút trong kỳ gửi.','The deposit must start before maturity. Choose a withdrawal date within the term.'], holdInterest:['Lãi nếu chờ đáo hạn','Interest at maturity'], earlyInterest:['Lãi nếu rút ngày đã chọn','Interest on withdrawal date'], difference:['Chênh lệch khi chờ đến hạn','Difference from waiting until maturity'], holdAdvice:['Nếu có thể chờ đến hạn, phương án này giữ được thêm tiền lãi theo các giả định đã nhập.','If you can wait until maturity, doing so preserves more interest under these inputs.'], withdrawAdvice:['Kiểm tra mức lãi ngân hàng áp dụng và nhu cầu tiền mặt trước khi tất toán.','Review the bank’s quote and your cash needs before closing the deposit.'],
  newsTitle:['Tin từ ngân hàng','Bank news'], newsDesc:['Đọc thông báo, thông tin sản phẩm và hướng dẫn ngay tại nguồn chính thức.','Read announcements, product updates and guides at their official sources.'], read:['Đọc tại nguồn','Read at source'], footer:['Lãi suất theo công bố của ngân hàng.','Deposit rates are sourced from bank publications.'], calcHint:['Nhập số tiền gửi và lãi suất để xem kết quả.','Enter the deposit amount and annual rate to see your results.'], pickBank:['Chọn lãi suất đã niêm yết ↗','Select a published bank rate ↗'], goalHint:['Nhập mục tiêu và lãi suất để tính.','Enter your target and annual rate to calculate.'], withdrawHint:['Nhập ngày gửi, ngày đáo hạn và lãi suất trên khoản gửi của bạn.','Enter the deposit dates and rates from your bank.'], fxHint:['Nhập số tiền cần đổi.','Enter the amount to convert.'], goalBreakdown:['Vốn góp và tiền lãi cuối kỳ','Contributions and end-of-term interest'], observations:['Ngày quan sát','Observation dates'], lastObserved:['Mới nhất','Latest'], timeCoverage:['Khoảng thời gian quan sát (ngày)','Days covered']
};
const paths = {
  logo:'M4 18h16M6 14V9m6 5V5m6 9V7',calc:'M6 3h12v18H6zM9 7h6m-6 4h.01m3 0h.01m3 0h.01m-6 4h.01m3 0h.01m3 0h.01m-6 3h.01m3 0h.01m3 0h.01',
  target:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-5a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-5h.01',bank:'m3 9 9-5 9 5H3Zm2 10h14M8 10v6m4-6v6m4-6v6',
  swap:'M4 8h15m-4-4 4 4-4 4m5 4H5m4 4-4-4 4-4',trend:'m3 17 6-6 4 4 7-8m-6 0h6v6',news:'M5 4h14v16H5zM8 8h8m-8 4h8m-8 4h5',
  bell:'M5 17h14l-2-4V9a5 5 0 1 0-10 0v4l-2 4Zm5 3h4',
  sliders:'M4 7h16M4 12h16M4 17h16M8 5v4m8 1v4m-6 1v4',wallet:'M4 7h15v13H4a2 2 0 0 1-2-2V8a4 4 0 0 1 4-4h11m2 7h3v5h-6v-5h3Z',arrow:'M4 12h15m-6-6 6 6-6 6',download:'M12 3v11m-4-4 4 4 4-4M5 16v4h14v-4',refresh:'M20 8a8 8 0 1 0 0 8M20 3v5h-5'
};
function icon(name) {
  return '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
}
function stored(key, value) {
  try {
    if (value !== undefined) localStorage.setItem(key, JSON.stringify(value));
    else return JSON.parse(localStorage.getItem(key));
  } catch { return null; }
}
let lang = stored('ditech-language') === 'en' ? 'en' : 'vi';
let mode = 'compound';
let expanded = false;
let ledger = [];
let liveData = window.bankData;
let fxData = stored('ditech-fx');
let fxLoading = false;
let pickedQuote = null;
let bankOffline = false;
let refreshing = false;
let activePage;
let fxRequested = false;
const T = key => copy[key]?.[lang === 'en' ? 1 : 0] ?? key;
const num = id => $(id).valueAsNumber;
const set = (id, value) => { $(id).textContent = value; };
const locale = () => lang === 'vi' ? 'vi-VN' : 'en-GB';
const nf = (value, min = 0, max = min) => new Intl.NumberFormat(locale(), { minimumFractionDigits:min, maximumFractionDigits:max }).format(value);
const money = (value, currency) => nf(value, 0, new Intl.NumberFormat(locale(), { style:'currency', currency }).resolvedOptions().maximumFractionDigits) + ' ' + currency;
const rateText = rate => nf(rate, 2) + '%';
const localDate = date => new Intl.DateTimeFormat(locale(), {day:'2-digit', month:'short', year:'numeric', timeZone:'UTC'}).format(new Date(date.length === 10 ? date + 'T00:00:00Z' : date));
const localTimestamp = value => new Intl.DateTimeFormat(locale(), { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit', timeZone:'Asia/Ho_Chi_Minh' }).format(new Date(value)) + ' (UTC+7)';
const today = new Date().toLocaleDateString('sv-SE', { timeZone:'Asia/Ho_Chi_Minh' });
const terms = [1,2,3,6,9,12,18,24,36,48,60];
const baseCurrencies = 'VND USD EUR JPY GBP AUD CAD SGD CHF CNY HKD KRW TWD THB MYR IDR PHP NZD INR AED SAR SEK NOK DKK PLN CZK BRL MXN ZAR'.split(' ');

function options(id, values, defaultValue, label = value => value) {
  const element = $(id);
  const before = element.value || defaultValue;
  element.replaceChildren(...values.map(value => new Option(label(value), value)));
  element.value = values.map(String).includes(before) ? before : defaultValue;
}
function make(tag, content, css) {
  const element = document.createElement(tag);
  if (content != null) element.textContent = content;
  if (css) element.className = css;
  return element;
}
function link(url, text) {
  const a = make('a', text);
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}
function updateLanguage() {
  document.documentElement.lang = lang;
  document.title = 'HAITECH';
  all('[data-t]').forEach(node => { node.textContent = T(node.dataset.t); });
  all('[data-label]').forEach(node => { node.setAttribute('aria-label', T(node.dataset.label)); node.title = T(node.dataset.label); });
  all('[data-lang]').forEach(node => node.setAttribute('aria-pressed', node.dataset.lang === lang));
  all('[data-term]').forEach(node => { node.textContent = node.dataset.term + ' ' + T('months'); });
  ['bank-term','trend-term'].forEach(id => options(id, terms, '12', term => term + ' ' + T('months')));
}
function fillCurrencies() {
  const extra = Object.keys(fxData?.rates || {}).filter(code => /^[A-Z]{3}$/.test(code) && !baseCurrencies.includes(code)).sort();
  ['currency','goal-currency','w-currency','fx-from','fx-to'].forEach(id => options(id, [...baseCurrencies, ...extra], id === 'fx-to' ? 'USD' : 'VND'));
}
function calcOptions() {
  return { principal:num('principal'), contribution:num('contribution'), rate:num('rate') / 100,
    months:num('term'), frequency:mode === 'compound' ? Number($('frequency').value) : 0,
    start:$('start').value, basis:$('basis').value };
}

function chart(id, points, percent = false) {
  const parent = $(id);
  if (!points.length) {
    parent.replaceChildren(make('p', T('noHistory')));
    return;
  }
  const canvas = parent.querySelector('canvas') || document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', percent ? T('marketTrend') : T('growth'));
  if (!canvas.parentNode) parent.replaceChildren(canvas);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (w < 100 || !h) return;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.font = '10px system-ui';
  const values = points.map(p => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const padding = Math.max((max - min) * .16, max * .008, percent ? .03 : 1);
  const low = Math.max(0, min - padding);
  const high = max + padding;
  const label = value => percent ? nf(value, 1, 2) + '%' : new Intl.NumberFormat(locale(), { notation:'compact', maximumFractionDigits:1 }).format(value);
  const left = Math.ceil(Math.max(ctx.measureText(label(low)).width, ctx.measureText(label(high)).width)) + 11;
  const right = w - 10;
  const top = 13;
  const bottom = h - 25;
  const span = points.at(-1).x - points[0].x;
  const x = point => span ? left + (right - left) * (point.x - points[0].x) / span : (left + right) / 2;
  const y = value => bottom - (bottom - top) * (value - low) / (high - low);
  for (let row = 0; row <= 4; row++) {
    const position = top + (bottom - top) * row / 4;
    ctx.strokeStyle = '#e5ebe2';
    ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(left, position); ctx.lineTo(right, position); ctx.stroke();
    ctx.fillStyle = '#4e6257';
    ctx.textAlign = 'right';
    ctx.fillText(label(high - (high - low) * row / 4), left - 8, position + 3);
  }
  ctx.setLineDash([]);
  const selected = [...new Set(Array.from({ length:Math.min(5, points.length) }, (_, i) => i))];
  const ticks = selected.map(i => points[Math.round(i * (points.length - 1) / Math.max(1, selected.length - 1))]);
  ticks.forEach((point, i) => {
    ctx.textAlign = i === 0 ? 'left' : i === ticks.length - 1 ? 'right' : 'center';
    ctx.fillText(point.label, x(point), h - 6);
  });
  const line = () => {
    ctx.beginPath();
    points.forEach((p, i) => i ? ctx.lineTo(x(p), y(p.value)) : ctx.moveTo(x(p), y(p.value)));
  };
  line();
  if (!percent && points.length > 1) {
    ctx.lineTo(x(points.at(-1)), bottom); ctx.lineTo(x(points[0]), bottom); ctx.closePath();
    const gradient = ctx.createLinearGradient(0, top, 0, bottom);
    gradient.addColorStop(0, '#72a88962'); gradient.addColorStop(1, '#72a88909');
    ctx.fillStyle = gradient; ctx.fill();
    line();
  }
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#39815b'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x(points.at(-1)) - (span ? 1 : 0), y(points.at(-1).value), 3, 0, Math.PI * 2);
  ctx.fillStyle = '#39815b'; ctx.fill();
  const tooltip = parent.querySelector('.chart-tooltip') || make('div', null, 'chart-tooltip');
  tooltip.hidden = true;
  if (!tooltip.parentNode) parent.append(tooltip);
  canvas.onpointermove = event => {
    const target = event.clientX - canvas.getBoundingClientRect().left;
    const point = points.reduce((best, item) => Math.abs(target - x(item)) < Math.abs(target - x(best)) ? item : best);
    const display = percent ? rateText(point.value) : money(point.value, $('currency').value);
    tooltip.textContent = (point.when || point.label) + ' · ' + display;
    tooltip.hidden = false;
    tooltip.style.left = Math.max(0, Math.min(w - tooltip.offsetWidth, x(point) - tooltip.offsetWidth / 2)) + 'px';
    tooltip.style.top = Math.max(0, y(point.value) - 30) + 'px';
  };
  canvas.onpointerleave = () => { tooltip.hidden = true; };
}

function ledgerPeriods() {
  return ledger.slice(1).map((row, index) => {
    const prior = ledger[index];
    return { ...row, from:prior.date, days:Finance.daysBetween(prior.date,row.date), added:row.paid - prior.paid };
  });
}
function renderLedger() {
  const currency = $('currency').value;
  const rate = num('rate');
  const periods = ledgerPeriods();
  const compact = periods.length > 24;
  const rows = !expanded && compact ? [...periods.slice(0, 12), null, periods.at(-1)] : periods;
  const body = $('schedule-body');
  const table = body.closest('table');
  table.setAttribute('aria-label', T('depositCalendar'));
  const heading = $('schedule-card').querySelector('h2');
  heading.dataset.t = 'depositCalendar';
  heading.textContent = T('depositCalendar');
  const fields = ['period','periodStart','periodEnd','calendarDays','annual','addedAtEnd','periodEarned','interest','closingBalance'];
  table.tHead.rows[0].replaceChildren(...fields.map(key => {
    const th = make('th',T(key));
    th.scope = 'col';
    return th;
  }));
  const dateLabel = new Intl.DateTimeFormat(locale(), {day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'});
  const formatDate = value => dateLabel.format(new Date(value + 'T00:00:00Z'));
  body.replaceChildren(...rows.map(row => {
    const tr = make('tr');
    if (!row) {
      const cell = make('td','…');
      cell.colSpan = fields.length;
      tr.append(cell);
      return tr;
    }
    const month = row.date.slice(5,7) + '/' + row.date.slice(0,4);
    const values = [row.month + ' · ' + month, formatDate(row.from), formatDate(row.date), row.days,
      nf(rate,2,8) + '%', money(row.added,currency), money(row.earned,currency), money(row.interest,currency), money(row.balance,currency)];
    values.forEach((value,index) => {
      const cell = make(index === 0 ? 'th' : 'td',value);
      if (index === 0) cell.scope = 'row';
      if (index === 6) cell.style.fontWeight = '700';
      tr.append(cell);
    });
    return tr;
  }));
  $('expand').hidden = !compact;
  set('expand', T(expanded ? 'collapse' : 'expand'));
}
function renderCalc() {
  all('[data-mode]').forEach(button => button.setAttribute('aria-pressed', button.dataset.mode === mode));
  all('[data-term]').forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.term) === num('term')));
  $('frequency-wrap').hidden = mode === 'simple';
  const valid = $('calc-form').checkValidity();
  const currency = $('currency').value;
  const matched = pickedQuote && mode === 'simple' && num('rate') === pickedQuote.rate &&
    num('term') === pickedQuote.term && currency === 'VND' && $('basis').value === 'actual' &&
    num('contribution') === 0 && (!pickedQuote.maxExclusive || num('principal') < pickedQuote.maxExclusive);
  $('calc-rate-source').replaceChildren(matched ?
    link(pickedQuote.source, pickedQuote.bank + ' · ' + (pickedQuote.date ? localDate(pickedQuote.date) : T('verified') + ' ' + localDate(pickedQuote.verified)) + ' ↗') :
    make('a', T('pickBank')));
  if (!matched) $('calc-rate-source').firstChild.href = '#rates';
  $('calc-hint').hidden = valid;
  $('calc-meta').hidden = $('calc-stats').hidden = $('schedule-card').hidden = !valid;
  if (!valid) {
    ledger = [];
    set('balance','—');
    set('balance-currency','');
    $('growth-chart').replaceChildren();
    return;
  }
  const options = calcOptions();
  ledger = Finance.schedule(options);
  const result = ledger.at(-1);
  set('balance', money(result.balance, currency).split(' ').slice(0,-1).join(' '));
  set('balance-currency', currency);
  set('interest', '+ ' + money(result.interest, currency));
  set('maturity', T('maturity') + ' · ' + localDate(result.date));
  set('paid', money(result.paid, currency));
  set('total-return', result.paid > 0 ? rateText(result.interest / result.paid * 100) : '—');
  set('schedule-note', T(options.basis === 'actual' ? 'scheduleActual' : 'scheduleMonthly') + ' ' + T('scheduleBounds') + ' ' + T('scheduleAccrued'));
  renderLedger();
  chart('growth-chart', ledger.map(row => ({x:row.month, value:row.balance, label:(lang === 'vi' ? 'Th ' : 'M') + row.month})));
}
function renderGoal() {
  if (!$('goal-form').checkValidity()) {
    ['goal-pv','goal-fv','goal-eta','goal-paid','goal-interest'].forEach(id => set(id,'—'));
    set('goal-date',T('goalHint'));
    return;
  }
  const currency = $('goal-currency').value;
  const target = num('target');
  const options = { principal:num('goal-principal'), contribution:num('goal-monthly'), rate:num('goal-rate') / 100,
    months:num('goal-term'), frequency:12, start:$('goal-start').value, basis:'months' };
  const reached = Finance.goalMonth(options, target);
  const result = Finance.schedule(options).at(-1);
  set('goal-pv', money(Finance.presentValue(options, target), currency));
  set('goal-fv', money(result.balance, currency));
  set('goal-eta', reached ? reached.month ? reached.month + ' ' + T('months') : T('goalNow') : T('noGoal'));
  set('goal-date', reached ? localDate(reached.date) + ' · ' + T('estimatedProfit') + ' ' + money(reached.interest,currency) : '');
  set('goal-paid',money(result.paid,currency));
  set('goal-interest',money(result.interest,currency));
}

function renderAlerts() {
  const changes = [];
  for (const bank of liveData.banks) {
    for (const channel of ['counter','online']) {
      const matching = liveData.series.filter(item => item.bank === bank.id && item.channel === channel);
      for (const item of matching) {
        const points = item.points;
        const index = points.findLastIndex((point, i) => i > 0 && point.rate !== points[i - 1].rate);
        if (index < 0 || Finance.daysBetween(points[index].date, today) > 30) continue;
        const last = points[index];
        const delta = last.rate - points[index - 1].rate;
        changes.push({ date:last.date, text:bank.name + ' · ' + item.term + ' ' + T('months') + ' · ' + T(channel) +
          ' · ' + (delta > 0 ? '+' : '') + nf(delta,2) + ' ' + T('pp') });
      }
    }
  }
  changes.sort((a,b) => b.date.localeCompare(a.date));
  const newest = changes[0]?.date;
  $('notice-button').classList.toggle('has-alert', !!newest && newest > (stored('ditech-alert-read') || ''));
  $('notice-content').replaceChildren(...(changes.length ?
    changes.slice(0,5).map(change => make('p', localDate(change.date) + ' · ' + change.text)) :
    [make('p', T('noAlerts'))]));
  $('notice-button').dataset.latest = newest || '';
}
function renderBanks() {
  const term = Number($('bank-term').value);
  const channel = $('bank-channel').value;
  const amount = num('bank-amount');
  const validAmount = $('bank-amount').checkValidity();
  const list = liveData.banks.map(bank => {
    const quote = bank.quotes[channel];
    const rate = quote?.rates[term];
    const age = quote ? Finance.daysBetween(quote.verified,today) : Infinity;
    const matches = validAmount && (!quote?.maxExclusive || amount < quote.maxExclusive);
    return { bank, quote, rate, eligible:Number.isFinite(rate) && !quote?.archived && matches && age >= 0 && age <= 7, age, matches };
  });
  const sorted = list.filter(obj => Number.isFinite(obj.rate)).sort((a,b) => a.rate - b.rate);
  const ranked = sorted.filter(obj => obj.eligible);
  const low = ranked[0];
  const high = ranked.at(-1);
  set('recommendation', !validAmount ? T('enterBankAmount') : ranked.length < 2 ? T('noFresh') : T('best') + ' · ' +
    ranked.filter(obj => obj.rate === high.rate).map(obj => obj.bank.name).join(', ') + ' ' + rateText(high.rate) + ' / ' +
    T('lowestRate') + ' · ' + ranked.filter(obj => obj.rate === low.rate).map(obj => obj.bank.name).join(', ') + ' ' + rateText(low.rate));
  set('bank-status', (liveData.checked ? T('latestCheck') + ' · ' + (liveData.checkedAt ? localTimestamp(liveData.checkedAt) : localDate(liveData.checked)) + '. ' : '') +
    (bankOffline ? T('offline') : '') + (liveData.errors?.length ? ' ' + T('sourceUnavailable') + ' (' + liveData.banks.filter(bank => liveData.errors.includes(bank.id)).map(bank => bank.name).join(', ') + ')' : ''));
  $('bank-overview').replaceChildren(...list.map(({bank,rate}) => {
    const card = make('article', null, 'card bank-card');
    card.append(make('span',bank.name,'bank-tag'), make('strong',Number.isFinite(rate) ? rateText(rate) : '—'), link(bank.url,T('official') + ' ↗'));
    return card;
  }));
  if ($('bank-sort').value === 'high') sorted.reverse();
  const rows = [...sorted, ...list.filter(obj => !Number.isFinite(obj.rate))];
  $('rate-body').replaceChildren(...rows.map(({bank,quote,rate,eligible,age,matches}) => {
    const tr = make('tr');
    const name = make('td');
    name.append(make('strong', bank.name), make('div', quote?.label[lang] || T(channel), 'bank-tag'));
    const source = make('td');
    source.append(link(quote?.source || bank.url, T('official') + ' ↗'));
    const date = make('td', quote?.date ? localDate(quote.date) : quote ? T('noPublished') : '—');
    if (quote) date.append(make('div', quote.archived ? T('archivedRate') : T('verified') + ' ' + localDate(quote.verified), 'bank-tag'));
    if (Number.isFinite(rate) && !eligible && !quote.archived) date.append(make('div',T(validAmount && !matches ? 'outsideTier' : age > 7 ? 'old' : 'notRanked'),'bank-tag'));
    const action = make('td');
    if (Number.isFinite(rate) && eligible) {
      const button = make('button', T('applyRate'), 'secondary');
      button.type = 'button';
      button.addEventListener('click', () => {
        pickedQuote = { ...quote, bank:bank.name, term, rate };
        $('principal').value = amount;
        $('currency').value = 'VND';
        $('rate').value = rate;
        $('term').value = term;
        $('basis').value = 'actual';
        $('contribution').value = '0';
        mode = 'simple';
        $('start').value = today;
        location.hash = 'calculator';
        renderCalc();
      });
      action.append(button);
    }
    tr.append(name, make('td', Number.isFinite(rate) ? rateText(rate) : '—'), date, source, action);
    return tr;
  }));
  renderAlerts();
}
async function refreshBanks() {
  if (refreshing) return;
  refreshing = true;
  $('refresh').disabled = true;
  try {
    const response = await fetch('data/market.json', { cache:'no-store', signal:AbortSignal.timeout(9000) });
    if (!response.ok) throw new Error('Market data unavailable');
    const incoming = await response.json();
    if (!Array.isArray(incoming.banks) || !Array.isArray(incoming.series)) throw new Error('Invalid market data');
    liveData = incoming;
    bankOffline = false;
  } catch { bankOffline = true; }
  finally {
    refreshing = false;
    $('refresh').disabled = false;
    renderBanks();
    renderTrend();
  }
}

function renderFX() {
  const valid = $('fx-form').checkValidity();
  const from = $('fx-from').value;
  const to = $('fx-to').value;
  const amount = num('fx-amount');
  const ratio = from === to ? 1 : fxData?.rates?.[to] / fxData?.rates?.[from];
  set('fx-result', valid && Number.isFinite(ratio) && ratio > 0 ? money(amount * ratio, to) : '—');
  set('fx-rate', fxLoading ? T('fxLoading') : !valid && ratio > 0 ? T('fxHint') : ratio > 0 ? '1 ' + from + ' = ' + nf(ratio,0,8) + ' ' + to + ' · ' + T('fxReference') : T('fxUnavailable'));
  set('fx-date', fxData && ratio > 0 && from !== to ? localTimestamp(fxData.time_last_update_unix * 1000) : '—');
}
async function loadFX() {
  if (fxLoading) return;
  fxRequested = true;
  if (fxData?.time_next_update_unix > Date.now() / 1000 && fxData.rates && fxData.time_last_update_unix) {
    renderFX();
    return;
  }
  fxLoading = true;
  renderFX();
  try {
    const response = await fetch('https://open.er-api.com/v6/latest/USD', { signal:AbortSignal.timeout(9000) });
    const data = await response.json();
    if (!response.ok || data.result !== 'success' || !data.rates?.VND || !data.time_last_update_unix) throw new Error('Invalid rates');
    fxData = data;
    stored('ditech-fx', data);
    fillCurrencies();
  } catch { /* Preserve the previously dated reference rate. */ }
  finally { fxLoading = false; renderFX(); }
}
function renderTrend() {
  const bank = $('trend-bank').value;
  const term = Number($('trend-term').value);
  const channel = $('trend-channel').value;
  const series = liveData.series.find(item => item.bank === bank && item.term === term && item.channel === channel);
  const points = series?.points || [];
  const rounds = series?.rounds || [];
  const intraday = $('trend-view')?.value === 'rounds' && rounds.length > 0;
  const observations = intraday ? rounds : points;
  const rows = observations.map((point, index) => {
    const prior = observations[index - 1];
    const delta = prior ? point.rate - prior.rate : null;
    return { x:Date.parse(point.at || point.date), value:point.rate, label:point.at ? localTimestamp(point.at).replace(' (UTC+7)','') : point.date.slice(5),
      when:point.at ? localTimestamp(point.at) : localDate(point.date), published:point.published, delta };
  });
  if ($('trend-body')) {
    $('trend-table').hidden = !rows.length;
    $('trend-body').replaceChildren(...rows.slice(-24).reverse().map(row => {
      const tr = make('tr');
      const change = row.delta === null ? '—' : (row.delta > 0 ? '+' : '') + nf(row.delta,2) + ' ' + T('pp');
      tr.append(make('td',row.when), make('td',rateText(row.value)), make('td',change),
        make('td',row.published ? localDate(row.published) : '—'));
      return tr;
    }));
  }
  const latest = points.at(-1);
  set('trend-observed', latest ? T('observations') + ' · ' + points.length + ' / ' + T('timeCoverage') + ' · ' +
    Finance.daysBetween(points[0].date, latest.date) + ' / ' + T('lastObserved') + ' · ' +
    rateText(latest.rate) + ' (' + localDate(latest.date) + ')' : '');
  const model = Finance.forecast(points);
  chart('trend-chart', rows.map(row => ({ ...row, label:intraday ? new Intl.DateTimeFormat(locale(), {hour:'2-digit',minute:'2-digit',timeZone:'Asia/Ho_Chi_Minh'}).format(row.x) : row.label })), true);
  const forecastDate = points.length ? new Date(Date.parse(points.at(-1).date + 'T00:00:00Z') + 30 * 86400000).toISOString().slice(0,10) : null;
  set('forecast', !model ? T('noForecast') : T('forecast30') + ' (' + localDate(forecastDate) + ') · ' + rateText(model.rate) +
    ' · ' + T('modelError') + ' (' + model.tests + ') ' + nf(model.mae,2) + ' ' + T('pp') + ' / ' +
    T('naive') + ' ' + nf(model.baseline,2) + ' ' + T('pp') + (model.mae >= model.baseline ? '. ' + T('baselineWins') : ''));
}
function renderWithdrawal() {
  if (!$('withdraw-form').checkValidity()) {
    set('withdraw-result',T('withdrawHint'));
    return;
  }
  const result = Finance.withdrawal({ principal:num('w-principal'), start:$('w-start').value,
    maturity:$('w-maturity').value, end:$('w-end').value, annualRate:num('w-rate') / 100, earlyRate:num('w-early') / 100 });
  const currency = $('w-currency').value;
  $('withdraw-result').replaceChildren(...(result ? [
    make('p', T('holdInterest') + ' · ' + money(result.full,currency)),
    make('p', T('earlyInterest') + ' · ' + money(result.early,currency)),
    make('p', T('difference') + ' · ' + money(result.difference,currency)),
    make('p', T(result.difference > 0 ? 'holdAdvice' : 'withdrawAdvice'))
  ] : [make('p',T('invalidWithdraw'))]));
}
function renderNews() {
  $('news-grid').replaceChildren(...liveData.news.map(item => {
    const article = make('article',null,'card news-card');
    article.append(make('span',item.bank,'bank-tag'),make('h2',item.title[lang]),make('p',item.desc[lang],'muted'),link(item.url,T('read') + ' ↗'));
    return article;
  }));
}
function showPage() {
  const hash = location.hash.slice(1);
  const next = all('.page').some(page => page.id === hash) ? hash : 'calculator';
  if (activePage && next !== activePage) window.scrollTo(0,0);
  activePage = next;
  all('.page').forEach(page => { page.hidden = page.id !== next; });
  all('[data-page]').forEach(a => a.dataset.page === next ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  set('where',T(next));
  if (next === 'calculator') renderCalc();
  if (next === 'insights') renderTrend();
  if (next === 'fx' && !fxRequested) loadFX();
}
function renderAll() {
  updateLanguage();
  options('trend-bank', liveData.banks.map(bank => bank.id), 'vcb',
    id => liveData.banks.find(bank => bank.id === id).name);
  showPage();
  renderCalc();
  renderGoal();
  renderBanks();
  renderFX();
  renderTrend();
  renderWithdrawal();
  renderNews();
}

all('[data-icon]').forEach(node => { node.innerHTML = icon(node.dataset.icon); });
fillCurrencies();
['start','goal-start'].forEach(id => { $(id).value = today; });
all('[data-lang]').forEach(button => button.addEventListener('click', () => {
  lang = button.dataset.lang;
  stored('ditech-language',lang);
  renderAll();
}));
all('[data-mode]').forEach(button => button.addEventListener('click', () => { mode = button.dataset.mode; renderCalc(); }));
all('[data-term]').forEach(button => button.addEventListener('click', () => { $('term').value = button.dataset.term; renderCalc(); }));
for (const [id, render] of [['calc-form',renderCalc],['goal-form',renderGoal],['withdraw-form',renderWithdrawal],['fx-form',renderFX]]) {
  $(id).addEventListener('input',render);
  $(id).addEventListener('submit',event => {
    event.preventDefault();
    if (id === 'fx-form') loadFX();
    else render();
  });
}
$('bank-amount').addEventListener('input',renderBanks);
['bank-term','bank-channel','bank-sort'].forEach(id => $(id).addEventListener('change',renderBanks));
['trend-bank','trend-term','trend-channel','trend-view'].forEach(id => $(id)?.addEventListener('change',renderTrend));
$('expand').addEventListener('click',() => { expanded = !expanded; renderLedger(); });
$('csv').addEventListener('click',() => {
  if (!$('calc-form').reportValidity()) return;
  const header = 'period,from_date,to_date,actual_days,annual_rate_percent,day_count,currency,contribution_at_period_end,period_interest,cumulative_interest,closing_balance';
  const precision = new Intl.NumberFormat(locale(), { style:'currency', currency:$('currency').value }).resolvedOptions().maximumFractionDigits;
  const lines = ledgerPeriods().map(row => [row.month,row.from,row.date,row.days,num('rate'),$('basis').value,$('currency').value,
    ...[row.added,row.earned,row.interest,row.balance].map(value => value.toFixed(precision))].join(','));
  const url = URL.createObjectURL(new Blob([[header,...lines].join('\r\n')], {type:'text/csv;charset=utf-8'}));
  const a = make('a');
  a.href = url; a.download = 'ditech-schedule.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
});
$('fx-swap').addEventListener('click',() => {
  [$('fx-from').value,$('fx-to').value] = [$('fx-to').value,$('fx-from').value];
  renderFX();
});
$('refresh').addEventListener('click',refreshBanks);
$('notice-button').addEventListener('click',() => {
  $('notice-panel').hidden = !$('notice-panel').hidden;
  $('notice-button').setAttribute('aria-expanded',String(!$('notice-panel').hidden));
  if (!$('notice-panel').hidden) {
    stored('ditech-alert-read',$('notice-button').dataset.latest);
    renderAlerts();
  }
});
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && !$('notice-panel').hidden) { $('notice-panel').hidden = true; $('notice-button').setAttribute('aria-expanded','false'); $('notice-button').focus(); }
});
window.addEventListener('hashchange',showPage);
window.addEventListener('resize',() => { if (activePage === 'calculator') renderCalc(); if (activePage === 'insights') renderTrend(); });
renderAll();
if (location.protocol !== 'file:') {
  refreshBanks();
  window.setInterval(() => {
    if (!document.hidden) refreshBanks();
    if (activePage === 'fx' && !document.hidden) loadFX();
  },60000);
}

;(()=>{
const host=document.createElement('div'); document.body.append(host);
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>:host{position:fixed;right:18px;bottom:18px;z-index:99999;font:14px system-ui;color:#172b3b}button,input{font:inherit}button{cursor:pointer;border:0;border-radius:12px;background:#126c70;color:white;padding:12px}section{background:white;border:1px solid #ddd;border-radius:16px;box-shadow:0 8px 32px #0003;width:min(370px,calc(100vw - 66px));margin-bottom:8px;padding:14px}section[hidden]{display:none}#log{height:min(340px,40vh);overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere}form{display:flex;gap:6px}input{min-width:0;flex:1;padding:8px;border:1px solid #aaa;border-radius:8px}small{display:block;margin:8px 0;color:#555}</style><section><strong>HAITECH • Trợ lý tài chính</strong><small>${window.HAITECH_AI_ENDPOINT?'Gemini AI • có chế độ dự phòng':'Chế độ ngoại tuyến — chưa kết nối Gemini.'}</small><div id="log" role="log" aria-live="polite"></div><form><input aria-label="Câu hỏi" maxlength="2000" placeholder="Ví dụ: 100 triệu, 6%, 12 tháng" required><button>Gửi</button></form></section><button id="toggle" aria-expanded="true">💬 Ẩn / mở trợ lý AI</button>`;
const panel=root.querySelector('section'); if(window.matchMedia('(max-width: 760px)').matches){panel.hidden=true;root.querySelector('#toggle').setAttribute('aria-expanded','false');} const log=root.querySelector('#log'), toggle=root.querySelector('#toggle'), input=root.querySelector('input');
function add(who,msg){const p=document.createElement('p');p.textContent=who+': '+msg;log.append(p);log.scrollTop=log.scrollHeight;}
toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)input.focus();};
add('HAITECH','Xin chào! Tôi có thể tính lãi tiết kiệm đơn hoặc kép, giải thích rút trước hạn và hướng dẫn xem lãi suất.');
root.querySelector('form').onsubmit=async e=>{e.preventDefault();const q=input.value.trim();if(!q)return;input.value='';add('Bạn',q);
const endpoint=window.HAITECH_AI_ENDPOINT;
if(endpoint){const button=root.querySelector('form button');button.disabled=true;try{const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q}),signal:AbortSignal.timeout(25000)});const data=await response.json();if(!response.ok||typeof data.answer!=='string')throw new Error('AI unavailable');add('Gemini',data.answer);return;}catch{add('HAITECH','Gemini tạm thời không khả dụng; chuyển sang chế độ cơ bản.');}finally{button.disabled=false;}}
const s=q.toLowerCase();const amount=s.match(/(\d+(?:[.,]\d+)?)\s*(tỷ|triệu|nghìn|đồng|vnd)/u), rate=s.match(/(\d+(?:[.,]\d+)?)\s*%/), term=s.match(/(\d+(?:[.,]\d+)?)\s*(tháng|năm)/u);const n=x=>Number(x.replace(',','.'));let a;
if(amount&&rate&&term&&!s.includes('trước hạn')){const p=n(amount[1])*({'tỷ':1e9,'triệu':1e6,'nghìn':1e3,'đồng':1,'vnd':1}[amount[2]]),r=n(rate[1])/100,t=n(term[1])/(term[2]==='tháng'?12:1);const interest=s.includes('kép')?p*((1+r/12)**(12*t)-1):p*r*t;const fmt=v=>Math.round(v).toLocaleString('vi-VN')+' đ';a='Lãi ước tính: '+fmt(interest)+'. Tổng cuối kỳ: '+fmt(p+interest)+'. Giả định lãi suất năm cố định, '+(s.includes('kép')?'ghép lãi hàng tháng':'lãi đơn')+', chưa tính phí.';}
else if(s.includes('trước hạn'))a='Rút trước hạn thường áp dụng lãi suất không kỳ hạn cho phần rút sớm, tùy điều khoản ngân hàng. Hãy sử dụng công cụ rút trước hạn trên HAITECH.';
else if(s.includes('ngân hàng')||s.includes('lãi suất'))a='Bạn có thể xem bảng lãi suất ngân hàng trên HAITECH để so sánh theo kỳ hạn. Tôi chưa có kết nối dữ liệu trực tiếp trong cửa sổ chat.';
else a='Hãy nhập số tiền, lãi suất năm và kỳ hạn, ví dụ: 100 triệu, 6%, 12 tháng. Thêm từ lãi kép nếu muốn ghép lãi hàng tháng.';
add('HAITECH',a);};
})();
