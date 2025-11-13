const CLIENT_ID = 'YOUR_CLIENT_ID';
const API_KEY = 'YOUR_API_KEY';
const CALENDAR_ID = 'YOUR_CALENDAR_ID';
const SCOPES = "https://www.googleapis.com/auth/calendar.events";

let gapiInited = false;

function gapiLoaded() { gapi.load('client:auth2', initializeGapiClient); }

async function initializeGapiClient() {
  await gapi.client.init({
    apiKey: API_KEY,
    clientId: CLIENT_ID,
    discoveryDocs: ["https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest"],
    scope: SCOPES
  });
  gapiInited = true;
  listAvailableSlots();
}

function listAvailableSlots() {
  const select = document.getElementById('time');
  select.innerHTML = '';
  const now = new Date();
  for (let i = 1; i <= 10; i++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate()+i, 10);
    select.innerHTML += `<option value="${date.toISOString()}">${date.toDateString()} 10:00 AM</option>`;
  }
}

document.getElementById('bookingForm').addEventListener('submit', async function(e){
  e.preventDefault();
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  const time = document.getElementById('time').value;

  if (!gapiInited) { alert("Google API not loaded yet."); return; }

  try {
    await gapi.auth2.getAuthInstance().signIn();
    const event = {
      summary: `Appointment: ${name}`,
      description: `Phone: ${phone}\nEmail: ${email}`,
      start: { dateTime: time, timeZone: 'America/New_York' },
      end: { dateTime: new Date(new Date(time).getTime()+60*60*1000).toISOString(), timeZone: 'America/New_York' },
    };
    await gapi.client.calendar.events.insert({ calendarId: CALENDAR_ID, resource: event });
    document.getElementById('confirmation').style.display = 'block';
    document.getElementById('bookingForm').reset();
  } catch (err) {
    alert('Error booking appointment: ' + err.message);
  }
}

window.onload = gapiLoaded;
