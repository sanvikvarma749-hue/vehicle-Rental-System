
const vehicles = [
    {
        id: 1,
        name: "Hyundai i20",
        category: "car",
        seats: 5,
        fuel: "Petrol",
        transmission: "Manual",
        price: 1800,
        image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70"
    },
    {
        id: 2,
        name: "Toyota Fortuner",
        category: "suv",
        seats: 7,
        fuel: "Diesel",
        transmission: "Automatic",
        price: 4200,
        image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b"
    },
    {
        id: 3,
        name: "Honda City",
        category: "car",
        seats: 5,
        fuel: "Petrol",
        transmission: "Automatic",
        price: 2300,
        image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d"
    },
    {
        id: 4,
        name: "Royal Enfield",
        category: "bike",
        seats: 2,
        fuel: "Petrol",
        transmission: "Manual",
        price: 900,
        image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39"
    },
    {
        id: 5,
        name: "Kia Seltos",
        category: "suv",
        seats: 5,
        fuel: "Diesel",
        transmission: "Automatic",
        price: 3000,
        image: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c"
    },
    {
        id: 6,
        name: "Yamaha MT-15",
        category: "bike",
        seats: 2,
        fuel: "Petrol",
        transmission: "Manual",
        price: 750,
        image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc"
    }
];

const vehicleList = document.getElementById("vehicleList");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const bookingModal = document.getElementById("bookingModal");
const bookingForm = document.getElementById("bookingForm");

const bookingStorageKey = "drivemate_bookings";

let selectedPrice = 0;

function getBookings() {
    try {
        return JSON.parse(localStorage.getItem(bookingStorageKey)) || [];
    } catch (error) {
        return [];
    }
}

function saveBookings(bookings) {
    localStorage.setItem(bookingStorageKey, JSON.stringify(bookings));
}

function renderVehicles(list = vehicles) {
    vehicleList.innerHTML = "";

    document.getElementById("vehicleCount").textContent =
        `${list.length} vehicles found`;

    if (list.length === 0) {
        vehicleList.innerHTML =
            "<p>No vehicles match your search. Try another option.</p>";
        return;
    }

    list.forEach(vehicle => {
        const card = document.createElement("article");
        card.className = "vehicle-card";

        card.innerHTML = `
            <img src="${vehicle.image}"
                 alt="${vehicle.name}"
                 onerror="this.src='https://placehold.co/600x300?text=Vehicle'">

            <div class="vehicle-info">
                <h3>${vehicle.name}</h3>

                <div class="vehicle-details">
                    <span>👥 ${vehicle.seats} Seats</span>
                    <span>⛽ ${vehicle.fuel}</span>
                    <span>⚙ ${vehicle.transmission}</span>
                </div>

                <div class="vehicle-bottom">
                    <div class="price">
                        ₹${vehicle.price.toLocaleString("en-IN")}
                        <small>/ day</small>
                    </div>

                    <button class="rent-btn"
                        onclick="openBooking(${vehicle.id})">
                        Rent Now
                    </button>
                </div>
            </div>
        `;

        vehicleList.appendChild(card);
    });
}

function searchVehicles() {
    const keyword = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;

    const filtered = vehicles.filter(vehicle => {
        const matchesName = vehicle.name.toLowerCase().includes(keyword);
        const matchesCategory =
            category === "all" || vehicle.category === category;

        return matchesName && matchesCategory;
    });

    renderVehicles(filtered);
}

document.getElementById("searchBtn")
    .addEventListener("click", searchVehicles);

searchInput.addEventListener("input", searchVehicles);
categoryFilter.addEventListener("change", searchVehicles);

// Set minimum booking date to today
const today = new Date();
const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

const pickupDate = document.getElementById("pickupDate");
const returnDate = document.getElementById("returnDate");

pickupDate.min = todayString;
returnDate.min = todayString;

