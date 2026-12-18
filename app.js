'use strict';

const appView = document.querySelector('#app-view');
const nav = document.querySelector('#primary-nav');
const dialog = document.querySelector('#patient-dialog');
const patientForm = document.querySelector('#patient-form');
const currentSection = document.querySelector('#current-section');
const todayLabel = document.querySelector('#today-label');
const toastRegion = document.querySelector('#toast-region');

const icons = { home: '⌂', patients: '♧' };
const sections = [
  { id: 'home', label: 'Beranda', icon: icons.home },
  { id: 'patients', label: 'Data Pasien', icon: icons.patients },
];
let activeSection = 'home';
let patients = [];
let editingId = null;

const dateFormatter = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
todayLabel.textContent = dateFormatter.format(new Date());
document.querySelector('#year').textContent = String(new Date().getFullYear());

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(label, className, onClick) {
  const node = element('button', className, label);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

function setSection(section) {
  activeSection = section;
  currentSection.textContent = section === 'home' ? 'Beranda' : 'Data Pasien';
  renderNav();
  renderView();
  appView.focus({ preventScroll: true });
}

function renderNav() {
  nav.replaceChildren();
  sections.forEach((section) => {
    const link = button('', `nav-link${activeSection === section.id ? ' active' : ''}`, () => setSection(section.id));
    link.setAttribute('aria-current', activeSection === section.id ? 'page' : 'false');
    const icon = element('span', 'nav-icon', section.icon);
    icon.setAttribute('aria-hidden', 'true');
    link.append(icon, element('span', '', section.label));
    nav.append(link);
  });
}

function addHeading(parent, eyebrow, title, description, actionLabel, action) {
  const heading = element('div', 'page-heading');
  const copy = element('div');
  copy.append(element('p', 'eyebrow', eyebrow), element('h1', '', title), element('p', 'subtitle', description));
  heading.append(copy);
  if (actionLabel) heading.append(button(actionLabel, 'button', action));
  parent.append(heading);
}

function renderView() {
  appView.replaceChildren();
  if (activeSection === 'home') renderHome();
  else renderDashboard();
}

function renderHome() {
  const hero = element('section', 'hero');
  const copy = element('div', 'hero-copy');
  copy.append(
    element('p', 'eyebrow', 'SELAMAT DATANG DI RUANG SEHAT'),
    element('h1', '', 'Kesehatan yang baik dimulai dari kepedulian.'),
    element('p', 'subtitle', 'Kelola informasi pasien dengan lebih rapi, sederhana, dan penuh perhatian bersama sryrahayu.'),
    button('Buka dashboard  →', 'button', () => setSection('patients')),
  );
  const art = element('div', 'hero-art');
  art.setAttribute('aria-hidden', 'true');
  art.append(element('span', 'sun'), element('span', 'plant'), element('span', 'plant two'), element('span', 'vase'));
  hero.append(copy, art);
  appView.append(hero);

  const intro = element('div', 'section-heading');
  intro.append(element('div', '', ''));
  intro.firstChild.append(element('h2', '', 'Layanan yang lebih terorganisir'), element('p', '', 'Semua kebutuhan pencatatan pasien dalam satu tempat.'));
  appView.append(intro);
  const features = [
    ['♧', 'Data pasien', 'Catat dan temukan informasi pasien dengan lebih mudah.'],
    ['＋', 'Formulir praktis', 'Tambahkan data dasar dan keluhan dengan alur yang sederhana.'],
    ['♡', 'Privasi utama', 'Data demo hanya tersimpan sementara di halaman ini.'],
  ];
  const grid = element('div', 'feature-grid');
  features.forEach(([icon, title, description]) => {
    const card = element('article', 'feature-card');
    card.append(element('span', 'feature-icon', icon), element('h3', '', title), element('p', '', description));
    grid.append(card);
  });
  appView.append(grid);
}

function makeStat(icon, label, value, description) {
  const card = element('article', 'stat-card');
  const iconNode = element('span', 'stat-icon', icon);
  iconNode.setAttribute('aria-hidden', 'true');
  const copy = element('div');
  copy.append(element('span', 'label', label), element('strong', '', String(value)), element('span', 'label', description));
  card.append(iconNode, copy);
  return card;
}

function renderDashboard() {
  addHeading(appView, 'RUANG SEHAT / DASHBOARD', 'Data pasien', 'Pantau dan kelola catatan pasien dengan mudah.', '+ Tambah pasien', () => openPatientForm());
  const stats = element('section', 'stats-grid');
  stats.setAttribute('aria-label', 'Ringkasan data pasien');
  stats.append(
    makeStat('♧', 'Total pasien', patients.length, 'Data tercatat'),
    makeStat('◷', 'Menunggu', patients.filter((patient) => patient.status === 'Menunggu').length, 'Perlu ditindaklanjuti'),
    makeStat('✓', 'Selesai', patients.filter((patient) => patient.status === 'Selesai').length, 'Sudah ditangani'),
  );
  appView.append(stats);

  const panel = element('section', 'panel');
  const panelHeader = element('div', 'panel-header');
  const panelTitle = element('div');
  panelTitle.append(element('h2', '', 'Daftar pasien'), element('p', '', 'Informasi pasien yang telah dicatat'));
  const tools = element('div', 'table-tools');
  const search = element('label', 'search-box');
  const searchIcon = element('span', 'search-symbol', '⌕');
  searchIcon.setAttribute('aria-hidden', 'true');
  const searchInput = element('input');
  searchInput.type = 'search';
  searchInput.placeholder = 'Cari nama atau ID...';
  searchInput.setAttribute('aria-label', 'Cari nama atau ID pasien');
  const filter = element('select', 'filter-select');
  filter.setAttribute('aria-label', 'Filter status pasien');
  [['Semua status', 'Semua'], ['Menunggu', 'Menunggu'], ['Dijadwalkan', 'Dijadwalkan'], ['Selesai', 'Selesai']].forEach(([label, value]) => {
    const option = element('option', '', label);
    option.value = value;
    filter.append(option);
  });
  search.append(searchIcon, searchInput);
  tools.append(search, filter);
  panelHeader.append(panelTitle, tools);

  const tableWrap = element('div', 'table-wrap');
  const table = element('table');
  const head = element('thead');
  const headerRow = element('tr');
  ['Pasien', 'Jenis kelamin', 'Tanggal lahir', 'No. telepon', 'Status', 'Aksi'].forEach((label) => headerRow.append(element('th', '', label)));
  head.append(headerRow);
  const body = element('tbody');
  table.append(head, body);
  tableWrap.append(table);

  const privacy = element('p', 'privacy-note', 'Catatan privasi: versi demo ini tidak mengirim atau menyimpan data ke server. Data pasien hanya ada di memori halaman dan akan hilang saat halaman dimuat ulang. Jangan masukkan data pasien nyata.');
  panel.append(panelHeader, tableWrap);
  appView.append(panel, privacy);

  const updateRows = () => renderRows(body, searchInput.value, filter.value);
  searchInput.addEventListener('input', updateRows);
  filter.addEventListener('change', updateRows);
  updateRows();
}

function renderRows(body, searchTerm, statusFilter) {
  body.replaceChildren();
  const query = searchTerm.trim().toLocaleLowerCase('id-ID');
  const visible = patients.filter((patient) => {
    const matchesText = `${patient.name} ${patient.id}`.toLocaleLowerCase('id-ID').includes(query);
    return matchesText && (statusFilter === 'Semua' || patient.status === statusFilter);
  });
  if (!visible.length) {
    const row = element('tr');
    const cell = element('td');
    cell.colSpan = 6;
    const empty = element('div', 'empty-state');
    const symbol = element('span', 'empty-symbol', patients.length ? '⌕' : '＋');
    symbol.setAttribute('aria-hidden', 'true');
    empty.append(
      symbol,
      element('h3', '', patients.length ? 'Pasien tidak ditemukan' : 'Belum ada data pasien'),
      element('p', '', patients.length ? 'Coba ubah kata kunci atau filter status.' : 'Tambahkan catatan pasien pertama untuk memulai.'),
    );
    if (!patients.length) empty.append(button('+ Tambah pasien', 'button small', () => openPatientForm()));
    cell.append(empty);
    row.append(cell);
    body.append(row);
    return;
  }
  visible.forEach((patient) => {
    const row = element('tr');
    const nameCell = element('td');
    const name = element('div', 'patient-name');
    const initials = patient.name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toLocaleUpperCase('id-ID');
    name.append(element('span', 'patient-initial', initials), element('span', '', patient.name));
    const record = element('span', 'record-id', patient.id);
    nameCell.append(name, record);
    row.append(nameCell, element('td', '', patient.gender), element('td', '', formatDate(patient.birthDate)), element('td', '', patient.phone));
    const statusCell = element('td');
    const status = element('span', `status-pill ${patient.status.toLocaleLowerCase('id-ID')}`, patient.status);
    statusCell.append(status);
    row.append(statusCell);
    const actions = element('td');
    const actionGroup = element('div', 'row-actions');
    const edit = button('✎', 'icon-button', () => openPatientForm(patient.id));
    edit.setAttribute('aria-label', `Edit ${patient.name}`);
    const remove = button('×', 'icon-button delete', () => removePatient(patient.id));
    remove.setAttribute('aria-label', `Hapus ${patient.name}`);
    actionGroup.append(edit, remove);
    actions.append(actionGroup);
    row.append(actions);
    body.append(row);
  });
}

function formatDate(value) {
  if (!value) return '—';
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(year, month - 1, day));
}

