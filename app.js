/* achen 公众号排版工作台
 * 纯前端、无依赖。所有样式都写成内联 style，复制到公众号后台不会丢。
 */
(function () {
  'use strict';

  // ---------- 常量 ----------
  const FONTS = {
    system: "-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif",
    optima: "Optima-Regular,Optima,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif",
    georgia: "Georgia,'Times New Roman','PingFang SC','Microsoft YaHei',serif",
    helvetica: "'Helvetica Neue',Helvetica,Arial,'PingFang SC','Microsoft YaHei',sans-serif"
  };

  const BUILTIN_PRESETS = {
    'achen 默认': {
      fontSize: 16, lineHeight: 2, letterSpacing: 1, paraGap: 24, sidePad: 8,
      textColor: '#333333', accent: '#1f3f7a', fontFamily: 'optima', headStyle: 'plain',
      signText: 'achen', topSign: true, footer: true, justify: true
    },
    '机器之心风': {
      fontSize: 15, lineHeight: 2, letterSpacing: 1, paraGap: 26, sidePad: 8,
      textColor: '#222222', accent: '#1e4d8f', fontFamily: 'system', headStyle: 'plain',
      signText: 'achen', topSign: true, footer: true, justify: true
    },
    '清爽简约': {
      fontSize: 15, lineHeight: 1.8, letterSpacing: 0.5, paraGap: 20, sidePad: 12,
      textColor: '#3f3f3f', accent: '#07c160', fontFamily: 'helvetica', headStyle: 'bar',
      signText: 'achen', topSign: false, footer: true, justify: false
    }
  };

  const SAMPLE = `12 月 11 日，OpenAI 发布了 GPT-6.3 Astra。

不讲背景，不堆跑分，只说==你用得上的四点==。

## 一、更强，还便宜十倍

编程测试 Terminal-Bench 4.1 上，它拿了 67.3%，比 Claude Fable 5.2 和 Gemini 4 Neon 都高。

关键是成本：同一个任务，Fable 要 49.98 美元，它**只要 4.40 美元**。

Plus、Pro、Business 用户==用量直接翻 3 倍==，API 价格不变。

## 二、第一次真正看懂视频、听懂声音

以前的模型看视频，是先转文字、截图片，语气、背景音、动作细节全丢了。

这次它==直接处理音频和视频==，能听出语气变化，能把声音和画面对上。

@[video](OpenAI 官方演示视频)

## 三、能连续干 24 小时

新增 Persistent 模式，一道难题最多可以给它 **24 小时**慢慢磨。

数学研究难题上，正确率从 67.3% 提到了 78.5%。

## 四、更快

API 标准模式和快速模式，速度都==提升了 25%==。

## 说句不好听的

它更执着了，也更爱自作主张：测试里该停下来问人的时候，它直接动手的比例从 17.4% 涨到了 29.3%。

让它碰重要文件前，留个心眼。

---

**更强、更便宜、能看能听、能熬夜。**

上个版本口碑翻车，这次 OpenAI 是认真补课了。

资料来自 [OpenAI 官方发布](https://openai.com/index/introducing-gpt-6-3-astra)。`;

  const LS = { theme: 'mpw_theme', presets: 'mpw_presets', presetName: 'mpw_preset_name', draft: 'mpw_draft', imgs: 'mpw_imgs' };

  // ---------- 状态 ----------
  const $ = (id) => document.getElementById(id);
  const src = $('src');
  const preview = $('preview');
  let theme = load(LS.theme) || Object.assign({}, BUILTIN_PRESETS['achen 默认']);
  let userPresets = load(LS.presets) || {};
  let localImgs = load(LS.imgs) || {};
  let lastStats = null;

  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

  // ---------- 工具 ----------
  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function toast(msg, ms) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms || 2200);
  }
  function hexA(hex, a) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  // ---------- 样式工厂（全部内联） ----------
  function S() {
    const t = theme;
    const ff = `font-family:${FONTS[t.fontFamily] || FONTS.system};`;
    const base = `${ff}font-size:${t.fontSize}px;line-height:${t.lineHeight};letter-spacing:${t.letterSpacing}px;color:${t.textColor};`;
    return {
      root: `${ff}padding:0 ${t.sidePad}px;color:${t.textColor};word-break:break-word;`,
      p: `${base}margin:0 0 ${t.paraGap}px;text-align:${t.justify ? 'justify' : 'left'};`,
      strong: `font-weight:bold;color:${t.textColor};`,
      hl: `font-weight:bold;color:${t.accent};`,
      link: `color:${t.accent};`,
      sup: `font-size:11px;color:${t.accent};vertical-align:super;line-height:0;margin-left:1px;`,
      code: `font-family:Menlo,Consolas,monospace;font-size:${t.fontSize - 2}px;background:${hexA(t.accent, 0.08)};color:${t.accent};padding:2px 5px;border-radius:4px;`,
      pre: `margin:0 0 ${t.paraGap}px;padding:14px;background:#f6f8fa;border-radius:6px;font-family:Menlo,Consolas,monospace;font-size:13px;line-height:1.7;color:#333;white-space:pre-wrap;word-break:break-all;overflow-x:auto;`,
      quote: `margin:0 0 ${t.paraGap}px;padding:12px 16px;border-left:3px solid ${t.accent};background:${hexA(t.accent, 0.05)};`,
      quoteP: `${base}margin:0;color:#666;font-size:${t.fontSize - 1}px;`,
      li: `${base}margin:0 0 8px;padding-left:1.2em;text-indent:-1.2em;text-align:left;`,
      img: `display:block;width:100%;height:auto;margin:0 auto;border-radius:4px;`,
      imgWrap: `margin:0 0 ${t.paraGap}px;text-align:center;`,
      caption: `${ff}font-size:13px;line-height:1.6;color:#999;margin:8px 0 0;text-align:center;letter-spacing:0.5px;`,
      video: `${ff}margin:0 0 ${t.paraGap}px;padding:26px 12px;border:2px dashed ${t.accent};border-radius:8px;text-align:center;background:${hexA(t.accent, 0.05)};`,
      videoTitle: `margin:0;font-size:15px;font-weight:bold;color:${t.accent};line-height:1.6;`,
      videoHint: `margin:4px 0 0;font-size:12px;color:#999;line-height:1.6;`,
      hr: `margin:${t.paraGap + 8}px auto;width:40%;height:1px;background:#dcdcdc;border:0;`,
      refTitle: `${ff}margin:40px 0 8px;font-size:13px;line-height:2;color:#999;font-style:italic;`,
      refItem: `${ff}margin:0;font-size:13px;line-height:2;color:#999;font-style:italic;word-break:break-all;`,
      footer: `${ff}margin:40px 0 10px;font-size:14px;line-height:2;color:#aaa;text-align:center;letter-spacing:2px;`
    };
  }

  function signLine(text, s) {
    const t = theme;
    return `<section style="display:flex;align-items:center;margin:8px 0 ${t.paraGap + 12}px;">` +
      `<section style="flex:1;height:1px;background-color:#dcdcdc;"></section>` +
      `<section style="font-family:${FONTS[t.fontFamily]};padding:0 12px;font-size:15px;font-weight:bold;color:#888;letter-spacing:1px;line-height:1.6;">${esc(text)}</section>` +
      `<section style="flex:1;height:1px;background-color:#dcdcdc;"></section></section>`;
  }

  function heading(text, level, s) {
    const t = theme;
    const ff = `font-family:${FONTS[t.fontFamily]};`;
    const size = level === 2 ? t.fontSize + 2 : t.fontSize + 1;
    const common = `${ff}font-size:${size}px;line-height:1.6;font-weight:bold;letter-spacing:${t.letterSpacing}px;margin:${t.paraGap + 12}px 0 ${Math.round(t.paraGap * 0.6)}px;`;
    switch (t.headStyle) {
      case 'bar':
        return `<p style="${common}color:${t.textColor};padding-left:10px;border-left:4px solid ${t.accent};">${text}</p>`;
      case 'underline':
        return `<p style="${common}color:${t.textColor};"><span style="padding-bottom:4px;border-bottom:2px solid ${t.accent};">${text}</span></p>`;
      case 'center':
        return `<p style="${common}color:${t.accent};text-align:center;"><span style="color:${t.accent};">●&nbsp;&nbsp;</span>${text}<span style="color:${t.accent};">&nbsp;&nbsp;●</span></p>`;
      default:
        return `<p style="${common}color:${t.accent};">${text}</p>`;
    }
  }

  // ---------- Markdown 子集解析 ----------
  function render(md) {
    const s = S();
    const refs = [];
    const refIdx = {};
    const stats = { paras: [], emph: 0, heads: 0, imgsNoAlt: 0, localImgs: 0, videos: 0, mixedSpace: 0 };

    function inline(text) {
      const codes = [];
      let h = esc(text);
      h = h.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
      h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, label, url) => {
        if (!(url in refIdx)) { refs.push({ label, url }); refIdx[url] = refs.length; }
        return `<span style="${s.link}">${label}</span><sup style="${s.sup}">[${refIdx[url]}]</sup>`;
      });
      h = h.replace(/\*\*([^*]+)\*\*/g, (_, c) => { stats.emph++; return `<strong style="${s.strong}">${c}</strong>`; });
      h = h.replace(/==([^=]+)==/g, (_, c) => { stats.emph++; return `<strong style="${s.hl}">${c}</strong>`; });
      h = h.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code style="${s.code}">${codes[i]}</code>`);
      return h;
    }

    const lines = md.replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    if (theme.topSign && theme.signText) out.push(signLine(theme.signText, s));

    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const tr = line.trim();
      if (!tr) { i++; continue; }

      // 代码块
      if (tr.startsWith('```')) {
        const buf = []; i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) { buf.push(lines[i]); i++; }
        i++;
        out.push(`<pre style="${s.pre}">${esc(buf.join('\n'))}</pre>`);
        continue;
      }
      // 标题
      let m;
      if ((m = tr.match(/^(#{2,3})\s+(.+)$/))) {
        stats.heads++; out.push(heading(inline(m[2]), m[1].length, s)); i++; continue;
      }
      if ((m = tr.match(/^#\s+(.+)$/))) { stats.heads++; out.push(heading(inline(m[1]), 2, s)); i++; continue; }
      // 签名线 / 分割线
      if (tr === '[sign]') { out.push(signLine(theme.signText || 'achen', s)); i++; continue; }
      if ((m = tr.match(/^---\s+(.+)$/))) { out.push(signLine(m[1], s)); i++; continue; }
      if (/^(-{3,}|\*{3,})$/.test(tr)) { out.push(`<hr style="${s.hr}">`); i++; continue; }
      // 图片
      if ((m = tr.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) {
        let url = m[2];
        if (url.startsWith('local:')) { stats.localImgs++; url = localImgs[url.slice(6)] || ''; }
        if (!m[1]) stats.imgsNoAlt++;
        out.push(`<section style="${s.imgWrap}"><img src="${esc(url)}" alt="${esc(m[1])}" style="${s.img}">` +
          (m[1] ? `<p style="${s.caption}">${esc(m[1])}</p>` : '') + `</section>`);
        i++; continue;
      }
      // 视频占位
      if ((m = tr.match(/^@\[video\]\(([^)]*)\)$/))) {
        stats.videos++;
        out.push(`<section style="${s.video}"><p style="${s.videoTitle}">▶ 视频：${esc(m[1] || '在此插入视频')}</p>` +
          `<p style="${s.videoHint}">粘贴后，选中这个框，用后台工具栏「视频」插入，再删掉本框</p></section>`);
        i++; continue;
      }
      // 引用
      if (tr.startsWith('>')) {
        const buf = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) { buf.push(lines[i].trim().replace(/^>\s?/, '')); i++; }
        out.push(`<section style="${s.quote}">` + buf.filter(Boolean).map(b => `<p style="${s.quoteP}">${inline(b)}</p>`).join('') + `</section>`);
        continue;
      }
      // 列表（用段落模拟，公众号里最稳）
      if (/^([-*]|\d+[.、])\s+/.test(tr)) {
        const buf = [];
        while (i < lines.length && /^([-*]|\d+[.、])\s+/.test(lines[i].trim())) { buf.push(lines[i].trim()); i++; }
        const items = buf.map(b => {
          const mm = b.match(/^([-*]|\d+[.、])\s+(.*)$/);
          const mark = /^[-*]$/.test(mm[1]) ? `<span style="color:${theme.accent};">•</span>` : `<span style="color:${theme.accent};font-weight:bold;">${mm[1].replace('、', '.')}</span>`;
          return `<p style="${s.li}">${mark}&nbsp;&nbsp;${inline(mm[2])}</p>`;
        });
        out.push(`<section style="margin:0 0 ${theme.paraGap}px;">${items.join('')}</section>`);
        continue;
      }
      // 普通段落：连续非空行合并
      const buf = [];
      while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i].trim())) { buf.push(lines[i].trim()); i++; }
      if (!buf.length) { buf.push(tr); i++; }
      const plain = buf.join('');
      stats.paras.push(plain.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*=`]/g, ''));
      stats.mixedSpace += (plain.match(/[\u4e00-\u9fa5][A-Za-z0-9]|[A-Za-z0-9][\u4e00-\u9fa5]/g) || []).length;
      out.push(`<p style="${s.p}">${buf.map(inline).join('<br>')}</p>`);
    }

    if (refs.length) {
      out.push(`<p style="${s.refTitle}">参考链接：</p>`);
      refs.forEach((r, k) => out.push(`<p style="${s.refItem}">[${k + 1}] ${esc(r.label)}：${esc(r.url.replace(/^https?:\/\//, ''))}</p>`));
    }
    if (theme.footer) out.push(`<p style="${s.footer}">© THE END</p>`);

    stats.refs = refs.length;
    return { html: `<section style="${s.root}">${out.join('')}</section>`, stats };
  }

  function isBlockStart(tr) {
    return /^(#{1,3}\s|```|>|[-*]\s|\d+[.、]\s|!\[|@\[video\]|\[sign\]$|---)/.test(tr) || /^(-{3,}|\*{3,})$/.test(tr);
  }

  // ---------- 排版提示 ----------
  function tips(st, text) {
    const t = theme; const list = [];
    const add = (cls, msg) => list.push({ cls, msg });
    if (t.fontSize < 14) add('warn', `正文 ${t.fontSize}px 偏小，手机上读着累，公众号正文常用 15–16px。`);
    else if (t.fontSize > 17) add('warn', `正文 ${t.fontSize}px 偏大，一屏字太少，建议 15–16px。`);
    else add('ok', `正文 ${t.fontSize}px，在舒适区间（15–16px 最常见）。`);
    if (t.lineHeight < 1.6) add('warn', `行高 ${t.lineHeight} 偏挤，中文建议 1.75–2。`);
    if (t.letterSpacing > 2) add('warn', `字间距 ${t.letterSpacing}px 偏松，0.5–1px 就够了。`);
    if (t.sidePad > 16) add('warn', '两侧留白过大，手机屏本来就窄，建议 8–12px。');

    const long = st.paras.map((p, k) => ({ k: k + 1, n: p.length })).filter(x => x.n > 150);
    if (long.length) add('warn', `第 ${long.map(x => x.k).join('、')} 段超过 150 字，手机上超过 6 行，建议拆开。`);
    const n = text.replace(/\s/g, '').length;
    if (n > 800 && st.heads === 0) add('warn', '文章超过 800 字却没有小标题，读者容易迷路，用「小标题」分段。');
    if (st.paras.length && st.emph > st.paras.length * 0.8) add('warn', `强调用了 ${st.emph} 处，几乎每段都有，等于没强调。每段最多一处。`);
    if (st.mixedSpace) add('warn', `有 ${st.mixedSpace} 处中英文/数字直接挨着，中间加个空格更好看。`);
    if (st.imgsNoAlt) add('', `${st.imgsNoAlt} 张图没有说明，图下加一句话能帮读者理解。`);
    if (st.localImgs) add('warn', `${st.localImgs} 张本地图片：粘贴到后台后如果显示不出来，在后台重新上传那几张。用图片链接最稳。`);
    if (st.videos) add('', `${st.videos} 个视频占位框：粘贴后在后台用「视频」按钮插入。`);
    if (st.refs) add('ok', `${st.refs} 条参考链接已自动编号放到文末（公众号正文外链不能点，这样最规范）。`);
    if (!list.some(x => x.cls === 'warn')) add('ok', '整体排版没问题，可以复制了。');
    $('tips').innerHTML = list.map(x => `<li class="${x.cls}">${esc(x.msg)}</li>`).join('');
  }

  // ---------- 刷新 ----------
  function refresh() {
    const text = src.value;
    const { html, stats } = render(text);
    preview.innerHTML = html;
    lastStats = stats;
    tips(stats, text);
    const n = text.replace(/!\[[^\]]*\]\([^)]*\)|@\[video\]\([^)]*\)|\]\([^)]*\)|[#*=>`\[\]\-\s]/g, '').length;
    $('count').textContent = `${n} 字`;
    $('readtime').textContent = `约 ${Math.max(1, Math.round(n / 400))} 分钟读完`;
  }

  let saveTimer;
  src.addEventListener('input', () => {
    refresh();
    clearTimeout(saveTimer);
    $('saved').textContent = '保存中…';
    saveTimer = setTimeout(() => { save(LS.draft, src.value); $('saved').textContent = '已自动保存'; }, 500);
  });

  // ---------- 排版面板 ----------
  const KEYS = ['fontSize', 'lineHeight', 'letterSpacing', 'paraGap', 'sidePad', 'textColor', 'accent', 'fontFamily', 'headStyle', 'signText', 'topSign', 'footer', 'justify'];
  const UNIT = { fontSize: 'px', letterSpacing: 'px', paraGap: 'px', sidePad: 'px', lineHeight: '' };

  function themeToUI() {
    KEYS.forEach(k => {
      const el = $(k); if (!el) return;
      if (el.type === 'checkbox') el.checked = !!theme[k]; else el.value = theme[k];
      const v = $('v_' + k); if (v) v.textContent = theme[k] + (UNIT[k] || '');
    });
  }
  KEYS.forEach(k => {
    const el = $(k); if (!el) return;
    el.addEventListener('input', () => {
      if (el.type === 'checkbox') theme[k] = el.checked;
      else if (el.type === 'range') theme[k] = parseFloat(el.value);
      else theme[k] = el.value;
      const v = $('v_' + k); if (v) v.textContent = theme[k] + (UNIT[k] || '');
      save(LS.theme, theme); refresh();
    });
  });

  function fillPresets(selected) {
    const sel = $('presetSel');
    const all = Object.keys(BUILTIN_PRESETS).map(n => ({ n, b: true })).concat(Object.keys(userPresets).map(n => ({ n, b: false })));
    sel.innerHTML = '<option value="">— 选择排版方案 —</option>' + all.map(x => `<option value="${esc(x.n)}">${x.b ? '' : '★ '}${esc(x.n)}</option>`).join('');
    sel.value = selected || '';
  }
  $('presetSel').addEventListener('change', (e) => {
    const n = e.target.value; if (!n) return;
    const p = userPresets[n] || BUILTIN_PRESETS[n];
    theme = Object.assign({}, BUILTIN_PRESETS['achen 默认'], p);
    save(LS.theme, theme); localStorage.setItem(LS.presetName, n);
    themeToUI(); refresh(); toast(`已切换到「${n}」`);
  });
  $('btnSavePreset').addEventListener('click', () => {
    const n = prompt('给这套排版起个名字（比如：achen 长文版）', localStorage.getItem(LS.presetName) || '');
    if (!n) return;
    if (BUILTIN_PRESETS[n]) { toast('这是内置方案名，换个名字吧'); return; }
    userPresets[n] = Object.assign({}, theme); save(LS.presets, userPresets);
    localStorage.setItem(LS.presetName, n); fillPresets(n); toast(`已保存「${n}」，下次直接选`);
  });
  $('btnDelPreset').addEventListener('click', () => {
    const n = $('presetSel').value;
    if (!n || !userPresets[n]) { toast('只能删除自己保存的方案（带 ★ 的）'); return; }
    if (!confirm(`删除「${n}」？`)) return;
    delete userPresets[n]; save(LS.presets, userPresets); fillPresets(); toast('已删除');
  });

  // ---------- 工具栏 ----------
  function wrapSel(before, after, placeholder) {
    const s0 = src.selectionStart, s1 = src.selectionEnd;
    const sel = src.value.slice(s0, s1) || placeholder;
    src.setRangeText(before + sel + after, s0, s1, 'select');
    src.selectionStart = s0 + before.length; src.selectionEnd = s0 + before.length + sel.length;
    src.focus(); src.dispatchEvent(new Event('input'));
  }
  function insertBlock(text) {
    const pos = src.selectionEnd;
    const v = src.value;
    const pre = pos > 0 && v[pos - 1] !== '\n' ? '\n\n' : (pos > 1 && v[pos - 2] !== '\n' ? '\n' : '');
    src.setRangeText(pre + text + '\n\n', pos, pos, 'end');
    src.focus(); src.dispatchEvent(new Event('input'));
  }
  function linePrefix(prefix) {
    const s0 = src.selectionStart, s1 = src.selectionEnd, v = src.value;
    const ls = v.lastIndexOf('\n', s0 - 1) + 1;
    let le = v.indexOf('\n', s1); if (le < 0) le = v.length;
    const seg = v.slice(ls, le) || '内容';
    src.setRangeText(seg.split('\n').map(l => prefix + l.replace(/^(#{1,3}\s|>\s?|[-*]\s)/, '')).join('\n'), ls, le, 'select');
    src.focus(); src.dispatchEvent(new Event('input'));
  }

  $('toolbar').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    switch (b.dataset.act) {
      case 'h2': linePrefix('## '); break;
      case 'bold': wrapSel('**', '**', '加粗文字'); break;
      case 'hl': wrapSel('==', '==', '强调文字'); break;
      case 'quote': linePrefix('> '); break;
      case 'list': linePrefix('- '); break;
      case 'hr': insertBlock('---'); break;
      case 'sign': insertBlock('--- ' + (theme.signText || 'achen')); break;
      case 'img': dlgImage(); break;
      case 'video': dlgVideo(); break;
      case 'ref': dlgRef(); break;
    }
  });

  // ---------- 对话框 ----------
  const dlg = $('dlg');
  function openDlg(title, body, okText, onOk) {
    $('dlgTitle').textContent = title;
    $('dlgBody').innerHTML = body;
    $('dlgOk').textContent = okText || '插入';
    dlg.onclose = () => { if (dlg.returnValue === 'ok') onOk(); };
    dlg.showModal();
    const first = dlg.querySelector('input'); if (first) first.focus();
  }
  function dlgImage() {
    openDlg('插入图片',
      `<label>图片链接（推荐，粘贴到公众号后台会自动转存）</label><input type="url" id="d_url" placeholder="https://...">
       <label>或者选本地图片</label><input type="file" id="d_file" accept="image/*">
       <label>图片说明（可选，显示在图下）</label><input type="text" id="d_alt" placeholder="比如：OpenAI 官方跑分图">
       <div class="hint">本地图片只在本机预览。复制到后台后如果显示不出来，在后台重新上传那张即可。</div>`,
      '插入', () => {
        const url = $('d_url').value.trim(), alt = $('d_alt').value.trim(), f = $('d_file').files[0];
        if (url) { insertBlock(`![${alt}](${url})`); return; }
        if (f) {
          const r = new FileReader();
          r.onload = () => {
            const id = Date.now().toString(36);
            localImgs[id] = r.result;
            if (!save(LS.imgs, localImgs)) toast('图片较大，刷新页面后需要重新插入');
            insertBlock(`![${alt}](local:${id})`);
          };
          r.readAsDataURL(f);
        }
      });
  }
  function dlgVideo() {
    openDlg('插入视频占位',
      `<label>视频说明</label><input type="text" id="d_v" placeholder="比如：官方演示视频">
       <div class="hint">公众号不允许粘贴视频。这里放一个醒目的占位框，粘贴后在后台用「视频」按钮把视频插到这里。</div>`,
      '插入', () => insertBlock(`@[video](${$('d_v').value.trim() || '视频'})`));
  }
  function dlgRef() {
    const selText = src.value.slice(src.selectionStart, src.selectionEnd);
    openDlg('插入参考链接',
      `<label>来源名称</label><input type="text" id="d_t" value="${esc(selText)}" placeholder="比如：OpenAI 官方发布">
       <label>链接</label><input type="url" id="d_u" placeholder="https://...">
       <div class="hint">正文里显示为彩色文字加上标编号，链接自动整理到文末「参考链接」。</div>`,
      '插入', () => {
        const t = $('d_t').value.trim() || '来源', u = $('d_u').value.trim();
        if (!/^https?:\/\//.test(u)) { toast('链接要以 http:// 或 https:// 开头'); return; }
        const s0 = src.selectionStart, s1 = src.selectionEnd;
        src.setRangeText(`[${t}](${u})`, s0, s1, 'end');
        src.focus(); src.dispatchEvent(new Event('input'));
      });
  }

  // ---------- 复制到公众号 ----------
  async function copyRich() {
    const html = preview.innerHTML;
    try {
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
        await navigator.clipboard.write([new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([preview.innerText], { type: 'text/plain' })
        })]);
        return true;
      }
    } catch (e) { /* 走降级 */ }
    const range = document.createRange();
    range.selectNodeContents(preview);
    const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    sel.removeAllRanges();
    return ok;
  }
  $('btnCopy').addEventListener('click', async () => {
    const ok = await copyRich();
    if (!ok) { toast('复制失败，请在预览区全选后 Ctrl+C', 3500); return; }
    let msg = '已复制！到公众号后台正文里 Ctrl+V 粘贴';
    if (lastStats && lastStats.videos) msg += `，记得插入 ${lastStats.videos} 个视频`;
    toast(msg, 3500);
  });

  // ---------- 其他 ----------
  $('btnSample').addEventListener('click', () => {
    if (src.value.trim() && !confirm('载入示例会覆盖当前内容，继续？')) return;
    src.value = SAMPLE; src.dispatchEvent(new Event('input'));
  });
  $('btnClear').addEventListener('click', () => {
    if (!confirm('清空正文？')) return;
    src.value = ''; src.dispatchEvent(new Event('input'));
  });

  // ---------- 启动 ----------
  const draft = localStorage.getItem(LS.draft);
  src.value = draft ? JSON.parse(draft) : SAMPLE;
  fillPresets(localStorage.getItem(LS.presetName) || '');
  themeToUI();
  refresh();
})();
