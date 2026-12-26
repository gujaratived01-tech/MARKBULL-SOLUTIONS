// ============================================================
// MARKBULL NFC -> Google Sheets Auto-Sync Script
// ============================================================
// 1. Open Google Sheets -> create a new sheet
// 2. Click Extensions -> Apps Script
// 3. Delete existing code, paste this entire file, and Save
// 4. Click Deploy -> New deployment -> Web app
//    - Execute as: Me
//    - Who has access: Anyone
// 5. Copy the Web App URL and paste it into config.js -> GOOGLE_SHEET_WEBHOOK_URL
// ============================================================

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var headers = ['Card ID', 'Type', 'Status', 'Business Name', 'Owner Name', 'Owner Phone', 'Scans', 'Created Date', 'Updated Date', 'Card URL'];

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }

  var data = JSON.parse(e.postData.contents || '{}');
  var rows = Array.isArray(data.cards) ? data.cards : [data];

  var existing = sheet.getDataRange().getValues();
  var rowMap = {};
  for (var i = 1; i < existing.length; i++) {
    rowMap[String(existing[i][0])] = i + 1;
  }

  rows.forEach(function (c) {
    if (!c || !c.id) return;
    var rowVals = [
      c.id,
      (c.card_type || 'nfc').toUpperCase(),
      c.status || 'unconfigured',
      c.business_name || '',
      c.owner_name || '',
      c.owner_phone || '',
      c.scan_count || 0,
      c.created_at || new Date().toISOString(),
      c.updated_at || new Date().toISOString(),
      c.card_url || ''
    ];
    if (rowMap[String(c.id)]) {
      sheet.getRange(rowMap[String(c.id)], 1, 1, headers.length).setValues([rowVals]);
    } else {
      sheet.appendRow(rowVals);
    }
  });

  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