function field(labelText, name, type, options = {}) {
  const wrap = element('div', `form-field${options.full ? ' full' : ''}`);
  const label = element('label', '', labelText);
  label.htmlFor = `field-${name}`;
  if (options.required) label.append(element('span', '', ' *'));
  let control;
  if (type === 'select') {
    control = element('select', 'form-control');
    (options.options || []).forEach(([labelTextOption, value]) => {
      const option = element('option', '', labelTextOption);
      option.value = value;
      control.append(option);
    });
  } else if (type === 'textarea') {
    control = element('textarea', 'form-control');
    control.rows = 3;
    control.maxLength = 500;
    control.placeholder = options.placeholder || '';
  } else {
    control = element('input', 'form-control');
    control.type = type;
    if (options.maxLength) control.maxLength = options.maxLength;
    if (type === 'tel') control.autocomplete = 'tel';
    if (name === 'name') control.autocomplete = 'name';
  }
  control.id = `field-${name}`;
  control.name = name;
  control.required = Boolean(options.required);
  if (options.placeholder && type !== 'textarea') control.placeholder = options.placeholder;
  const error = element('span', 'form-error', options.error || 'Mohon isi bidang ini.');
  wrap.append(label, control, error);
  return { wrap, control, error };
}

function openPatientForm(id = null) {
  editingId = id;
  const patient = patients.find((item) => item.id === id);
  patientForm.replaceChildren();
  const heading = element('div', 'dialog-heading');
  const titleCopy = element('div');
  titleCopy.append(element('h2', '', patient ? 'Ubah data pasien' : 'Tambah pasien'), element('p', '', 'Isi informasi dasar pasien di bawah ini.'));
  const close = button('×', 'dialog-close', () => dialog.close());
  close.setAttribute('aria-label', 'Tutup formulir');
  heading.append(titleCopy, close);
  const grid = element('div', 'form-grid');
  const fields = [
    field('Nama lengkap', 'name', 'text', { full: true, required: true, placeholder: 'Contoh: Nama Pasien' }),
    field('Jenis kelamin', 'gender', 'select', { required: true, options: [['Pilih jenis kelamin', ''], ['Perempuan', 'Perempuan'], ['Laki-laki', 'Laki-laki'], ['Tidak ingin menyebutkan', 'Tidak disebutkan']] }),
    field('Tanggal lahir', 'birthDate', 'date', { required: true }),
    field('No. telepon', 'phone', 'tel', { required: true, placeholder: '08xxxxxxxxxx', maxLength: 20, error: 'Masukkan nomor telepon yang valid.' }),
    field('Status kunjungan', 'status', 'select', { required: true, options: [['Menunggu', 'Menunggu'], ['Dijadwalkan', 'Dijadwalkan'], ['Selesai', 'Selesai']] }),
    field('Keluhan / catatan', 'complaint', 'textarea', { full: true, placeholder: 'Ringkasan keluhan (opsional)' }),
  ];
  fields.forEach(({ wrap }) => grid.append(wrap));
  const actions = element('div', 'form-actions');
  actions.append(button('Batal', 'button secondary', () => dialog.close()));
  const submit = element('button', 'button', patient ? 'Simpan perubahan' : 'Simpan pasien');
  submit.type = 'submit';
  actions.append(submit);
  patientForm.append(heading, grid, actions);
  if (patient) {
    Object.entries(patient).forEach(([name, value]) => {
      const control = patientForm.elements.namedItem(name);
      if (control) control.value = value;
    });
  }
  patientForm.elements.namedItem('name').focus();
  dialog.showModal();
}

