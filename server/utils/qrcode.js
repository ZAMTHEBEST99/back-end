// server/utils/qrcode.js
const QRCode = require('qrcode');

async function makeQr(text) {
  // Retourne une DataURL (base64) d'un QR code
  return QRCode.toDataURL(text, { margin: 1, scale: 4 });
}

module.exports = { makeQr };
