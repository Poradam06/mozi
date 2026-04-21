const movies = [
    { id: 1, title: 'Harry Potter és a bölcsek köve', description: 'Harry Potter első mozifilmje, ahol a varázslótanonc felfedezi, hogy ő egy igazi varázsló.', image: 'letöltés.jpg' },
    { id: 2, title: 'Mátrix', description: 'Neo ráébred, hogy a világ, amiben él, valójában egy számítógépes szimuláció.', image: 'matrix.jpg' },
    { id: 3, title: 'Titanic', description: 'Romantikus dráma egy legendás óceánjáróról és két fiatal szerelméről.', image: 'images.webp' },
    { id: 4, title: 'Eredet', description: 'Dom Cobb egy álomban zajló kémkedésben vesz részt, ahol az információkat a tudatalatti rejti.', image: 'eredet.jpg' }
];

const showtimes = [
    { id: 1, movieId: 1, time: '18:00', roomId: 1 },
    { id: 2, movieId: 1, time: '20:00', roomId: 1 },
    { id: 3, movieId: 2, time: '17:30', roomId: 1 },
    { id: 4, movieId: 2, time: '21:00', roomId: 1 },
    { id: 5, movieId: 3, time: '16:00', roomId: 1 },
    { id: 6, movieId: 3, time: '19:30', roomId: 1 },
    { id: 7, movieId: 4, time: '17:00', roomId: 1 },
    { id: 8, movieId: 4, time: '20:30', roomId: 1 }
];

const rooms = [
    { id: 1, name: 'Terem 1', rows: 5, cols: 5 }
];

const ticketPrice = 2000;

let currentView = 'home';
let currentMovie = null;
let currentShowtime = null;
let selectedSeats = [];
let cart = [];

const STORAGE_BOOKINGS = 'bookings';


function loadBookings() {
    const bookings = JSON.parse(localStorage.getItem(STORAGE_BOOKINGS) || '[]');
    return bookings;
}


function saveBookings(bookings) {
    localStorage.setItem(STORAGE_BOOKINGS, JSON.stringify(bookings));
}


function getSeatStatus(roomId, row, col) {
    const bookings = loadBookings();
    const occupied = bookings.some(b => b.roomId === roomId && b.row === row && b.col === col);
    const selected = selectedSeats.some(s => s.row === row && s.col === col);
    if (occupied) return 'occupied';
    if (selected) return 'selected';
    return 'available';
}


function renderMovies() {
    const content = `
        <h2>Válassz filmet</h2>
        <div class="movie-list">
            ${movies.map(movie => `
                <div class="movie-card">
                    <img src="${movie.image}" alt="${movie.title}">
                    <h3>${movie.title}</h3>
                    <p>${movie.description}</p>
                    <button onclick="selectMovie(${movie.id})">Választás</button>
                </div>
            `).join('')}
        </div>
    `;
    document.getElementById('mainContent').innerHTML = content;
}

function renderShowtimes() {
    const movieShowtimes = showtimes.filter(st => st.movieId === currentMovie.id);
    const content = `
        <h2>Válassz időpontot: ${currentMovie.title}</h2>
        <div class="showtime-selector">
            <select id="showtimeSelect">
                <option value="">Válassz időpontot</option>
                ${movieShowtimes.map(st => `<option value="${st.id}">${st.time}</option>`).join('')}
            </select>
            <button onclick="selectShowtime()">Tovább</button>
        </div>
    `;
    document.getElementById('mainContent').innerHTML = content;
}

function renderSeats() {
    const room = rooms.find(r => r.id === currentShowtime.roomId);
    const seats = [];
    for (let row = 1; row <= room.rows; row++) {
        for (let col = 1; col <= room.cols; col++) {
            const status = getSeatStatus(room.id, row, col);
            seats.push(`<div class="seat ${status}" data-row="${row}" data-col="${col}" onclick="toggleSeat(${row}, ${col})">${row}${col}</div>`);
        }
    }
    const content = `
        <h2>Ülés kiválasztás: ${currentMovie.title} - ${currentShowtime.time}</h2>
        <div class="seat-map">${seats.join('')}</div>
        <button onclick="addToCart()">Hozzáadás kosárhoz</button>
        <button onclick="goToCart()">Kosár megtekintése</button>
    `;
    document.getElementById('mainContent').innerHTML = content;
}

