(function (root) {
  'use strict';
  const day = 86400000;
  function daysBetween(start, end) {
    return Math.round((Date.parse(end + 'T00:00:00Z') - Date.parse(start + 'T00:00:00Z')) / day);
  }

  function addMonths(start, months) {
    const [year, month, date] = start.split('-').map(Number);
    const end = new Date(Date.UTC(year, month - 1 + months, 1));
    const lastDay = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0)).getUTCDate();
    end.setUTCDate(Math.min(date, lastDay));
    return end.toISOString().slice(0, 10);
  }

  // Nominal annual rate split across compounding periods; fractional periods use geometric accrual.
  function factor(rate, frequency, years) {
    return frequency ? Math.exp(Math.log1p(rate / frequency) * frequency * years) : 1 + rate * years;
  }

  function schedule({ principal, contribution, rate, frequency, months, start, basis }) {
    const elapsed = (date, index) => basis === 'actual' ? daysBetween(start, date) / 365 : index / 12;
    const rows = [{ month: 0, date: start, paid: principal, balance: principal, interest: 0, earned: 0 }];
    let elapsedDepositYears = 0;
    let accumulatedValue = 0;
    for (let month = 1; month <= months; month++) {
      const date = addMonths(start, month);
      const years = elapsed(date, month);
      const growth = factor(rate, frequency, years);
      const paid = principal + contribution * month;
      let interest;
      if (frequency) {
        accumulatedValue += contribution / growth;
        interest = Math.max(0, (principal + accumulatedValue) * growth - paid);
      } else {
        const exposure = principal * years + contribution * ((month - 1) * years - elapsedDepositYears);
        interest = rate * exposure;
      }
      elapsedDepositYears += years;
      const balance = paid + interest;
      rows.push({ month, date, paid, balance, interest, earned: interest - rows.at(-1).interest });
    }
    return rows;
  }

  function presentValue(options, target) {
    const contributed = schedule({ ...options, principal: 0 }).at(-1).balance;
    const supplied = schedule({ ...options, principal: 1, contribution: 0 }).at(-1).balance;
    return Math.max(0, (target - contributed) / supplied);
  }

  function goalMonth(options, target, maxMonths = 600) {
    return schedule({ ...options, months: maxMonths }).find(row =>
      row.balance + Math.max(1, target) * Number.EPSILON * 8 >= target
    );
  }

  function withdrawal({ principal, start, end, maturity, annualRate, earlyRate }) {
    const held = daysBetween(start, end);
    const term = daysBetween(start, maturity);
    if (!Number.isFinite(held) || !Number.isFinite(term) || held < 0 || term <= 0 || held > term) return null;
    const full = principal * annualRate * term / 365;
    const early = held === term ? full : principal * earlyRate * held / 365;
    return { held, term, full, early, difference: full - early };
  }

  function fit(points) {
    const n = points.length;
    const xMean = points.reduce((sum, p) => sum + p.x, 0) / n;
    const yMean = points.reduce((sum, p) => sum + p.y, 0) / n;
    const variance = points.reduce((sum, p) => sum + (p.x - xMean) ** 2, 0);
    const slope = variance ? points.reduce((sum, p) => sum + (p.x - xMean) * (p.y - yMean), 0) / variance : 0;
    return x => Math.max(0, yMean + slope * (x - xMean));
  }

  function forecast(observations) {
    const byDate = new Map(observations.map(point => [point.date, point.rate]));
    const dates = [...byDate.keys()].sort();
    if (dates.length < 8 || daysBetween(dates[0], dates.at(-1)) < 28) return null;
    const points = dates.map(date => ({ x: daysBetween(dates[0], date), y: byDate.get(date) }));
    let error = 0;
    let baseline = 0;
    for (let i = 4; i < points.length; i++) {
      error += Math.abs(fit(points.slice(0, i))(points[i].x) - points[i].y);
      baseline += Math.abs(points[i - 1].y - points[i].y);
    }
    return { rate: fit(points)(points.at(-1).x + 30), mae: error / (points.length - 4),
      baseline: baseline / (points.length - 4), tests: points.length - 4 };
  }

  const api = { addMonths, daysBetween, factor, schedule, presentValue, goalMonth, withdrawal, forecast };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Finance = api;
})(globalThis);
