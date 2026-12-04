/* RICKSHAW RUSH – Bestenliste (online über Supabase, sonst lokal auf dem Gerät) */
window.RR_BOARD = (function () {
  'use strict';
  const cfg = window.RR_CONFIG || {};
  const url = (cfg.supabaseUrl || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/i, '');
  const key = (cfg.supabaseKey || '').trim();
  const online = !!(url && key);
  const LKEY = 'rr_local_scores';

  function headers(extra) {
    const h = { apikey: key, 'Content-Type': 'application/json' };
    if (/^eyJ/.test(key)) h.Authorization = 'Bearer ' + key; // alter "anon"-Key (JWT)
    return Object.assign(h, extra || {});
  }
  async function req(path, opts) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 7000) : null;
    try {
      const r = await fetch(url + '/rest/v1/' + path, Object.assign({ signal: ctrl && ctrl.signal }, opts));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const txt = await r.text();
      return txt ? JSON.parse(txt) : null;
    } finally { if (timer) clearTimeout(timer); }
  }

  function midnightIso() { const d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString(); }

  /* ---------- lokal ---------- */
  function loadLocal() { try { return JSON.parse(localStorage.getItem(LKEY)) || []; } catch (e) { return []; } }
  function saveLocal(entry) {
    const all = loadLocal();
    all.push(Object.assign({ created_at: new Date().toISOString() }, entry));
    all.sort((a, b) => b.score - a.score);
    localStorage.setItem(LKEY, JSON.stringify(all.slice(0, 400)));
  }
  function filterRows(rows, mode, cls, range) {
    const since = range === 'today' ? midnightIso() : null;
    return rows.filter((r) => (!mode || r.mode === mode) && (r.class_code || '') === (cls || '') && (!since || r.created_at >= since));
  }
  function bestPerName(rows, n) {
    const seen = {}, out = [];
    rows.slice().sort((a, b) => b.score - a.score).forEach((r) => {
      const k = r.name.toLowerCase(); if (seen[k]) return; seen[k] = 1; out.push(r);
    });
    return out.slice(0, n || 10);
  }

  /* ---------- öffentliche Funktionen ---------- */
  async function submit(entry) {
    saveLocal(entry);
    if (!online) return { ok: true, online: false };
    try {
      await req('scores', { method: 'POST', headers: headers({ Prefer: 'return=minimal' }), body: JSON.stringify(entry) });
      return { ok: true, online: true };
    } catch (e) {
      console.warn('Score upload failed', e);
      return { ok: false, online: true };
    }
  }

  async function top(mode, cls, range, n) {
    if (online) {
      try {
        let q = 'scores?select=name,score,correct,skin,created_at,mode,class_code&mode=eq.' + encodeURIComponent(mode) +
          '&class_code=eq.' + encodeURIComponent(cls || '') + '&order=score.desc&limit=200';
        if (range === 'today') q += '&created_at=gte.' + encodeURIComponent(midnightIso());
        const rows = await req(q, { headers: headers() });
        return { rows: bestPerName(rows || [], n), online: true };
      } catch (e) {
        console.warn('Leaderboard fetch failed', e);
        return { rows: bestPerName(filterRows(loadLocal(), mode, cls, range), n), online: false, error: true };
      }
    }
    return { rows: bestPerName(filterRows(loadLocal(), mode, cls, range), n), online: false };
  }

  async function recent(cls, range) {
    if (online) {
      try {
        let q = 'scores?select=name,mode,score,correct,wrong,mistakes,created_at&class_code=eq.' + encodeURIComponent(cls || '') +
          '&order=created_at.desc&limit=1000';
        if (range === 'today') q += '&created_at=gte.' + encodeURIComponent(midnightIso());
        return { rows: (await req(q, { headers: headers() })) || [], online: true };
      } catch (e) {
        return { rows: filterRows(loadLocal(), null, cls, range), online: false, error: true };
      }
    }
    return { rows: filterRows(loadLocal(), null, cls, range), online: false };
  }

  return { online, submit, top, recent };
})();
