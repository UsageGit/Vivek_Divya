/**
 * ============================================================
 *  FREE GOOGLE SHEETS RSVP RECEIVER (Google Apps Script)
 * ============================================================
 *  1. Open your "Vivek & Divya — Wedding RSVPs" Google Sheet.
 *  2. Click Extensions → Apps Script.
 *  3. Delete any code there, paste everything below, and click Save.
 *  4. Click Deploy → New deployment → Select type: Web app.
 *     - Execute as: Me
 *     - Who has access: Anyone
 *  5. Click Deploy, authorize once, and copy the Web app URL.
 *  6. Paste that URL into `rsvpWebhookUrl` in config.js and push to GitHub!
 */

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    data.timestamp || new Date().toISOString(),
    data.fullName || "",
    data.phone || "",
    data.attending || "",
    data.guests || 0,
    data.message || "",
  ]);
  return ContentService.createTextOutput(
    JSON.stringify({ status: "ok" })
  ).setMimeType(ContentService.MimeType.JSON);
}
