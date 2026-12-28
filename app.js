'use strict';

const today = new Date();
const dateFormatter = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
const longDateFormatter = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const isoToday = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');

// Data fiktif hanya berada di memori halaman dan akan hilang saat halaman dimuat ulang.
let patients = [
  { name: 'Alya Putri', gender: 'Perempuan', service: 'Pemeriksaan rutin', date: isoToday, phone: '—', note: '' },
  { name: 'Bima Pratama', gender: 'Laki-laki', service: 'Konsultasi umum', date: isoToday, phone: '—', note: '' },
  { name: 'Citra Lestari', gender: 'Perempuan', service: 'Kontrol kesehatan', date: isoToday, phone: '—', note: '' },
  { name: 'Dewa Saputra', gender: 'Laki-laki', service: 'Konsultasi gigi', date: isoToday, phone: '—', note: '' }
];

const rows = document.querySelector('#patient-rows');
const emptyState = document.querySelector('#empty-state');
const searchInput = document.querySelector('#patient-search');
const form = document.querySelector('#patient-entry-form');
const toast = document.querySelector('#toast');
let toastTimer;

function renderPatients(query = '') {
  const normalizedQuery = query.trim().toLocaleLowerCase('id');
  const visiblePatients = patients.filter((patient) => `${patient.name} ${patient.service}`.toLocaleLowerCase('id').includes(normalizedQuery));
  rows.replaceChildren();

  visiblePatients.forEach((patient) => {
    const row = document.createElement('tr');
    const nameCell = document.createElement('td');
    const identity = document.createElement('div');
    identity.className = 'patient-cell';
    const avatar = document.createElement('span');
    avatar.className = 'patient-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = patient.name.trim().charAt(0).toLocaleUpperCase('id');
    const details = document.createElement('span');
    const name = document.createElement('span');
    name.className = 'patient-name';
    name.textContent = patient.name;
    const gender = document.createElement('span');
    gender.className = 'patient-gender';
    gender.textContent = patient.gender;
    details.append(name, gender);
    identity.append(avatar, details);
    nameCell.append(identity);

    const serviceCell = document.createElement('td');
    const serviceTag = document.createElement('span');
    serviceTag.className = 'service-tag';
    serviceTag.textContent = patient.service;
    serviceCell.append(serviceTag);

    const dateCell = document.createElement('td');
    dateCell.textContent = dateFormatter.format(new Date(`${patient.date}T12:00:00`));
    const statusCell = document.createElement('td');
    const status = document.createElement('span');
    status.className = 'status-tag';
    status.textContent = 'Terdaftar';
    statusCell.append(status);
    row.append(nameCell, serviceCell, dateCell, statusCell);
    rows.append(row);
  });

  emptyState.hidden = visiblePatients.length > 0;
  document.querySelector('#record-count').textContent = `${visiblePatients.length} data`;
  document.querySelector('#total-patients').textContent = String(patients.length).padStart(2, '0');
  document.querySelector('#today-visits').textContent = String(patients.filter((patient) => patient.date === isoToday).length).padStart(2, '0');
  document.querySelector('#new-patients').textContent = String(patients.filter((patient) => patient.isNew && patient.date === isoToday).length).padStart(2, '0');
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3200);
}

document.querySelector('#today-label').textContent = longDateFormatter.format(today);
document.querySelector('#table-date').textContent = dateFormatter.format(today);
document.querySelector('#current-year').textContent = String(today.getFullYear());
document.querySelector('#patient-date').value = isoToday;
renderPatients();

searchInput.addEventListener('input', () => renderPatients(searchInput.value));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const patient = {
    name: String(data.get('name')).trim(),
    gender: String(data.get('gender')),
    date: String(data.get('date')),
    service: String(data.get('service')),
    phone: String(data.get('phone')).trim(),
    note: String(data.get('note')).trim(),
    isNew: true
  };
  if (!patient.name || !patient.phone || !patient.date) {
    showToast('Mohon lengkapi data wajib terlebih dahulu.');
    return;
  }

  patients = [patient, ...patients];
  form.reset();
  document.querySelector('#patient-date').value = isoToday;
  searchInput.value = '';
  renderPatients();
  showToast('Data pasien ditambahkan untuk sesi ini.');
  document.querySelector('#patients').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

document.querySelector('#menu-toggle').addEventListener('click', (event) => {
  const sidebar = document.querySelector('#sidebar');
  const isOpen = sidebar.classList.toggle('open');
  event.currentTarget.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('.side-nav .nav-link').forEach((link) => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.side-nav .nav-link').forEach((item) => item.classList.remove('active'));
    link.classList.add('active');
    document.querySelector('#sidebar').classList.remove('open');
    document.querySelector('#menu-toggle').setAttribute('aria-expanded', 'false');
  });
});
