/**
 * Google Apps Script web app for the portfolio contact form.
 *
 * Setup:
 * 1. Paste this file into a new project at https://script.google.com.
 * 2. Run setupContactInbox once and approve the requested Google permissions.
 * 3. Deploy as a web app, executing as you, with access set to anyone.
 * 4. Set the deployment URL as VITE_CONTACT_ENDPOINT when building the site.
 */

const SPREADSHEET_PROPERTY = 'CONTACT_SPREADSHEET_ID';
const SHEET_NAME = 'Responses';
const HEADERS = ['Timestamp', 'Name', 'Email', 'Message'];

function setupContactInbox() {
  const properties = PropertiesService.getScriptProperties();
  const savedId = properties.getProperty(SPREADSHEET_PROPERTY);

  if (savedId) {
    const existing = SpreadsheetApp.openById(savedId);
    Logger.log('Contact inbox already set up: ' + existing.getUrl());
    return existing.getUrl();
  }

  const spreadsheet = SpreadsheetApp.create('Sudharshan Portfolio — Contact Inbox');
  const sheet = spreadsheet.getSheets()[0];
  sheet.setName(SHEET_NAME);
  sheet.appendRow(HEADERS);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  sheet.setColumnWidth(1, 175);
  sheet.setColumnWidth(2, 190);
  sheet.setColumnWidth(3, 240);
  sheet.setColumnWidth(4, 520);
  properties.setProperty(SPREADSHEET_PROPERTY, spreadsheet.getId());

  Logger.log('Contact inbox created: ' + spreadsheet.getUrl());
  return spreadsheet.getUrl();
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const submission = readSubmission_(e);
    if (!submission.name || !submission.email || !submission.message) {
      throw new Error('Name, email, and message are required.');
    }
    if (submission.name.length > 120 || submission.email.length > 254 || submission.message.length > 10000) {
      throw new Error('One or more fields exceed the allowed length.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submission.email)) {
      throw new Error('A valid email address is required.');
    }

    const spreadsheetId = PropertiesService.getScriptProperties().getProperty(SPREADSHEET_PROPERTY);
    if (!spreadsheetId) {
      throw new Error('Run setupContactInbox once before deploying the web app.');
    }

    const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    const sheet = spreadsheet.getSheetByName(SHEET_NAME);
    if (!sheet) {
      throw new Error('The Responses sheet is missing. Run setupContactInbox again.');
    }

    sheet.appendRow([
      new Date(),
      safeCell_(submission.name),
      safeCell_(submission.email),
      safeCell_(submission.message),
    ]);

    return json_({ success: true });
  } catch (error) {
    console.error(error);
    return json_({ success: false, message: String(error.message || error) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  try {
    const action = e && e.parameter && e.parameter.action;
    if (action !== 'list') {
      return json_({ status: 'Portfolio contact endpoint is active.' });
    }
    const spreadsheetId = PropertiesService.getScriptProperties().getProperty(SPREADSHEET_PROPERTY);
    if (!spreadsheetId) {
      return json_({ status: 'active', messages: [] });
    }
    const sheet = SpreadsheetApp.openById(spreadsheetId).getSheetByName(SHEET_NAME);
    if (!sheet || sheet.getLastRow() <= 1) {
      return json_({ status: 'active', messages: [] });
    }
    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 4).getValues();
    const messages = rows
      .map((r, idx) => ({
        id: 'sheet-' + (idx + 2),
        createdAt: r[0] ? new Date(r[0]).toISOString() : '',
        name: String(r[1] || ''),
        email: String(r[2] || ''),
        message: String(r[3] || ''),
      }))
      .reverse();
    return json_({ status: 'active', messages });
  } catch (error) {
    return json_({ status: 'error', message: String(error.message || error), messages: [] });
  }
}

function readSubmission_(e) {
  const params = (e && e.parameter) || {};
  let data = params;

  if (e && e.postData && e.postData.contents) {
    const contentType = String(e.postData.type || '').toLowerCase();
    if (contentType.indexOf('application/json') !== -1) {
      data = JSON.parse(e.postData.contents);
    }
  }

  return {
    name: String(data.name || '').trim(),
    email: String(data.email || '').trim(),
    message: String(data.message || '').trim(),
  };
}

function safeCell_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
