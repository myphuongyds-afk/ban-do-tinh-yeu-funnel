// Trạm trung gian nhận webhook SePay cho HEART, rồi chuyển tiếp sang Apps Script.
// Lý do: Apps Script trả 302 khi nhận POST, SePay coi 302 là lỗi nên không gửi được.
// Hàm này luôn trả 200 cho SePay sau khi đã chuyển tiếp. Khóa ?key= do Apps Script kiểm tra.
const GAS_URL = 'https://script.google.com/macros/s/AKfycbynTO1DjkO_VBwgnXUFVwVRxmJqXWO_MWKylSxXYLTdwxNoEy3boMt-8EwLDCtUOsjSXg/exec';

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(200).json({ service: 'HEART webhook relay' });
    return;
  }
  const key = (req.query && req.query.key) || '';
  const payload = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  try {
    const r = await fetch(GAS_URL + '?key=' + encodeURIComponent(key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      redirect: 'follow',
    });
    await r.text();
    res.status(200).json({ forwarded: true });
  } catch (e) {
    res.status(500).json({ forwarded: false });
  }
};
