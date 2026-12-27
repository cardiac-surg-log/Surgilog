'use strict';
(() => {
/* =====================================================================
   Helpers
   ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : String(kid));
  }
  return el;
}
const pad = n => String(n).padStart(2, '0');
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = s => { if (!s) return '—'; const [y, m, d] = s.split('-'); return `${+d} ${MONTHS[+m - 1]} ${y}`; };
const svgIcon = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.innerHTML = d; return s; };
const X_MARK = '<path d="M7 7l10 10M17 7L7 17"/>';

let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}
function confirmBox(title, msg, okText = 'Delete', danger = true) {
  return new Promise(res => {
    const close = v => { ov.remove(); res(v); };
    const ov = h('div', { class: 'modal-bg' },
      h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true' },
        h('h3', { text: title }), h('p', { text: msg }),
        h('div', { class: 'modal-actions' },
          h('button', { type: 'button', class: 'btn ghost', text: 'Cancel', onclick: () => close(false) }),
          h('button', { type: 'button', class: 'btn' + (danger ? ' danger' : ''), text: okText, onclick: () => close(true) }))));
    document.body.append(ov);
  });
}

/* =====================================================================
   Option lists
   ===================================================================== */
const O = (v, text) => ({ v, text });

const DIAGNOSIS = [
  { g: 'Coronary Artery Disease', items: ['Chronic/Stable Angina', 'Unstable Angina', 'NSTEMI', 'STEMI'] },
  { g: 'Aortic Valve', items: ['Aortic Stenosis', 'Aortic Insufficiency', 'Aortic Endocarditis'] },
  { g: 'Mitral Valve', items: ['Mitral Stenosis', 'Mitral Insufficiency', 'Mitral Endocarditis'] },
  { g: 'Tricuspid Valve', items: ['Tricuspid Insufficiency', 'Tricuspid Endocarditis'] },
  { g: 'Aortic Disease', items: ['Type A Aortic Dissection', 'Type B Aortic Dissection', 'Aortic Root Aneurysm', 'Ascending Aortic Aneurysm'] },
  { g: 'Heart Failure', items: ['Heart Failure'] },
  { g: 'Cardiac Arrhythmias', items: ['Atrial Fibrillation', 'Atrial Flutter', 'Supraventricular Tachycardia', 'Sick Sinus Syndrome', 'First Degree Heart Block', 'Second Degree Heart Block Mobitz 1', 'Second Degree Heart Block Mobitz 2', 'Complete Heart Block'] },
  { g: 'Cardiomyopathy', items: ['Hypertrophic Cardiomyopathy'] },
  { g: 'Heart Tumors', items: ['Myxoma', 'Papillary Fibroelastoma', 'Angiosarcoma'] },
  { g: 'Congenital Disease', items: ['Coronary Artery Anomaly', 'Patent Foramen Ovale', 'Atrial Septum Defect', 'Ventricular Septal Defect', 'Atrioventricular Septal Defect', 'Pulmonary Stenosis', 'Aortic Coarctation', 'Tetralogy of Fallot', 'Transposition of Great Arteries', 'Anomalous Pulmonary Venous Return'] },
  { g: 'Postoperative Complication', items: ['Bleeding', 'Cardiac Tamponade', 'Cardiogenic Shock', 'Sternal Dehiscence or Nonunion', 'Mediastinitis'] },
  { g: 'Other', items: [O('Other', 'Describe diagnosis…')] },
];

const SURGERY = [
  { g: 'Coronaries', items: ['On-Pump CABG', 'Off-Pump CABG', 'MIDCAB'] },
  { g: 'Aortic Valve', items: ['Aortic Valve Replacement', 'Valve-Sparing Aortic Root Replacement', 'Bentall Procedure', 'Ross Procedure', 'TAVI'] },
  { g: 'Thoracic Aorta', items: ['Ascending Aortic Replacement', 'Hemiarch Replacement', 'Total Arch Replacement', 'Frozen Elephant Trunk', 'Open Descending Thoracic Aorta Replacement', 'TEVAR'] },
  { g: 'Mitral Valve', items: ['Mitral Valve Repair', 'Mitral Valve Replacement', 'Commando Procedure', 'Minimally Invasive Mitral Valve Repair', 'Minimally Invasive Mitral Valve Replacement', 'TMVR'] },
  { g: 'Tricuspid Valve', items: ['Tricuspid Valve Repair', 'Tricuspid Valve Replacement'] },
  { g: 'Arrhythmia Surgery', items: ['Pulmonary Veins Isolation', 'Maze Procedure', 'LAA Excision', 'LAA Closure', 'Posterior Pericardiectomy'] },
  { g: 'Heart Failure Surgery', items: ['ECMO Placement', 'LVAD Implant', 'Heart Transplant', 'Heart Harvest'] },
  { g: 'Structural Surgery', items: ['Septal Myectomy', 'Cardiac Tumor Excision', 'PFO/ASD Closure', 'Thrombectomy', 'LV Free Wall Repair'] },
  { g: 'Postoperative Complications', items: ['Re-Exploration for Bleeding', 'Tamponade Drainage', 'Pericardial Clot Evacuation', 'Left Pleural Drainage', 'Right Pleural Drainage', 'Sternal Fixation', 'VAC Placement'] },
  { g: 'Congenital Surgery', items: [O('Congenital Surgery', 'Describe congenital surgery…')] },
  { g: 'Other', items: [O('Other', 'Describe surgery…')] },
];

const EXPOSURE = [
  { g: null, items: ['Median Sternotomy', 'Mini Sternotomy', 'Right Thoracotomy', 'Left Thoracotomy', 'Thoracoscopic Surgery', 'Robotic Surgery', 'Endovascular Procedure', O('Other', 'Describe exposure technique…')] },
];

const CANNULATION = [
  { g: 'Arterial Cannulation', items: ['Ascending Aorta', 'Aortic Arch', 'Innominate Artery', 'Axillary Artery', 'Left Carotid Artery', 'Right Carotid Artery', 'Femoral Artery'] },
  { g: 'Venous Cannulation', items: ['Single Venous (RA)', 'Bicaval', 'Femoral Vein'] },
  { g: 'Other', items: ['No CPB (Off-Pump)', O('Other', 'Describe cannulation strategy…')] },
];

const CARDIOPLEGIA = [{ g: null, items: ['Blood - Antegrade', 'Blood - Retrograde', 'Blood - Antegrade + Retrograde', 'Del Nido', 'Crystalloid', 'Cold Fibrillatory Arrest', 'None (Off-Pump)', O('Other', 'Describe cardioplegia…')] }];

const STEPS = [
  { g: null, items: ['Skin-to-skin'] },
  { g: 'Preparation and Access', items: ['Sternotomy', 'Pericardiotomy', 'Saphenous Vein Harvest', 'Internal Mammary Artery Harvest', 'Radial Artery Harvest'] },
  { g: 'Bypass Initiation', items: ['Arterial Cannulation', 'Venous Cannulation', 'Pulmonary Vein Vent Placement', 'Dual Lumen Aortic Root Cannula Placement', 'Retrograde Coronary Sinus Cannula Placement', 'Aortic Cross-Clamping', 'Initiation of Cardiopulmonary Bypass'] },
  { g: 'Coronary Surgery', items: ['Proximal Anastomosis', 'Distal Anastomosis'] },
  { g: 'Aortic Valve Surgery', items: ['Aortotomy', 'Native Valve Excision/Debridement', 'Suture and Valve Placement'] },
  { g: 'Mitral Valve Surgery', items: ['Mitral Valve Exposure', 'Suture and Valve Placement', 'Suture and Annuloplasty Ring Placement', 'Neochord Placement'] },
  { g: 'Tricuspid Valve Surgery', items: ['Tricuspid Valve Exposure', 'Suture and Valve Placement', 'Suture and Annuloplasty Ring Placement', 'Neochord Placement'] },
  { g: 'Arrhythmia Surgery', items: ['Pulmonary Veins Isolation', 'Maze Procedure', 'LAA Excision', 'LAA Closure'] },
  { g: 'Aortic Surgery', items: ['Valve-Sparing Aortic Root Replacement', 'Ascending Aortic Replacement', 'Hemiarch Replacement', 'Bentall Procedure'] },
  { g: 'Heart Failure Surgery', items: ['ECMO Placement', 'LVAD Implant', 'Heart Transplant', 'Heart Harvest'] },
  { g: 'Structural Surgery', items: ['Septal Myectomy', 'Cardiac Tumor Excision', 'PFO/ASD Closure'] },
  { g: 'Weaning and Closure', items: ['Weaning from Bypass', 'Sternal Closure'] },
];
const stepType = l => l === 'Skin-to-skin' ? 'none' : (l === 'Proximal Anastomosis' || l === 'Distal Anastomosis') ? 'count' : 'pct';

const GRAFTS = ['LIMA', 'RIMA', 'SVG', 'RA'];
const TARGETS = ['LAD', 'D1', 'D2', 'Bx', 'Cx', 'M1', 'M2', 'M3', 'RCA', 'PDA', 'PLV'];

const SURG_CAT = {};
SURGERY.forEach(g => g.items.forEach(it => { SURG_CAT[typeof it === 'string' ? it : it.v] = g.g; }));

const VALVE_TRIG = ['Aortic Valve Replacement', 'Bentall Procedure', 'TAVI', 'Mitral Valve Replacement', 'Minimally Invasive Mitral Valve Replacement', 'TMVR', 'Tricuspid Valve Replacement'];
const RING_TRIG = ['Mitral Valve Repair', 'Minimally Invasive Mitral Valve Repair', 'Tricuspid Valve Repair'];
const NEO_TRIG = ['Mitral Valve Repair', 'Minimally Invasive Mitral Valve Repair'];
const AGRAFT_TRIG = ['Ascending Aortic Replacement', 'Hemiarch Replacement', 'Total Arch Replacement', 'Frozen Elephant Trunk', 'Open Descending Thoracic Aorta Replacement', 'TEVAR'];
const CABG_TRIG = ['On-Pump CABG', 'Off-Pump CABG', 'MIDCAB'];

/* =====================================================================
   Components
   ===================================================================== */
class MultiSelect {
  constructor(root, { groups, kind = 'plain', placeholder = 'Select…', single = false }) {
    this.single = single;
    this.root = root; this.kind = kind; this.placeholder = placeholder;
    this.sel = new Map(); this.onchange = () => {};
    const cnt = {};
    groups.forEach(g => g.items.forEach(it => { const l = typeof it === 'string' ? it : it.v; cnt[l] = (cnt[l] || 0) + 1; }));
    this.byKey = new Map();
    root.classList.add('ms');
    this.titleEl = h('span', { class: 'ms-title' });
    this.head = h('button', { type: 'button', class: 'ms-head', 'aria-expanded': 'false' }, this.titleEl, h('span', { class: 'chev' }));
    this.panel = h('div', { class: 'ms-panel', hidden: true });
    for (const g of groups) {
      const single = g.items.length === 1 && (typeof g.items[0] === 'string' ? g.items[0] : g.items[0].v) === g.g;
      const box = h('div', { class: 'ms-group' + (single ? ' solo' : '') });
      if (g.g && !single) box.append(h('div', { class: 'ms-gtitle', text: g.g }));
      for (const it of g.items) {
        const label = typeof it === 'string' ? it : it.v;
        const text = typeof it === 'object' ? it.text : null;
        const key = cnt[label] > 1 && g.g && g.g !== label ? `${g.g.replace(/ Surgery$/, '')} › ${label}` : label;
        const type = kind === 'steps' ? stepType(label) : 'plain';
        const cb = h('input', { type: 'checkbox' });
        const extra = h('div', { class: 'ms-extra' });
        const row = h('div', { class: 'ms-row' }, h('label', { class: 'ms-check' }, cb, h('span', { class: 'box' }), h('span', { text: label })), extra);
        const o = { key, label, text, type, cb, extra };
        cb.addEventListener('change', () => {
          if (cb.checked) { if (this.single) for (const k of Array.from(this.sel.keys())) this._remove(k); this._add(key); }
          else this._remove(key);
          this._render(); this.onchange();
        });
        this.byKey.set(key, o);
        box.append(row);
      }
      this.panel.append(box);
    }
    this.bubbles = h('div', { class: 'bubbles' });
    this.texts = h('div', { class: 'ms-texts' });
    root.append(this.head, this.panel, this.bubbles, this.texts);
    this.head.addEventListener('click', () => this.toggle());
    this._render();
  }
  toggle(open) {
    const o = open ?? this.panel.hidden;
    this.panel.hidden = !o;
    this.head.setAttribute('aria-expanded', String(o));
    this.root.classList.toggle('open', o);
  }
  _add(key, data) {
    const o = this.byKey.get(key); if (!o) return;
    const d = {};
    if (o.text) d.t = data?.t || '';
    if (o.type === 'pct') d.p = data?.p ?? 100;
    if (o.type === 'count') d.n = data?.n ?? 1;
    this.sel.set(key, d); o.cb.checked = true; this._extra(o);
  }
  _remove(key) {
    const o = this.byKey.get(key); if (!o) return;
    this.sel.delete(key); o.cb.checked = false; this._extra(o);
  }
  _extra(o) {
    o.extra.replaceChildren();
    const d = this.sel.get(o.key);
    if (!d) return;
    if (o.type === 'pct') {
      const out = h('output', { text: d.p + '%' });
      const r = h('input', { type: 'range', min: 0, max: 100, step: 5, value: d.p, 'aria-label': o.label + ' percentage' });
      r.addEventListener('input', () => { d.p = +r.value; out.textContent = d.p + '%'; this._bubbles(); this.onchange(); });
      o.extra.append(r, out);
    } else if (o.type === 'count') {
      const val = h('span', { text: d.n });
      const set = n => { d.n = Math.max(1, Math.min(20, n)); val.textContent = d.n; this._bubbles(); this.onchange(); };
      o.extra.append(h('div', { class: 'stepper' },
        h('button', { type: 'button', 'aria-label': 'Fewer', text: '−', onclick: () => set(d.n - 1) }), val,
        h('button', { type: 'button', 'aria-label': 'More', text: '+', onclick: () => set(d.n + 1) })));
    }
  }
  _label(k, d) {
    let s = k;
    if (d.t) s += ': ' + d.t;
    if (d.p != null) s += ' · ' + d.p + '%';
    if (d.n != null) s += ' · ×' + d.n;
    return s;
  }
  _bubbles() {
    this.bubbles.replaceChildren(...Array.from(this.sel, ([k, d]) =>
      h('span', { class: 'bubble' }, h('span', { class: 'bt', text: this._label(k, d) }),
        h('button', { type: 'button', 'aria-label': 'Remove ' + k, onclick: () => { this._remove(k); this._render(); this.onchange(); } }, svgIcon(X_MARK)))));
  }
  _render() {
    this.titleEl.textContent = !this.sel.size ? this.placeholder : this.single ? this.sel.keys().next().value : `${this.sel.size} selected`;
    this.root.classList.toggle('has', this.sel.size > 0);
    this._bubbles();
    this.texts.replaceChildren();
    for (const [k, d] of this.sel) {
      const o = this.byKey.get(k);
      if (!o.text) continue;
      const inp = h('input', { class: 'inp', placeholder: o.text, value: d.t || '' });
      inp.addEventListener('input', () => { d.t = inp.value; this._bubbles(); this.onchange(); });
      this.texts.append(inp);
    }
  }
  get value() { return Array.from(this.sel, ([k, d]) => ({ k, ...d })); }
  set value(arr) {
    for (const k of Array.from(this.sel.keys())) this._remove(k);
    (arr || []).forEach(x => this._add(x.k, x));
    this.toggle(false);
    this._render();
  }
}

/* Styled single-select drop-down that wraps a real <select> (keeps .value working) */
const SELECT_VALUE = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
function enhanceSelect(sel) {
  const get = () => SELECT_VALUE.get.call(sel);
  const title = h('span', { class: 'dd-title' });
  const head = h('button', { type: 'button', class: 'inp dd-head', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-label': sel.getAttribute('aria-label') }, title, h('span', { class: 'chev' }));
  const list = h('div', { class: 'dd-list', role: 'listbox', hidden: true });
  const wrap = h('div', { class: 'dd' });
  const refresh = () => {
    const o = sel.options[sel.selectedIndex];
    title.textContent = o ? o.text : '';
    wrap.classList.toggle('placeholder', !get() && !!o && o.text.endsWith('…'));
  };
  const close = () => { list.hidden = true; wrap.classList.remove('open'); head.setAttribute('aria-expanded', 'false'); };
  const open = () => {
    $$('.dd.open').forEach(w => w._close());
    list.replaceChildren(...Array.from(sel.options).map(o => {
      const ph = !o.value && o.text.endsWith('…');
      const b = h('button', { type: 'button', class: 'dd-opt' + (ph ? ' ph' : o.value === get() ? ' on' : ''), role: 'option', text: ph ? 'None' : o.text });
      b.addEventListener('click', () => {
        SELECT_VALUE.set.call(sel, o.value); refresh(); close();
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      });
      return b;
    }));
    list.hidden = false; wrap.classList.add('open'); head.setAttribute('aria-expanded', 'true');
  };
  head.addEventListener('click', () => (list.hidden ? open() : close()));
  Object.defineProperty(sel, 'value', { configurable: true, get, set(v) { SELECT_VALUE.set.call(sel, v); refresh(); } });
  if (sel.parentNode) sel.replaceWith(wrap);
  sel.hidden = true;
  wrap.append(sel, head, list);
  wrap._close = close; sel._dd = wrap;
  refresh();
  return wrap;
}
document.addEventListener('pointerdown', e => { $$('.dd.open').forEach(w => { if (!w.contains(e.target)) w._close(); }); }, { passive: true });
/* Styled calendar for a hidden yyyy-mm-dd input (keeps .value working) */
const INPUT_VALUE = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function enhanceDate(inp) {
  const get = () => INPUT_VALUE.get.call(inp);
  const title = h('span', { class: 'dd-title' });
  const head = h('button', { type: 'button', class: 'inp dd-head', 'aria-label': 'Date', 'aria-expanded': 'false' }, title,
    svgIcon('<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'));
  const cal = h('div', { class: 'cal', hidden: true });
  const wrap = h('div', { class: 'date' });
  let view = new Date();
  const refresh = () => {
    const v = get();
    if (!v) { title.textContent = 'Select date'; wrap.classList.add('placeholder'); return; }
    const [y, m, dd] = v.split('-').map(Number);
    const wd = new Date(y, m - 1, dd).toLocaleDateString('en-CA', { weekday: 'short' });
    title.textContent = `${wd}, ${fmtDate(v)}`;
    wrap.classList.remove('placeholder');
  };
  const choose = v => {
    INPUT_VALUE.set.call(inp, v); refresh(); close();
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const render = () => {
    const y = view.getFullYear(), m = view.getMonth();
    const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    const sel = get(), today = todayStr();
    const nav = (txt, label, delta) => h('button', { type: 'button', class: 'cal-nav', 'aria-label': label, text: txt, onclick: () => { view = new Date(y, m + delta, 1); render(); } });
    const grid = h('div', { class: 'cal-grid' }, ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(w => h('span', { class: 'cal-wd', text: w })));
    for (let i = 0; i < first; i++) grid.append(h('span'));
    for (let dd = 1; dd <= days; dd++) {
      const v = `${y}-${pad(m + 1)}-${pad(dd)}`;
      grid.append(h('button', { type: 'button', class: 'cal-day' + (v === sel ? ' on' : '') + (v === today ? ' today' : ''), text: dd, 'aria-label': fmtDate(v), onclick: () => choose(v) }));
    }
    cal.replaceChildren(
      h('div', { class: 'cal-top' }, nav('‹', 'Previous month', -1), h('b', { text: `${MONTHS_LONG[m]} ${y}` }), nav('›', 'Next month', 1)),
      grid,
      h('div', { class: 'cal-foot' }, h('button', { type: 'button', class: 'link', text: 'Today', onclick: () => choose(today) })));
  };
  const close = () => { cal.hidden = true; wrap.classList.remove('open'); head.setAttribute('aria-expanded', 'false'); };
  head.addEventListener('click', () => {
    if (!cal.hidden) return close();
    const [y, m] = (get() || todayStr()).split('-').map(Number);
    view = new Date(y, m - 1, 1); render();
    cal.hidden = false; wrap.classList.add('open'); head.setAttribute('aria-expanded', 'true');
  });
  Object.defineProperty(inp, 'value', { configurable: true, get, set(v) { INPUT_VALUE.set.call(inp, v); refresh(); close(); } });
  inp.replaceWith(wrap);
  wrap.append(inp, head, cal);
  refresh();
}

class Pills {
  constructor(root, options) {
    this.val = ''; this.onchange = () => {};
    this.btns = options.map(o => {
      const b = h('button', { type: 'button', class: 'pill', text: o, 'aria-pressed': 'false' });
      b.addEventListener('click', () => { this.value = this.val === o ? '' : o; this.onchange(); });
      root.append(b); return b;
    });
  }
  get value() { return this.val; }
  set value(v) {
    this.val = v || '';
    this.btns.forEach(b => { const on = b.textContent === this.val; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  }
}

class CabgPicker {
  constructor(root) {
    this.list = []; this.onchange = () => {};
    this.graft = this._select('Graft', GRAFTS);
    this.targets = h('div', { class: 'targets' });
    this._addTarget();
    this.bubbles = h('div', { class: 'bubbles' });
    root.append(
      h('div', { class: 'cabg-row' },
        h('div', {}, h('span', { class: 'sublbl', text: 'Graft' }), this.graft._dd),
        h('div', {}, h('span', { class: 'sublbl', text: 'Target' }), this.targets)),
      h('div', { class: 'cabg-btns' },
        h('button', { type: 'button', class: 'btn small', text: 'Add', onclick: () => this._add() })),
      this.bubbles);
  }
  _select(ph, opts) {
    const sel = h('select', { 'aria-label': ph }, h('option', { value: '', text: ph + '…' }), opts.map(o => h('option', { value: o, text: o })));
    enhanceSelect(sel);
    return sel;
  }
  _addTarget() {
    const row = h('div', { class: 'tgt' }, this._select('Target', TARGETS)._dd);
    if (this.targets.children.length) row.append(h('button', { type: 'button', class: 'x', 'aria-label': 'Remove target', text: '×', onclick: () => row.remove() }));
    else row.append(h('button', { type: 'button', class: 'tgt-plus', 'aria-label': 'Add another target for this graft', text: '+', onclick: () => this._addTarget() }));
    this.targets.append(row);
  }
  _resetInputs() { this.graft.value = ''; this.targets.replaceChildren(); this._addTarget(); }
  _add() {
    const g = this.graft.value;
    const t = $$('select', this.targets).map(s => s.value).filter(Boolean);
    if (!g) return toast('Select a graft first');
    if (!t.length) return toast('Select at least one target');
    this.list.push({ g, t });
    this._resetInputs(); this._render(); this.onchange();
  }
  _render() {
    this.bubbles.replaceChildren(...this.list.map((x, i) =>
      h('span', { class: 'bubble' }, h('span', { class: 'bt', text: `${x.g} → ${x.t.join(' → ')}` }),
        h('button', { type: 'button', 'aria-label': 'Remove graft', onclick: () => { this.list.splice(i, 1); this._render(); this.onchange(); } }, svgIcon(X_MARK)))));
  }
  get value() { return this.list.map(x => ({ g: x.g, t: x.t.slice() })); }
  set value(v) { this.list = (v || []).map(x => ({ g: x.g, t: x.t.slice() })); this._resetInputs(); this._render(); }
}

/* =====================================================================
   Storage (on this device only, in localStorage)
   ===================================================================== */
const STORE = 'ccl.data.v1';
let DB = null;
function loadDB() {
  try { DB = JSON.parse(localStorage.getItem(STORE)) || null; } catch { DB = null; }
  if (!DB) DB = { cases: [], draft: null };
  DB.cases = DB.cases || [];
}
function persist() {
  try { localStorage.setItem(STORE, JSON.stringify(DB)); }
  catch (e) { console.error(e); toast('Could not save, device storage may be full'); }
  return Promise.resolve();
}

/* blur content in the app switcher and save any half-filled case */
document.addEventListener('visibilitychange', () => {
  document.body.classList.toggle('privacy', document.hidden);
  if (document.hidden && DB) saveDraftNow();
});
window.addEventListener('pagehide', () => { if (DB) saveDraftNow(); });

/* =====================================================================
   Form
   ===================================================================== */
let M = {}, P = {}, CABG, editingId = null, draftTimer, blankSnapshot = '';

function buildForm() {
  P.sex = new Pills($('#f-sex'), ['Male', 'Female']);
  P.urg = new Pills($('#f-urg'), ['Emergent', 'Urgent', 'Elective']);
  P.redo = new Pills($('#f-redo'), ['Yes', 'No']);
  P.role = new Pills($('#f-role'), ['Primary Surgeon', 'First Assist', 'Second Assist', 'Observer']);
  M.cpl = new MultiSelect($('#f-cpl'), { groups: CARDIOPLEGIA, single: true, placeholder: 'Select cardioplegia…' });
  enhanceDate($('#f-date'));
  P.out = new Pills($('#f-out'), ['Uneventful', 'Minor Complication', 'Major Complication', 'Reopening Required', 'ECMO Required', 'Mortality']);
  M.diag = new MultiSelect($('#f-diag'), { groups: DIAGNOSIS, placeholder: 'Select diagnosis…' });
  M.surg = new MultiSelect($('#f-surg'), { groups: SURGERY, placeholder: 'Select surgery…' });
  M.exp = new MultiSelect($('#f-exp'), { groups: EXPOSURE, placeholder: 'Select exposure…' });
  M.can = new MultiSelect($('#f-can'), { groups: CANNULATION, placeholder: 'Select cannulation…' });
  M.steps = new MultiSelect($('#f-steps'), { groups: STEPS, kind: 'steps', placeholder: 'Select steps you performed…' });
  CABG = new CabgPicker($('#f-cabg'));

  Object.values(P).concat(Object.values(M), [CABG]).forEach(c => { c.onchange = draftSoon; });
  M.surg.onchange = () => { updateConditional(); draftSoon(); };
  $('#caseForm').addEventListener('input', draftSoon);
  $('#caseForm').addEventListener('change', draftSoon);

  $('#saveBtn').addEventListener('click', saveCase);
  $('#clearBtn').addEventListener('click', async () => {
    if (!formIsBlank() && !(await confirmBox('Clear form?', 'Everything entered in this form will be erased.', 'Clear'))) return;
    resetForm(); draftSoon();
  });
  $('#cancelEditBtn').addEventListener('click', () => { resetForm(); draftSoon(); go('history'); });
}

function updateConditional() {
  const s = new Set(M.surg.value.map(x => x.k));
  const any = a => a.some(x => s.has(x));
  $('#c-valve').hidden = !any(VALVE_TRIG);
  $('#c-ring').hidden = !any(RING_TRIG);
  $('#c-neo').hidden = !any(NEO_TRIG);
  $('#c-agraft').hidden = !any(AGRAFT_TRIG);
  $('#c-cabg').hidden = !any(CABG_TRIG);
}

function collectForm() {
  const shown = id => !$(id).hidden;
  const v = id => $(id).value.trim();
  return {
    id: editingId,
    date: $('#f-date').value,
    patientId: v('#f-pid'),
    sex: P.sex.value,
    age: num($('#f-age').value),
    urgency: P.urg.value,
    diagnosis: M.diag.value,
    redo: P.redo.value,
    surgery: M.surg.value,
    role: P.role.value,
    attending: v('#f-att').toUpperCase(),
    exposure: M.exp.value,
    cannulation: M.can.value,
    cardioplegia: M.cpl.value[0]?.k || '',
    cardioplegiaOther: (M.cpl.value[0]?.t || '').trim(),
    valve: shown('#c-valve') ? v('#f-valve') : '',
    valveSize: shown('#c-valve') ? v('#f-valve-size') : '',
    ring: shown('#c-ring') ? v('#f-ring') : '',
    ringSize: shown('#c-ring') ? v('#f-ring-size') : '',
    neochords: shown('#c-neo') ? $('#f-neo').checked : false,
    aorticGraft: shown('#c-agraft') ? v('#f-agraft') : '',
    aorticGraftSize: shown('#c-agraft') ? v('#f-agraft-size') : '',
    cabg: shown('#c-cabg') ? CABG.value : [],
    steps: M.steps.value,
    xclamp: num($('#f-xc').value),
    cpb: num($('#f-cpb').value),
    dhca: num($('#f-dhca').value),
    temp: num($('#f-temp').value),
    ebl: num($('#f-ebl').value),
    outcome: P.out.value,
    notes: $('#f-notes').value.trim(),
  };
}

function fillForm(c) {
  editingId = c.id || null;
  const set = (id, val) => { $(id).value = val ?? ''; };
  set('#f-date', c.date || todayStr());
  set('#f-pid', c.patientId); set('#f-age', c.age); set('#f-att', c.attending);
  P.sex.value = c.sex; P.urg.value = c.urgency; P.redo.value = c.redo; P.role.value = c.role;
  M.cpl.value = c.cardioplegia ? [{ k: c.cardioplegia, t: c.cardioplegiaOther || '' }] : []; P.out.value = c.outcome;
  M.diag.value = c.diagnosis; M.surg.value = c.surgery;
  M.exp.value = c.exposure; M.can.value = c.cannulation; M.steps.value = c.steps;
  set('#f-valve', c.valve); set('#f-valve-size', c.valveSize);
  set('#f-ring', c.ring); set('#f-ring-size', c.ringSize);
  $('#f-neo').checked = !!c.neochords;
  set('#f-agraft', c.aorticGraft); set('#f-agraft-size', c.aorticGraftSize);
  CABG.value = c.cabg;
  set('#f-xc', c.xclamp); set('#f-cpb', c.cpb); set('#f-dhca', c.dhca); set('#f-temp', c.temp); set('#f-ebl', c.ebl);
  set('#f-notes', c.notes);
  updateConditional();
  const editing = !!editingId;
  $('#logTitle').textContent = editing ? 'Edit Case' : 'Log a Case';
  $('#logTitle').previousElementSibling.textContent = editing ? 'Editing entry' : 'New entry';
  $('#saveBtn').textContent = editing ? 'Save Changes' : 'Save Case';
  $('#cancelEditBtn').hidden = !editing;
}

function resetForm() {
  fillForm({ date: todayStr() });
  blankSnapshot = JSON.stringify({ ...collectForm(), date: '' });
}
function formIsBlank() { return !editingId && JSON.stringify({ ...collectForm(), date: '' }) === blankSnapshot; }

function draftSoon() {
  if (!DB) return;
  clearTimeout(draftTimer);
  draftTimer = setTimeout(saveDraftNow, 700);
}
function saveDraftNow() {
  if (!DB) return;
  clearTimeout(draftTimer);
  DB.draft = formIsBlank() ? null : collectForm();
  persist();
}

async function saveCase() {
  const c = collectForm();
  if (!c.date) return toast('Please enter the date');
  if (!c.surgery.length) return toast('Please select at least one surgery');
  if (!c.role) return toast('Please select your role');
  const now = Date.now();
  const wasEditing = !!editingId;
  if (wasEditing) {
    const i = DB.cases.findIndex(x => x.id === editingId);
    c.created = i >= 0 ? DB.cases[i].created : now; c.updated = now;
    if (i >= 0) DB.cases[i] = c; else DB.cases.push(c);
  } else {
    c.id = uid(); c.created = now; c.updated = now;
    DB.cases.push(c);
  }
  DB.draft = null;
  resetForm();
  await persist();
  toast(wasEditing ? 'Case updated' : 'Case saved');
  go(wasEditing ? 'history' : 'home');
}

/* =====================================================================
   Formatting (shared by history, search & export)
   ===================================================================== */
const fmtMulti = arr => (arr || []).map(x => x.k + (x.t ? ': ' + x.t : '') + (x.p != null ? ` (${x.p}%)` : '') + (x.n != null ? ` ×${x.n}` : '')).join('; ');
const fmtCabg = arr => (arr || []).map(x => `${x.g} → ${x.t.join(' → ')}`).join('; ');
const withSize = (a, b) => [a, b && 'size ' + b].filter(Boolean).join(', ');

const FIELDS = [
  ['Date', c => c.date],
  ['Patient ID', c => c.patientId],
  ['Sex', c => c.sex],
  ['Age', c => c.age],
  ['Urgency', c => c.urgency],
  ['Diagnosis', c => fmtMulti(c.diagnosis)],
  ['Surgery', c => fmtMulti(c.surgery)],
  ['Redo Surgery', c => c.redo],
  ['Role', c => c.role],
  ['Attending', c => c.attending],
  ['Exposure', c => fmtMulti(c.exposure)],
  ['Cannulation', c => fmtMulti(c.cannulation)],
  ['Cardioplegia', c => c.cardioplegia === 'Other' && c.cardioplegiaOther ? 'Other: ' + c.cardioplegiaOther : c.cardioplegia],
  ['Prosthetic Valve', c => c.valve],
  ['Valve Size', c => c.valveSize],
  ['Annuloplasty Ring', c => c.ring],
  ['Ring Size', c => c.ringSize],
  ['Neochords', c => c.neochords ? 'Yes' : ''],
  ['Aortic Graft', c => c.aorticGraft],
  ['Aortic Graft Size', c => c.aorticGraftSize],
  ['CABG Grafts → Targets', c => fmtCabg(c.cabg)],
  ['Surgical Steps Performed', c => fmtMulti(c.steps)],
  ['Cross-Clamp (min)', c => c.xclamp],
  ['CPB (min)', c => c.cpb],
  ['Circulatory Arrest (min)', c => c.dhca],
  ['Lowest Core Temp (°C)', c => c.temp],
  ['EBL (mL)', c => c.ebl],
  ['Outcome', c => c.outcome],
  ['Notes', c => c.notes],
];
const FIELD_FN = Object.fromEntries(FIELDS);
const sortCases = cs => cs.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.created || 0) - (a.created || 0));

/* =====================================================================
   Navigation
   ===================================================================== */
function go(v) {
  $$('.view').forEach(x => { x.hidden = x.id !== 'view-' + v; });
  $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.v === v));
  if (v === 'home') renderHome();
  if (v === 'stats') renderStats();
  if (v === 'history') renderHistory();
  window.scrollTo(0, 0);
}

/* =====================================================================
   Home
   ===================================================================== */
const POSTOP = new Set(DIAGNOSIS.find(g => g.g === 'Postoperative Complication').items.map(it => typeof it === 'string' ? it : 'Postoperative Complication › ' + it.v));
const postop = c => (c.diagnosis || []).filter(x => POSTOP.has(x.k)).map(x => x.k.replace('Postoperative Complication › ', ''));
const cats = c => new Set((c.surgery || []).map(s => SURG_CAT[s.k]));
function renderHome() {
  const cs = DB.cases;
  $('#hTotal').textContent = cs.length;
  $('#hPrimary').textContent = cs.filter(c => c.role === 'Primary Surgeon').length;
  $('#hFirst').textContent = cs.filter(c => c.role === 'First Assist').length;
  $('#hCor').textContent = cs.filter(c => cats(c).has('Coronaries')).length;
  $('#hAor').textContent = cs.filter(c => { const s = cats(c); return s.has('Aortic Valve') || s.has('Thoracic Aorta'); }).length;
  $('#hMit').textContent = cs.filter(c => cats(c).has('Mitral Valve')).length;
  const recent = sortCases(cs).slice(0, 3);
  $('#recent').replaceChildren(...(recent.length ? recent.map(c => caseCard(c)) : [h('p', { class: 'empty', text: 'No cases yet — tap “Log a new case” to start.' })]));
}

/* =====================================================================
   History
   ===================================================================== */
const PEN = '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>';
const XICON = '<path d="M6 6l12 12M18 6L6 18"/>';

function caseCard(c) {
  const details = h('div', { class: 'case-details', hidden: true });
  const meta = [c.patientId && 'ID ' + c.patientId, [c.sex && c.sex[0], c.age].filter(v => v != null && v !== '').join(' '), c.urgency, c.attending && 'Att. ' + c.attending].filter(Boolean).join(' · ');
  const main = h('div', { class: 'case-main', role: 'button', tabindex: '0', 'aria-expanded': 'false' },
    h('div', { class: 'case-date' }, fmtDate(c.date), c.role && h('span', { class: 'role-chip', text: c.role })),
    h('div', { class: 'case-surg', text: (c.surgery || []).map(s => s.t ? `${s.k}: ${s.t}` : s.k).join(' + ') || '—' }),
    meta && h('div', { class: 'case-meta', text: meta }));
  const toggle = () => {
    if (details.hidden && !details.firstChild) {
      const dl = h('dl');
      FIELDS.forEach(([l, f]) => { const v = f(c); if (v !== '' && v != null) dl.append(h('dt', { text: l }), h('dd', { text: String(v) })); });
      details.append(dl);
    }
    details.hidden = !details.hidden;
    main.setAttribute('aria-expanded', String(!details.hidden));
  };
  main.addEventListener('click', toggle);
  main.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  const edit = h('button', { type: 'button', 'aria-label': 'Edit case', onclick: () => editCase(c.id) }, svgIcon(PEN));
  const del = h('button', { type: 'button', 'aria-label': 'Delete case', onclick: () => deleteCase(c.id) }, svgIcon(XICON));
  return h('div', { class: 'case' }, h('div', { class: 'case-top' }, main, h('div', { class: 'case-actions' }, edit, del)), details);
}

function buildHistoryControls() {
  const sel = $('#hField');
  sel.append(h('option', { value: '', text: 'All fields' }));
  ['Surgery', 'Diagnosis', 'Patient ID', 'Date', 'Role', 'Attending', 'Urgency', 'Outcome', 'Exposure', 'Cannulation', 'Surgical Steps Performed', 'Notes']
    .forEach(f => sel.append(h('option', { value: f, text: f === 'Surgical Steps Performed' ? 'Surgical Steps' : f })));
  enhanceSelect(sel);
  const x = $('#hSearchX');
  $('#hSearch').addEventListener('input', () => { x.hidden = !$('#hSearch').value; renderHistory(); });
  x.addEventListener('click', () => { $('#hSearch').value = ''; x.hidden = true; renderHistory(); $('#hSearch').focus(); });
  sel.addEventListener('change', renderHistory);
}

function renderHistory() {
  const q = $('#hSearch').value.trim().toLowerCase();
  const field = $('#hField').value;
  let cs = sortCases(DB.cases);
  if (q) {
    const terms = q.split(/\s+/);
    cs = cs.filter(c => {
      const hay = (field ? [String(FIELD_FN[field](c) ?? '')] : FIELDS.map(([, f]) => String(f(c) ?? '')))
        .concat(field === 'Date' || !field ? [fmtDate(c.date)] : []).join(' ').toLowerCase();
      return terms.every(t => hay.includes(t));
    });
  }
  $('#hCount').textContent = DB.cases.length ? `${cs.length} of ${DB.cases.length} case${DB.cases.length === 1 ? '' : 's'}` : '';
  $('#historyList').replaceChildren(...(cs.length ? cs.map(caseCard) : [h('p', { class: 'empty', text: DB.cases.length ? 'No cases match your search.' : 'No cases logged yet.' })]));
}

async function editCase(id) {
  const c = DB.cases.find(x => x.id === id); if (!c) return;
  if (!formIsBlank() && editingId !== id &&
      !(await confirmBox('Discard current form?', 'You have unsaved information in the log form. Editing this case will replace it.', 'Discard'))) return;
  fillForm(c);
  go('log');
}

async function deleteCase(id) {
  const c = DB.cases.find(x => x.id === id); if (!c) return;
  const label = `${fmtDate(c.date)}${c.surgery?.length ? ' — ' + c.surgery.map(s => s.k).join(', ') : ''}`;
  if (!(await confirmBox('Delete this case?', `Are you sure you want to permanently delete ${label}? This cannot be undone.`, 'Delete'))) return;
  DB.cases = DB.cases.filter(x => x.id !== id);
  if (editingId === id) resetForm();
  await persist();
  toast('Case deleted');
  renderHistory(); renderHome();
}

/* =====================================================================
   Statistics
   ===================================================================== */
function tally(cs, fn) {
  const m = new Map();
  for (const c of cs) {
    let v = fn(c);
    if (v == null || v === '') continue;
    if (!Array.isArray(v)) v = [v];
    for (const x of new Set(v)) if (x != null && x !== '') m.set(x, (m.get(x) || 0) + 1);
  }
  return Array.from(m).sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
}
function bars(entries, total, suffix = '') {
  if (!entries.length) return [h('p', { class: 'muted small', text: 'No data yet' })];
  const max = Math.max(...entries.map(e => e[1]));
  return entries.map(([l, n, extra]) => {
    const fill = h('i'); fill.style.width = Math.max(2, n / max * 100) + '%';
    const right = extra ?? (n + suffix + (total ? `  ·  ${Math.round(n / total * 100)}%` : ''));
    return h('div', { class: 'bar-row' }, h('div', { class: 'bar-top' }, h('span', { class: 'bar-l', text: l }), h('span', { class: 'bar-n', text: right })), h('div', { class: 'bar' }, fill));
  });
}
const card = (title, ...kids) => h('div', { class: 'card' }, h('h3', { text: title }), ...kids);
const sub = t => h('h4', { text: t });
const mini = (n, l) => h('div', { class: 'mini' }, h('b', { text: n }), h('span', { text: l }));
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const median = a => { const s = a.slice().sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r1 = x => Math.round(x * 10) / 10;

function renderStats() {
  const root = $('#statsBody');
  const role = $('#stRole').value, period = $('#stPeriod').value;
  // attending filter: list every attending logged so far, keep the current choice
  const attSel = $('#stAtt');
  const atts = [...new Set(DB.cases.map(c => c.attending).filter(Boolean))].sort();
  let att = attSel.value;
  if (att && !atts.includes(att)) att = '';
  attSel.replaceChildren(h('option', { value: '', text: 'All attending surgeons' }), ...atts.map(a => h('option', { value: a, text: 'Attending: ' + a })));
  attSel.value = att;
  const now = new Date();
  let from = '';
  if (period === 'year') from = `${now.getFullYear()}-01-01`;
  if (period === '12m' || period === '3m') { const d = new Date(now); d.setMonth(d.getMonth() - (period === '12m' ? 12 : 3)); from = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
  const csRole = DB.cases.filter(c => (!role || c.role === role) && (!att || c.attending === att));
  const cs = csRole.filter(c => !from || (c.date || '') >= from);
  const n = cs.length;
  const out = [];

  out.push(card('Overview', h('div', { class: 'mini-tiles' },
    mini(n, 'Cases'),
    mini(cs.filter(c => c.role === 'Primary Surgeon').length, 'Primary Surgeon'),
    mini(cs.filter(c => c.role === 'First Assist').length, 'First Assist'),
    mini(cs.filter(c => cats(c).has('Coronaries')).length, 'Coronary'),
    mini(cs.filter(c => { const k = cats(c); return k.has('Aortic Valve') || k.has('Thoracic Aorta'); }).length, 'Aortic'),
    mini(cs.filter(c => cats(c).has('Mitral Valve')).length, 'Mitral'))));

  if (!n) { out.push(h('p', { class: 'empty', text: 'No cases match these filters.' })); root.replaceChildren(...out); return; }

  out.push(casesChartCard(csRole));

  out.push(card('Role', ...bars(tally(cs, c => c.role || 'Not specified'), n)));

  out.push(card('Surgery',
    sub('By category'), ...bars(tally(cs, c => [...cats(c)].filter(Boolean)), n),
    sub('By procedure'), ...bars(tally(cs, c => (c.surgery || []).map(s => s.k)), n)));

  // per category by role
  const catRole = ['Coronaries', 'Aortic Valve', 'Thoracic Aorta', 'Mitral Valve', 'Tricuspid Valve'].map(cat => {
    const x = cs.filter(c => cats(c).has(cat));
    return [cat, x.length, `${x.length} · ${x.filter(c => c.role === 'Primary Surgeon').length} as primary`];
  }).filter(e => e[1]);
  if (catRole.length) out.push(card('Major categories — as primary', ...bars(catRole, 0)));

  // surgical steps
  const stepMap = new Map();
  cs.forEach(c => (c.steps || []).forEach(s => {
    const e = stepMap.get(s.k) || { n: 0, p: [], cnt: 0 };
    e.n++; if (s.p != null) e.p.push(s.p); if (s.n != null) e.cnt += s.n;
    stepMap.set(s.k, e);
  }));
  const stepEntries = Array.from(stepMap).sort((a, b) => b[1].n - a[1].n)
    .map(([k, e]) => [k, e.n, `${e.n} case${e.n === 1 ? '' : 's'}` + (e.p.length ? ` · avg ${Math.round(mean(e.p))}%` : '') + (e.cnt ? ` · ${e.cnt} total` : '')]);
  out.push(card('Surgical steps performed by you', ...bars(stepEntries, 0)));
  out.push(stepsTrendCard(csRole, tally(csRole, c => (c.steps || []).map(x => x.k)).map(e => e[0])));
  out.push(card('Attending surgeons', ...bars(tally(cs, c => c.attending), n)));
  if (!att) out.push(stepsByAttendingCard(cs));

  out.push(card('Diagnosis', ...bars(tally(cs, c => (c.diagnosis || []).map(d => d.k)), n)));

  out.push(card('Patients',
    sub('Urgency'), ...bars(tally(cs, c => c.urgency), n),
    sub('Sex'), ...bars(tally(cs, c => c.sex), n),
    sub('Age'), ...bars(ageGroups(cs), n)));

  out.push(card('Outcome',
    ...bars(tally(cs, c => c.outcome), n)));

  out.push(card('Technique',
    sub('Exposure'), ...bars(tally(cs, c => (c.exposure || []).map(x => x.k)), n),
    sub('Cannulation'), ...bars(tally(cs, c => (c.cannulation || []).map(x => x.k)), n),
    sub('Cardioplegia'), ...bars(tally(cs, c => c.cardioplegia), n)));

  // CABG
  const cabgCases = cs.filter(c => (c.cabg || []).length);
  if (cabgCases.length) {
    const conduits = new Map(), targets = new Map();
    let distals = 0;
    cabgCases.forEach(c => c.cabg.forEach(g => {
      conduits.set(g.g, (conduits.get(g.g) || 0) + 1);
      g.t.forEach(t => { targets.set(t, (targets.get(t) || 0) + 1); distals++; });
    }));
    const srt = m => Array.from(m).sort((a, b) => b[1] - a[1]);
    out.push(card('Coronary grafts',
      h('div', { class: 'mini-tiles' }, mini(cabgCases.length, 'CABG cases'), mini(distals, 'Distal targets'), mini(r1(distals / cabgCases.length), 'Per case')),
      sub('Conduits'), ...bars(srt(conduits), 0, ' grafts'),
      sub('Targets'), ...bars(srt(targets), 0)));
  }

  // implants
  const imp = [];
  const vT = tally(cs, c => c.valve), rT = tally(cs, c => c.ring), gT = tally(cs, c => c.aorticGraft);
  if (vT.length) imp.push(sub('Prosthetic valves'), ...bars(vT, 0));
  if (rT.length) imp.push(sub('Annuloplasty rings'), ...bars(rT, 0));
  const neo = cs.filter(c => c.neochords).length;
  if (neo) imp.push(sub('Neochords'), ...bars([['Cases with neochords', neo]], 0));
  if (gT.length) imp.push(sub('Aortic grafts'), ...bars(gT, 0));
  if (imp.length) out.push(card('Implants', ...imp));


  // times
  const numRows = [['Cross-clamp (min)', 'xclamp'], ['CPB (min)', 'cpb'], ['Circ. arrest (min)', 'dhca'], ['Lowest temp (°C)', 'temp'], ['EBL (mL)', 'ebl']]
    .map(([l, k]) => { const a = cs.map(c => c[k]).filter(v => typeof v === 'number'); return [l, a]; }).filter(([, a]) => a.length);
  if (numRows.length) {
    out.push(card('Times & measurements', h('table', { class: 'nums' },
      h('thead', {}, h('tr', {}, ['', 'n', 'Mean', 'Median', 'Min–Max'].map(t => h('th', { text: t })))),
      h('tbody', {}, numRows.map(([l, a]) => h('tr', {},
        h('td', { text: l }), h('td', { text: a.length }), h('td', { text: r1(mean(a)) }), h('td', { text: r1(median(a)) }),
        h('td', { text: `${Math.min(...a)}–${Math.max(...a)}` })))))));
  }


  root.replaceChildren(...out);
}
/* Time ranges shared by the two charts */
const RANGES = [['1m', 'Last month'], ['3m', 'Last 3 months'], ['6m', 'Last 6 months'], ['1y', 'Last year'], ['3y', 'Last 3 years'], ['6y', 'Last 6 years']];
const ymd = dt => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
function timeBuckets(range) {
  const now = new Date(), t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const list = [];
  if (range === '1m' || range === '3m') {
    const n = range === '1m' ? 5 : 12;
    for (let i = n - 1; i >= 0; i--) {
      const st = new Date(t); st.setDate(t.getDate() - 7 * i - 6);
      const en = new Date(t); en.setDate(t.getDate() - 7 * i + 1);
      list.push({ from: ymd(st), to: ymd(en), label: `${st.getDate()} ${MONTHS[st.getMonth()]}`, long: `Week of ${st.getDate()} ${MONTHS[st.getMonth()]} ${st.getFullYear()}` });
    }
    return { unit: 'week', list };
  }
  if (range === '6m' || range === '1y') {
    const n = range === '6m' ? 6 : 12;
    for (let i = n - 1; i >= 0; i--) {
      const st = new Date(t.getFullYear(), t.getMonth() - i, 1), en = new Date(t.getFullYear(), t.getMonth() - i + 1, 1);
      list.push({ from: ymd(st), to: ymd(en), label: MONTHS[st.getMonth()], long: `${MONTHS_LONG[st.getMonth()]} ${st.getFullYear()}` });
    }
    return { unit: 'month', list };
  }
  if (range === '3y') {
    const q0 = Math.floor(t.getMonth() / 3);
    for (let i = 11; i >= 0; i--) {
      const st = new Date(t.getFullYear(), (q0 - i) * 3, 1), en = new Date(t.getFullYear(), (q0 - i + 1) * 3, 1);
      const q = Math.floor(st.getMonth() / 3) + 1;
      list.push({ from: ymd(st), to: ymd(en), label: `Q${q} ’${String(st.getFullYear()).slice(2)}`, long: `Q${q} ${st.getFullYear()}` });
    }
    return { unit: 'quarter', list };
  }
  for (let i = 5; i >= 0; i--) {
    const y = t.getFullYear() - i;
    list.push({ from: `${y}-01-01`, to: `${y + 1}-01-01`, label: String(y), long: String(y) });
  }
  return { unit: 'year', list };
}
const inBucket = (c, b) => (c.date || '') >= b.from && (c.date || '') < b.to;
const showTick = (i, n) => n <= 8 || (n - 1 - i) % (n > 12 ? 3 : 2) === 0;
function rangeSelect(value, onChange, only) {
  const sel = h('select', { 'aria-label': 'Time range' }, RANGES.filter(([v]) => !only || only.includes(v)).map(([v, l]) => h('option', { value: v, text: l })));
  sel.value = value;
  enhanceSelect(sel);
  sel.addEventListener('change', () => onChange(sel.value));
  return sel._dd;
}
const cardHead = (title, ctrl) => h('div', { class: 'card-head' }, h('h3', { text: title }), ctrl);

/* Bar chart: number of cases per period */
let casesRange = '1y';
function casesChartCard(cs) {
  const body = h('div');
  const draw = () => {
    const { list } = timeBuckets(casesRange);
    const counts = list.map(b => cs.filter(c => inBucket(c, b)).length);
    const max = Math.max(1, ...counts);
    const chart = h('div', { class: 'cchart' });
    chart.style.gridTemplateColumns = `repeat(${list.length}, 1fr)`;
    list.forEach((bk, i) => {
      const bar = h('i', { class: counts[i] ? '' : 'zero', title: `${bk.long}: ${counts[i]} case${counts[i] === 1 ? '' : 's'}` });
      bar.style.height = counts[i] ? Math.max(4, Math.round(counts[i] / max * 100)) + 'px' : '';
      chart.append(h('div', { class: 'cplot' }, h('b', { text: counts[i] || '' }), bar));
    });
    list.forEach((bk, i) => chart.append(h('span', { class: 'clab', text: showTick(i, list.length) ? bk.label : '' })));
    body.replaceChildren(chart);
  };
  draw();
  return h('div', { class: 'card' }, cardHead('Cases over time', rangeSelect(casesRange, v => { casesRange = v; draw(); }, ['3m', '1y', '6y'])), body);
}

/* Line chart: how your share of surgical steps evolves over time */
let trendStep = '', trendRange = '1y';
function stepsTrendCard(cs, stepKeys) {
  const sel = h('select', { 'aria-label': 'Step to chart' }, h('option', { value: '', text: 'All steps' }), stepKeys.map(k => h('option', { value: k, text: k })));
  if (trendStep && !stepKeys.includes(trendStep)) trendStep = '';
  sel.value = trendStep;
  enhanceSelect(sel);
  const body = h('div');
  const draw = () => body.replaceChildren(...trendChart(cs, trendStep, trendRange));
  sel.addEventListener('change', () => { trendStep = sel.value; draw(); });
  draw();
  return h('div', { class: 'card' }, cardHead('Surgical steps over time', rangeSelect(trendRange, v => { trendRange = v; draw(); })), sel._dd, body);
}

function trendChart(cs, step, range) {
  const { unit: per, list: months } = timeBuckets(range);
  const N = months.length;
  const type = step ? stepType(step.split(' › ').pop()) : 'pct';
  const unit = type === 'pct' ? '%' : '';
  const caption = (!step ? 'Average % of each step you performed'
    : type === 'pct' ? 'Average % of this step you performed'
    : type === 'count' ? 'Number of anastomoses you performed'
    : 'Number of cases') + ', per ' + per;
  const pts = months.map(m => {
    const inMonth = cs.filter(c => inBucket(c, m));
    let vals = [], ncases = 0, total = 0;
    inMonth.forEach(c => {
      const st = (c.steps || []).filter(x => step ? x.k === step : x.p != null);
      if (!st.length) return;
      ncases++;
      st.forEach(x => { if (x.p != null) vals.push(x.p); if (x.n != null) total += x.n; });
    });
    let v = null;
    if (ncases) v = type === 'pct' ? Math.round(mean(vals)) : type === 'count' ? total : ncases;
    return { ...m, v, n: ncases };
  });
  const data = pts.filter(p => p.v != null);
  if (!data.length) return [h('p', { class: 'muted small', text: caption }), h('p', { class: 'muted small', text: 'No data in this period yet' })];

  // geometry
  const W = 330, H = 170, L = 38, R = 14, T = 16, B = 24;
  const maxV = type === 'pct' ? 100 : Math.max(2, Math.ceil(Math.max(...data.map(p => p.v)) / 2) * 2);
  const x = i => L + i * (W - L - R) / Math.max(1, N - 1);
  const y = v => T + (1 - v / maxV) * (H - T - B);
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'trend', role: 'img', 'aria-label': caption });
  [0, maxV / 2, maxV].forEach(t => {
    svg.append(el('line', { x1: L, x2: W - R, y1: y(t), y2: y(t), class: 'tg' }));
    svg.append(el('text', { x: L - 6, y: y(t) + 3.5, class: 'tl', 'text-anchor': 'end' }, Math.round(t) + unit));
  });
  pts.forEach((p, i) => { if (showTick(i, N)) svg.append(el('text', { x: x(i), y: H - 6, class: 'tl', 'text-anchor': i === N - 1 && N > 6 ? 'end' : i === 0 && N > 6 ? 'start' : 'middle' }, p.label)); });
  // line segments (gaps where a month has no data)
  const idx = pts.map((p, i) => (p.v == null ? -1 : i)).filter(i => i >= 0);
  idx.slice(1).forEach((i, n) => {
    const j = idx[n];
    svg.append(el('line', { x1: x(j), y1: y(pts[j].v), x2: x(i), y2: y(pts[i].v), class: 'tline' + (i - j > 1 ? ' gap' : '') }));
  });
  const cross = el('line', { x1: 0, x2: 0, y1: T, y2: H - B, class: 'tx', visibility: 'hidden' });
  svg.append(cross);
  pts.forEach((p, i) => { if (p.v != null) svg.append(el('circle', { cx: x(i), cy: y(p.v), r: 4.5, class: 'tdot' })); });
  // direct label on the latest point
  const lastI = pts.map(p => p.v != null).lastIndexOf(true);
  svg.append(el('text', { x: Math.min(x(lastI), W - R - 2), y: y(pts[lastI].v) - 9, class: 'tv', 'text-anchor': lastI > N - 3 ? 'end' : 'middle' }, pts[lastI].v + unit));

  // hover / tap tooltip
  const tip = h('div', { class: 'ttip', hidden: true });
  const wrap = h('div', { class: 'trend-wrap' }, svg, tip);
  const show = ev => {
    const r = svg.getBoundingClientRect();
    const sx = (ev.clientX - r.left) / r.width * W;
    const i = Math.max(0, Math.min(N - 1, Math.round((sx - L) / ((W - L - R) / Math.max(1, N - 1)))));
    const p = pts[i];
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible');
    tip.replaceChildren(h('b', { text: p.long }), h('span', { text: p.v == null ? 'No cases' : `${type === 'pct' ? 'Average ' : type === 'count' ? 'Anastomoses: ' : 'Cases: '}${p.v}${unit}` }),
      p.v != null && type !== 'none' ? h('span', { class: 'muted', text: `${p.n} case${p.n === 1 ? '' : 's'}` }) : null);
    tip.hidden = false;
    const px = x(i) / W * r.width;
    tip.style.left = Math.max(4, Math.min(r.width - tip.offsetWidth - 4, px - tip.offsetWidth / 2)) + 'px';
  };
  const hide = () => { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); };
  svg.addEventListener('pointermove', show);
  svg.addEventListener('pointerdown', show);
  svg.addEventListener('pointerleave', hide);

  // trend headline: first 3 vs last 3 months with data
  const kids = [h('p', { class: 'muted small trend-cap', text: caption }), wrap];
  if (data.length >= 2) {
    const k = Math.min(3, Math.floor(data.length / 2));
    const a = r1(mean(data.slice(0, k).map(p => p.v))), b = r1(mean(data.slice(-k).map(p => p.v)));
    const diff = r1(b - a);
    kids.push(h('p', { class: 'trend-sum' }, h('span', { text: `Earliest ${k} ${per}${k === 1 ? '' : 's'}: ${Math.round(a)}${unit}` }), h('b', { text: '  →  ' }),
      h('span', { text: `Latest ${k} ${per}${k === 1 ? '' : 's'}: ${Math.round(b)}${unit}` }), h('em', { text: ` (${diff >= 0 ? '+' : ''}${Math.round(diff)}${unit})` })));
  }
  return kids;
}

/* Compare how much of the steps you do with each attending */
function stepsByAttendingCard(cs) {
  const byAtt = new Map();
  cs.forEach(c => {
    if (!c.attending) return;
    const e = byAtt.get(c.attending) || { cases: 0, withSteps: 0, p: [], steps: 0, anas: 0 };
    e.cases++;
    const st = c.steps || [];
    if (st.length) e.withSteps++;
    st.forEach(x => { if (x.p != null) e.p.push(x.p); if (x.n != null) e.anas += x.n; if (x.k !== 'Skin-to-skin') e.steps++; });
    byAtt.set(c.attending, e);
  });
  const rows = Array.from(byAtt).sort((a, b) => b[1].cases - a[1].cases);
  if (!rows.length) return card('Surgical steps by attending surgeon', h('p', { class: 'muted small', text: 'No attending initials logged yet' }));
  const pick = a => { $('#stAtt').value = a; renderStats(); window.scrollTo(0, 0); toast('Showing cases with ' + a); };
  return card('Surgical steps by attending surgeon',
    h('p', { class: 'muted small trend-cap', text: 'Your average % of the steps you performed, and steps per case, for each attending. Tap a row to see only that attending’s cases.' }),
    h('table', { class: 'nums att-table' },
      h('thead', {}, h('tr', {}, ['Attending', 'Cases', 'Avg %', 'Steps / case', 'Anast.'].map(t => h('th', { text: t })))),
      h('tbody', {}, rows.map(([a, e]) => h('tr', { tabindex: '0', onclick: () => pick(a), onkeydown: ev => { if (ev.key === 'Enter') pick(a); } },
        h('td', {}, h('b', { text: a })), h('td', { text: e.cases }),
        h('td', { text: e.p.length ? Math.round(mean(e.p)) + '%' : '—' }),
        h('td', { text: e.cases ? r1(e.steps / e.cases) : '—' }),
        h('td', { text: e.anas || '—' }))))));
}

function ageGroups(cs) {
  const g = [['< 40', a => a < 40], ['40–49', a => a < 50], ['50–59', a => a < 60], ['60–69', a => a < 70], ['70–79', a => a < 80], ['≥ 80', () => true]];
  const m = g.map(([l]) => [l, 0]);
  cs.forEach(c => { if (typeof c.age !== 'number') return; const i = g.findIndex(([, f]) => f(c.age)); m[i][1]++; });
  return m.filter(e => e[1]);
}

/* =====================================================================
   Excel export
   ===================================================================== */
/* Statistics sheet for the Excel export (same figures as the Stats page, all cases) */
function statsSheetRows(cs) {
  const n = cs.length, rows = [];
  const T = v => ({ v, s: 'title' }), H = v => ({ v, s: 'head' }), B = v => ({ v, s: 'bold' });
  const pct = k => n ? Math.round(k / n * 100) + '%' : '';
  const section = (title, entries, head = ['Item', 'Cases', '% of cases'], withPct = true) => {
    rows.push([T(title)]);
    rows.push(head.map(H));
    if (!entries.length) rows.push(['No data']);
    entries.forEach(e => rows.push(withPct ? [e[0], e[1], pct(e[1])] : e));
    rows.push([]);
  };
  rows.push([T('Cardiac Case Log — Statistics')]);
  rows.push([`Exported ${fmtDate(todayStr())} · ${n} case${n === 1 ? '' : 's'}`]);
  rows.push([]);

  const has = cat => cs.filter(c => cats(c).has(cat)).length;
  section('Overview', [
    ['Total cases', n],
    ['Primary Surgeon', cs.filter(c => c.role === 'Primary Surgeon').length],
    ['First Assist', cs.filter(c => c.role === 'First Assist').length],
    ['Second Assist', cs.filter(c => c.role === 'Second Assist').length],
    ['Observer', cs.filter(c => c.role === 'Observer').length],
    ['Coronary', has('Coronaries')],
    ['Aortic (Aortic Valve + Thoracic Aorta)', cs.filter(c => { const k = cats(c); return k.has('Aortic Valve') || k.has('Thoracic Aorta'); }).length],
    ['Mitral', has('Mitral Valve')],
    ['Redo surgery', cs.filter(c => c.redo === 'Yes').length],
    ['Postoperative complication (diagnosis)', cs.filter(c => postop(c).length).length],
    ['Mortality', cs.filter(c => c.outcome === 'Mortality').length],
  ]);

  const months = tally(cs, c => (c.date || '').slice(0, 7)).sort((a, b) => b[0].localeCompare(a[0]))
    .map(([k, v]) => { const [y, m] = k.split('-'); return [`${MONTHS_LONG[+m - 1]} ${y}`, v]; });
  section('Cases per month', months);

  section('Role', tally(cs, c => c.role || 'Not specified'));
  section('Surgery by category', tally(cs, c => [...cats(c)].filter(Boolean)));
  section('Surgery by procedure', tally(cs, c => (c.surgery || []).map(x => x.k)));
  section('Major categories by role', ['Coronaries', 'Aortic Valve', 'Thoracic Aorta', 'Mitral Valve', 'Tricuspid Valve'].map(cat => {
    const x = cs.filter(c => cats(c).has(cat));
    return [cat, x.length, x.filter(c => c.role === 'Primary Surgeon').length, x.filter(c => c.role === 'First Assist').length];
  }).filter(e => e[1]), ['Category', 'Cases', 'As Primary', 'As First Assist'], false);
  section('Diagnosis', tally(cs, c => (c.diagnosis || []).map(x => x.k)));
  section('Urgency', tally(cs, c => c.urgency));
  section('Sex', tally(cs, c => c.sex));
  section('Age', ageGroups(cs));
  section('Outcome', tally(cs, c => c.outcome));
  section('Postoperative complications (diagnosis)', tally(cs, postop));
  section('Redo surgery', tally(cs, c => c.redo));
  section('Exposure technique', tally(cs, c => (c.exposure || []).map(x => x.k)));
  section('Cannulation strategy', tally(cs, c => (c.cannulation || []).map(x => x.k)));
  section('Cardioplegia', tally(cs, c => c.cardioplegia));

  const cabgCases = cs.filter(c => (c.cabg || []).length);
  const conduits = new Map(), targets = new Map(); let distals = 0;
  cabgCases.forEach(c => c.cabg.forEach(g => {
    conduits.set(g.g, (conduits.get(g.g) || 0) + 1);
    g.t.forEach(t => { targets.set(t, (targets.get(t) || 0) + 1); distals++; });
  }));
  const srt = m => Array.from(m).sort((a, b) => b[1] - a[1]);
  section('Coronary grafts — summary', [['CABG cases', cabgCases.length], ['Distal targets', distals], ['Targets per case', cabgCases.length ? r1(distals / cabgCases.length) : '']],
    ['Item', 'Value'], false);
  section('Coronary grafts — conduits', srt(conduits), ['Conduit', 'Grafts'], false);
  section('Coronary grafts — targets', srt(targets), ['Target', 'Count'], false);

  section('Prosthetic valves', tally(cs, c => c.valve), ['Valve', 'Cases'], false);
  section('Annuloplasty rings', tally(cs, c => c.ring), ['Ring', 'Cases'], false);
  section('Aortic grafts', tally(cs, c => c.aorticGraft), ['Graft', 'Cases'], false);
  section('Neochords', [['Cases with neochords', cs.filter(c => c.neochords).length]], ['Item', 'Cases'], false);

  const stepMap = new Map();
  cs.forEach(c => (c.steps || []).forEach(st => {
    const e = stepMap.get(st.k) || { n: 0, p: [], cnt: 0 };
    e.n++; if (st.p != null) e.p.push(st.p); if (st.n != null) e.cnt += st.n;
    stepMap.set(st.k, e);
  }));
  section('Surgical steps performed by you', Array.from(stepMap).sort((a, b) => b[1].n - a[1].n)
    .map(([k, e]) => [k, e.n, e.p.length ? Math.round(mean(e.p)) : '', e.cnt || '']),
    ['Step', 'Cases', 'Average %', 'Total anastomoses'], false);

  section('Times & measurements', [['Cross-clamp (min)', 'xclamp'], ['CPB (min)', 'cpb'], ['Circulatory arrest (min)', 'dhca'], ['Lowest core temp (°C)', 'temp'], ['Estimated blood loss (mL)', 'ebl']]
    .map(([l, k]) => [l, cs.map(c => c[k]).filter(v => typeof v === 'number')]).filter(([, a]) => a.length)
    .map(([l, a]) => [l, a.length, r1(mean(a)), r1(median(a)), Math.min(...a), Math.max(...a)]),
    ['Measure', 'n', 'Mean', 'Median', 'Min', 'Max'], false);

  section('Attending surgeons', tally(cs, c => c.attending));
  rows.forEach(r => { if (r[0] && typeof r[0] === 'string' && r.length > 1) r[0] = B(r[0]); });
  return rows;
}

async function exportExcel() {
  if (!DB.cases.length) return toast('No cases to export yet');
  const cs = sortCases(DB.cases);
  const rows = [FIELDS.map(f => f[0]), ...cs.map(c => FIELDS.map(([, f]) => { const v = f(c); return v == null ? '' : v; }))];
  const blob = CCLXlsx.build([{ name: 'Cases', rows }, { name: 'Statistics', rows: statsSheetRows(cs), header: false }]);
  const name = `Cardiac_Case_Log_${todayStr()}.xlsx`;
  const file = new File([blob], name, { type: CCLXlsx.MIME });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Cardiac Case Log' });
      toast('Choose Mail in the share sheet to email it');
      return;
    } catch (e) { if (e.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  toast('Excel downloaded — attach it to an email to keep a copy');
}

/* =====================================================================
   Init
   ===================================================================== */
function init() {
  if ('serviceWorker' in navigator) {
    // updateViaCache 'none': always fetch a fresh sw.js so new versions are noticed
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
      // installed iPhone apps rarely restart, so check for updates every time the app comes back to the screen
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
    // when a new version takes over, reload once so it shows immediately (an unsaved case is kept as a draft)
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      saveDraftNow();
      location.reload();
    });
  }
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
  buildForm();
  buildHistoryControls();
  $$('.tab').forEach(t => t.addEventListener('click', () => go(t.dataset.v)));
  $('#newCaseBtn').addEventListener('click', () => go('log'));
  $('#exportBtn').addEventListener('click', exportExcel);
  enhanceSelect($('#stRole')); enhanceSelect($('#stPeriod')); enhanceSelect($('#stAtt'));
  $('#stAtt').addEventListener('change', renderStats);
  $('#stRole').addEventListener('change', renderStats);
  $('#stPeriod').addEventListener('change', renderStats);
  loadDB();
  resetForm();
  if (DB.draft) { fillForm(DB.draft); go('log'); toast('Unsaved case restored'); }
  else go('home');
}
init();
})();
