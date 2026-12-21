const { solve } = require('../lib/gram');
const store = require('../lib/store');

const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const rec = hits.get(ip) || { t: now, n: 0 };
  if (now - rec.t > 60000) { rec.t = now; rec.n = 0; }
  rec.n++;
  hits.set(ip, rec);
  return rec.n > 30;
}
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'POST') { res.status(405).json({ ok: false, reason: 'POST only' }); return; }
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0] || 'anon';
  if (limited(ip)) { res.status(429).json({ ok: false, reason: 'محاولات كثيرة. استنى دقيقة وجرب تاني.' }); return; }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const topic = String((body && body.topic) || '').trim();
  const params = (body && body.params) || {};

  const result = solve(topic, params);
  if (!result.ok) { res.status(200).json(result); return; }

  const record = {
    id: newId(),
    topic,
    title: result.title,
    law: result.law,
    formula: result.formula,
    answer: result.answer.display,
    answerValue: result.answer.value,
    steps: result.steps,
    extra: result.extra || [],
    params,
    created: new Date().toISOString()
  };
  let saved = false;
  try { saved = await store.saveProblem(record); } catch (e) { saved = false; }

  res.status(200).json({
    ok: true,
    id: record.id,
    saved,
    url: `/p/${record.id}`,
    title: result.title,
    law: result.law,
    formula: result.formula,
    answer: result.answer,
    steps: result.steps,
    extra: result.extra || []
  });
};
