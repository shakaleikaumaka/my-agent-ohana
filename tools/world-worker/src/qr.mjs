// SPDX-License-Identifier: GPL-3.0-or-later · a tiny QR-as-SVG for World connector URLs, so the page shows no third-party image.
// DRAFT: at deploy time vendor a small, audited QR encoder (e.g. the GPL-compatible `qrcode-generator` already used by the old booth:
// /vendor/qrcode.min.js on myagentohana.com) and call it here. Until then this returns an honest placeholder SVG with the URL as text.
export function qrSvg(uri) {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 232 232" width="232" height="232"><rect width="232" height="232" fill="#fff"/><text x="116" y="110" font-family="system-ui" font-size="11" text-anchor="middle" fill="#070a1f">QR encoder not vendored yet</text><text x="116" y="128" font-family="system-ui" font-size="8" text-anchor="middle" fill="#555">${esc(uri).slice(0, 48)}…</text></svg>`;
}