function openBooking(id) {
    const vehicle = vehicles.find(item => item.id === id);

    if (!vehicle) return;

    selectedPrice = vehicle.price;

    document.getElementById("vehicleId").value = vehicle.id;
    document.getElementById("selectedVehicle").textContent =
        `Book ${vehicle.name}`;

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const nextDay = new Date();
    nextDay.setDate(nextDay.getDate() + 2);

    pickupDate.value = formatDate(tomorrow);
    returnDate.value = formatDate(nextDay);

    pickupDate.min = todayString;
    returnDate.min = pickupDate.value;

    updateTotal();

    bookingModal.classList.add("show");
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function updateTotal() {
    const start = new Date(pickupDate.value + "T00:00:00");
    const end = new Date(returnDate.value + "T00:00:00");

    if (!pickupDate.value || !returnDate.value || end <= start) {
        document.getElementById("totalPrice").textContent = "₹0";
        return;
    }

    const days = Math.round((end - start) / 86400000);
    const total = days * selectedPrice;

    document.getElementById("totalPrice").textContent =
        `₹${total.toLocaleString("en-IN")}`;
}

pickupDate.addEventListener("change", () => {
    returnDate.min = pickupDate.value;

    if (returnDate.value <= pickupDate.value) {
        const nextDay = new Date(pickupDate.value + "T00:00:00");
        nextDay.setDate(nextDay.getDate() + 1);
        returnDate.value = formatDate(nextDay);
    }

    updateTotal();
});

returnDate.addEventListener("change", updateTotal);

document.getElementById("closeModal").addEventListener("click", () => {
    bookingModal.classList.remove("show");
});

bookingModal.addEventListener("click", event => {
    if (event.target === bookingModal) {
        bookingModal.classList.remove("show");
    }
});

bookingForm.addEventListener("submit", event => {
    event.preventDefault();

    const vehicleId = Number(document.getElementById("vehicleId").value);
    const vehicle = vehicles.find(item => item.id === vehicleId);

    const name = document.getElementById("customerName").value.trim();
    const email = document.getElementById("customerEmail").value.trim();
    const start = pickupDate.value;
    const end = returnDate.value;

    if (!vehicle || !name || !email || !start || !end) {
        showToast("Please fill in all the details.");
        return;
    }

    if (start < todayString || end <= start) {
        showToast("Please select valid pickup and return dates.");
        return;
    }

    const days = Math.round(
        (new Date(end + "T00:00:00") -
         new Date(start + "T00:00:00")) / 86400000
    );

    const total = days * vehicle.price;

    const newBooking = {
        id: Date.now(),
        customer: name,
        email: email,
        vehicle: vehicle.name,
        pickup: start,
        returning: end,
        days: days,
        total: total,
        status: "Confirmed"
    };

    const bookings = getBookings();
    bookings.push(newBooking);
    saveBookings(bookings);

    bookingForm.reset();
    bookingModal.classList.remove("show");

    showToast("Your booking has been saved!");
    renderBookings();

    document.getElementById("bookingsSection").hidden = false;
});

function renderBookings() {
    const bookingList = document.getElementById("bookingList");
    const bookings = getBookings();

    bookingList.innerHTML = "";

    if (bookings.length === 0) {
        bookingList.innerHTML = "<p>You have no bookings yet.</p>";
        return;
    }

    bookings.slice().reverse().forEach(booking => {
        const item = document.createElement("div");
        item.className = "booking-item";

        const details = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = booking.vehicle;

        const info = document.createElement("p");
        info.textContent =
            `${booking.customer} • ${booking.pickup} to ${booking.returning}`;

        const cost = document.createElement("p");
        cost.textContent =
            `₹${booking.total.toLocaleString("en-IN")} (${booking.days} days)`;

        const status = document.createElement("span");
        status.className = "status";
        status.textContent = booking.status;

        details.append(heading, info, cost, status);
        item.appendChild(details);

        if (booking.status === "Confirmed") {
            const cancel = document.createElement("button");
            cancel.className = "cancel-btn";
            cancel.textContent = "Cancel Booking";
            cancel.addEventListener("click", () => {
                cancelBooking(booking.id);
            });

            item.appendChild(cancel);
        }

        bookingList.appendChild(item);
    });
}

function cancelBooking(id) {
    const bookings = getBookings().map(booking => {
        if (booking.id === id) {
            return { ...booking, status: "Cancelled" };
        }

        return booking;
    });

    saveBookings(bookings);
    renderBookings();
    showToast("Booking cancelled.");
}

document.getElementById("myBookings").addEventListener("click", () => {
    document.getElementById("bookingsSection").hidden = false;
    renderBookings();

    document.getElementById("bookingsSection")
        .scrollIntoView({ behavior: "smooth" });
});

document.getElementById("closeBookings").addEventListener("click", () => {
    document.getElementById("bookingsSection").hidden = true;
});

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.style.display = "block";

    setTimeout(() => {
        toast.style.display = "none";
    }, 3000);
}

// Show vehicles when the page first loads
renderVehicles();
