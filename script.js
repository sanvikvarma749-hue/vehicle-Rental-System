
'use strict';

const VEHICLES = [
  {
    id: 'i20',
    name: 'Hyundai i20',
    category: 'car',
    categoryLabel: 'City car',
    seats: 5,
    fuel: 'Petrol',
    transmission: 'Manual',
    price: 1800,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/2018_Hyundai_i20_facelift_Front.jpg?width=1200',
    description: 'A practical companion for everyday city plans.'
  },
  {
    id: 'fortuner',
    name: 'Toyota Fortuner',
    category: 'suv',
    categoryLabel: 'Full-size SUV',
    seats: 7,
    fuel: 'Diesel',
    transmission: 'Automatic',
    price: 4200,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Toyota_Fortuners.jpg?width=1200',
    description: 'Extra space and confidence for longer journeys.'
  },
  {
    id: 'city',
    name: 'Honda City',
    category: 'car',
    categoryLabel: 'Premium sedan',
    seats: 5,
    fuel: 'Petrol',
    transmission: 'Automatic',
    price: 2300,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/0_Honda_City_%287th_generation%29_sedan.jpg?width=1200',
    description: 'A comfortable choice for work trips and weekends.'
  },
  {
    id: 'classic350',
    name: 'Royal Enfield Classic 350',
    category: 'bike',
    categoryLabel: 'Cruiser bike',
    seats: 2,
    fuel: 'Petrol',
    transmission: 'Manual',
    price: 900,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Royal_Enfield_Classic_350.jpg?width=1200',
    description: 'Take the slower road and enjoy the ride.'
  },
  {
    id: 'seltos',
    name: 'Kia Seltos',
    category: 'suv',
    categoryLabel: 'Compact SUV',
    seats: 5,
    fuel: 'Diesel',
    transmission: 'Automatic',
    price: 3000,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kia_Seltos.jpg?width=1200',
    description: 'A versatile ride for a small group or family.'
  },
  {
    id: 'mt15',
    name: 'Yamaha MT-15',
    category: 'bike',
    categoryLabel: 'Street bike',
    seats: 2,
    fuel: 'Petrol',
    transmission: 'Manual',
    price: 750,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Yamaha_MT15.jpg?width=1200',
    description: 'A nimble option for getting around town.'
  },
  {
    id: 'baleno',
    name: 'Maruti Suzuki Baleno',
    category: 'car',
    categoryLabel: 'Premium hatchback',
    seats: 5,
    fuel: 'Petrol',
    transmission: 'Manual',
    price: 2000,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/2022_Maruti_Suzuki_Baleno_Alpha_%28India%29_front_view.jpg?width=1200',
    description: 'A stylish and fuel-efficient hatchback for city travel.'
  },
  {
    id: 'creta',
    name: 'Hyundai Creta',
    category: 'suv',
    categoryLabel: 'Compact SUV',
    seats: 5,
    fuel: 'Petrol',
    transmission: 'Automatic',
    price: 3200,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Hyundai_Creta.jpg?width=1200',
    description: 'A comfortable SUV with plenty of space for family trips.'
  },
  {
    id: 'thar',
    name: 'Mahindra Thar',
    category: 'suv',
    categoryLabel: 'Off-road SUV',
    seats: 4,
    fuel: 'Diesel',
    transmission: 'Manual',
    price: 4500,
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mahindra_Thar.jpg?width=1200',
    description: 'A rugged SUV for adventurous journeys.'
  }
];

const STORAGE = {
  users: 'drivemate_v2_users',
  session: 'drivemate_v2_session',
  bookings: 'drivemate_v2_bookings',
  saved: 'drivemate_v2_saved_vehicles'
};

const PBKDF2_ITERATIONS = 120000;

let activeCategory = 'all';
let selectedVehicleId = null;
let toastTimer = null;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function readArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.warn(`Could not read ${key}:`, error);
    return [];
  }
}

