/**
 * Sils app backend (Google Apps Script, bound to a Google Sheet)
 *
 * 1. In the Sheet: Extensions > Apps Script. Paste this whole file over Code.gs. Save.
 * 2. Pick "setup" in the function menu and click Run (approve the permissions, including Google Drive,
 *    which stores practice voice memos and selfies). This creates the tabs, gives each Trium member a PIN
 *    in the hidden "Admins" tab, and makes a group code in the hidden "Secrets" tab.
 * 3. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone. Deploy.
 * 4. Copy the Web app URL (ends in /exec) into API_URL at the top of index.html.
 *
 * After editing this file later: Deploy > Manage deployments > pencil > Version: New version > Deploy.
 */

const SEED = {"Settings": {"headers": ["Setting", "Value"], "rows": [["Group name", "The Virginia Sil'hooettes"], ["Short name", "Sils"], ["Music director", "Marlee"], ["Business manager", "Meera"], ["Files folder link", ""], ["Feedback intro", "Say what's working and what isn't. Your name is never attached, and only the date is saved."], ["Semester start", "2027-01-15"], ["Free tardies", "1"], ["Fine: rehearsal tardy", "3"], ["Fine: gig tardy", "5"], ["Fine: no-show multiplier", "2"], ["Fine: wrong attire", "5"]], "note": "Edit the values in column B. 'Files folder link' must start with https://. Fines only count attendance on or after 'Semester start'."}, "Admins": {"headers": ["Name", "PIN"], "rows": [["Kate", ""], ["Marlee", ""], ["Meera", ""]], "note": "Board members who can use the Board tools. setup() gives each a random 6-digit PIN; change them any time. This tab is hidden and is never sent to the app."}, "Members": {"headers": ["Name", "Year", "Role", "Lowest note", "Phone", "Email", "UVA address", "Allergies", "Birthday"], "rows": [["Rachel", "4th year", "", "C3", "", "", "", "", ""], ["Catherine", "4th year", "", "C#3", "", "", "", "", ""], ["Alana", "4th year", "", "D#3", "", "", "", "", ""], ["Ava", "4th year", "", "F3", "", "", "", "", ""], ["Maggie", "4th year", "", "D#3", "", "", "", "", ""], ["Kate", "3rd year", "President", "F3", "", "", "", "", ""], ["Natalie", "3rd year", "", "C#3", "", "", "", "", ""], ["Adriana", "3rd year", "", "F3", "", "", "", "", ""], ["Meera", "2nd year", "Business manager", "D#3", "", "", "", "", ""], ["Marlee", "2nd year", "Music director", "E3", "", "", "", "", ""], ["Tina", "New member", "", "", "", "", "", "", ""], ["Seese", "New member", "", "", "", "", "", "", ""], ["Aviva", "New member", "", "", "", "", "", "", ""], ["Gray", "New member", "", "", "", "", "", "", ""], ["Bea", "New member", "", "", "", "", "", "", ""], ["Ella", "New member", "", "", "", "", "", "", ""], ["Caroline", "New member", "", "", "", "", "", "", ""]], "note": "One row per member. Names must match the names used in Songs. Role = exec position (President, Music director, Publicity, Homer Mom...). Members can fill in their own contact details from the app. Birthday like 3/14."}, "Songs": {"headers": ["Song", "Artist", "Act", "Solo", "Perc", "Voice 1", "Voice 2", "Voice 3", "Voice 4", "Bass", "Notes", "ID"], "rows": [["Harvest Moon", "Melt", "Act 1", "Rachel", "Adriana", "Kate, Marlee", "Ava, Meera", "Maggie, Alana, Molly", "Natalie, Elliott", "Catherine, Caitlin", "", "g01"], ["Sweet Dreams", "Beyoncé", "Act 1", "Alana | Ava", "Adriana", "Kate, Meera", "Caitlin, Marlee", "Molly, Maggie", "Catherine, Natalie", "Elliott, Rachel", "", "g02"], ["Nobody's Soldier", "Hozier", "Act 2", "Elliott", "Catherine", "Marlee, Molly", "Kate, Ava", "Meera, Adriana", "Alana, Maggie", "Natalie, Rachel, Caitlin", "Caitlin on low bass", "g03"], ["Feather", "Sabrina Carpenter", "Act 1", "Maggie", "Alana", "Caitlin, Meera", "Molly | Catherine", "Kate, Ava, Marlee", "Elliott, Adriana", "Rachel, Natalie", "", "g04"], ["Mirrors", "Justin Timberlake", "Act 2", "Adriana", "Alana", "Caitlin | Molly", "Ava, Kate", "Elliott, Maggie, Meera", "Catherine, Marlee", "Rachel, Natalie", "", "g05"], ["Oh My God", "Adele", "Act 2", "Catherine", "Caitlin", "Molly | Adriana", "Kate | Natalie", "Alana, Ava, Marlee", "Rachel, Meera", "Maggie | Elliott", "", "g06"], ["Man! I Feel Like a Woman", "Shania Twain", "Act 1", "Natalie", "Alana", "Marlee, Caitlin", "Ava, Molly", "Maggie, Kate, Adriana", "Meera, Rachel", "Catherine, Elliott", "", "g07"], ["Ain't It Fun", "Paramore", "Act 2", "Molly", "Catherine", "Ava, Marlee", "Adriana, Kate", "Maggie, Meera", "Elliott, Alana, Natalie", "Caitlin, Rachel", "", "g08"], ["Why Is She Still Here?", "Reneé Rapp", "Act 1", "Marlee", "Alana", "Catherine, Ava", "Meera, Maggie", "Kate, Caitlin, Natalie", "Rachel, Adriana", "Elliott, Molly", "", "g09"], ["Gravity", "Sara Bareilles", "Act 2", "Caitlin", "Elliott", "Molly, Catherine", "Marlee, Ava", "Kate, Meera, Alana", "Maggie, Adriana, Natalie", "Rachel, Elliott", "", "g10"], ["One Direction Medley", "One Direction", "Act 2", "", "Alana", "Kate, Ava", "Caitlin, Marlee", "Meera, Adriana, Elliott", "Natalie, Molly, Maggie", "Catherine, Rachel", "Solos rotate", "g11"]], "note": "In Solo/Perc/part columns: separate names with commas when ANY ONE of them covers it. Use | for a split part (or a duet) where EACH side needs someone, e.g. 'Molly | Adriana'."}, "Events": {"headers": ["Title", "Type", "Date", "End date", "Start", "End", "Location", "Attire", "Songs", "Notes", "Created", "ID"], "rows": [["Wednesday Rehearsal", "Rehearsal", "2027-01-20", "", "7:00 PM", "10:00 PM", "", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e01"], ["Sunday Rehearsal", "Rehearsal", "2027-01-24", "", "5:45 PM", "8:45 PM", "Old Cab B113", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e02"], ["Wednesday Rehearsal", "Rehearsal", "2027-01-27", "", "7:00 PM", "10:00 PM", "", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e03"], ["Cherry Tree and Spring Retreat", "Travel", "2027-02-05", "2027-02-07", "All day", "", "", "Casual", "", "", "", "e04"], ["Sunday Rehearsal – First Reh with Homers", "Rehearsal", "2027-02-07", "", "5:45 PM", "8:45 PM", "Old Cab B113", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e05"], ["Wednesday Rehearsal", "Rehearsal", "2027-02-10", "", "7:00 PM", "10:00 PM", "", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e06"], ["Sunday Rehearsal", "Rehearsal", "2027-02-14", "", "10:00 AM", "1:00 PM", "Old Cab B113", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e07"], ["Wednesday Rehearsal", "Rehearsal", "2027-02-17", "", "7:00 PM", "10:00 PM", "", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e08"], ["Women's Basketball National Anthem", "Gig", "2027-02-18", "", "6:00 PM", "", "JPJ", "", "National Anthem", "", "", "e09"], ["Women Against Violence Concert", "Gig", "2027-02-20", "", "TBD", "", "University Chapel", "Conservative", "1–2 songs", "", "", "e10"], ["Sunday Rehearsal", "Rehearsal", "2027-02-21", "", "5:45 PM", "8:45 PM", "Old Cab B113", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e11"], ["Wednesday Rehearsal", "Rehearsal", "2027-02-24", "", "7:00 PM", "10:00 PM", "", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e12"], ["Sunday Rehearsal", "Rehearsal", "2027-02-28", "", "5:45 PM", "8:45 PM", "Old Cab B113", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e13"], ["Wednesday Rehearsal", "Rehearsal", "2027-03-03", "", "7:00 PM", "10:00 PM", "", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e14"], ["Sunday Rehearsal", "Rehearsal", "2027-03-14", "", "5:45 PM", "8:45 PM", "Old Cab B113", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e15"], ["Wednesday Rehearsal", "Rehearsal", "2027-03-17", "", "7:00 PM", "10:00 PM", "", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e16"], ["Sunday Rehearsal", "Rehearsal", "2027-03-21", "", "5:45 PM", "8:45 PM", "Old Cab B113", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e17"], ["Wednesday Rehearsal", "Rehearsal", "2027-03-24", "", "7:00 PM", "10:00 PM", "", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e18"], ["Kesem Camp Charity Gig", "Gig", "2027-03-27", "", "TBD", "", "Dome Room", "", "", "", "", "e19"], ["Sunday Rehearsal", "Rehearsal", "2027-03-28", "", "5:45 PM", "8:45 PM", "Old Cab B113", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e20"], ["Wednesday Rehearsal", "Rehearsal", "2027-03-31", "", "7:00 PM", "10:00 PM", "", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e21"], ["Sunday Rehearsal", "Rehearsal", "2027-04-04", "", "5:45 PM", "8:45 PM", "Old Cab B113", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e22"], ["Wednesday Rehearsal", "Rehearsal", "2027-04-07", "", "7:00 PM", "10:00 PM", "", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e23"], ["Sunday Rehearsal", "Rehearsal", "2027-04-11", "", "5:45 PM", "8:45 PM", "Old Cab B113", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e24"], ["Wednesday Rehearsal", "Rehearsal", "2027-04-14", "", "7:00 PM", "10:00 PM", "", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e25"], ["Sunday Rehearsal", "Rehearsal", "2027-04-18", "", "5:45 PM", "8:45 PM", "Old Cab B113", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e26"], ["Wednesday Rehearsal", "Rehearsal", "2027-04-21", "", "7:00 PM", "10:00 PM", "", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e27"], ["Sunday Rehearsal", "Rehearsal", "2027-04-25", "", "5:45 PM", "8:45 PM", "Old Cab B113", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e28"], ["Wednesday Rehearsal", "Rehearsal", "2027-04-28", "", "7:00 PM", "10:00 PM", "", "", "", "Bring a charged laptop; come with dinner already eaten.", "", "e29"], ["Beach Week", "Social", "2027-05-17", "2027-05-21", "All day", "", "TBD", "Casual", "", "Have a good summer!!", "", "e30"]], "note": "Type: Rehearsal, Gig, Travel, Social or Other. Dates as 2027-01-20 or 1/20/2027. Times like 7:00 PM. Leave ID blank on new rows; the app fills it in. Don't change an ID once people have responded."}, "Attire": {"headers": ["Look", "When", "Wear", "Avoid", "Notes", "ID"], "rows": [["Conservative", "Formal concerts, chapel and charity events", "All black: dress, skirt or pants with a black top; black closed-toe shoes; simple jewelry", "Logos, bright colors, sneakers", "Starter text: edit from Trium > Group setup", "a01"], ["Casual", "Retreats, socials, travel", "Whatever's comfortable", "", "Starter text: edit from Trium > Group setup", "a02"]], "note": "The Look name is what you type in the Events 'Attire' column."}, "Agenda": {"headers": ["Date", "Order", "Minutes", "Item", "Who", "Notes"], "rows": [["2027-01-20", "1", "15", "Warm-ups", "Marlee", "Sample agenda: replace in the Agenda tab"], ["2027-01-20", "2", "10", "Welcome back + spring calendar", "Meera", ""], ["2027-01-20", "3", "45", "Harvest Moon: notes and blend", "", ""], ["2027-01-20", "4", "10", "Break", "", ""], ["2027-01-20", "5", "45", "Sweet Dreams: run with solos", "", ""], ["2027-01-20", "6", "50", "Mirrors: split Voice 1 work", "", ""], ["2027-01-20", "7", "5", "Wrap-up", "", ""]], "note": "Rows with the same Date make that rehearsal's agenda. The app shows the next rehearsal's and works out clock times from Minutes."}, "Solos": {"headers": ["Song", "Artist", "Audition date", "Time", "Location", "Sign-up by", "Prepare", "Status", "Notes", "YouTube", "Looking for", "Lyrics", "ID"], "rows": [["Example song", "Example artist", "2027-01-31", "5:00 PM", "Old Cab B113", "2027-01-27", "Verse + chorus, about 60 seconds. We'll give your starting pitch.", "Example", "Replace or delete this example (from the app: Trium > Solo auditions).", "", "Sample: a warm, conversational verse that builds into a belted chorus. Show me your phrasing on the second verse.", "(Paste the audition section's lyrics here)", "s01"]], "note": "Status Open shows a sign-up button. Closed hides it. Easiest to edit from the app: Trium > Solo auditions."}, "Secrets": {"headers": ["Setting", "Value"], "rows": [["Member code", ""]], "note": "Hidden. The group code everyone types once to open the app. setup() makes one; change it any time (everyone will be asked for the new one)."}, "Tasks": {"headers": ["For", "Title", "Details", "Due", "Status", "Created by", "Created", "Done by", "ID"], "rows": [["All exec", "Send spring concert ideas to the Trium", "Sample reminder: replace or delete from Trium > Exec tasks.", "2027-01-25", "Open", "Kate", "", "", "t01"]], "note": "Exec tasks and reminders. Easiest to manage from the app: Trium > Exec tasks. For = a member's name or 'All exec'."}, "CheckIns": {"headers": ["Date", "Member", "Mood", "Note"], "rows": [], "note": "How-are-you check-ins. Mood 1 = very sad ... 5 = very happy. Member is blank when sent anonymously. Only Trium sees these."}, "Practice": {"headers": ["Submitted", "Member", "Type", "Song", "Note", "File", "File ID"], "rows": [], "note": "Proof of practice. Files are saved in the 'Sils practice proof' Drive folder. Only Trium sees these in the app."}, "Availability": {"headers": ["Member", "Event ID", "Event", "Status", "Note", "Updated", "Excused", "Was"], "rows": [], "note": "Filled in by the app. One row per member per event. Notes are only shown to the board. Excused is set by the board. Was = Yes means they changed from Yes."}, "Attendance": {"headers": ["Event ID", "Event", "Date", "Type", "Member", "Status", "Excused", "Attire issue", "Note", "Marked by", "Updated"], "rows": [], "note": "Filled in from Board > Attendance. Never shown to members."}, "Payments": {"headers": ["Member", "Amount", "Date", "Note", "Recorded by"], "rows": [], "note": "Fine payments recorded from Board > Fines. Never shown to members."}, "SoloSignups": {"headers": ["Submitted", "Name", "Song", "Note"], "rows": [], "note": "Filled in by the app."}, "Feedback": {"headers": ["Date", "Topic", "For", "Message"], "rows": [], "note": "Filled in by the app. No names or times are saved. Only signed-in Trium can read it in the app."}};

// Tabs members can read (after entering the group code). Availability is sent without reasons.
// Admins, Secrets, Attendance, Payments, Feedback, CheckIns and Practice only go to signed-in Trium.
const MEMBER_TABS = ['Settings', 'Members', 'Songs', 'Events', 'Attire', 'Agenda', 'Solos', 'SoloSignups', 'Tasks'];
const TRIUM_ACTIONS = ['login', 'adminData', 'saveEvent', 'deleteEvent', 'saveAgenda', 'excuse', 'attendance', 'payment', 'saveSolo', 'deleteSolo', 'saveTask', 'deleteTask',
  'saveMember', 'deleteMember', 'saveSong', 'deleteSong', 'saveLook', 'deleteLook', 'saveSettings', 'setCode', 'setPin', 'addAdmin', 'removeAdmin'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SEED).forEach(function (name) {
    const t = SEED[name];
    let sh = ss.getSheetByName(name);
    if (sh && sh.getLastRow() > 1) return; // never overwrite a tab that already has data
    if (!sh) sh = ss.insertSheet(name);
    sh.clear();
    sh.getRange(1, 1, 1000, t.headers.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, t.headers.length).setValues([t.headers])
      .setFontWeight('bold').setBackground('#111111').setFontColor('#d9dce1');
    let rows = t.rows;
    if (name === 'Secrets') rows = rows.map(function (r) { return [r[0], r[1] || code_()]; });
    if (name === 'Admins') rows = rows.map(function (r) { return [r[0], r[1] || String(100000 + Math.floor(Math.random() * 900000))]; });
    if (rows.length) sh.getRange(2, 1, rows.length, t.headers.length).setValues(rows);
    sh.setFrozenRows(1);
    if (t.note) sh.getRange(1, 1).setNote(t.note);
    sh.autoResizeColumns(1, t.headers.length);
    if (name === 'Admins' || name === 'Secrets') sh.hideSheet();
  });
  ['Sheet1', 'Sheet 1'].forEach(function (n) {
    const s = ss.getSheetByName(n);
    if (s && ss.getSheets().length > 1 && s.getLastRow() === 0) ss.deleteSheet(s);
  });
}

function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!codeOk_(ss, e && e.parameter && e.parameter.code)) return json_({ ok: false, error: 'code' });
  ensureIds_(ss, 'Events', 'e'); ensureIds_(ss, 'Solos', 's'); ensureIds_(ss, 'Tasks', 't');
  ensureIds_(ss, 'Songs', 'g'); ensureIds_(ss, 'Attire', 'a');
  const out = { ok: true, updated: new Date().toISOString() };
  MEMBER_TABS.forEach(function (n) { out[n.toLowerCase()] = readTab_(ss, n); });
  out.availability = readTab_(ss, 'Availability').map(function (r) {
    return { member: r.member, eventid: r.eventid, status: r.status, excused: r.excused };
  });
  out.admins = readTab_(ss, 'Admins').map(function (r) { return { name: r.name }; });
  return json_(out);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const b = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const fn = ACTIONS[b.action];
    if (!fn) throw new Error('Unknown action');
    if (TRIUM_ACTIONS.indexOf(b.action) < 0 && !codeOk_(ss, b.code)) throw new Error('code');
    return json_(fn(ss, b) || { ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

const ACTIONS = {
  // ---------- anyone
  availability: function (ss, b) {
    const member = clean_(b.member, 60), eventId = clean_(b.eventId, 40);
    const status = ['Yes', 'Maybe', 'No'].indexOf(b.status) >= 0 ? b.status : '';
    if (!status) throw new Error('Pick Yes, Maybe or No');
    if (!isMember_(ss, member)) throw new Error('Unknown member');
    const ev = readTab_(ss, 'Events').filter(function (r) { return String(r.id) === eventId; })[0];
    if (!ev) throw new Error('Unknown event');
    const note = clean_(b.note, 500);
    if (status !== 'Yes' && note.length < 2) throw new Error('Please add a reason');
    const sh = ss.getSheetByName('Availability');
    const hit = findRows_(sh, function (r) { return r.member === member && r.eventid === eventId; })[0];
    const prev = hit ? hit.obj : {};
    let was = prev.was || '';
    if (prev.status === 'Yes' && status !== 'Yes') was = 'Yes';
    if (status === 'Yes') was = '';
    const keepExcused = prev.status === status && prev.note === note;
    upsert_(sh, hit && hit.row, {
      member: member, eventid: eventId, event: clean_(ev.title, 120), status: status,
      note: status === 'Yes' ? '' : note, updated: now_(ss), excused: keepExcused ? (prev.excused || '') : '', was: was
    });
  },

  feedback: function (ss, b) {
    const msg = clean_(b.message, 3000);
    if (!msg) throw new Error('Empty message');
    // Date only, no time and no name, so entries can't be matched to a person by timing.
    const day = Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd');
    ss.getSheetByName('Feedback').appendRow([day, clean_(b.topic, 40), clean_(b.to, 60), msg]);
  },

  soloSignup: function (ss, b) {
    const name = clean_(b.name, 60);
    if (!isMember_(ss, name)) throw new Error('Unknown member');
    ss.getSheetByName('SoloSignups').appendRow([now_(ss), name, clean_(b.song, 120), clean_(b.note, 300)]);
  },

  checkin: function (ss, b) {
    const mood = parseInt(b.mood, 10);
    if (!(mood >= 1 && mood <= 5)) throw new Error('Pick a face');
    const name = clean_(b.name, 60);
    if (name && !isMember_(ss, name)) throw new Error('Unknown member');
    const day = Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd');
    upsert_(ss.getSheetByName('CheckIns'), null, { date: day, member: name, mood: String(mood), note: clean_(b.note, 500) });
  },

  proof: function (ss, b) {
    const name = clean_(b.member, 60);
    if (!isMember_(ss, name)) throw new Error('Unknown member');
    const bytes = Utilities.base64Decode(String(b.data || ''));
    if (!bytes.length) throw new Error('No file');
    if (bytes.length > 15 * 1024 * 1024) throw new Error('File is over 15 MB');
    const mime = /^(audio|image|video)\/[\w.+-]+$/.test(b.mime || '') ? b.mime : 'application/octet-stream';
    const ext = (String(b.ext || '').match(/^[a-z0-9]{1,5}$/i) || ['bin'])[0];
    const stamp = now_(ss);
    const file = proofFolder_().createFile(Utilities.newBlob(bytes, mime, stamp.replace(/[: ]/g, '-') + ' ' + name + ' ' + clean_(b.kind, 20) + '.' + ext));
    try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (err) {}
    upsert_(ss.getSheetByName('Practice'), null, { submitted: stamp, member: name, type: clean_(b.kind, 20), song: clean_(b.song, 120),
      note: clean_(b.note, 300), file: file.getUrl(), fileid: file.getId() });
  },

  updateMe: function (ss, b) {
    const name = clean_(b.member, 60);
    const sh = ss.getSheetByName('Members');
    const hit = findRows_(sh, function (r) { return r.name === name; })[0];
    if (!hit) throw new Error('Unknown member');
    const f = b.fields || {};
    upsert_(sh, hit.row, { phone: clean_(f.phone, 30), email: clean_(f.email, 120), uvaaddress: clean_(f.uvaaddress, 200),
      allergies: clean_(f.allergies, 200), birthday: clean_(f.birthday, 20) });
  },

  taskDone: function (ss, b) {
    const sh = ss.getSheetByName('Tasks');
    const hit = findRows_(sh, function (r) { return r.id === b.id; })[0];
    if (!hit) throw new Error('Task not found');
    upsert_(sh, hit.row, { status: b.done ? 'Done' : 'Open', doneby: b.done ? clean_(b.member, 60) : '' });
  },

  // ---------- Trium only (every call checks name + PIN)
  login: function (ss, b) { return { ok: true, name: auth_(ss, b) }; },

  adminData: function (ss, b) {
    auth_(ss, b);
    return {
      ok: true,
      availability: readTab_(ss, 'Availability'),
      attendance: readTab_(ss, 'Attendance'),
      payments: readTab_(ss, 'Payments'),
      feedback: readTab_(ss, 'Feedback'),
      checkins: readTab_(ss, 'CheckIns'),
      practice: readTab_(ss, 'Practice'),
      admins: readTab_(ss, 'Admins').map(function (a) { return { name: a.name }; }),
      code: (readTab_(ss, 'Secrets').filter(function (r) { return /member code/i.test(r.setting); })[0] || {}).value || ''
    };
  },

  saveEvent: function (ss, b) {
    auth_(ss, b);
    const e = b.event || {};
    const title = clean_(e.title, 120), date = clean_(e.date, 20);
    if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Event needs a title and date');
    const sh = ss.getSheetByName('Events');
    const id = clean_(e.id, 40);
    const hit = id ? findRows_(sh, function (r) { return r.id === id; })[0] : null;
    const data = {
      title: title, type: clean_(e.type, 20) || 'Other', date: date, enddate: clean_(e.enddate, 20),
      start: clean_(e.start, 20), end: clean_(e.end, 20), location: clean_(e.location, 120),
      attire: clean_(e.attire, 60), songs: clean_(e.songs, 300), notes: clean_(e.notes, 500)
    };
    if (!hit) { data.created = now_(ss); data.id = 'e' + Utilities.getUuid().slice(0, 8); }
    upsert_(sh, hit && hit.row, data);
    return { ok: true, id: hit ? id : data.id };
  },

  deleteEvent: function (ss, b) {
    auth_(ss, b);
    const id = clean_(b.id, 40);
    deleteWhere_(ss.getSheetByName('Events'), function (r) { return r.id === id; });
  },

  saveAgenda: function (ss, b) {
    auth_(ss, b);
    const date = clean_(b.date, 20);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Bad date');
    const sh = ss.getSheetByName('Agenda');
    deleteWhere_(sh, function (r) { return r.date === date; });
    (b.items || []).slice(0, 40).forEach(function (it, i) {
      if (!clean_(it.item, 200)) return;
      upsert_(sh, null, { date: date, order: String(i + 1), minutes: String(Math.max(0, Math.min(600, parseInt(it.minutes, 10) || 0))),
        item: clean_(it.item, 200), who: clean_(it.who, 60), notes: clean_(it.notes, 300) });
    });
  },

  excuse: function (ss, b) {
    auth_(ss, b);
    const val = ['Excused', 'Unexcused', ''].indexOf(b.excused) >= 0 ? b.excused : '';
    const sh = ss.getSheetByName('Availability');
    const hit = findRows_(sh, function (r) { return r.member === b.member && r.eventid === b.eventId; })[0];
    if (!hit) throw new Error('Response not found');
    upsert_(sh, hit.row, { excused: val });
  },

  attendance: function (ss, b) {
    const who = auth_(ss, b);
    const id = clean_(b.eventId, 40);
    const ev = readTab_(ss, 'Events').filter(function (r) { return r.id === id; })[0];
    if (!ev) throw new Error('Unknown event');
    const sh = ss.getSheetByName('Attendance');
    deleteWhere_(sh, function (r) { return r.eventid === id; });
    const stamp = now_(ss);
    (b.rows || []).forEach(function (r) {
      if (['Present', 'Late', 'Absent'].indexOf(r.status) < 0) return;
      upsert_(sh, null, { eventid: id, event: ev.title, date: ev.date, type: ev.type, member: clean_(r.member, 60),
        status: r.status, excused: r.excused ? 'Yes' : '', attireissue: r.attire ? 'Yes' : '', note: clean_(r.note, 300),
        markedby: who, updated: stamp });
    });
  },

  saveSolo: function (ss, b) {
    auth_(ss, b);
    const v = b.solo || {};
    if (!clean_(v.song, 120)) throw new Error('Add the song');
    const sh = ss.getSheetByName('Solos');
    const id = clean_(v.id, 40);
    const hit = id ? findRows_(sh, function (r) { return r.id === id; })[0] : null;
    const yt = clean_(v.youtube, 300);
    const data = { song: clean_(v.song, 120), artist: clean_(v.artist, 120), auditiondate: clean_(v.auditiondate, 20), time: clean_(v.time, 20),
      location: clean_(v.location, 120), signupby: clean_(v.signupby, 20), prepare: clean_(v.prepare, 500), status: clean_(v.status, 20) || 'Open',
      notes: clean_(v.notes, 500), youtube: /^https:\/\//i.test(yt) ? yt : '', lookingfor: clean_(v.lookingfor, 2000), lyrics: clean_(v.lyrics, 20000) };
    if (!hit) data.id = 's' + Utilities.getUuid().slice(0, 8);
    upsert_(sh, hit && hit.row, data);
    return { ok: true, id: hit ? id : data.id };
  },

  deleteSolo: function (ss, b) {
    auth_(ss, b);
    deleteWhere_(ss.getSheetByName('Solos'), function (r) { return r.id === b.id; });
  },

  saveTask: function (ss, b) {
    const who = auth_(ss, b);
    const t = b.task || {};
    if (!clean_(t.title, 160)) throw new Error('Add a title');
    const sh = ss.getSheetByName('Tasks');
    const id = clean_(t.id, 40);
    const hit = id ? findRows_(sh, function (r) { return r.id === id; })[0] : null;
    const data = { for: clean_(t.for, 60) || 'All exec', title: clean_(t.title, 160), details: clean_(t.details, 1000), due: clean_(t.due, 20) };
    if (!hit) { data.id = 't' + Utilities.getUuid().slice(0, 8); data.status = 'Open'; data.createdby = who; data.created = now_(ss); }
    upsert_(sh, hit && hit.row, data);
  },

  deleteTask: function (ss, b) {
    auth_(ss, b);
    deleteWhere_(ss.getSheetByName('Tasks'), function (r) { return r.id === b.id; });
  },

  // ---------- group setup (all in the app; nobody needs to open the Sheet)
  saveMember: function (ss, b) {
    auth_(ss, b);
    const m = b.member || {}, orig = clean_(b.orig, 60), name = clean_(m.name, 60);
    if (!name) throw new Error('Add a name');
    const sh = ss.getSheetByName('Members');
    const hit = orig ? findRows_(sh, function (r) { return r.name === orig; })[0] : null;
    if (!hit && findRows_(sh, function (r) { return r.name === name; }).length) throw new Error(name + ' is already on the roster');
    upsert_(sh, hit && hit.row, { name: hit ? orig : name, year: clean_(m.year, 40), role: clean_(m.role, 60), lowestnote: clean_(m.lowestnote, 10),
      phone: clean_(m.phone, 30), email: clean_(m.email, 120), uvaaddress: clean_(m.uvaaddress, 200), allergies: clean_(m.allergies, 200), birthday: clean_(m.birthday, 20) });
  },
  deleteMember: function (ss, b) {
    auth_(ss, b);
    const name = clean_(b.name, 60);
    deleteWhere_(ss.getSheetByName('Members'), function (r) { return r.name === name; });
    deleteWhere_(ss.getSheetByName('Admins'), function (r) { return r.name === name; });
  },
  saveSong: function (ss, b) {
    auth_(ss, b);
    const v = b.song || {};
    if (!clean_(v.song, 120)) throw new Error('Add the song title');
    const sh = ss.getSheetByName('Songs'), id = clean_(v.id, 40);
    const hit = id ? findRows_(sh, function (r) { return r.id === id; })[0] : null;
    const data = {};
    ['song', 'artist', 'act', 'solo', 'perc', 'voice1', 'voice2', 'voice3', 'voice4', 'bass', 'notes'].forEach(function (k) { data[k] = clean_(v[k], 300); });
    if (!hit) data.id = 'g' + Utilities.getUuid().slice(0, 8);
    upsert_(sh, hit && hit.row, data);
  },
  deleteSong: function (ss, b) { auth_(ss, b); deleteWhere_(ss.getSheetByName('Songs'), function (r) { return r.id === b.id; }); },
  saveLook: function (ss, b) {
    auth_(ss, b);
    const v = b.look || {};
    if (!clean_(v.look, 60)) throw new Error('Name the look');
    const sh = ss.getSheetByName('Attire'), id = clean_(v.id, 40);
    const hit = id ? findRows_(sh, function (r) { return r.id === id; })[0] : null;
    const data = { look: clean_(v.look, 60), when: clean_(v.when, 200), wear: clean_(v.wear, 500), avoid: clean_(v.avoid, 300), notes: clean_(v.notes, 300) };
    if (!hit) data.id = 'a' + Utilities.getUuid().slice(0, 8);
    upsert_(sh, hit && hit.row, data);
  },
  deleteLook: function (ss, b) { auth_(ss, b); deleteWhere_(ss.getSheetByName('Attire'), function (r) { return r.id === b.id; }); },
  saveSettings: function (ss, b) {
    auth_(ss, b);
    const sh = ss.getSheetByName('Settings'), vals = b.settings || {};
    Object.keys(vals).slice(0, 30).forEach(function (key) {
      const k = clean_(key, 60); if (!k) return;
      const hit = findRows_(sh, function (r) { return lc_(r.setting) === lc_(k); })[0];
      upsert_(sh, hit && hit.row, { setting: hit ? hit.obj.setting : k, value: clean_(vals[key], 500) });
    });
  },
  setCode: function (ss, b) {
    auth_(ss, b);
    const code = clean_(b.newCode, 40);
    if (code.length < 4) throw new Error('Use at least 4 characters');
    const sh = ss.getSheetByName('Secrets');
    const hit = findRows_(sh, function (r) { return /member code/i.test(r.setting); })[0];
    upsert_(sh, hit && hit.row, { setting: 'Member code', value: code });
  },
  setPin: function (ss, b) {
    const who = auth_(ss, b), pin = String(b.newPin || '').trim();
    if (!/^\d{4,8}$/.test(pin)) throw new Error('PIN must be 4 to 8 digits');
    const sh = ss.getSheetByName('Admins');
    upsert_(sh, findRows_(sh, function (r) { return r.name === who; })[0].row, { pin: pin });
  },
  addAdmin: function (ss, b) {
    auth_(ss, b);
    const name = clean_(b.name, 60), pin = String(b.newPin || '').trim();
    if (!isMember_(ss, name)) throw new Error('Pick someone on the roster');
    if (!/^\d{4,8}$/.test(pin)) throw new Error('PIN must be 4 to 8 digits');
    const sh = ss.getSheetByName('Admins');
    const hit = findRows_(sh, function (r) { return r.name === name; })[0];
    upsert_(sh, hit && hit.row, { name: name, pin: pin });
  },
  removeAdmin: function (ss, b) {
    const who = auth_(ss, b), name = clean_(b.name, 60);
    if (name === who) throw new Error("You can't remove yourself");
    deleteWhere_(ss.getSheetByName('Admins'), function (r) { return r.name === name; });
  },

  payment: function (ss, b) {
    const who = auth_(ss, b);
    const amt = Math.round(parseFloat(b.amount) * 100) / 100;
    if (!(amt > 0)) throw new Error('Enter an amount');
    if (!isMember_(ss, clean_(b.member, 60))) throw new Error('Unknown member');
    upsert_(ss.getSheetByName('Payments'), null, { member: clean_(b.member, 60), amount: String(amt), date: now_(ss),
      note: clean_(b.note, 200), recordedby: who });
  }
};

// ---------- helpers

function auth_(ss, b) {
  const name = clean_(b.auth && b.auth.name, 60), pin = String(b.auth && b.auth.pin || '').trim();
  const cache = CacheService.getScriptCache(), key = 'fail_' + name;
  const fails = +(cache.get(key) || 0);
  if (fails >= 8) throw new Error('Too many wrong PINs. Try again in 15 minutes.');
  const ok = readTab_(ss, 'Admins').some(function (a) { return a.name === name && a.pin && String(a.pin).trim() === pin; });
  if (!ok) { cache.put(key, String(fails + 1), 900); throw new Error('Wrong name or PIN'); }
  return name;
}

function codeOk_(ss, code) {
  const row = readTab_(ss, 'Secrets').filter(function (r) { return /member code/i.test(r.setting); })[0];
  return !!row && !!row.value && lc_(row.value) === lc_(code);
}
function lc_(v) { return String(v || '').trim().toLowerCase(); }
function code_() {
  const w = ['alto', 'tenor', 'treble', 'tempo', 'chord', 'harmony', 'melody', 'encore', 'reprise', 'octave'];
  return w[Math.floor(Math.random() * w.length)] + (100 + Math.floor(Math.random() * 900));
}

function proofFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PROOF_FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder('Sils practice proof');
  props.setProperty('PROOF_FOLDER', f.getId());
  return f;
}

function k_(h) { return String(h).toLowerCase().replace(/[^a-z0-9]/g, ''); }

function cell_(v, tz) {
  if (v instanceof Date) return v.getFullYear() < 1901 ? Utilities.formatDate(v, tz, 'h:mm a') : Utilities.formatDate(v, tz, 'yyyy-MM-dd');
  return v === null ? '' : String(v).trim();
}

function readTab_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  return findRows_(sh, function () { return true; }).map(function (h) { return h.obj; });
}

// Rows (1-based sheet row numbers) whose object matches pred.
function findRows_(sh, pred) {
  if (sh.getLastRow() < 2) return [];
  const tz = sh.getParent().getSpreadsheetTimeZone();
  const vals = sh.getDataRange().getValues(), keys = vals[0].map(k_), out = [];
  for (let i = 1; i < vals.length; i++) {
    if (!vals[i].some(function (c) { return c !== '' && c !== null; })) continue;
    const o = {};
    keys.forEach(function (k, j) { if (k) o[k] = cell_(vals[i][j], tz); });
    if (pred(o)) out.push({ row: i + 1, obj: o });
  }
  return out;
}

// Write data (keys = normalized headers) into an existing row, or append when row is null.
function upsert_(sh, row, data) {
  const keys = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(k_);
  let cur = row ? sh.getRange(row, 1, 1, keys.length).getValues()[0] : keys.map(function () { return ''; });
  cur = cur.map(function (v, i) { return keys[i] in data ? data[keys[i]] : v; });
  if (row) sh.getRange(row, 1, 1, keys.length).setValues([cur]);
  else sh.appendRow(cur);
}

function deleteWhere_(sh, pred) {
  findRows_(sh, pred).map(function (h) { return h.row; }).sort(function (a, b) { return b - a; })
    .forEach(function (r) { sh.deleteRow(r); });
}

function ensureIds_(ss, tab, prefix) {
  const sh = ss.getSheetByName(tab);
  if (!sh || sh.getLastRow() < 2) return;
  const vals = sh.getDataRange().getValues();
  const col = vals[0].map(k_).indexOf('id');
  if (col < 0) return;
  for (let i = 1; i < vals.length; i++) {
    if (String(vals[i][0]).trim() && !String(vals[i][col]).trim()) {
      sh.getRange(i + 1, col + 1).setValue(prefix + Utilities.getUuid().slice(0, 8));
    }
  }
}

function isMember_(ss, name) {
  return !!name && readTab_(ss, 'Members').some(function (m) { return m.name === name; });
}

function now_(ss) { return Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd HH:mm'); }

function clean_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B-\u001F]/g, '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // stop formula injection
  return s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