function renderCart() {
    const total = cart.length * ticketPrice;
    const content = `
        <h2>Kosár</h2>
        <div class="cart">
            ${cart.length === 0 ? '<p>A kosár üres.</p>' : cart.map(item => `
                <div class="cart-item">
                    <span>${item.movie} - ${item.time} - Sor ${item.row}, Oszlop ${item.col}</span>
                    <span>${ticketPrice} Ft</span>
                </div>
            `).join('')}
            <div class="cart-total">Összesen: ${total} Ft</div>
        </div>
        <button onclick="goToPayment()">Fizetés</button>
        <button onclick="goHome()" class="back-button">Vissza</button>
    `;
    document.getElementById('mainContent').innerHTML = content;
    updateCartCount();
}

function renderPayment() {
    const total = cart.length * ticketPrice;
    const content = `
        <h2>Fizetés</h2>
        <div class="payment-form">
            <h3>Összeg: ${total} Ft</h3>
            <input type="text" placeholder="Név" id="name">
            <input type="email" placeholder="Email" id="email">
            <input type="text" placeholder="Kártyaszám" id="card">
            <button onclick="processPayment()">Fizetés</button>
            <button onclick="goToCart()" class="back-button">Vissza</button>
        </div>
    `;
    document.getElementById('mainContent').innerHTML = content;
}
function selectMovie(movieId) {
    currentMovie = movies.find(m => m.id === movieId);
    currentView = 'showtimes';
    renderShowtimes();
}

function selectShowtime() {
    const showtimeId = parseInt(document.getElementById('showtimeSelect').value);
    if (!showtimeId) return alert('Válassz időpontot!');
    currentShowtime = showtimes.find(st => st.id === showtimeId);
    currentView = 'seats';
    renderSeats();
}

function toggleSeat(row, col) {
    const status = getSeatStatus(currentShowtime.roomId, row, col);
    if (status === 'occupied') return;
    const index = selectedSeats.findIndex(s => s.row === row && s.col === col);
    if (index > -1) {
        selectedSeats.splice(index, 1);
    } else {
        selectedSeats.push({ row, col });
    }
    renderSeats();
}

function addToCart() {
    if (selectedSeats.length === 0) return alert('Válassz üléseket!');
    selectedSeats.forEach(seat => {
        cart.push({
            movie: currentMovie.title,
            time: currentShowtime.time,
            roomId: currentShowtime.roomId,
            row: seat.row,
            col: seat.col
        });
    });
    selectedSeats = [];
    alert('Hozzáadva a kosárhoz!');
    renderSeats();
    updateCartCount();
}

function goToCart() {
    currentView = 'cart';
    renderCart();
}

function goToPayment() {
    if (cart.length === 0) return alert('A kosár üres!');
    currentView = 'payment';
    renderPayment();
}

function processPayment() {
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const card = document.getElementById('card').value;
    if (!name || !email || !card) return alert('Töltsd ki az összes mezőt!');
    const bookings = loadBookings();
    cart.forEach(item => {
        bookings.push({
            movie: item.movie,
            time: item.time,
            roomId: item.roomId,
            row: item.row,
            col: item.col,
            name,
            email
        });
    });
    saveBookings(bookings);
    cart = [];
    selectedSeats = [];
    alert('Fizetés sikeres! Jegyek elküldve email-ben.');
    goHome();
}

function goHome() {
    currentView = 'home';
    currentMovie = null;
    currentShowtime = null;
    selectedSeats = [];
    renderMovies();
}

function updateCartCount() {
    document.getElementById('cartCount').textContent = cart.length;
}

document.getElementById('homeBtn').addEventListener('click', goHome);
document.getElementById('cartBtn').addEventListener('click', () => {
    if (cart.length === 0) return alert('A kosár üres!');
    goToCart();
});

renderMovies();