function writeArray(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Could not save ${key}:`, error);
    showToast('Browser storage is unavailable or full.');
    return false;
  }
}

function readSession() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE.session) || 'null');
    return data && typeof data.userId === 'string' ? data : null;
  } catch {
    return null;
  }
}

function currentUser() {
  const session = readSession();
  if (!session) return null;

  return readArray(STORAGE.users)
    .find(user => user.id === session.userId) || null;
}

function setSession(user) {
  try {
    localStorage.setItem(
      STORAGE.session,
      JSON.stringify({ userId: user.id })
    );
    return true;
  } catch {
    showToast('Could not start your session.');
    return false;
  }
}

function makeId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }

  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function bytesToHex(bytes) {
  return [...new Uint8Array(bytes)]
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);

  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(
      hex.slice(index * 2, index * 2 + 2),
      16
    );
  }

  return bytes;
}

function createSalt() {
  if (!window.crypto || !window.crypto.getRandomValues) {
    throw new Error('Secure random generation is unavailable.');
  }

  const salt = new Uint8Array(16);
  window.crypto.getRandomValues(salt);

  return bytesToHex(salt);
}

async function hashPassword(password, saltHex) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error(
      'Open this project using HTTPS or VS Code Live Server.'
    );
  }

  const encoder = new TextEncoder();

  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const bits = await window.crypto.subtle.deriveBits({
    name: 'PBKDF2',
    salt: hexToBytes(saltHex),
    iterations: PBKDF2_ITERATIONS,
    hash: 'SHA-256'
  }, keyMaterial, 256);

  return bytesToHex(bits);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function formatMoney(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

function formatDate(dateString) {
  if (!dateString) return '—';

  const date = new Date(`${dateString}T00:00:00`);

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function dateToDayNumber(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);

  return Math.floor(
    Date.UTC(year, month - 1, day) / 86400000
  );
}

function todayString() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-');
}

function showToast(message) {
  const toast = $('#toast');

  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('is-visible');

  window.clearTimeout(toastTimer);

  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 3000);
}

function openModal(id) {
  const modal = document.getElementById(id);

  if (!modal) return;

  modal.hidden = false;
  document.body.classList.add('modal-open');

  const firstInput = $('input', modal);

  if (firstInput) {
    window.setTimeout(() => firstInput.focus(), 50);
  }
}

function closeModal(id) {
  const modal = document.getElementById(id);

  if (!modal) return;

  modal.hidden = true;

  if ($$('.modal:not([hidden])').length === 0) {
    document.body.classList.remove('modal-open');
  }
}

function setAuthView(view) {
  const isRegister = view === 'register';

  const loginForm = $('#loginForm');
  const registerForm = $('#registerForm');

  if (!loginForm || !registerForm) return;

  loginForm.hidden = isRegister;
  registerForm.hidden = !isRegister;

  $('#loginTab').classList.toggle('is-active', !isRegister);
  $('#registerTab').classList.toggle('is-active', isRegister);

  $('#loginTab').setAttribute('aria-selected', String(!isRegister));
  $('#registerTab').setAttribute('aria-selected', String(isRegister));

  $('#authTitle').textContent = isRegister
    ? 'Create your account.'
    : 'Welcome back.';

  $('#authDescription').textContent = isRegister
    ? 'Make a DriveMate account to keep your favourites and bookings.'
    : 'Sign in to keep your saved rides and bookings together.';
}

function openAuth(view = 'login') {
  setAuthView(view);
  openModal('authModal');
}

function updateHeader() {
  const user = currentUser();

  const authButton = $('#authOpenButton');
  const logoutButton = $('#logoutButton');
  const greeting = $('#userGreeting');

  if (authButton) authButton.hidden = Boolean(user);
  if (logoutButton) logoutButton.hidden = !user;

  if (greeting) {
    greeting.hidden = !user;
    greeting.textContent = user
      ? `Hi, ${user.name.split(' ')[0]}`
      : '';
  }

  const bookingsButton = $('#myBookingsButton');

  if (bookingsButton) {
    bookingsButton.textContent = user
      ? 'My bookings'
      : 'Bookings';
  }

  const savedButton = $('#savedSignInButton');

  if (savedButton) {
    savedButton.textContent = user
      ? 'Browse the fleet'
      : 'Sign in to save rides';
  }

  renderSavedVehicles();
}

function getSavedIds(userId) {
  return readArray(STORAGE.saved)
    .filter(item => item.userId === userId)
    .map(item => item.vehicleId);
}

function isSaved(vehicleId) {
  const user = currentUser();

  if (!user) return false;

  return getSavedIds(user.id).includes(vehicleId);
}

function toggleSaved(vehicleId) {
  const user = currentUser();

  if (!user) {
    showToast('Sign in to save vehicles to your shortlist.');
    openAuth('login');
    return;
  }

  const saved = readArray(STORAGE.saved);

  const existingIndex = saved.findIndex(
    item => item.userId === user.id &&
      item.vehicleId === vehicleId
  );

  if (existingIndex >= 0) {
    saved.splice(existingIndex, 1);

    if (!writeArray(STORAGE.saved, saved)) return;

    showToast('Removed from your saved rides.');
  } else {
    saved.push({
      userId: user.id,
      vehicleId
    });

    if (!writeArray(STORAGE.saved, saved)) return;

    showToast('Added to your saved rides.');
  }

  renderVehicles();
  renderSavedVehicles();
}

function vehicleCard(vehicle, savedContext = false) {
  const saved = isSaved(vehicle.id);

  const saveLabel = saved
    ? 'Remove from saved rides'
    : 'Save this ride';

  const saveText = saved ? '♥' : '♡';

  return `
    <article class="vehicle-card">
      <div class="vehicle-photo-wrap">

        <img
          class="vehicle-photo"
          src="${vehicle.image}"
          alt="${escapeHTML(vehicle.name)}"
          loading="lazy"
          referrerpolicy="no-referrer"
        >

        <span class="vehicle-tag">
          ${escapeHTML(vehicle.categoryLabel)}
        </span>

        <button
          class="save-button ${saved ? 'is-saved' : ''}"
          type="button"
          data-save="${vehicle.id}"
          aria-label="${saveLabel}"
          aria-pressed="${saved}"
        >${saveText}</button>

      </div>

      <div class="vehicle-info">

        <span class="vehicle-type">
          ${escapeHTML(vehicle.categoryLabel)}
        </span>

        <h3>${escapeHTML(vehicle.name)}</h3>

        <p class="vehicle-description">
          ${escapeHTML(vehicle.description)}
        </p>

        <div class="vehicle-specs">
          <span>♙ ${vehicle.seats} seats</span>
          <span>⛽ ${escapeHTML(vehicle.fuel)}</span>
          <span>⚙ ${escapeHTML(vehicle.transmission)}</span>
        </div>

        <div class="vehicle-footer">

          <div class="vehicle-price">
            ${formatMoney(vehicle.price)}
            <small> / day</small>
          </div>

          <button
            class="rent-button"
            type="button"
            data-book="${vehicle.id}"
          >${savedContext ? 'Book ride' : 'View & book'} ↗</button>

        </div>
      </div>
    </article>
  `;
}

function filteredVehicles() {
  const keyword = $('#vehicleSearch').value.trim().toLowerCase();
  const category = $('#vehicleCategory').value;

  return VEHICLES.filter(vehicle => {
    const matchesText =
      `${vehicle.name} ${vehicle.categoryLabel} ${vehicle.fuel}`
        .toLowerCase()
        .includes(keyword);

    const matchesCategory =
      category === 'all' || vehicle.category === category;

    const matchesChip =
      activeCategory === 'all' ||
      vehicle.category === activeCategory;

    return matchesText && matchesCategory && matchesChip;
  });
}

function updateFilterButtons() {
  $$('[data-filter]').forEach(button => {
    const active = button.dataset.filter === activeCategory;

    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function renderVehicles() {
  const grid = $('#vehicleGrid');

  if (!grid) return;

  const vehicles = filteredVehicles();

  grid.innerHTML = vehicles
    .map(vehicle => vehicleCard(vehicle))
    .join('');

  $('#vehicleCount').textContent =
    `${vehicles.length} ${vehicles.length === 1 ? 'vehicle' : 'vehicles'}`;

  $('#vehicleEmptyState').hidden = vehicles.length !== 0;

  updateFilterButtons();
}

function renderSavedVehicles() {
  const user = currentUser();

  const savedGrid = $('#savedGrid');
  const emptyState = $('#savedEmptyState');

  if (!savedGrid || !emptyState) return;

  if (!user) {
    savedGrid.innerHTML = '';
    $('#savedCount').textContent = 'Sign in to save';
    emptyState.hidden = false;
    return;
  }

  const ids = getSavedIds(user.id);

  const savedVehicles = ids
    .map(id => VEHICLES.find(vehicle => vehicle.id === id))
    .filter(Boolean);

  $('#savedCount').textContent =
    `${savedVehicles.length} saved`;

  savedGrid.innerHTML = savedVehicles
    .map(vehicle => vehicleCard(vehicle, true))
    .join('');

  emptyState.hidden = savedVehicles.length > 0;

  $('#savedSignInButton').textContent = 'Explore vehicles';
}

function openBooking(vehicleId) {
  const user = currentUser();

  if (!user) {
    showToast('Sign in before making a booking.');
    openAuth('login');
    return;
  }

  const vehicle = VEHICLES.find(item => item.id === vehicleId);

  if (!vehicle) return;

  selectedVehicleId = vehicleId;

  $('#bookingVehicleName').textContent =
    `${vehicle.name} · ${formatMoney(vehicle.price)} per day`;

  $('#pickupDate').min = todayString();
  $('#returnDate').min = todayString();

  $('#pickupDate').value = todayString();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const nextDay = [
    tomorrow.getFullYear(),
    String(tomorrow.getMonth() + 1).padStart(2, '0'),
    String(tomorrow.getDate()).padStart(2, '0')
  ].join('-');

  $('#returnDate').value = nextDay;

  $('#bookingFormMessage').textContent = '';

  updateBookingEstimate();

  openModal('bookingModal');
}

function updateBookingEstimate() {
  const vehicle = VEHICLES.find(
    item => item.id === selectedVehicleId
  );

  const pickup = $('#pickupDate').value;
  const returns = $('#returnDate').value;

  if (!vehicle || !pickup || !returns) return;

  const days =
    dateToDayNumber(returns) - dateToDayNumber(pickup);

  $('#dailyRate').textContent = formatMoney(vehicle.price);

  if (days <= 0) {
    $('#rentalDays').textContent = 'Invalid dates';
    $('#estimatedTotal').textContent = '—';

    $('#bookingFormMessage').textContent =
      'Return date must be after the pickup date.';

    return;
  }

  $('#rentalDays').textContent =
    `${days} ${days === 1 ? 'day' : 'days'}`;

  $('#estimatedTotal').textContent =
    formatMoney(days * vehicle.price);

  $('#bookingFormMessage').textContent = '';
}

function renderBookings() {
  const user = currentUser();

  if (!user) {
    $('#bookingList').innerHTML = '';
    $('#bookingEmptyState').hidden = false;

    $('#bookingEmptyState h3').textContent =
      'Sign in to view bookings';

    $('#bookingEmptyState p').textContent =
      'Your booking history is linked to the account you use on this browser.';

    return;
  }

  const bookings = readArray(STORAGE.bookings)
    .filter(booking => booking.userId === user.id)
    .sort((a, b) =>
      new Date(b.createdAt) - new Date(a.createdAt)
    );

  $('#bookingEmptyState').hidden = bookings.length > 0;

  $('#bookingEmptyState h3').textContent = 'No bookings yet';

  $('#bookingEmptyState p').textContent =
    'When you confirm a rental, the details will show up here.';

  $('#bookingList').innerHTML = bookings.map(booking => {
    const isCancelled = booking.status === 'Cancelled';

    return `
      <article class="booking-row">

        <div class="booking-vehicle">
          <strong>${escapeHTML(booking.vehicleName)}</strong>
          <span>
            Booking ID:
            ${escapeHTML(booking.id.slice(0, 8).toUpperCase())}
          </span>
        </div>

        <div class="booking-detail">
          <strong>
            ${formatDate(booking.pickupDate)}
            –
            ${formatDate(booking.returnDate)}
          </strong>
          <span>
            ${booking.days} days ·
            ${formatMoney(booking.dailyRate)} / day
          </span>
        </div>

        <div class="booking-detail">
          <strong>${formatMoney(booking.total)}</strong>
          <span class="booking-status ${isCancelled ? 'cancelled' : ''}">
            ${escapeHTML(booking.status)}
          </span>
        </div>

        <div class="booking-actions">
          <button
            class="cancel-booking-button"
            type="button"
            data-cancel-booking="${escapeHTML(booking.id)}"
            ${isCancelled ? 'disabled' : ''}
          >
            ${isCancelled ? 'Cancelled' : 'Cancel booking'}
          </button>
        </div>

      </article>
    `;
  }).join('');
}

function showBookings() {
  const user = currentUser();

  if (!user) {
    showToast('Sign in to view your bookings.');
    openAuth('login');
    return;
  }

  $('#bookingsSection').hidden = false;

  renderBookings();

  $('#bookingsSection').scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
}

async function handleRegister(event) {
  event.preventDefault();

  const name = $('#registerName').value.trim().replace(/\s+/g, ' ');
  const email = $('#registerEmail').value.trim().toLowerCase();
  const password = $('#registerPassword').value;

  if (name.length < 2) {
    showToast('Enter your name (at least 2 characters).');
    return;
  }

  if (password.length < 8) {
    showToast('Use a password with at least 8 characters.');
    return;
  }

  const users = readArray(STORAGE.users);

  if (users.some(user => user.email === email)) {
    showToast('An account with that email already exists.');
    return;
  }

  const submitButton =
    $('#registerForm button[type="submit"]');

  submitButton.disabled = true;
  submitButton.textContent = 'Creating account…';

  try {
    const salt = createSalt();
    const passwordHash = await hashPassword(password, salt);

    const user = {
      id: makeId(),
      name,
      email,
      salt,
      passwordHash,
      createdAt: new Date().toISOString()
    };

    users.push(user);

    if (!writeArray(STORAGE.users, users)) return;
    if (!setSession(user)) return;

    $('#registerForm').reset();

    closeModal('authModal');

    updateHeader();

    showToast(`Welcome to DriveMate, ${name.split(' ')[0]}!`);

  } catch (error) {
    console.error(error);

    showToast(
      error.message || 'Could not create the account. Try again.'
    );

  } finally {
    submitButton.disabled = false;

    submitButton.innerHTML =
      'Create account <span aria-hidden="true">→</span>';
  }
}

async function handleLogin(event) {
  event.preventDefault();

  const email = $('#loginEmail').value.trim().toLowerCase();
  const password = $('#loginPassword').value;

  const user = readArray(STORAGE.users)
    .find(item => item.email === email);

  if (!user) {
    showToast('No account found. Create an account first.');
    return;
  }

  const submitButton =
    $('#loginForm button[type="submit"]');

  submitButton.disabled = true;
  submitButton.textContent = 'Signing in…';

  try {
    const candidateHash =
      await hashPassword(password, user.salt);

    if (candidateHash !== user.passwordHash) {
      showToast('The email or password is incorrect.');
      return;
    }

    if (!setSession(user)) return;

    $('#loginForm').reset();

    closeModal('authModal');

    updateHeader();

    showToast(`Welcome back, ${user.name.split(' ')[0]}!`);

  } catch (error) {
    console.error(error);

    showToast(error.message || 'Could not sign in. Try again.');

  } finally {
    submitButton.disabled = false;

    submitButton.innerHTML =
      'Sign in <span aria-hidden="true">→</span>';
  }
}

function logout() {
  localStorage.removeItem(STORAGE.session);

  $('#bookingsSection').hidden = true;

  updateHeader();
  renderVehicles();

  showToast('You have been signed out.');
}

function handleBooking(event) {
  event.preventDefault();

  const user = currentUser();

  const vehicle = VEHICLES.find(
    item => item.id === selectedVehicleId
  );

  if (!user || !vehicle) {
    showToast('Sign in and choose a vehicle before booking.');

    closeModal('bookingModal');
    openAuth('login');

    return;
  }

  const pickupDate = $('#pickupDate').value;
  const returnDate = $('#returnDate').value;

  if (!pickupDate || !returnDate || pickupDate < todayString()) {
    $('#bookingFormMessage').textContent =
      'Choose a valid pickup date.';
    return;
  }

  const days =
    dateToDayNumber(returnDate) - dateToDayNumber(pickupDate);

  if (days <= 0) {
    $('#bookingFormMessage').textContent =
      'Return date must be after the pickup date.';
    return;
  }

  const booking = {
    id: makeId(),
    userId: user.id,
    vehicleId: vehicle.id,
    vehicleName: vehicle.name,
    pickupDate,
    returnDate,
    days,
    dailyRate: vehicle.price,
    total: days * vehicle.price,
    status: 'Confirmed',
    createdAt: new Date().toISOString()
  };

  const bookings = readArray(STORAGE.bookings);

  bookings.push(booking);

  if (!writeArray(STORAGE.bookings, bookings)) return;

  closeModal('bookingModal');

  showToast('Your demo booking has been saved.');

  $('#bookingsSection').hidden = false;

  renderBookings();

  $('#bookingsSection').scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
}

function cancelBooking(bookingId) {
  const user = currentUser();

  if (!user) return;

  const bookings = readArray(STORAGE.bookings);

  const booking = bookings.find(item =>
    item.id === bookingId &&
    item.userId === user.id
  );

  if (!booking || booking.status === 'Cancelled') return;

  if (!window.confirm(
    `Cancel the ${booking.vehicleName} demo booking?`
  )) return;

  booking.status = 'Cancelled';
  booking.cancelledAt = new Date().toISOString();

  if (writeArray(STORAGE.bookings, bookings)) {
    renderBookings();
    showToast('Booking marked as cancelled.');
  }
}

function clearFilters() {
  $('#vehicleSearch').value = '';
  $('#vehicleCategory').value = 'all';

  activeCategory = 'all';

  renderVehicles();
}

function setupEvents() {
  $('#authOpenButton').addEventListener(
    'click',
    () => openAuth('login')
  );

  $('#savedSignInButton').addEventListener('click', () => {
    if (currentUser()) {
      document.querySelector('#fleet').scrollIntoView({
        behavior: 'smooth'
      });
    } else {
      openAuth('register');
    }
  });

  $('#logoutButton').addEventListener('click', logout);

  $('#myBookingsButton').addEventListener(
    'click',
    showBookings
  );

  $('#closeBookingsButton').addEventListener('click', () => {
    $('#bookingsSection').hidden = true;
  });

  $$('[data-auth-view]').forEach(button => {
    button.addEventListener('click', () => {
      setAuthView(button.dataset.authView);
    });
  });

  $('#loginForm').addEventListener('submit', handleLogin);
  $('#registerForm').addEventListener('submit', handleRegister);
  $('#bookingForm').addEventListener('submit', handleBooking);

  $('#pickupDate').addEventListener('change', () => {
    $('#returnDate').min = $('#pickupDate').value || todayString();
    updateBookingEstimate();
  });

  $('#returnDate').addEventListener(
    'change',
    updateBookingEstimate
  );

  $('#vehicleSearchForm').addEventListener('submit', event => {
    event.preventDefault();

    activeCategory = 'all';

    renderVehicles();

    $('#fleet').scrollIntoView({
      behavior: 'smooth'
    });
  });

  $('#vehicleSearch').addEventListener(
    'input',
    renderVehicles
  );

  $('#vehicleCategory').addEventListener('change', () => {
    activeCategory = 'all';
    renderVehicles();
  });

  $('#showAllVehicles').addEventListener(
    'click',
    clearFilters
  );

  $('#clearFiltersButton').addEventListener(
    'click',
    clearFilters
  );

  $$('[data-category]').forEach(button => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.category;

      $('#vehicleCategory').value = 'all';
      $('#vehicleSearch').value = '';

      renderVehicles();

      $('#fleet').scrollIntoView({
        behavior: 'smooth'
      });
    });
  });

  $$('[data-filter]').forEach(button => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.filter;

      $('#vehicleCategory').value = 'all';

      renderVehicles();
    });
  });

  document.addEventListener('click', event => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const saveButton = target.closest('[data-save]');

    if (saveButton) {
      toggleSaved(saveButton.dataset.save);
      return;
    }

    const bookButton = target.closest('[data-book]');

    if (bookButton) {
      openBooking(bookButton.dataset.book);
      return;
    }

    const cancelButton = target.closest('[data-cancel-booking]');

    if (cancelButton) {
      cancelBooking(cancelButton.dataset.cancelBooking);
      return;
    }

    const closeButton = target.closest('[data-close-modal]');

    if (closeButton) {
      closeModal(closeButton.dataset.closeModal);
    }
  });

  $('#mobileMenuButton').addEventListener('click', () => {
    const nav = $('.main-nav');

    const isOpen = nav.classList.toggle('is-open');

    $('#mobileMenuButton').setAttribute(
      'aria-expanded',
      String(isOpen)
    );
  });

  $$('.main-nav a').forEach(link => {
    link.addEventListener('click', () => {
      $('.main-nav').classList.remove('is-open');

      $('#mobileMenuButton').setAttribute(
        'aria-expanded',
        'false'
      );
    });
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeModal('authModal');
      closeModal('bookingModal');
    }
  });

  // Display a fallback when a remote photo cannot load.
  document.addEventListener('error', event => {
    const image = event.target;

    if (
      !(image instanceof HTMLImageElement) ||
      !image.classList.contains('vehicle-photo')
    ) return;

    image.src = 'data:image/svg+xml;charset=UTF-8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="520" viewBox="0 0 900 520"><rect width="900" height="520" fill="#e7ebe5"/><text x="450" y="245" text-anchor="middle" font-family="Arial" font-size="34" fill="#58665d">Vehicle photo unavailable</text><text x="450" y="292" text-anchor="middle" font-family="Arial" font-size="22" fill="#829087">Please check the image source</text></svg>'
      );

    image.alt = `${image.alt} - photo unavailable`;

  }, true);
}

function init() {
  setupEvents();
  updateHeader();
  renderVehicles();
  renderBookings();
}

document.addEventListener('DOMContentLoaded', init);
