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


// ================================
// STORAGE KEYS
// ================================

const usersStorageKey = "drivemate_users";
const currentUserKey = "drivemate_current_user";
const bookingStorageKey = "drivemate_bookings";


// ================================
// DOM ELEMENTS
// ================================

const vehicleList =
    document.getElementById("vehicleList");

const searchInput =
    document.getElementById("searchInput");

const categoryFilter =
    document.getElementById("categoryFilter");

const bookingModal =
    document.getElementById("bookingModal");

const bookingForm =
    document.getElementById("bookingForm");

const authModal =
    document.getElementById("authModal");

const loginBtn =
    document.getElementById("loginBtn");

const logoutBtn =
    document.getElementById("logoutBtn");

const welcomeUser =
    document.getElementById("welcomeUser");

const myBookings =
    document.getElementById("myBookings");

const bookingsSection =
    document.getElementById("bookingsSection");

const bookingList =
    document.getElementById("bookingList");

const closeBookings =
    document.getElementById("closeBookings");

const toast =
    document.getElementById("toast");


// ================================
// USER FUNCTIONS
// ================================

function getUsers() {

    try {

        return JSON.parse(
            localStorage.getItem(usersStorageKey)
        ) || [];

    } catch (error) {

        return [];

    }
}


function saveUsers(users) {

    localStorage.setItem(
        usersStorageKey,
        JSON.stringify(users)
    );

}


function getCurrentUser() {

    try {

        return JSON.parse(
            localStorage.getItem(currentUserKey)
        );

    } catch (error) {

        return null;

    }

}


function setCurrentUser(user) {

    localStorage.setItem(
        currentUserKey,
        JSON.stringify(user)
    );

}


function logout() {

    localStorage.removeItem(currentUserKey);

    updateAuthUI();

    showToast("Logged out successfully.");

    bookingsSection.hidden = true;

}


// ================================
// AUTH UI
// ================================

function updateAuthUI() {

    const user = getCurrentUser();

    if (user) {

        welcomeUser.textContent =
            `Hi, ${user.name}`;

        loginBtn.hidden = true;

        logoutBtn.hidden = false;

        myBookings.hidden = false;

    } else {

        welcomeUser.textContent = "";

        loginBtn.hidden = false;

        logoutBtn.hidden = true;

        myBookings.hidden = false;

    }

}


// ================================
// SHOW LOGIN
// ================================

function openLogin() {

    authModal.style.display = "flex";

    document.getElementById("loginPanel").hidden = false;

    document.getElementById("registerPanel").hidden = true;

}


function openRegister() {

    authModal.style.display = "flex";

    document.getElementById("loginPanel").hidden = true;

    document.getElementById("registerPanel").hidden = false;

}


function closeAuthModal() {

    authModal.style.display = "none";

}


// ================================
// REGISTER
// ================================

document
    .getElementById("registerForm")
    .addEventListener("submit", function (event) {

        event.preventDefault();

        const name =
            document.getElementById("registerName")
                .value.trim();

        const email =
            document.getElementById("registerEmail")
                .value.trim()
                .toLowerCase();

        const password =
            document.getElementById("registerPassword")
                .value;


        const users = getUsers();


        const existingUser =
            users.find(user =>
                user.email === email
            );


        if (existingUser) {

            showToast(
                "An account with this email already exists."
            );

            return;

        }


        const newUser = {

            id: Date.now(),

            name: name,

            email: email,

            password: password

        };


        users.push(newUser);

        saveUsers(users);


        setCurrentUser({
            id: newUser.id,
            name: newUser.name,
            email: newUser.email
        });


        document
            .getElementById("registerForm")
            .reset();


        closeAuthModal();

        updateAuthUI();

        showToast(
            "Account created successfully!"
        );

    });


// ================================
// LOGIN
// ================================

document
    .getElementById("loginForm")
    .addEventListener("submit", function (event) {

        event.preventDefault();

        const email =
            document.getElementById("loginEmail")
                .value.trim()
                .toLowerCase();

        const password =
            document.getElementById("loginPassword")
                .value;


        const users = getUsers();


        const user =
            users.find(item =>
                item.email === email &&
                item.password === password
            );


        if (!user) {

            showToast(
                "Invalid email or password."
            );

            return;

        }


        setCurrentUser({

            id: user.id,

            name: user.name,

            email: user.email

        });


        document
            .getElementById("loginForm")
            .reset();


        closeAuthModal();

        updateAuthUI();

        showToast(
            `Welcome back, ${user.name}!`
        );

    });


// ================================
// AUTH BUTTONS
// ================================

loginBtn.addEventListener(
    "click",
    openLogin
);


logoutBtn.addEventListener(
    "click",
    logout
);


document
    .getElementById("closeAuth")
    .addEventListener(
        "click",
        closeAuthModal
    );


document
    .getElementById("showRegister")
    .addEventListener(
        "click",
        openRegister
    );


document
    .getElementById("showLogin")
    .addEventListener(
        "click",
        openLogin
    );


// ================================
// VEHICLE DISPLAY
// ================================

