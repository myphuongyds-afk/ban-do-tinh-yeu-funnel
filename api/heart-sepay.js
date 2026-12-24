// Trạm trung gian nhận webhook SePay cho HEART, rồi chuyển tiếp sang Apps Script bằng GET.
// Lý do: Apps Script trả 302 khi nhận POST, SePay coi 302 là lỗi. GET được Apps Script xử lý ổn định.
// Khóa ?key= do Apps Script kiểm tra. Kết quả của Apps Script được trả lại trong phần phản hồi.
const GAS_URL = 'https://script.google.com/macros/s/AKfycbwhcFZbMSiPocvG18UZAj9uGtMVgC9vyKn6zhM4sJPZkrDOWVPnaJqjToAE27eHFim6dA/exec';

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(200).json({ service: 'HEART webhook relay' });
    return;
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  body = body || {};
  const key = (req.query && req.query.key) || '';
  const params = new URLSearchParams({
    action: 'sepay',
    key: key,
    transferType: String(body.transferType || ''),
    content: String(body.content || ''),
    transferAmount: String(body.transferAmount || 0),
    id: String(body.id || ''),
  });
  try {
    const r = await fetch(GAS_URL + '?' + params.toString(), { method: 'GET', redirect: 'follow' });
    const text = await r.text();
    res.status(200).json({ forwarded: true, gas: text.slice(0, 300) });
  } catch (e) {
    res.status(500).json({ forwarded: false });
  }
};
