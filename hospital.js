
const doctors = [
    {
        name: "Dr. Arjun Mehta",
        specialty: "Cardiology",
        detail: "Heart Specialist · 12 years experience",
        image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=700&q=85"
    },
    {
        name: "Dr. Priya Sharma",
        specialty: "Neurology",
        detail: "Neurologist · 10 years experience",
        image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=700&q=85"
    },
    {
        name: "Dr. Rahul Nair",
        specialty: "Orthopedics",
        detail: "Orthopedic Surgeon · 9 years experience",
        image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=700&q=85"
    },
    {
        name: "Dr. Sneha Rao",
        specialty: "Pediatrics",
        detail: "Child Specialist · 8 years experience",
        image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=700&q=85"
    }
];

function loadAppointments() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("medicareAppointments")
        );

        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

let appointments = loadAppointments();

const doctorGrid = document.getElementById("doctorGrid");
const doctorSearch = document.getElementById("doctorSearch");
const specializationFilter = document.getElementById("specializationFilter");
const doctorSelect = document.getElementById("doctorSelect");
const doctorMessage = document.getElementById("doctorMessage");

const bookingForm = document.getElementById("bookingForm");
const appointmentDate = document.getElementById("appointmentDate");
const formMessage = document.getElementById("formMessage");
const appointmentList = document.getElementById("appointmentList");

const today = new Date();

const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

appointmentDate.min = localToday;

// DISPLAY DOCTORS

function renderDoctors() {
    const search = doctorSearch.value.toLowerCase().trim();
    const specialty = specializationFilter.value;

    const filteredDoctors = doctors.filter(doctor => {
        const matchesSearch =
            doctor.name.toLowerCase().includes(search) ||
            doctor.specialty.toLowerCase().includes(search);

        const matchesSpecialty =
            specialty === "all" || doctor.specialty === specialty;

        return matchesSearch && matchesSpecialty;
    });

    doctorGrid.innerHTML = "";

    if (filteredDoctors.length === 0) {
        doctorMessage.textContent =
            "No doctors found. Please try another search.";
        return;
    }

    doctorMessage.textContent = "";

    filteredDoctors.forEach(doctor => {
        const card = document.createElement("article");
        card.className = "doctor-card";

        const imageContainer = document.createElement("div");
        imageContainer.className = "doctor-image";

        const image = document.createElement("img");
        image.src = doctor.image;
        image.alt = doctor.name + " - " + doctor.specialty + " specialist";
        image.loading = "lazy";

        image.onerror = function() {
            imageContainer.style.background = "#dcebe7";
            image.style.display = "none";
            imageContainer.textContent = "👨‍⚕️";
            imageContainer.style.display = "grid";
            imageContainer.style.placeItems = "center";
            imageContainer.style.fontSize = "75px";
        };

        imageContainer.appendChild(image);

        const info = document.createElement("div");
        info.className = "doctor-info";

        const specialtyText = document.createElement("p");
        specialtyText.className = "doctor-specialty";
        specialtyText.textContent = doctor.specialty.toUpperCase();

        const name = document.createElement("h3");
        name.textContent = doctor.name;

        const detail = document.createElement("p");
        detail.className = "doctor-detail";
        detail.textContent = doctor.detail;

        const button = document.createElement("button");
        button.className = "doctor-book";
        button.textContent = "Book Appointment →";

        button.addEventListener("click", () => {
            doctorSelect.value = doctor.name;

            document.getElementById("booking").scrollIntoView({
                behavior: "smooth"
            });

            doctorSelect.focus({ preventScroll: true });
        });

        info.append(
            specialtyText,
            name,
            detail,
            button
        );

        card.append(imageContainer, info);
        doctorGrid.appendChild(card);
    });
}

doctorSearch.addEventListener("input", renderDoctors);

specializationFilter.addEventListener("change", renderDoctors);

// SAVE APPOINTMENTS

