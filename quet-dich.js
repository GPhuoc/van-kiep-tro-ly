/* Quét chữ Việt còn sót khi game để tiếng Anh / Trung (chạy trong trang game, trình duyệt app, mod đã cài, đã mở Tool một lần).
 * Dán cả file vào javascript_tool (hoặc Console). Chạy nền: mở lần lượt mọi mục trong cây bên trái (#vkx-tree), mở hết thẻ,
 * gom nút chữ trong #vkx-body còn dấu tiếng Việt (và vài chữ Việt không dấu hay gặp).
 * Đọc kết quả sau ~3 phút: window.__quet.xong === true, rồi __quetRuns(0, 150) trả từng khúc "số lần|mục|đoạn  ⟪ví dụ⟫" (số đổi thành N).
 * Tên người (NPC) cũng được gom: chúng phải ra theo ngôn ngữ game (personName), không phải lỗi từ điển. */
(function () {
  const RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]|\b(Trung|Ghim|Xem|Mua|Kho|Thua|Kim|Thuy|Moc|Hoa)\b/i;
  const DV = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
  const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
  window.__quet = { xong: false, tab: {}, loi: [], lang: document.documentElement.lang };
  (async () => {
    const W = document.getElementById('vkx-win');
    if (!W || getComputedStyle(W).display === 'none') { const f = document.getElementById('vkx-fab'); if (f) f.click(); await ngu(800); }
    const keys = [...document.querySelectorAll('#vkx-tree button[data-k]')].map((b) => b.dataset.k);
    for (const k of keys) {
      try {
        document.querySelector(`#vkx-tree button[data-k="${k}"]`).click();
        await ngu(1500);
        const ex = [...document.querySelectorAll('#vkx-body button')].find((b) => /全部展开|Expand all|Mở hết/i.test(b.textContent));
        if (ex) { ex.click(); await ngu(700); }
        document.querySelectorAll('#vkx-body details').forEach((d) => { d.open = true; });
        await ngu(600);
        const o = {}, tw = document.createTreeWalker(document.getElementById('vkx-body'), NodeFilter.SHOW_TEXT); let n;
        while ((n = tw.nextNode())) {
          const v = n.nodeValue.trim();
          if (v && RE.test(v) && !n.parentElement.closest('script,style')) { const s = v.replace(/\s+/g, ' ').slice(0, 180); o[s] = (o[s] || 0) + 1; }
        }
        for (const e of document.querySelectorAll('#vkx-body [placeholder], #vkx-body [title]')) {
          const v = e.getAttribute('placeholder') || e.getAttribute('title'); if (v && DV.test(v)) o['@' + v.slice(0, 150)] = 1;
        }
        window.__quet.tab[k] = o;
      } catch (e) { window.__quet.loi.push(k + ': ' + e.message); }
    }
    const runs = {};
    for (const [k, o] of Object.entries(window.__quet.tab)) for (const s of Object.keys(o)) {
      for (let r of (s.match(/[A-Za-zÀ-ỹ0-9@][A-Za-zÀ-ỹ0-9 ,.;:'’%+\-−×/()~–]*[A-Za-zÀ-ỹ0-9)%.]?/g) || [])) {
        r = r.trim(); if (!DV.test(r) && !/\b(Trung|mua|Kim|Ghim)\b/.test(r)) continue;
        r = r.replace(/\d+([.,]\d+)?/g, 'N');
        const x = runs[r] || (runs[r] = { n: 0, t: new Set(), ex: s }); x.n++; x.t.add(k);
      }
    }
    window.__quet.runs = Object.entries(runs).sort((a, b) => b[1].n - a[1].n).map(([r, o]) => o.n + '|' + [...o.t].slice(0, 3).join(',') + '|' + r + '  ⟪' + o.ex.slice(0, 120) + '⟫');
    window.__quet.xong = true;
  })();
  window.__quetRuns = (a, b) => (window.__quet.runs || []).slice(a, b).join('\n');
  return 'đang quét ' + document.documentElement.lang;
})();
