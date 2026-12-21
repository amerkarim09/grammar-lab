// محرك قواعد: الميزان الصرفي والعدد والمعدود (عربي) + تصريف الأفعال والمقارنة (إنجليزي)
const ISO = '\u2066', ISOE = '\u2069';
const wrap = (s) => ISO + s + ISOE;
const str = (x) => String(x === undefined || x === null ? '' : x).trim();

/* ---------- الميزان الصرفي ---------- */
function sarf(word, root) {
  const w = str(word).replace(/[\u064B-\u0652\u0670\u0640]/g, '');
  const r = str(root).replace(/[\u064B-\u0652\u0670\u0640]/g, '');
  if (!w) return { ok: false, reason: 'اكتب الكلمة.' };
  if (!r || r.length !== 3) return { ok: false, reason: 'اكتب الجذر ثلاثيًا، مثل: خرج' };
  const map = ['ف', 'ع', 'ل'];
  const used = [];
  let out = '';
  let ri = 0;
  for (let i = 0; i < w.length; i++) {
    if (ri < 3 && w[i] === r[ri]) { out += map[ri]; used.push({ pos: i + 1, letter: w[i], symbol: map[ri] }); ri++; }
    else out += w[i];
  }
  if (ri < 3) {
    return { ok: false, reason: `مش لاقي حروف الجذر (${r}) بالترتيب جوه الكلمة. راجع الكتابة أو الجذر.` };
  }
  const steps = [
    `الكلمة: ${wrap(w)} — الجذر: ${wrap(r)}`,
    `بنحط الفاء والعين واللام مكان حروف الجذر بالترتيب:`,
    used.map((u) => `الحرف ${wrap(u.letter)} (رقم ${wrap(u.pos)}) بيقابل ${wrap(u.symbol)}`).join(' — '),
    `الوزن: ${wrap(out)}`
  ];
  return {
    ok: true, title: 'الميزان الصرفي', law: 'الميزان الصرفي: بنقابل حروف الجذر بـ ف ع ل',
    formula: 'الكلمة → الوزن (ف ع ل)',
    answer: { value: null, display: out }, steps,
    extra: [{ k: 'الجذر', v: r }, { k: 'الوزن', v: out }]
  };
}

