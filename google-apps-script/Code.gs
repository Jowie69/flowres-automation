/**
 * @OnlyCurrentDoc
 *
 * jowieflores.tech: lead inbox and instant auto-reply.
 * Lives inside the "Website leads" Google Sheet of jowieflores.freelancer@gmail.com.
 * For every message sent from the website it:
 *   1. adds a row to the sheet,
 *   2. emails Jowie the full message (press Reply to answer the client),
 *   3. emails the client right away to say it arrived.
 * To change the wording, edit reply_() below, then Deploy > Manage deployments > Edit > New version.
 */
var ME = 'jowieflores.freelancer@gmail.com';
var SITE = 'https://www.jowieflores.tech';
var WHATSAPP = 'https://wa.me/639394911140';
var MESSENGER = 'https://m.me/jowieflores.freelancer';
var DAILY_REPLIES = 60; // Gmail allows about 100 recipients a day, so some are kept for lead alerts

function doGet() { return out_({ ok: true }); }

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    var email = String(d.email || '').trim().toLowerCase().slice(0, 120);
    var text = String(d.message || '').trim().slice(0, 3000);
    if (!/^[^\s@<>",;]+@[^\s@<>",;]+\.[a-z]{2,}$/.test(email) || !text || d.website) return out_({ ok: false, error: 'invalid' });
    var name = clean_(d.name), topic = clean_(d.topic), via = clean_(d.via) || 'website', page = String(d.page || '').slice(0, 200);
    var cache = CacheService.getScriptCache(), key = 'm' + hash_(email + text);
    if (cache.get(key)) return out_({ ok: true, repeat: true });
    cache.put(key, '1', 21600);

    var sheet = sheet_();
    var lock = LockService.getScriptLock(); lock.waitLock(8000);
    sheet.appendRow([new Date(), safe_(name), safe_(email), safe_(topic), safe_(text), via, safe_(page), 'New']);
    lock.releaseLock();

    MailApp.sendEmail({
      to: ME, replyTo: email, name: 'jowieflores.tech',
      subject: 'New lead: ' + (name || email) + (topic ? ', ' + topic : ''),
      body: text + '\n\nFrom: ' + (name ? name + ' ' : '') + '<' + email + '>\nSent with: ' + via + '\nPage: ' + page + '\n\nPress Reply to answer them. All leads: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
    });

    var replied = false, day = 'd' + Utilities.formatDate(new Date(), 'Asia/Manila', 'yyyyMMdd'), n = Number(cache.get(day) || 0), once = 'r' + hash_(email);
    if (email !== ME && n < DAILY_REPLIES && !cache.get(once)) { reply_(email, name, topic); cache.put(once, '1', 21600); cache.put(day, String(n + 1), 21600); replied = true; }
    return out_({ ok: true, replied: replied });
  } catch (err) {
    console.error(err);
    return out_({ ok: false, error: 'server' });
  }
}

// The client's own words are never repeated here, so nobody can use this address to send spam to others.
function reply_(email, name, topic) {
  var hour = Number(Utilities.formatDate(new Date(), 'Asia/Manila', 'H')), now = Utilities.formatDate(new Date(), 'Asia/Manila', 'h:mm a');
  var hi = name ? 'Hi ' + name.split(' ')[0] + ',' : 'Hi,';
  var got = 'Thank you for reaching out. I received your message' + (topic ? ' about ' + topic : '') + ' and I will reply in a bit, right here in this email.';
  var night = hour >= 23 || hour < 6 ? 'It is ' + now + ' here in the Philippines, so my answer may come in the morning.' : '';
  var more = 'If you think of anything else, just reply to this email. A link to your website or page, a photo or an example you like all help me give you a better answer.';
  var auto = 'This first note is automatic, so you know your message arrived. The next one is from me.';
  var p = function (t) { return t ? '<p style="margin:0 0 16px">' + t + '</p>' : ''; };
  var b = function (href, t, solid) { return '<a href="' + href + '" style="display:inline-block;margin:0 8px 8px 0;padding:12px 20px;border-radius:99px;font-weight:600;text-decoration:none;' + (solid ? 'background:#0f3a46;color:#ffffff' : 'background:#e6eff1;color:#0f3a46') + '">' + t + '</a>'; };
  MailApp.sendEmail({
    to: email, replyTo: ME, name: 'Jowie Flores', subject: 'I got your message, ' + (name ? name.split(' ')[0] : 'and I will reply soon'),
    body: [hi, got, night, more, 'In a hurry? WhatsApp: ' + WHATSAPP + '  Messenger: ' + MESSENGER, 'Jowie Flores\n' + SITE, auto].filter(String).join('\n\n'),
    htmlBody: '<div style="background:#f3f7f8;padding:28px 14px"><div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:18px;padding:30px 28px;font:16px/1.6 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#12232a">'
      + p(hi) + p(got) + p(night) + p(more) + p('In a hurry? I am quick on these too:') + '<div style="margin:0 0 20px">' + b(WHATSAPP, 'WhatsApp', true) + b(MESSENGER, 'Messenger') + '</div>'
      + '<p style="margin:0"><strong>Jowie Flores</strong><br><a href="' + SITE + '" style="color:#17697c">jowieflores.tech</a></p>'
      + '<p style="margin:22px 0 0;padding-top:16px;border-top:1px solid #dfe8ea;font-size:13px;color:#5b6d74">' + auto + '</p></div></div>'
  });
}

function sheet_() {
  var s = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (s.getLastRow() === 0) { s.appendRow(['Received', 'Name', 'Email', 'Topic', 'Message', 'Sent with', 'Page', 'Status']); s.getRange('A1:H1').setFontWeight('bold'); s.setFrozenRows(1); }
  return s;
}
function clean_(v) { return String(v || '').replace(/https?:|www\.|[.<>"\\\/@:;=(){}\[\]\r\n]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60); }
function safe_(v) { v = String(v || ''); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function hash_(v) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, v)).slice(0, 32); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// Run this once from the editor to test: it emails you a sample auto-reply.
function test() { reply_(ME, 'Jowie', 'a website'); }
