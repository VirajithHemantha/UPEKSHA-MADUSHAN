// Upeksha & Madushan wedding: RSVP + Wishes -> Google Sheet
// Paste this into: Google Sheet > Extensions > Apps Script, then Deploy > New deployment > Web app.

var SPREADSHEET_ID = '1LhWDy0HO13DcSBvbd6wbVaVqx6osHAagQ5bYpMhcpqk';
var TIMEZONE = 'Asia/Colombo';

var SHEETS = {
  rsvp: { name: 'RSVP', headers: ['Submitted At', 'Guest Name', 'Attending'] },
  wish: { name: 'Wishes', headers: ['Submitted At', 'Guest Name', 'Wish'] },
};

function doGet() {
  return ContentService.createTextOutput('Upeksha & Madushan RSVP script is running.')
    .setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000); // avoid two guests writing to the same row at once
  try {
    var body = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var data = JSON.parse(body);
    var type = String(data.formType || '').toLowerCase();
    var config = SHEETS[type];
    if (!config) throw new Error('Invalid formType. Expected "rsvp" or "wish".');

    var sheet = getSheet_(config);
    var time = Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
    var name = clean_(data.name, 100);

    if (type === 'rsvp') {
      var attending = String(data.attending || '').toLowerCase() === 'yes' ? 'Yes' : 'No';
      sheet.appendRow([time, name, attending]);
    } else {
      sheet.appendRow([time, name, clean_(data.message, 1000)]);
    }

    return json_({ success: true });
  } catch (err) {
    return json_({ success: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function getSheet_(config) {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(config.name) || ss.insertSheet(config.name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(config.headers);
    sheet.getRange(1, 1, 1, config.headers.length).setFontWeight('bold').setBackground('#6E2140').setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Trim, cap length, and stop text starting with = + - @ being run as a spreadsheet formula.
function clean_(value, max) {
  var s = String(value || '').trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Optional: run this once from the Apps Script editor to test the connection.
function testWrite() {
  doPost({ postData: { contents: JSON.stringify({ formType: 'rsvp', name: 'Test Guest', attending: 'yes' }) } });
  doPost({ postData: { contents: JSON.stringify({ formType: 'wish', name: 'Test Guest', message: 'Congratulations!' }) } });
}