function saveAppointments() {
    localStorage.setItem(
        "medicareAppointments",
        JSON.stringify(appointments)
    );
}

// BOOK AN APPOINTMENT

bookingForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("patientName").value.trim();
    const email = document.getElementById("patientEmail").value.trim();
    const phone = document.getElementById("patientPhone").value.trim();
    const doctor = doctorSelect.value;
    const date = appointmentDate.value;
    const time = document.getElementById("appointmentTime").value;
    const reason = document.getElementById("appointmentReason").value.trim();

    if (!name || !email || !phone || !doctor || !date || !time) {
        showFormMessage(
            "Please complete all required fields.",
            "#bd4d49"
        );
        return;
    }

    if (!/^[6-9][0-9]{9}$/.test(phone)) {
        showFormMessage(
            "Enter a valid 10-digit Indian mobile number.",
            "#bd4d49"
        );
        return;
    }

    if (date < localToday) {
        showFormMessage(
            "Please select today or a future date.",
            "#bd4d49"
        );
        return;
    }

    const duplicate = appointments.some(appointment =>
        appointment.doctor === doctor &&
        appointment.date === date &&
        appointment.time === time
    );

    if (duplicate) {
        showFormMessage(
            "This doctor already has a booking at that time. Please choose another slot.",
            "#bd4d49"
        );
        return;
    }

    const appointment = {
        id: Date.now(),
        name,
        email,
        phone,
        doctor,
        date,
        time,
        reason,
        status: "Confirmed"
    };

    appointments.push(appointment);

    saveAppointments();
    renderAppointments();

    showFormMessage(
        "Appointment booked successfully! Your demo booking is saved.",
        "#087f62"
    );

    bookingForm.reset();
    appointmentDate.min = localToday;

    document.getElementById("appointments").scrollIntoView({
        behavior: "smooth"
    });
});

function showFormMessage(message, color) {
    formMessage.textContent = message;
    formMessage.style.color = color;
}

// DISPLAY APPOINTMENTS

function renderAppointments() {
    appointmentList.innerHTML = "";

    if (appointments.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-appointments";

        const symbol = document.createElement("span");
        symbol.textContent = "▣";

        const heading = document.createElement("h3");
        heading.textContent = "No appointments yet";

        const description = document.createElement("p");
        description.textContent =
            "Your bookings will appear here after you submit the form.";

        const link = document.createElement("a");
        link.href = "#booking";
        link.textContent = "Book your first appointment →";

        empty.append(symbol, heading, description, link);
        appointmentList.appendChild(empty);
        return;
    }

    appointments.forEach(appointment => {
        const card = document.createElement("article");
        card.className = "appointment-card";

        const details = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = appointment.doctor;

        const patient = document.createElement("p");
        patient.textContent = "Patient: " + appointment.name;

        const date = document.createElement("p");
        date.textContent = "Date: " + appointment.date;

        const time = document.createElement("p");
        time.textContent = "Time: " + appointment.time;

        const reason = document.createElement("p");
        reason.textContent =
            "Reason: " + (appointment.reason || "Not specified");

        const status = document.createElement("span");
        status.className = "appointment-status";
        status.textContent = appointment.status;

        details.append(
            heading,
            patient,
            date,
            time,
            reason,
            status
        );

        const cancelButton = document.createElement("button");
        cancelButton.className = "cancel-button";
        cancelButton.textContent = "Cancel Appointment";

        cancelButton.addEventListener("click", () => {
            cancelAppointment(appointment.id);
        });

        card.append(details, cancelButton);
        appointmentList.appendChild(card);
    });
}

// CANCEL APPOINTMENT

function cancelAppointment(id) {
    const confirmed = window.confirm(
        "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    appointments = appointments.filter(
        appointment => appointment.id !== id
    );

    saveAppointments();
    renderAppointments();
}

// INITIAL PAGE LOAD

renderDoctors();
renderAppointments();