/* ---------- العدد والمعدود ---------- */
const ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
const ONES_F = ['', 'واحدة', 'اثنتان', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثمان', 'تسع'];
const TEENS = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
const TENS = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
const HUNDREDS = ['', 'مئة', 'مئتان', 'ثلاث مئة', 'أربع مئة', 'خمس مئة', 'ست مئة', 'سبع مئة', 'ثمان مئة', 'تسع مئة'];

function adadWord(num, g) {
  const one = (d) => (g === 'f' ? ONES_F[d] : ONES[d]);
  if (num <= 10) {
    if (num === 1) return g === 'f' ? 'واحدة' : 'واحد';
    if (num === 2) return g === 'f' ? 'اثنتان' : 'اثنان';
    if (num === 10) return g === 'f' ? 'عشر' : 'عشرة';
    return one(num);
  }
  if (num <= 19) {
    const d = num % 10;
    if (d === 1) return g === 'f' ? 'إحدى عشرة' : 'أحد عشر';
    if (d === 2) return g === 'f' ? 'اثنتا عشرة' : 'اثنا عشر';
    return `${one(d)} ${g === 'f' ? 'عشرة' : 'عشر'}`;
  }
  if (num <= 99) {
    const d = num % 10, t = Math.floor(num / 10);
    return d === 0 ? TENS[t] : `${one(d)} و${TENS[t]}`;
  }
  if (num < 1000) {
    const h = Math.floor(num / 100), rest = num % 100;
    const head = HUNDREDS[h];
    return rest === 0 ? head : `${head} و${adadWord(rest, g)}`;
  }
  const th = Math.floor(num / 1000), rest = num % 1000;
  const head = th === 1 ? 'ألف' : th === 2 ? 'ألفان' : `${adadWord(th, 'm')} آلاف`;
  return rest === 0 ? head : `${head} و${adadWord(rest, g)}`;
}

const TANWEEN = (w) => (/[\u0629]$/.test(w) || /[\u0627\u0649\u0648]$/.test(w) ? w + '\u064B' : w + '\u064B\u0627');

function adad(n, gender, mufrad, mothanna, jam) {
  const num = Number(n);
  if (!isFinite(num) || num < 1 || num % 1 !== 0) return { ok: false, reason: 'اكتب عددًا صحيحًا موجبًا (١ وأكثر).' };
  const g = str(gender) === 'مؤنث' ? 'f' : 'm';
  const m = str(mufrad), mt = str(mothanna), j = str(jam);
  if (!m) return { ok: false, reason: 'اكتب المعدود مفردًا (مثل: كتاب).' };
  if (num >= 3 && num <= 10 && !j) return { ok: false, reason: 'من ٣ لـ ١٠ المعدود بيبقى جمع. اكتب صيغة الجمع.' };
  if (num === 2 && !mt) return { ok: false, reason: 'الاثنان المعدود معاهم مثنى. اكتب صيغة المثنى.' };

  const word = adadWord(num, g);
  let phrase = '', rule = '', detail = '';
  if (num === 1) {
    phrase = `${m} ${word}`;
    rule = 'الواحد يوافق المعدود، والمعدود مفرد.';
    detail = 'العدد واحد بيتبع المعدود في التذكير والتأنيث.';
  } else if (num === 2) {
    phrase = mt;
    rule = 'الاثنان المعدود معاهم مثنى (مش بنكتب رقم).';
    detail = 'كلمة الاثنين بتيجي على صيغة المثنى.';
  } else if (num <= 10) {
    phrase = `${word} ${j}`;
    rule = 'من ٣ لـ ١٠: العدد يخالف المعدود، والمعدود جمع.';
    detail = `العدد ${wrap(word)} ${g === 'f' ? 'مذكر الشكل' : 'مؤنث الشكل'}، والمعدود ${wrap(j)} جمع.`;
  } else if (num <= 99) {
    phrase = `${word} ${TANWEEN(m)}`;
    rule = 'من ١١ لـ ٩٩: المعدود مفرد منصوب.';
    detail = `المعدود ${wrap(m)} فضل مفرد واتنوّن منصوب: ${wrap(TANWEEN(m))}.`;
  } else {
    phrase = `${word} ${m}`;
    rule = 'المئة والألف المعدود بعدهم مفرد مجرور بالإضافة.';
    detail = `المعدود ${wrap(m)} مفرد.`;
  }

  return {
    ok: true, title: 'العدد والمعدود', law: 'قواعد العدد والمعدود',
    formula: '١ و٢ يوافقان · ٣–١٠ يخالفان والمعدود جمع · ١١–٩٩ المعدود مفرد منصوب',
    answer: { value: null, display: phrase },
    steps: [`العدد: ${wrap(num)} — المعدود: ${wrap(m)} (${g === 'f' ? 'مؤنث' : 'مذكر'})`, `صيغة العدد: ${wrap(word)}`, rule, detail],
    extra: [{ k: 'الصيغة', v: phrase }, { k: 'القاعدة', v: rule }]
  };
}

/* ---------- تصريف الأفعال الإنجليزية ---------- */
const IRREG = {
  be: ['was/were', 'been'], have: ['had', 'had'], do: ['did', 'done'], go: ['went', 'gone'], make: ['made', 'made'],
  take: ['took', 'taken'], come: ['came', 'come'], see: ['saw', 'seen'], know: ['knew', 'known'], get: ['got', 'got'],
  give: ['gave', 'given'], find: ['found', 'found'], think: ['thought', 'thought'], tell: ['told', 'told'],
  become: ['became', 'become'], show: ['showed', 'shown'], leave: ['left', 'left'], feel: ['felt', 'felt'],
  put: ['put', 'put'], bring: ['brought', 'brought'], begin: ['began', 'begun'], keep: ['kept', 'kept'],
  hold: ['held', 'held'], write: ['wrote', 'written'], stand: ['stood', 'stood'], hear: ['heard', 'heard'],
  let: ['let', 'let'], mean: ['meant', 'meant'], set: ['set', 'set'], meet: ['met', 'met'], run: ['ran', 'run'],
  pay: ['paid', 'paid'], sit: ['sat', 'sat'], speak: ['spoke', 'spoken'], lie: ['lay', 'lain'], lead: ['led', 'led'],
  grow: ['grew', 'grown'], lose: ['lost', 'lost'], fall: ['fell', 'fallen'], send: ['sent', 'sent'], build: ['built', 'built'],
  understand: ['understood', 'understood'], draw: ['drew', 'drawn'], break: ['broke', 'broken'], spend: ['spent', 'spent'],
  cut: ['cut', 'cut'], rise: ['rose', 'risen'], drive: ['drove', 'driven'], buy: ['bought', 'bought'],
  wear: ['wore', 'worn'], choose: ['chose', 'chosen'], eat: ['ate', 'eaten'], read: ['read', 'read'],
  teach: ['taught', 'taught'], catch: ['caught', 'caught'], fight: ['fought', 'fought'], forget: ['forgot', 'forgotten'],
  sing: ['sang', 'sung'], swim: ['swam', 'swum'], drink: ['drank', 'drunk'], sleep: ['slept', 'slept'],
  fly: ['flew', 'flown'], win: ['won', 'won'], sell: ['sold', 'sold'], learn: ['learnt/learned', 'learnt/learned'],
  study: ['studied', 'studied'], play: ['played', 'played'], work: ['worked', 'worked'], watch: ['watched', 'watched'],
  help: ['helped', 'helped'], live: ['lived', 'lived'], try: ['tried', 'tried'], stop: ['stopped', 'stopped']
};
const VOWELS = 'aeiou';

function thirdPerson(v) {
  if (v === 'be') return 'is';
  if (v === 'have') return 'has';
  if (v === 'do') return 'does';
  if (v === 'go') return 'goes';
  if (/(s|x|z|ch|sh)$/.test(v)) return v + 'es';
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
  return v + 's';
}

function ingForm(v) {
  if (v === 'be') return 'being';
  if (/ie$/.test(v)) return v.slice(0, -2) + 'ying';
  if (/[^e]e$/.test(v)) return v.slice(0, -1) + 'ing';
  if (/^(run|sit|stop|get|put|swim|begin|cut|plan|shop|win|set|hit|let)$/.test(v)) return v + v.slice(-1) + 'ing';
  return v + 'ing';
}

function verb(base, tense, subject) {
  const b = str(base).toLowerCase();
  if (!b) return { ok: false, reason: 'اكتب الفعل في المصدر (base form).' };
  const s = str(subject).toLowerCase();
  const third = s === 'he' || s === 'she' || s === 'it';
  const pluralS = s === 'i' || s === 'you' || s === 'we' || s === 'they';
  const irr = IRREG[b];
  const past = irr ? irr[0] : (/e$/.test(b) ? b + 'd' : (/[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ied' : b + 'ed'));
  const pp = irr ? irr[1] : past;
  let out = '', rule = '', steps = [];

  if (tense === 'present') {
    if (third) { out = thirdPerson(b); rule = 'مع he/she/it بنزود s (أو es / ies حسب آخر الفعل).'; }
    else { out = b; rule = 'مع I/you/we/they الفعل بيفضل في المصدر.'; }
    steps = [`الفاعل ${wrap(s)}`, `الصيغة: ${wrap(out)}`];
  } else if (tense === 'continuous') {
    const be = s === 'i' ? 'am' : third ? 'is' : 'are';
    out = `${be} ${ingForm(b)}`;
    rule = 'المضارع المستمر: am/is/are + الفعل + ing.';
    steps = [`الفاعل ${wrap(s)} → ${wrap(be)}`, `الفعل ${wrap(b)} + ing = ${wrap(ingForm(b))}`];
  } else if (tense === 'past') {
    out = past;
    rule = irr ? 'فعل شاذ: الماضي بيتحفظ مش بيتقاس.' : 'الماضي المنتظم: + ed (وبتغييرات إملائية لو الفعل بينتهي بـ e أو y).';
    steps = [irr ? `فعل شاذ: الماضي = ${wrap(past)}` : `الماضي المنتظم = ${wrap(past)}`];
  } else if (tense === 'perfect') {
    const have = third ? 'has' : 'have';
    out = `${have} ${pp}`;
    rule = 'المضارع التام: have/has + التصريف الثالث.';
    steps = [`${wrap(have)} للفاعل ${wrap(s)}`, `التصريف الثالث = ${wrap(pp)}`];
  } else if (tense === 'future') {
    out = `will ${b}`;
    rule = 'المستقبل: will + المصدر.';
    steps = [`will + ${wrap(b)}`];
  } else {
    return { ok: false, reason: 'اختار الزمن.' };
  }

  return {
    ok: true, title: 'تصريف الفعل', law: rule,
    formula: 'subject + tense form',
    answer: { value: null, display: out }, steps: [`الفعل: ${wrap(b)} — الزمن: ${wrap(tense)}`].concat(steps),
    extra: [{ k: 'base', v: b }, { k: 'past', v: past }, { k: 'past participle', v: pp }, { k: 'ing', v: ingForm(b) }]
  };
}

/* ---------- المقارنة والتفضيل + a/an ---------- */
const ADJ_IRR = { good: ['better', 'best'], bad: ['worse', 'worst'], far: ['farther', 'farthest'], little: ['less', 'least'], many: ['more', 'most'], much: ['more', 'most'] };

function syllables(w) {
  const m = w.toLowerCase().match(/[aeiouy]+/g);
  return m ? m.length : 1;
}

function adj(word) {
  const w = str(word).toLowerCase();
  if (!w) return { ok: false, reason: 'اكتب الصفة.' };
  if (ADJ_IRR[w]) {
    const [c, s] = ADJ_IRR[w];
    return {
      ok: true, title: 'المقارنة والتفضيل', law: 'صفة شاذة: بتتحفظ زي ما هي.',
      formula: 'adjective → comparative / superlative',
      answer: { value: null, display: `${c} / ${s}` }, steps: [`${wrap(w)} صفة شاذة`, `المقارنة: ${wrap(c)} — التفضيل: ${wrap(s)}`],
      extra: [{ k: 'comparative', v: c }, { k: 'superlative', v: s }]
    };
  }
  const syl = syllables(w);
  let c = '', s = '', rule = '';
  if (syl === 1) {
    if (/[^aeiou][aeiou][^aeiouwxy]$/.test(w)) { c = w + w.slice(-1) + 'er'; s = w + w.slice(-1) + 'est'; rule = 'صفة من مقطع واحد بتنتهي بحرف ساكن: بنضاعف الحرف الأخير.'; }
    else if (/e$/.test(w)) { c = w + 'r'; s = w + 'st'; rule = 'صفة من مقطع واحد بتنتهي بـ e: بنزود r / st.'; }
    else { c = w + 'er'; s = w + 'est'; rule = 'صفة من مقطع واحد: بنزود er / est.'; }
  } else if (/[^aeiou]y$/.test(w)) {
    c = w.slice(0, -1) + 'ier'; s = w.slice(0, -1) + 'iest'; rule = 'صفة بتنتهي بـ y: بنحوّل الـ y لـ i وبنزود er / est.';
  } else {
    c = 'more ' + w; s = 'most ' + w; rule = 'صفة من مقطعين أو أكتر: بنستخدم more / most.';
  }
  return {
    ok: true, title: 'المقارنة والتفضيل', law: rule,
    formula: 'adjective → comparative / superlative',
    answer: { value: null, display: `${c} / ${s}` },
    steps: [`الصفة: ${wrap(w)} (${wrap(syl)} مقطع)`, `المقارنة: ${wrap(c)}`, `التفضيل: ${wrap(s)}`],
    extra: [{ k: 'comparative', v: c }, { k: 'superlative', v: s }]
  };
}

const A_EXCEPTIONS = ['hour', 'honest', 'honour', 'honor', 'heir', 'herb'];
const A_AS_VOWEL = ['university', 'user', 'unique', 'uniform', 'union', 'unit', 'united', 'useful', 'use', 'usual', 'european', 'one', 'once', 'ewe'];

function article(word) {
  const w = str(word).toLowerCase();
  if (!w) return { ok: false, reason: 'اكتب الكلمة.' };
  const first = w[0];
  let art = '', why = '';
  if (A_EXCEPTIONS.some((x) => w.startsWith(x))) { art = 'an'; why = 'الحرف الأول ساكن بس بينطق بحركة (زي hour)، فبنستخدم an.'; }
  else if (A_AS_VOWEL.some((x) => w.startsWith(x))) { art = 'a'; why = 'الحرف الأول متحرك بس بينطق /juː/ أو /w/، فبنستخدم a.'; }
  else if (VOWELS.includes(first)) { art = 'an'; why = 'الكلمة بتبدأ بحرف متحرك (a e i o u) بنطق متحرك، فبنستخدم an.'; }
  else { art = 'a'; why = 'الكلمة بتبدأ بحرف ساكن، فبنستخدم a.'; }
  return {
    ok: true, title: 'a / an', law: why,
    formula: 'a + consonant sound ، an + vowel sound',
    answer: { value: null, display: `${art} ${w}` }, steps: [`الكلمة: ${wrap(w)}`, why, `الصيغة: ${wrap(`${art} ${w}`)}`],
    extra: [{ k: 'article', v: art }]
  };
}

function solve(topic, p) {
  const mode = str(p.mode);
  if (topic === 'sarf') return sarf(p.word, p.root);
  if (topic === 'adad') return adad(p.n, p.gender, p.mufrad, p.mothanna, p.jam);
  if (topic === 'verb') return verb(p.base, mode, p.subject);
  if (topic === 'adj') {
    if (mode === 'article') return article(p.word);
    return adj(p.word);
  }
  return { ok: false, reason: 'موضوع غير معروف.' };
}

module.exports = { solve };
