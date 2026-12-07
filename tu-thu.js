// Bộ tự thử của Tool Trợ Lý (không nằm trong gói mod). Cách chạy: cong-cu/tu-thu.md.
// Là MỘT biểu thức JS tự chạy, trả Promise { tong, dat, truot, boqua, khu, todo, ms }. Chạy trong trang game đã bật localStorage vkx_dev = '1'
// (khi đó Tool đặt window.__vkxTest ở cuối closure Assist, mảnh nguon/430). Chỉ đọc: không gọi hàm ghi game; băm state trước/sau, khác = trượt.
// Ca nào ghi "TODO Opus" là số/chữ mong đợi chưa chốt bằng game thật: chạy rồi chốt.
(async () => {
  const t0 = Date.now();
  const T = window.__vkxTest;
  if (!T) return { loi: 'Không thấy window.__vkxTest: bật localStorage.setItem("vkx_dev","1"), Tải lại trang, đợi Tool nạp xong rồi chạy lại.' };

  const truot = [], boqua = [], khu = {}, todo = [];
  let tong = 0, dat = 0;

  // ── trợ giúp ──
  const bangSau = (a, b) => { try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return a === b; } };
  const bang = (thuc, mong) => ({ ok: bangSau(thuc, mong), thuc, mong });
  const co = (chuoi, doan) => ({ ok: String(chuoi).indexOf(doan) >= 0, thuc: chuoi, mong: 'chứa «' + doan + '»' });
  const khongCo = (chuoi, doan) => ({ ok: String(chuoi).indexOf(doan) < 0, thuc: chuoi, mong: 'không chứa «' + doan + '»' });
  const dk = (ok, thuc, mong) => ({ ok: !!ok, thuc, mong });
  const gan = (a, b, eps) => ({ ok: typeof a === 'number' && Math.abs(a - b) <= (eps || 1e-9), thuc: a, mong: b });
  const trong01 = (x) => dk(typeof x === 'number' && x >= 0 && x <= 1, x, 'số trong [0,1]');
  const txtMuc = (arr) => (arr || []).map((x) => [x.txt, x.ct, x.nhan].filter(Boolean).join(' ')).join(' | ');

  const ca = async (k, ten, fn, ghiChu) => {
    khu[k] = khu[k] || { tong: 0, dat: 0 };
    tong++; khu[k].tong++;
    if (ghiChu) todo.push(k + ' › ' + ten + ': ' + ghiChu);
    try {
      let r = await fn();
      if (r && r.boqua) { tong--; khu[k].tong--; boqua.push(k + ' › ' + ten + ': ' + r.boqua); return; }
      if (r === undefined || r === true) r = [{ ok: true }];
      if (!Array.isArray(r)) r = [r];
      const xau = r.find((v) => !v.ok);
      if (xau) truot.push({ khu: k, ten, mong: xau.mong, thuc: xau.thuc });
      else { dat++; khu[k].dat++; }
    } catch (e) { truot.push({ khu: k, ten, mong: 'không ném lỗi', thuc: String((e && e.message) || e) }); }
  };
  const bo = (lydo) => ({ boqua: lydo });

  // ── chuẩn bị ──
  const G = T.G();
  const coRun = !!(G && G.state && G.state.run);
  let loadLoi = '';
  try { T.S.core = T.S.core || await T.loadCore(() => {}); } catch (e) { loadLoi = String((e && e.message) || e); }
  const K = T.S.core;
  const hash = () => { try { return T.dsHash(JSON.stringify(G.state)); } catch (e) { return 'loi:' + e.message; } };
  const h0 = hash();
  const getC = () => T.ctx();
  const items = () => [...T.C().items.values()];

  await ca('Chung', 'nạp lõi game (S.core) được', () => dk(!!K && !loadLoi, loadLoi || (K ? 'có' : 'không có'), 'có S.core'));
  await ca('Chung', 'đang có kiếp chơi (state.run)', () => dk(coRun, coRun, 'true (nạp save trước khi chạy bộ thử)'));

  // ═══ SỰ KIỆN ═══
  const SK = 'Sự kiện';
  await ca(SK, 'skChuLoi bắt "Đệ Tử Kiêu Ngạo.1" (hậu tố .số)', () => dk(T.skChuLoi('Đệ Tử Kiêu Ngạo.1').length > 0, T.skChuLoi('Đệ Tử Kiêu Ngạo.1'), '>= 1 lỗi'));
  await ca(SK, 'skChuLoi không bắt "ta ra tay"', () => bang(T.skChuLoi('ta ra tay'), []));
  await ca(SK, 'skChuLoi bắt "(Ho Quai.bang Phach)"', () => dk(T.skChuLoi('(Ho Quai.bang Phach)').length > 0, T.skChuLoi('(Ho Quai.bang Phach)'), '>= 1 lỗi'));
  await ca(SK, 'skChuLoi bắt "[cảnh chia_bao]"', () => dk(T.skChuLoi('[cảnh chia_bao]').length > 0, T.skChuLoi('[cảnh chia_bao]'), '>= 1 lỗi'));
  await ca(SK, 'skChuLoi bắt "có nghề [object Object]"', () => dk(T.skChuLoi('có nghề [object Object]').length > 0, T.skChuLoi('có nghề [object Object]'), '>= 1 lỗi'));
  await ca(SK, 'skChuLoi không bắt câu thường có dấu', () => bang(T.skChuLoi('Bạn nhận được 10 linh thạch.'), []));
  await ca(SK, 'skDkVi nghe {tran_phap:">= 2"} có "Trận pháp", không "object"', () => {
    const s = T.skDkVi('nghe', { tran_phap: '>= 2' });
    return [co(s, 'Trận pháp'), khongCo(s, 'object')];
  });
  await ca(SK, 'skDkVi cach_nam {nam:10, pham_vi:"noi"} có "10 năm", không "flag"', () => {
    const s = T.skDkVi('cach_nam', { flag: 'x', nam: 10, pham_vi: 'noi' });
    return [co(s, '10 năm'), khongCo(s, 'flag')];
  });
  for (const [k, v, mong] of [['gan_the_cuc', 'world.huyet_nguyet', 'Huyết nguyệt'], ['lo_cua', true, 'báu vật'], ['co_thu', true, 'thù địch'], ['co_hop_muu', true, 'mưu phản'], ['nhiep_chinh', true, 'nhiếp chính'], ['thu_trieu', true, 'thú triều'], ['ky_tuyen', true, 'tuyển tông chủ'], ['tong_cu_kem', true, 'suy yếu']]) {
    await ca(SK, 'skDkVi ' + k + ' ra chữ có "' + mong + '", không còn "_"', () => {
      const s = T.skDkVi(k, v);
      return [co(s, mong), khongCo(s, '_')];
    });
  }
  // 8.20.2-thu.1: 5 khóa điều kiện hiện id thô trong Kiểm Chữ Thô (game 0.3.2) không quay lại
  for (const [k, v, mong] of [['la_cung_phung', true, 'cung phụng'], ['lap_dong_phu_duoc', true, 'lập động phủ'], ['o_hoang_da', true, 'hoang dã'], ['san_yeu_duoc', true, 'săn yêu'], ['san_nghiep_loai', 'garden', 'vườn']]) {
    await ca(SK, 'skDkVi ' + k + ' ra chữ có "' + mong + '", không còn "_"', () => {
      const s = T.skDkVi(k, v);
      return [co(s, mong), khongCo(s, '_')];
    });
  }
  await ca(SK, 'tên địch trong lựa chọn sự kiện không còn ngoặc vuông thô ("[tinh anh]")', () => {
    const def = T.C().encounters.get('ev.san_yeu'); if (!def) return bo('không có ev.san_yeu');
    const a = T.skPhanTich(def); let n = 0, xau = '';
    for (const l of a.lc.concat(...Object.values(a.scenes).map((x) => x.lc))) for (const it of l.items) { const t = String(it.txt || it.ct || ''); if (/combat|Trận đánh/.test(t) || /Trận đánh/.test(it.nhan || '')) n++; if (/[[^]]*]/.test(t)) xau = t; }
    return [dk(!xau, xau || 'sạch', 'không có [..] trong chữ lựa chọn'), dk(n >= 0, n, 'đã duyệt')];
  });
  await ca(SK, 'skItems danh_vong {huyen_vu:5} có "Huyền Vũ Môn" và "+5"', () => {
    const s = txtMuc(T.skItems('danh_vong', { huyen_vu: 5 }, {}, null, { id: 'thu' }, {}));
    return [co(s, 'Huyền Vũ Môn'), co(s, '+5')];
  });
  await ca(SK, 'skItems advance_chain {id, buoc} không "[object Object]"', () => {
    const s = txtMuc(T.skItems('advance_chain', { id: 'chain.thu_nghiem', buoc: '3a' }, {}, null, { id: 'thu' }, {}));
    return [khongCo(s, '[object Object]'), khongCo(s, 'undefined'), dk(s.length > 0, s, 'có chữ')];
  });
  await ca(SK, 'skPhanTich + skNoiTom 30 sự kiện đầu không ném lỗi, skNoiTom ra mảng', () => {
    if (!coRun) return bo('không có run');
    const defs = [...T.C().encounters.values()].slice(0, 30);
    let n = 0;
    for (const def of defs) {
      const a = T.skPhanTich(def), c = getC(), run = G.state.run;
      c.enc = { id: def.id, slot: run.viTri, vars: {}, nodeFlags: {} }; c.noi = run.viTri;
      const tom = T.skNoiTom({ ...a, lc: a.lc }, c, 99);
      if (!Array.isArray(tom)) return dk(false, def.id + ' → ' + typeof tom, 'mảng');
      n++;
    }
    return dk(n > 0, n, '> 0 sự kiện đã duyệt');
  });
  let kt = null, ktMs = 0;
  await ca(SK, 'skKiemThoLo chạy xong và còn <= 1 dòng báo (hiện 1 báo nhầm "Bế quan song tu")', async () => {
    if (!coRun) return bo('không có run');
    const a = Date.now(); kt = await T.skKiemThoLo(); ktMs = Date.now() - a;
    return dk(kt.rows.length <= 1, kt.rows.length + ' dòng: ' + kt.gom.slice(0, 3).map((g) => g.loai + '/' + g.chip).join('; '), '<= 1 dòng');
  }, 'chốt số dòng kiểm chữ thô sau khi chạy trong game (có thể = 0 hoặc 1)');
  await ca(SK, 'skKiemThoLo không còn id thô (snake_case) nào', () => kt ? dk(!kt.gom.some((g) => /id thô/.test(g.loai)), kt.gom.filter((g) => /id thô/.test(g.loai)).map((g) => g.chip).slice(0, 8).join(', ') || 'sạch', '0 id thô') : bo('chưa chạy skKiemThoLo'));
  await ca(SK, 'skKiemThoLo chạy < 5000 ms', () => kt ? dk(ktMs < 5000, ktMs + ' ms', '< 5000 ms') : bo('chưa chạy skKiemThoLo'), 'ngưỡng 5 s lấy từ kế hoạch; tab nền có thể chậm hơn');

  // 8.20.1-thu.4: ô tìm của tab tra cứu khớp nguyên cụm, bí cảnh tìm được theo tên nơi, sự kiện không lẫn khớp rời từng từ
  {
    const cho = (ms) => new Promise((r) => setTimeout(r, ms));
    const tim = async (tab, qid, sel, q) => {
      T.UI.moTab(tab);
      let el = null; for (let i = 0; i < 40 && !(el = document.getElementById(qid)); i++) await cho(300);
      if (!el) return null;
      el.value = q; el.dispatchEvent(new Event('input', { bubbles: true })); await cho(900);
      return [...document.querySelectorAll(sel)].map((x) => x.textContent.replace(/s+/g, ' '));
    };
    await ca(SK, 'tab Bí Cảnh: gõ "đoạn tinh phủ" chỉ ra bí cảnh tên Đoạn Tinh Phủ (loại bí cảnh tùy save)', async () => {
      const tat = document.getElementById('tbc-hop'); if (tat && tat.checked) { tat.click(); await cho(500); }
      const a = await tim('tbc', 'tbc-q', '#tbc-ds .vk-t tr', 'đoạn tinh phủ');
      if (!a) return bo('không thấy ô tìm tab Bí Cảnh');
      return dk(a.length >= 1 && a.every((x) => /Đoạn Tinh Phủ/.test(x)), a.map((x) => x.slice(0, 50)), 'mọi dòng là Đoạn Tinh Phủ (không còn nơi khác)');
    });
    await ca(SK, 'tab Sự Kiện: gõ "đoạn tinh phủ" không ra "Tĩnh Thất Hậu Viện", có sự kiện Thử Luyện Tháp', async () => {
      const a = await tim('tce', 'tc-q', '#tc-list > details > summary', 'đoạn tinh phủ');
      if (!a) return bo('không thấy ô tìm tab Sự Kiện');
      return dk(!a.some((x) => /Tĩnh Thất Hậu Viện/.test(x)) && a.length <= 3, a.map((x) => x.slice(0, 40)), 'không có Tĩnh Thất Hậu Viện, <= 3 dòng');
    });
  }

  // ═══ TỰ ĐỘNG ═══
  const AUK = 'Tự động';
  await ca(AUK, 'auGiaiRange {giaiTu:2, giaiDen:4} = [2,4]', () => bang(T.auGiaiRange({ giaiTu: 2, giaiDen: 4 }), [2, 4]));
  await ca(AUK, 'auGiaiRange đảo đầu cuối và kẹp [0,5]', () => [bang(T.auGiaiRange({ giaiTu: 4, giaiDen: 2 }), [2, 4]), bang(T.auGiaiRange({}), [0, 5]), bang(T.auGiaiRange({ giaiTu: -3, giaiDen: 99 }), [0, 5])]);
  await ca(AUK, 'auGiaiOK: nơi ngoài khoảng giai → false, trong khoảng → true', () => {
    if (!coRun) return bo('không có run');
    const c = getC(), sl = T.nearSlots(c, 60).slice(0, 40); let n = 0;
    for (const x of sl) {
      let v = null; try { v = Number(c.world.info(x.slot).capNen); } catch (e) { v = null; }
      if (!Number.isFinite(v)) continue; v = Math.max(0, Math.min(5, Math.floor(v))); n++;
      if (T.auGiaiOK(c, x.slot, { giaiTu: v, giaiDen: v }, null) !== true) return dk(false, x.slot + ' giai ' + v + ' không được nhận', 'true');
      const ngoai = v < 5 ? { giaiTu: v + 1, giaiDen: 5 } : { giaiTu: 0, giaiDen: v - 1 };
      if (T.auGiaiOK(c, x.slot, ngoai, null) !== false) return dk(false, x.slot + ' giai ' + v + ' lọt ngoài ' + JSON.stringify(ngoai), 'false');
    }
    return n ? dk(true) : bo('không nơi nào đọc được capNen');
  });
  await ca(AUK, 'auMucBad: boss ngoài danh sách thường → ["boss"]', () => bang(T.auMucBad({ dich: [{ muc: 'boss' }, { muc: 'thuong' }] }, ['thuong']), ['boss']));
  await ca(AUK, 'auMucBad: lau_la gộp vào thường; muc ép của sự kiện được xét', () => [bang(T.auMucBad({ dich: [{ muc: 'lau_la' }] }, ['thuong']), []), bang(T.auMucBad({ dich: [], muc: 'tinh_anh' }, ['thuong']), ['tinh_anh'])]);
  await ca(AUK, 'auChoiceMuc: lựa chọn không giao chiến → null; có muc → lấy mức cao nhất', () => {
    const def = { id: 'thu' };
    return [
      bang(T.auChoiceMuc(def, { effects: [{ stat: { x: 1 } }] }, {}), null),
      bang(T.auChoiceMuc(def, { effects: [{ combat: 'enemy.thu', muc: 'boss' }] }, {}), 'boss'),
      bang(T.auChoiceMuc(def, { effects: [{ combat: 'enemy.thu', muc: 'thuong' }], success: [{ combat: 'enemy.thu', muc: 'tinh_anh' }] }, {}), 'tinh_anh'),
    ];
  });
  await ca(AUK, 'auChoiceMuc trên mọi lựa chọn thật: null hoặc thuong/tinh_anh/boss, không ném lỗi', () => {
    const defs = [...T.C().encounters.values()]; let n = 0, bad = null;
    for (const def of defs) for (const ch of (def.choices || [])) {
      const m = T.auChoiceMuc(def, ch, {}); n++;
      if (m !== null && ['thuong', 'tinh_anh', 'boss'].indexOf(m) < 0) { bad = def.id + ' → ' + m; break; }
    }
    return bad ? dk(false, bad, 'null | thuong | tinh_anh | boss') : (n ? dk(true) : bo('không thấy lựa chọn nào'));
  });
  await ca(AUK, 'auHuntSpots (cfg mặc định) trả mảng, màu hợp lệ, điểm không tăng dần', () => {
    if (!coRun) return bo('không có run');
    const cfg = JSON.parse(JSON.stringify(T.AU_DEF.san)), r = T.auHuntSpots(getC(), cfg, { bad: new Set() });
    if (!Array.isArray(r)) return dk(false, typeof r, 'mảng');
    const hopLe = { an_toan: 1, ngang_suc: 1, hiem: 1 };
    const sai = r.find((x) => !x.d || !hopLe[x.d.id]);
    if (sai) return dk(false, sai.slot + ' màu ' + (sai.d && sai.d.id), 'an_toan | ngang_suc | hiem');
    for (let i = 1; i < r.length; i++) if (r[i].diem > r[i - 1].diem + 1e-9) return dk(false, 'diem ' + r[i - 1].diem + ' rồi ' + r[i].diem, 'giảm dần');
    return dk(true);
  });
  await ca(AUK, 'tdVatTheoTen("Trúc Cơ Đan") ra item.truc_co_dan; chuỗi rỗng → []', () => {
    const r = T.tdVatTheoTen('Trúc Cơ Đan');
    return [dk(r.some((it) => it.id === 'item.truc_co_dan'), r.slice(0, 3).map((it) => it.id), 'có item.truc_co_dan'), bang(T.tdVatTheoTen(''), [])];
  });
  await ca(AUK, 'tdVatTheoTen bỏ dấu "truc co dan" cũng ra item.truc_co_dan', () => {
    const r = T.tdVatTheoTen('truc co dan');
    return dk(r.some((it) => it.id === 'item.truc_co_dan'), r.slice(0, 3).map((it) => it.id), 'có item.truc_co_dan');
  });
  await ca(AUK, 'tdLoc: tách hàng còn / hết, sắp theo năm đường', () => {
    const shops = [
      { slot: 'a', id: 's1', ten: 'Tiệm A', y: 2, khac: false, mo: true, rows: [{ itemId: 'i1', it: { ten: 'X' }, price: 5, het: false, con: 3 }, { itemId: 'i2', it: { ten: 'Y' }, het: true, hoi: 2 }, { itemId: 'i9', it: { ten: 'Z' }, price: 1, het: false }] },
      { slot: 'b', id: 's2', ten: 'Tiệm B', y: 1, khac: false, mo: true, rows: [{ itemId: 'i1', it: { ten: 'X' }, price: 9, het: false, con: 1 }] },
    ];
    const r = T.tdLoc(shops, new Set(['i1', 'i2']));
    return [bang(r.length, 2), bang(r[0].slot, 'b'), bang(r.het.length, 1), bang(r.het[0].ten, 'Y'), bang(r.khoa, [])];
  });
  await ca(AUK, 'dktCoTheTinh: null / kết thúc / pvp / địch đang ra đòn → false', () => [
    bang(T.dktCoTheTinh(null), false), bang(T.dktCoTheTinh({ ketThuc: true }), false), bang(T.dktCoTheTinh({ pvp: true }), false),
    bang(T.dktCoTheTinh({ daGiaoChien: true, luot: 'dich' }), false), bang(T.dktCoTheTinh({ daGiaoChien: true, luot: 'ta' }), true),
  ]);
  await ca(AUK, 'dktTinh: trận không tính được (kết thúc) → null', () => bang(T.dktTinh({ ketThuc: true }, 5), null));
  await ca(AUK, 'dktOk() là boolean', () => dk(typeof T.dktOk() === 'boolean', T.dktOk(), 'boolean'));
  await ca(AUK, 'dktTinh trên trận thật → tỉ lệ trong [0,1]', () => bo('TODO Opus: cần dựng trận giả an toàn (ta/dich) để gọi dktTinh; chưa có cách dựng không ghi vào game'), 'dktTinh trên trận thật: Opus tìm cách dựng TranState giả trong game rồi thêm ca');

  // ═══ ĐAN / LUYỆN ═══
  const DAN = 'Đan/luyện';
  await ca(DAN, 'bmExpect failPercent 0 → kỳ vọng 1 lần, chi phí giữ nguyên', () => {
    const r = T.bmExpect({ failPercent: 0, essence: 10, stone: 100, years: 2 }, { failEss: 0.5 });
    return [gan(r.tries, 1), gan(r.essence, 10), gan(r.stone, 100), gan(r.years, 2)];
  });
  await ca(DAN, 'bmExpect failPercent 50 → 2 lần; tinh chất 10 + 0,5×10×0,5/0,5 = 15', () => {
    const r = T.bmExpect({ failPercent: 50, essence: 10, stone: 100, years: 2 }, { failEss: 0.5 });
    return [gan(r.tries, 2), gan(r.essence, 15), gan(r.stone, 200), gan(r.years, 4)];
  });
  await ca(DAN, 'bmExpect failPercent 75 → 4 lần', () => gan(T.bmExpect({ failPercent: 75, essence: 1, stone: 1, years: 1 }, { failEss: 0 }).tries, 4));
  await ca(DAN, 'bmLife(nv) = thoNguyenToiDa(nv) − tuổi trên nhân vật hiện tại', () => {
    if (!coRun) return bo('không có run');
    const nv = getC().run.nhanVat; return gan(T.bmLife(nv), K.thoNguyenToiDa(nv) - nv.tuoi);
  });
  await ca(DAN, 'bmLife(null) = Infinity (đường lui)', () => bang(T.bmLife(null), Infinity));
  await ca(DAN, 'thoGain(nv, Duyên Thọ Đan) null hoặc base = 50 (bảng item_dan_duoc.csv), tot >= 0', () => {
    if (!coRun) return bo('không có run');
    const it = T.C().items.get('item.duyen_tho_dan'); if (!it) return bo('không thấy item.duyen_tho_dan');
    const g = T.thoGain(getC().run.nhanVat, it);
    if (g === null) return dk(false, null, 'object có base 50');
    return [bang(g.base, 50), dk(g.tot >= 0 && g.next >= 0 && g.next <= g.base, g, 'tot >= 0, 0 <= next <= base')];
  });
  await ca(DAN, 'thoGain: món không tăng thọ (Trúc Cơ Đan) → null', () => {
    const it = T.C().items.get('item.truc_co_dan'); if (!it) return bo('không thấy item.truc_co_dan');
    return bang(T.thoGain(getC().run.nhanVat, it), null);
  });
  await ca(DAN, 'thoGain: mọi đan có tho_nguyen trong dung → null hoặc base > 0', () => {
    if (!coRun) return bo('không có run');
    const nv = getC().run.nhanVat; let n = 0;
    for (const it of items()) {
      if (!/"tho_nguyen"/.test(JSON.stringify(it.dung || ''))) continue;
      const g = T.thoGain(nv, it); n++;
      if (g !== null && !(g.base > 0 && g.tot >= 0)) return dk(false, it.id + ' ' + JSON.stringify(g), 'base > 0, tot >= 0');
    }
    return n ? dk(true) : bo('không thấy đan tăng thọ');
  });

  // ═══ ĐỘT PHÁ ═══
  const DP = 'Đột phá';
  // nghiệm: L=[{p,ok,draws}], ok = (draws[j] < p) cho j=0 (kiểu A), nên chỉ một cặp (j,f) khớp; ngưỡng t = L[0].draws[0].
  await ca(DP, 'dpNguong trên mảng giả 3 lần (kiểu A, j=0) → t = 0,2, n = 3, j = 0', () => bang(T.dpNguong([
    { p: 0.4, ok: true, draws: [0.2] }, { p: 0.6, ok: true, draws: [0.5] }, { p: 0.5, ok: false, draws: [0.9] },
  ]), { t: 0.2, n: 3, j: 0 }));
  await ca(DP, 'dpNguong < 3 mẫu hoặc mẫu có dist → null', () => [
    bang(T.dpNguong([{ p: 0.4, ok: true, draws: [0.2] }, { p: 0.6, ok: true, draws: [0.5] }]), null),
    bang(T.dpNguong([{ p: 0.4, ok: true, draws: [0.2], dist: 1 }, { p: 0.6, ok: true, draws: [0.5], dist: 1 }, { p: 0.5, ok: false, draws: [0.9], dist: 1 }]), null),
  ]);
  await ca(DP, 'dpNguong mơ hồ (hai cách khớp) → null', () => bang(T.dpNguong([
    { p: 0.3, ok: false, draws: [0.5] }, { p: 0.7, ok: true, draws: [0.5] }, { p: 0.6, ok: true, draws: [0.5] },
  ]), null));
  await ca(DP, 'dpGradeRealms() là mảng không rỗng', () => { const g = T.dpGradeRealms(); return dk(Array.isArray(g) && g.length > 0, g, 'mảng không rỗng'); });
  await ca(DP, 'chuanBiDotPha(ctx, {}) có tiLe trong [0,1]', () => {
    if (!coRun) return bo('không có run');
    const h = K.chuanBiDotPha(getC(), {}); return trong01(h && h.tiLe);
  });
  await ca(DP, 'dpNghich không ném, diem null|số, pp >= 0', () => {
    if (!coRun) return bo('không có run');
    const o = T.dpNghich(getC().run.nhanVat);
    return [dk(o.diem === null || typeof o.diem === 'number', o.diem, 'null | số'), dk(typeof o.pp === 'number' && o.pp >= 0, o.pp, 'số >= 0')];
  });
  await ca(DP, 'dpBaiPhan không ném: null hoặc chet/hoa/tut/hao trong [0,1]', () => {
    if (!coRun) return bo('không có run');
    const c = getC(), h0r = K.chuanBiDotPha(c, { dan: [], thieuDot: 0 }), r = T.dpBaiPhan(h0r, c.run.nhanVat);
    if (r === null) return dk(true);
    return ['chet', 'hoa', 'tut', 'hao'].map((k) => trong01(r[k]));
  });
  await ca(DP, 'dpBaiPhan: h0.len < 1 → null', () => bang(T.dpBaiPhan({ len: 0 }, {}), null));

  // ═══ CHỈ ĐƯỜNG ═══
  const CD = 'Chỉ đường';
  await ca(CD, 'bdTelePlan: đi thẳng < 0,3 năm hoặc không phải số → null', () => {
    if (!coRun) return bo('không có run');
    const c = getC();
    return [bang(T.bdTelePlan(c, 'slot.khong_co', 0.1, 1), null), bang(T.bdTelePlan(c, 'slot.khong_co', NaN, 1), null)];
  });
  await ca(CD, 'bdTelePlan trên các đích thật: null hoặc đúng hình dạng (tot <= 80% đi thẳng, tiết kiệm >= 0,3)', () => {
    if (!coRun) return bo('không có run');
    const c = getC(), cur = c.run.viTri, ds = T.nearSlots(c, 80).filter((x) => x.slot !== cur).slice(0, 12); let n = 0, co2 = 0;
    for (const x of ds) {
      const direct = x.y; if (!(direct >= 0.3)) continue; n++;
      const pl = T.bdTelePlan(c, x.slot, direct, direct);
      if (pl === null) continue; co2++;
      if (!(typeof pl.tot === 'number' && pl.o && pl.tot <= direct * 0.8 + 1e-9 && direct - pl.tot >= 0.3 - 1e-9)) return dk(false, x.slot + ' ' + JSON.stringify({ tot: pl.tot, direct }), 'tot <= 0,8×direct, tiết kiệm >= 0,3');
      if (pl.via && !(pl.via.slot && typeof pl.wS === 'number')) return dk(false, x.slot + ' via thiếu slot/wS', 'via.slot + wS');
    }
    return n ? dk(true, co2 + '/' + n + ' đích có phương án', '') : bo('không đích nào đủ xa (>= 0,3 năm)');
  }, 'chưa có ca số cụ thể (dữ liệu mẫu Trúc Đô thắng tổng 1,91 năm ở sua-sau-kiem-thu5 §3 cần mảng giả của game); Opus bổ sung nếu dựng được');

  // ═══ CUỐI: không ghi vào save ═══
  // ── Gói HTT 2 (thu.50-52): chế độ Gọn, đếm sự kiện lặp, nền tự tắt ──
  await ca(SK, 'Gọn: skNoiTom giữ ít mục hơn và chỉ còn mục hại / chắc chắn / khó thắng / tỉ lệ bại', () => {
    const C = T.C(), c = T.ctx(), gon0 = T.SKC.soi.gon; let tong0 = 0, tong1 = 0, sai = 0, mau = '';
    const tinh = () => { let t = 0; for (const [id, d] of C.encounters) { if (!d.choices) continue; let tom; try { const a = T.skPhanTich(d, {}); c.enc = { id, slot: c.run.viTri, vars: {}, nodeFlags: {} }; c.noi = c.run.viTri; tom = T.skNoiTom(a, c, 99); } catch (e) { continue; } for (const l of tom) for (const p of (l.parts || []).concat(l.kin || [])) { t++; if (T.SKC.soi.gon && !(p.loi < 0 || p.chac || p.key === 'kho_thang' || p.key === 'ti_le_bai')) { sai++; mau = id + ': ' + p.t; } } } return t; };
    try { T.SKC.soi.gon = false; tong0 = tinh(); T.SKC.soi.gon = true; tong1 = tinh(); } finally { T.SKC.soi.gon = gon0; }
    return [dk(tong1 < tong0, { tong0, tong1 }, 'Gọn có ít mục hơn'), dk(sai === 0, mau, 'không còn mục ngoài bốn loại')];
  });
  await ca(SK, 'skGapDem: đếm 1,2,3 theo id; cùng bộ (id, năm, nơi) không đếm thêm; seed khác đặt lại', () => {
    const luu = localStorage.getItem('vkx_sk_gap');
    try {
      localStorage.removeItem('vkx_sk_gap');
      const r = { seed: 'tu-thu-x', nam: 1, viTri: 'a' }, a = T.skGapDem('ev.x', r), b = T.skGapDem('ev.x', r);
      r.nam = 2; const c2 = T.skGapDem('ev.x', r); r.nam = 3; const c3 = T.skGapDem('ev.x', r);
      const y = T.skGapDem('ev.y', r), moi = T.skGapDem('ev.x', { seed: 'tu-thu-y', nam: 1, viTri: 'a' });
      return bang([a, b, c2, c3, y, moi], [1, 1, 2, 3, 1, 1]);
    } finally { if (luu === null) localStorage.removeItem('vkx_sk_gap'); else localStorage.setItem('vkx_sk_gap', luu); }
  });
  await ca(SK, 'Nền lỗi: 3 lỗi liên tiếp chưa tắt, lỗi thứ 4 tự tắt, thành công giữa chừng đặt lại đếm', () => {
    const id = 'skauto', thua = [];   // id có nen: true để chạy cả khi trang ẩn
    let n = 0, loi = true; const f = T.nenBoc(id, () => { n++; if (loi) throw new Error('x'); });
    const chay = () => { try { f(); } catch (e) { /* mong đợi */ } };
    try {
      chay(); chay(); chay(); thua.push(!!T.VKX_TUTAT[id]);
      loi = false; chay(); thua.push(!!T.VKX_TUTAT[id]);   // thành công: đặt lại
      loi = true; chay(); chay(); chay(); thua.push(!!T.VKX_TUTAT[id]); chay(); thua.push(!!T.VKX_TUTAT[id]);
      const m = n; chay(); thua.push(n === m);   // đã tắt: không chạy nữa
      return bang(thua, [false, false, false, true, true]);
    } finally { delete T.VKX_TUTAT[id]; loi = false; chay(); }   // gọi thành công một lần để đặt lại đếm lỗi liên tiếp
  });

  await ca(SK, 'Tìm toàn mod: gõ "linh dien" ra thẻ Linh điền (nhóm Thẻ Trong Mục, tab Kiếm Linh Thạch); gõ "dot pha" vẫn ra mục', () => {
    const a = T.UI.timMod('linh dien'), b = T.UI.timMod('dot pha');
    const the = a.filter((x) => /^Thẻ Trong Mục/.test(x.nhom) && /linh đi/i.test(x.ten) && /Kiếm Linh Thạch/.test(x.ten));
    return [dk(the.length >= 1 && typeof the[0].go === 'function', a.map((x) => x.nhom + ': ' + x.ten).slice(0, 5), 'có thẻ Linh điền ở tab Kiếm Linh Thạch'),
      dk(b.some((x) => /^Mục/.test(x.nhom)), b.length, '"dot pha" vẫn ra mục'),
      dk(Object.keys(T.TIM_THE_GIEO).length >= 40, Object.keys(T.TIM_THE_GIEO).length, 'chỉ mục gieo đủ số tab')];
  });
  const h1 = hash();
  await ca('Chung', 'bộ thử không ghi vào save (băm state trước = sau)', () => bang(h1, h0));

  return { tong, dat, truot, boqua, khu, todo, ms: Date.now() - t0 };
})()
