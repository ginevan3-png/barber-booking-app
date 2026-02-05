// Script frontend per gestire la UI e le chiamate API.
const API_BASE = 'http://localhost:3000/api';

const serviceOptions = document.getElementById('service-options');
const dateInput = document.getElementById('date');
const timeSlots = document.getElementById('time-slots');
const bookingForm = document.getElementById('booking-form');
const statusText = document.getElementById('status');

let selectedService = null;
let selectedTime = null;

// Carica i servizi disponibili dal backend.
const loadServices = async () => {
  try {
    const response = await fetch(`${API_BASE}/services`);
    const services = await response.json();

    serviceOptions.innerHTML = '';

    services.forEach((service) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'service-option';
      button.textContent = service.label;
      button.addEventListener('click', () => {
        selectedService = service.id;
        document.querySelectorAll('.service-option').forEach((el) => el.classList.remove('active'));
        button.classList.add('active');
      });
      serviceOptions.appendChild(button);
    });
  } catch (error) {
    serviceOptions.innerHTML = '<p class="empty">Errore nel caricamento servizi.</p>';
  }
};

// Carica gli orari disponibili per la data selezionata.
const loadSlots = async (date) => {
  if (!date) return;

  try {
    const response = await fetch(`${API_BASE}/slots?date=${date}`);
    const data = await response.json();

    timeSlots.innerHTML = '';
    selectedTime = null;

    if (!data.available || data.available.length === 0) {
      timeSlots.innerHTML = '<p class="empty">Nessun orario disponibile per questa data.</p>';
      return;
    }

    data.available.forEach((slot) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'slot';
      button.textContent = slot;
      button.addEventListener('click', () => {
        selectedTime = slot;
        document.querySelectorAll('.slot').forEach((el) => el.classList.remove('active'));
        button.classList.add('active');
      });
      timeSlots.appendChild(button);
    });
  } catch (error) {
    timeSlots.innerHTML = '<p class="empty">Errore nel caricamento orari.</p>';
  }
};

// Gestisce l'invio del form di prenotazione.
bookingForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  statusText.textContent = '';

  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const date = dateInput.value;

  if (!selectedService) {
    statusText.textContent = 'Seleziona un servizio.';
    return;
  }

  if (!date) {
    statusText.textContent = 'Seleziona una data.';
    return;
  }

  if (!selectedTime) {
    statusText.textContent = 'Seleziona un orario.';
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        phone,
        service: selectedService,
        date,
        time: selectedTime
      })
    });

    if (!response.ok) {
      const data = await response.json();
      statusText.textContent = data.message || 'Errore nella prenotazione.';
      statusText.style.color = '#c02626';
      return;
    }

    statusText.textContent = 'Prenotazione confermata!';
    statusText.style.color = '#16a34a';
    bookingForm.reset();
    selectedTime = null;
    dateInput.value = '';
    document.querySelectorAll('.slot, .service-option').forEach((el) => el.classList.remove('active'));
    timeSlots.innerHTML = '<p class="empty">Seleziona una data per vedere gli orari disponibili.</p>';
  } catch (error) {
    statusText.textContent = 'Errore di connessione al server.';
    statusText.style.color = '#c02626';
  }
});

// Listener sul cambio data per aggiornare gli slot.
dateInput.addEventListener('change', (event) => {
  loadSlots(event.target.value);
});

// Avvio iniziale.
loadServices();
