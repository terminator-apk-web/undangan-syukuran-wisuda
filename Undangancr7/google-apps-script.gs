/**
 * OPSIONAL: GOOGLE APPS SCRIPT UNTUK SINKRONISASI ONLINE DAFTAR HADIR ADMIN
 *
 * Cara pasang:
 * 1. Buka Google Sheets baru, beri nama sheet pertama: "RSVP"
 * 2. Buat header di baris 1: id | name | status | createdAt
 * 3. Klik Extensions > Apps Script, tempel kode ini.
 * 4. Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * 5. Salin Web App URL lalu tempel ke `syncApiUrl` di config.js sebelum push ke GitHub.
 */

const SHEET_NAME = "RSVP";

function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) {
    return jsonResponse([]);
  }

  const headers = values[0];
  const rows = values.slice(1).map((row) => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  });

  return jsonResponse(rows.reverse());
}

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const data = JSON.parse(e.postData.contents);

  if (data.action === "delete" && data.id) {
    const values = sheet.getDataRange().getValues();
    for (let i = values.length - 1; i >= 1; i--) {
      if (String(values[i][0]) === String(data.id)) {
        sheet.deleteRow(i + 1);
        break;
      }
    }
    return jsonResponse({ ok: true, deleted: data.id });
  }

  if (data.action === "clear") {
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.deleteRows(2, lastRow - 1);
    }
    return jsonResponse({ ok: true, cleared: true });
  }

  sheet.appendRow([
    data.id || "rsvp-" + Date.now(),
    data.name || "",
    data.status || "hadir",
    data.createdAt || new Date().toISOString()
  ]);

  return jsonResponse({ ok: true });
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