function renderVehicles(list = vehicles) {

    vehicleList.innerHTML = "";

    document.getElementById(
        "vehicleCount"
    ).textContent =
        `${list.length} vehicles found`;


    if (list.length === 0) {

        vehicleList.innerHTML =
            "<p>No vehicles match your search. Try another option.</p>";

        return;

    }


    list.forEach(vehicle => {

        const card =
            document.createElement("article");

        card.className =
            "vehicle-card";


        card.innerHTML = `

            <img
                src="${vehicle.image}"
                alt="${vehicle.name}"
                onerror="this.src='https://placehold.co/600x300?text=Vehicle'"
            >

            <div class="vehicle-info">

                <h3>
                    ${vehicle.name}
                </h3>

                <div class="vehicle-details">

                    <span>
                        👥 ${vehicle.seats} Seats
                    </span>

                    <span>
                        ⛽ ${vehicle.fuel}
                    </span>

                    <span>
                        ⚙ ${vehicle.transmission}
                    </span>

                </div>


                <div class="vehicle-bottom">

                    <div class="price">

                        ₹${vehicle.price.toLocaleString("en-IN")}

                        <small>
                            / day
                        </small>

                    </div>


                    <button
                        class="rent-btn"
                        onclick="openBooking(${vehicle.id})">

                        Rent Now

                    </button>

                </div>

            </div>
        `;


        vehicleList.appendChild(card);

    });

}


// ================================
// SEARCH
// ================================

function searchVehicles() {

    const keyword =
        searchInput.value
            .trim()
            .toLowerCase();

    const category =
        categoryFilter.value;


    const filtered =
        vehicles.filter(vehicle => {

            const matchesName =
                vehicle.name
                    .toLowerCase()
                    .includes(keyword);


            const matchesCategory =
                category === "all" ||
                vehicle.category === category;


            return (
                matchesName &&
                matchesCategory
            );

        });


    renderVehicles(filtered);

}


document
    .getElementById("searchBtn")
    .addEventListener(
        "click",
        searchVehicles
    );


searchInput.addEventListener(
    "input",
    searchVehicles
);


categoryFilter.addEventListener(
    "change",
    searchVehicles
);


// ================================
// BOOKING DATES
// ================================

const pickupDate =
    document.getElementById(
        "pickupDate"
    );

const returnDate =
    document.getElementById(
        "returnDate"
    );


const today =
    new Date();


const todayString = [

    today.getFullYear(),

    String(
        today.getMonth() + 1
    ).padStart(2, "0"),

    String(
        today.getDate()
    ).padStart(2, "0")

].join("-");


pickupDate.min =
    todayString;

returnDate.min =
    todayString;


// ================================
// BOOKING
// ================================

let selectedPrice = 0;


function openBooking(id) {

    const user =
        getCurrentUser();


    if (!user) {

        showToast(
            "Please login before booking a vehicle."
        );

        openLogin();

        return;

    }


    const vehicle =
        vehicles.find(
            item => item.id === id
        );


    if (!vehicle) return;


    selectedPrice =
        vehicle.price;


    document.getElementById(
        "vehicleId"
    ).value =
        vehicle.id;


    document.getElementById(
        "selectedVehicle"
    ).textContent =
        `Book ${vehicle.name}`;


    document.getElementById(
        "customerName"
    ).value =
        user.name;


    document.getElementById(
        "customerEmail"
    ).value =
        user.email;


    const tomorrow =
        new Date();

    tomorrow.setDate(
        tomorrow.getDate() + 1
    );


    const nextDay =
        new Date();

    nextDay.setDate(
        nextDay.getDate() + 2
    );


    pickupDate.value =
        formatDate(tomorrow);


    returnDate.value =
        formatDate(nextDay);


    updateTotal();


    bookingModal.style.display =
        "flex";

}


function formatDate(date) {

    return [

        date.getFullYear(),

        String(
            date.getMonth() + 1
        ).padStart(2, "0"),

        String(
            date.getDate()
        ).padStart(2, "0")

    ].join("-");

}


// ================================
// CALCULATE TOTAL
// ================================

function updateTotal() {

    if (
        !pickupDate.value ||
        !returnDate.value
    ) {

        document.getElementById(
            "totalPrice"
        ).textContent = "₹0";

        return;

    }


    const start =
        new Date(
            pickupDate.value
        );


    const end =
        new Date(
            returnDate.value
        );


    const difference =
        end - start;


    const days =
        Math.ceil(
            difference /
            (1000 * 60 * 60 * 24)
        );


    if (days <= 0) {

        document.getElementById(
            "totalPrice"
        ).textContent =
            "Invalid dates";

        return;

    }


    const total =
        days * selectedPrice;


    document.getElementById(
        "totalPrice"
    ).textContent =
        `₹${total.toLocaleString("en-IN")}`;

}


pickupDate.addEventListener(
    "change",
    updateTotal
);


returnDate.addEventListener(
    "change",
    updateTotal
);


// ================================
// SAVE BOOKING
// ================================

function getBookings() {

    try {

        return JSON.parse(
            localStorage.getItem(
                bookingStorageKey
            )
        ) || [];

    } catch (error) {

        return [];

    }

}


