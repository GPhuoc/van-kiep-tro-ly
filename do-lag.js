// Đo độ chậm từng tab của Tool (cổng kiểm trước khi ra bản, xem cong-cu/cong-kiem.md).
// Chạy NGUYÊN nội dung file này trong trang game (một biểu thức async, trả Promise) khi vkx_dev = '1' và có window.__vkxTest.
// Trang trình duyệt app phải HIỆN (pane ẩn làm số sai): ẩn thì trả { loi } thay vì số sai.
// Mức chuẩn: đặt window.__vkxLagChuan = <nội dung cong-cu/lag-chuan.json> trước khi chạy (không có thì chỉ xét ngưỡng tuyệt đối).
// Đặt window.__vkxLagGhi = true để nhận thêm `chuanMoi` (JSON mới, chép vào lag-chuan.json).
// Mỗi tab đo 2 lần, lấy lần 2 (lần 1 còn nạp lõi). Số đo = ms từ lúc gọi render() tới hết 2 khung hình sau khi vẽ xong. Chuyển nhóm: bấm nút nhóm, đo tới hết 2 khung hình.
// Vượt ngưỡng = > 300 ms tuyệt đối, HOẶC chậm hơn mức chuẩn > 30% và > 50 ms.
(async () => {
  const T = window.__vkxTest;
  if (!T || !T.TABS || !T.render) return { loi: 'thiếu window.__vkxTest (bật localStorage.vkx_dev = "1", Tải lại, đợi Tool nạp xong)' };
  if (document.visibilityState !== 'visible') return { loi: 'trang đang ẩn (visibilityState = ' + document.visibilityState + '): đưa pane trình duyệt ra trước rồi chạy lại, số đo lúc ẩn sai' };
  const S = T.S, UI = T.UI, bo = new Set(['hts', 'bl']);   // Hệ Thống (kiểm cập nhật qua mạng) và Báo Lỗi (ghi) không đo
  const khung = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const cho = (ms) => new Promise((r) => setTimeout(r, ms));
  const cu = S.tab, ms = {}, nhom = {}, t0 = performance.now();
  try {
    for (const [k] of T.TABS) {
      if (bo.has(k)) continue;
      let v = 0;
      for (let lan = 0; lan < 2; lan++) {
        S.abort = true; S.tab = k; const a = performance.now();
        try { await T.render(); } catch (e) { /* bỏ qua */ }
        await khung(); v = Math.round(performance.now() - a);
        await cho(150);
      }
      ms[k] = v;
    }
    const nut = [...(UI.groups ? UI.groups.querySelectorAll('button') : [])];
    for (const b of nut) {
      const ten = (b.textContent || '').trim().slice(0, 20); if (!ten) continue;
      const a = performance.now(); b.click(); await khung(); nhom[ten] = Math.round(performance.now() - a); await cho(300);
    }
  } finally { S.tab = cu; try { T.render(); } catch (e) { /* bỏ qua */ } }
  const chuan = (window.__vkxLagChuan && window.__vkxLagChuan.ms) || {}, vuot = [];
  for (const [k, v] of Object.entries(Object.assign({}, ms))) {
    const c = chuan[k], ten = (T.TABS.find((t) => t[0] === k) || [k, k])[1];
    if (v > 300) vuot.push({ tab: k, ten, ms: v, chuan: c === undefined ? null : c, ly: '> 300 ms' });
    else if (c !== undefined && v > c * 1.3 && v - c > 50) vuot.push({ tab: k, ten, ms: v, chuan: c, ly: 'chậm hơn chuẩn > 30% và > 50 ms' });
  }
  for (const [k, v] of Object.entries(nhom)) { if (v > 300) vuot.push({ tab: 'nhóm ' + k, ten: k, ms: v, chuan: null, ly: '> 300 ms' }); }
  const cham = Object.entries(ms).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const kq = { ok: vuot.length === 0, vuot, chamNhat: cham, ms, nhom, cua_so: innerWidth + 'x' + innerHeight, tong_ms: Math.round(performance.now() - t0) };
  if (window.__vkxLagGhi) kq.chuanMoi = JSON.stringify({ ghi_chu: 'mức chuẩn độ trễ từng tab (ms); đo bằng cong-cu/do-lag.js', ngay: new Date().toISOString().slice(0, 10), cua_so: kq.cua_so, ms, nhom }, null, 1);
  return kq;
})()