function submitPatientForm(event) {
  event.preventDefault();
  let valid = true;
  [...patientForm.querySelectorAll('.form-control')].forEach((control) => {
    const error = control.parentElement.querySelector('.form-error');
    let message = '';
    if (control.required && !control.value.trim()) message = 'Bidang ini wajib diisi.';
    if (control.name === 'phone' && control.value.trim() && !/^[+\d][\d\s()-]{6,19}$/.test(control.value.trim())) message = 'Masukkan nomor telepon yang valid.';
    if (control.name === 'birthDate' && control.value && new Date(`${control.value}T00:00:00`) > new Date()) message = 'Tanggal lahir tidak boleh di masa depan.';
    control.setAttribute('aria-invalid', message ? 'true' : 'false');
    error.textContent = message;
    error.classList.toggle('visible', Boolean(message));
    valid = valid && !message;
  });
  if (!valid) return;
  const formData = new FormData(patientForm);
  const values = Object.fromEntries(formData.entries());
  const duplicate = patients.some((patient) => patient.name.toLocaleLowerCase('id-ID') === values.name.trim().toLocaleLowerCase('id-ID') && patient.id !== editingId);
  if (duplicate) {
    const nameControl = patientForm.elements.namedItem('name');
    const error = nameControl.parentElement.querySelector('.form-error');
    error.textContent = 'Nama ini sudah ada dalam daftar demo.';
    error.classList.add('visible');
    nameControl.setAttribute('aria-invalid', 'true');
    nameControl.focus();
    return;
  }
  const savedPatient = {
    id: editingId || `PS-${String(Date.now()).slice(-6)}`,
    name: values.name.trim(),
    gender: values.gender,
    birthDate: values.birthDate,
    phone: values.phone.trim(),
    status: values.status,
    complaint: values.complaint.trim(),
  };
  if (editingId) patients = patients.map((patient) => patient.id === editingId ? savedPatient : patient);
  else patients = [savedPatient, ...patients];
  dialog.close();
  renderView();
  showToast(editingId ? 'Data pasien berhasil diperbarui.' : 'Pasien berhasil ditambahkan.');
  editingId = null;
}

function removePatient(id) {
  const patient = patients.find((item) => item.id === id);
  if (!patient || !window.confirm(`Hapus data demo ${patient.name}?`)) return;
  patients = patients.filter((item) => item.id !== id);
  renderView();
  showToast('Data pasien berhasil dihapus.');
}

function showToast(message) {
  const toast = element('div', 'toast', message);
  toastRegion.replaceChildren(toast);
  window.setTimeout(() => toast.remove(), 2800);
}

patientForm.addEventListener('submit', submitPatientForm);
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => { editingId = null; });
renderNav();
renderView();