function saveBookings(bookings) {

    localStorage.setItem(
        bookingStorageKey,
        JSON.stringify(bookings)
    );

}


bookingForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        const user =
            getCurrentUser();


        if (!user) {

            showToast(
                "Please login first."
            );

            return;

        }


        const vehicleId =
            Number(
                document.getElementById(
                    "vehicleId"
                ).value
            );


        const vehicle =
            vehicles.find(
                item =>
                    item.id === vehicleId
            );


        const start =
            new Date(
                pickupDate.value
            );


        const end =
            new Date(
                returnDate.value
            );


        const days =
            Math.ceil(
                (end - start) /
                (1000 * 60 * 60 * 24)
            );


        if (days <= 0) {

            showToast(
                "Return date must be after pickup date."
            );

            return;

        }


        const total =
            days * vehicle.price;


        const bookings =
            getBookings();


        const booking = {

            id: Date.now(),

            userId: user.id,

            customerName:
                user.name,

            customerEmail:
                user.email,

            vehicleId:
                vehicle.id,

            vehicleName:
                vehicle.name,

            pickupDate:
                pickupDate.value,

            returnDate:
                returnDate.value,

            days:
                days,

            total:
                total,

            status:
                "Confirmed",

            createdAt:
                new Date().toISOString()

        };


        bookings.push(
            booking
        );


        saveBookings(
            bookings
        );


        bookingForm.reset();

        bookingModal.style.display =
            "none";


        showToast(
            "Booking confirmed successfully!"
        );


        renderBookings();

    });


// ================================
// MY BOOKINGS
// ================================

function renderBookings() {

    const user =
        getCurrentUser();


    if (!user) {

        bookingList.innerHTML = `

            <div class="empty-bookings">

                <h3>
                    Login required
                </h3>

                <p>
                    Please login to view your bookings.
                </p>

            </div>

        `;

        return;

    }


    const bookings =
        getBookings()
            .filter(
                booking =>
                    booking.userId === user.id
            );


    if (bookings.length === 0) {

        bookingList.innerHTML = `

            <div class="empty-bookings">

                <h3>
                    No bookings yet
                </h3>

                <p>
                    Your confirmed rentals will appear here.
                </p>

            </div>

        `;

        return;

    }


    bookingList.innerHTML = "";


    bookings
        .slice()
        .reverse()
        .forEach(booking => {

            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "booking-item";


            item.innerHTML = `

                <div>

                    <h3>
                        ${booking.vehicleName}
                    </h3>

                    <p>
                        Pickup:
                        ${formatDisplayDate(
                            booking.pickupDate
                        )}
                    </p>

                    <p>
                        Return:
                        ${formatDisplayDate(
                            booking.returnDate
                        )}
                    </p>

                    <p>
                        Duration:
                        ${booking.days} day(s)
                    </p>

                    <p>
                        Total:
                        ₹${booking.total.toLocaleString("en-IN")}
                    </p>

                    <span class="status">
                        ${booking.status}
                    </span>

                </div>


                <button
                    class="cancel-btn"
                    onclick="cancelBooking(${booking.id})">

                    Cancel Booking

                </button>

            `;


            bookingList.appendChild(
                item
            );

        });

}


function formatDisplayDate(date) {

    const value =
        new Date(
            date + "T00:00:00"
        );


    return value.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}


// ================================
// CANCEL BOOKING
// ================================

function cancelBooking(id) {

    const user =
        getCurrentUser();


    if (!user) return;


    let bookings =
        getBookings();


    const booking =
        bookings.find(
            item =>
                item.id === id &&
                item.userId === user.id
        );


    if (!booking) return;


    booking.status =
        "Cancelled";


    saveBookings(
        bookings
    );


    renderBookings();


    showToast(
        "Booking cancelled."
    );

}


// ================================
// MY BOOKINGS BUTTON
// ================================

myBookings.addEventListener(
    "click",
    function () {

        bookingsSection.hidden = false;

        renderBookings();

        bookingsSection.scrollIntoView({
            behavior: "smooth"
        });

    }
);


closeBookings.addEventListener(
    "click",
    function () {

        bookingsSection.hidden = true;

    }
);


// ================================
// CLOSE BOOKING MODAL
// ================================

document
    .getElementById("closeModal")
    .addEventListener(
        "click",
        function () {

            bookingModal.style.display =
                "none";

        }
    );


// ================================
// TOAST
// ================================

function showToast(message) {

    toast.textContent =
        message;


    toast.classList.add(
        "show"
    );


    setTimeout(
        () => {

            toast.classList.remove(
                "show"
            );

        },
        3000
    );

}


// ================================
// CLOSE MODALS WHEN CLICKING OUTSIDE
// ================================

window.addEventListener(
    "click",
    function (event) {

        if (
            event.target === bookingModal
        ) {

            bookingModal.style.display =
                "none";

        }


        if (
            event.target === authModal
        ) {

            authModal.style.display =
                "none";

        }

    }
);


// ================================
// INITIAL LOAD
// ================================

renderVehicles();

updateAuthUI();
