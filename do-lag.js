// Đo độ chậm từng tab của Tool (cổng kiểm trước khi ra bản, xem cong-cu/cong-kiem.md).
// Chạy NGUYÊN nội dung file này trong trang game (một biểu thức async, trả Promise) khi vkx_dev = '1' và có window.__vkxTest.
// Trang trình duyệt app phải HIỆN (pane ẩn làm số sai): ẩn thì trả { loi } thay vì số sai.
// Mức chuẩn: đặt window.__vkxLagChuan = <nội dung cong-cu/lag-chuan.json> trước khi chạy (không có thì chỉ xét ngưỡng tuyệt đối).
// Đặt window.__vkxLagGhi = true để nhận thêm `chuanMoi` (JSON mới, chép vào lag-chuan.json).
// Mỗi tab đo 2 lần: lần 1 (lạnh: xóa nhớ T.nhoXoa() trước) và lần 2 (ấm). Ghi long task trong lúc vẽ + 1,5 s sau. Số đo = ms từ lúc gọi render() tới hết 2 khung hình sau khi vẽ xong. Chuyển nhóm: bấm nút nhóm, đo tới hết 2 khung hình.
// LẦN MỞ ĐẦU LÀ SỐ THẬT (12/12/2026, dp 495 -> 1013 ms trên máy người chơi lọt qua vì bị gạt là "trang nguội"): `ms1` / `lanDau` là lần 1 của từng tab; > 120 ms là vượt, không được gạt. Nghi pane chậm thì đo đối chứng bản chính thức cùng lúc.
// Đo đúng lần mở đầu: Tải lại trang, đợi Tool nạp, đặt window.__vkxLagTabs = ['dp','akm','atd'] (chỉ đo các tab đó, chỉ lần 1, không chạy tab khác trước nên không có gì được làm ấm) rồi chạy file. Không đặt thì đo mọi tab như cũ.
// `canhBao`: tab nặng chỉ chạy khi save ở đúng trạng thái (vd dp chỉ chạy dpNangHtml khi còn xung kích được; save ở đỉnh thì bỏ qua nhánh đó và số đo hụt). Có canhBao thì số đo chưa đủ tin: đổi save (kim-dan-dvm.vkt) rồi đo lại.
// Vượt ngưỡng = lần 1 > 120 ms, lần 2 > 80 ms (gồm 2 khung hình vẽ), long task > 100 ms, HOẶC lần 2 chậm hơn mức chuẩn > 30% và > 50 ms. Tab vượt kèm `do` = 5 đầu đo nặng nhất (S.doMs). Save lớn mới đáng tin (Hóa Thần kiếp 316).
(async () => {
  const T = window.__vkxTest;
  if (!T || !T.TABS || !T.render) return { loi: 'thiếu window.__vkxTest (bật localStorage.vkx_dev = "1", Tải lại, đợi Tool nạp xong)' };
  if (document.visibilityState !== 'visible') return { loi: 'trang đang ẩn (visibilityState = ' + document.visibilityState + '): đưa pane trình duyệt ra trước rồi chạy lại, số đo lúc ẩn sai' };
  const S = T.S, UI = T.UI, bo = new Set(['hts', 'bl']);   // Hệ Thống (kiểm cập nhật qua mạng) và Báo Lỗi (ghi) không đo
  const khung = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const cho = (ms) => new Promise((r) => setTimeout(r, ms));
  const cu = S.tab, ms = {}, ms1 = {}, nhom = {}, dos = {}, lt = {}, t0 = performance.now();
  const longs = []; let po = null, dpNang = false;
  const chiTab = Array.isArray(window.__vkxLagTabs) && window.__vkxLagTabs.length ? new Set(window.__vkxLagTabs) : null;
  try { po = new PerformanceObserver((l) => { for (const e of l.getEntries()) longs.push({ t: e.startTime, ms: Math.round(e.duration) }); }); po.observe({ entryTypes: ['longtask'] }); } catch (e) { po = null; }
  try {
    for (const [k] of T.TABS) {
      if (bo.has(k) || (chiTab && !chiTab.has(k))) continue;
      let v = 0;
      for (let lan = 0; lan < (chiTab ? 1 : 2); lan++) {
        if (lan === 0 && T.nhoXoa) { try { T.nhoXoa(); } catch (e) { /* bỏ qua */ } }
        if (T.doXoa) { try { T.doXoa(); } catch (e) { /* bỏ qua */ } }
        S.abort = true; S.tab = k; const a = performance.now();
        try { await T.render(); } catch (e) { /* bỏ qua */ }
        await khung(); v = Math.round(performance.now() - a);
        if (lan === 0) ms1[k] = v;
        if (lan === 1 || chiTab || v > 120) { try { dos[k] = Object.entries((T.doMs && T.doMs()) || {}).sort((x, y) => y[1].ms - x[1].ms).slice(0, 5).map(([n, o]) => n + ' ' + Math.round(o.ms) + ' ms x' + o.n); } catch (e) { /* bỏ qua */ } }
        await cho(1500);   // bắt việc lười / nền do tab gây ra
        // 8.24.1-thu.21: phần vẽ sau (vd dp: Muốn đạt tỉ lệ + Cách nâng, tách khỏi khung đầu) chạy trong 1,5 s này: đọc lại đầu đo sau khi chờ, bỏ các đầu 'nen:' (việc nền cộng dồn)
        if (lan === 1 || chiTab || v > 120) { try { if (k === 'dp' && T.doMs && (T.doMs() || {}).dpNangHtml) dpNang = true; dos[k] = Object.entries((T.doMs && T.doMs()) || {}).filter(([n]) => !n.startsWith('nen:')).sort((x, y) => y[1].ms - x[1].ms).slice(0, 5).map(([n, o]) => n + ' ' + Math.round(o.ms) + ' ms x' + o.n); } catch (e) { /* bỏ qua */ } }
        lt[k] = Math.max(lt[k] || 0, ...longs.filter((e) => e.t >= a).map((e) => e.ms), 0);
      }
      ms[k] = v;
    }
    const nut = chiTab ? [] : [...(UI.groups ? UI.groups.querySelectorAll('button') : [])];
    for (const b of nut) {
      const ten = (b.textContent || '').trim().slice(0, 20); if (!ten) continue;
      const a = performance.now(); b.click(); await khung(); nhom[ten] = Math.round(performance.now() - a); await cho(300);
    }
  } finally { if (po) po.disconnect(); S.tab = cu; try { T.render(); } catch (e) { /* bỏ qua */ } }
  const canhBao = [];
  if (ms.dp !== undefined || ms1.dp !== undefined) { const d = dos.dp || []; if (!dpNang && !d.some((x) => x.startsWith('dpNangHtml'))) canhBao.push('dp: không thấy dpNangHtml trong đầu đo (save ở đỉnh / hết xung kích, hoặc chưa phải lần dựng đầy đủ): số dp chưa đo nhánh nặng, đổi save rồi đo lại'); }
  const chuan = (window.__vkxLagChuan && window.__vkxLagChuan.ms) || {}, vuot = [];
  for (const [k, v] of Object.entries(ms)) {
    const c = chuan[k], ten = (T.TABS.find((t) => t[0] === k) || [k, k])[1], them = { lan1: ms1[k], longtask: lt[k] || 0, do: dos[k] || [] };
    if (ms1[k] > 120) vuot.push(Object.assign({ tab: k, ten, ms: v, chuan: c === undefined ? null : c, ly: 'lần 1 (lạnh) > 120 ms' }, them));
    else if (!chiTab && v > 80) vuot.push(Object.assign({ tab: k, ten, ms: v, chuan: c === undefined ? null : c, ly: 'lần 2 > 80 ms' }, them));
    else if (lt[k] > 100) vuot.push(Object.assign({ tab: k, ten, ms: v, chuan: c === undefined ? null : c, ly: 'long task > 100 ms' }, them));
    else if (!chiTab && c !== undefined && v > c * 1.3 && v - c > 50) vuot.push(Object.assign({ tab: k, ten, ms: v, chuan: c, ly: 'chậm hơn chuẩn > 30% và > 50 ms' }, them));
  }
  for (const [k, v] of Object.entries(nhom)) { if (v > 300) vuot.push({ tab: 'nhóm ' + k, ten: k, ms: v, chuan: null, ly: '> 300 ms' }); }
  const cham = Object.entries(ms).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const kq = { ok: vuot.length === 0, lanDau: chiTab ? ms1 : undefined, canhBao, vuot, chamNhat: cham, ms, ms1, longtask: lt, nhom, cua_so: innerWidth + 'x' + innerHeight, tong_ms: Math.round(performance.now() - t0) };
  if (window.__vkxLagGhi) kq.chuanMoi = JSON.stringify({ ghi_chu: 'mức chuẩn độ trễ từng tab (ms); đo bằng cong-cu/do-lag.js', ngay: new Date().toISOString().slice(0, 10), cua_so: kq.cua_so, ms, nhom }, null, 1);
  return kq;
})()
