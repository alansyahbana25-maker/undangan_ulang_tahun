// 1. Initialize AOS (Animate On Scroll)
AOS.init({
    once: false,
    mirror: true,
    offset: 50,
    duration: 1000,
});

// 2. Loading Screen
window.addEventListener('load', function() {
    setTimeout(function() {
        const loader = document.getElementById('loader');
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.style.display = 'none';
        }, 1000);
    }, 1500); // 1.5s display loader for premium feel
});

// 3. URL Parameter parsing for guest name
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const guestName = urlParams.get('to');
    
    if (guestName) {
        // Decode URI component and prevent basic XSS
        const safeName = decodeURIComponent(guestName).replace(/</g, "&lt;").replace(/>/g, "&gt;");
        document.getElementById('guest-name').innerText = safeName;
        // Autofill forms
        const waNameField = document.getElementById('wa-name');
        const guestbookNameField = document.getElementById('guestbook-name');
        
        if(waNameField) waNameField.value = safeName;
        if(guestbookNameField) guestbookNameField.value = safeName;
    }
});

// 4. Open Invitation Logic
function openInvitation() {
    const envelope = document.getElementById('envelope-cover');
    const musicBtn = document.getElementById('music-btn');
    const bgMusic = document.getElementById('bg-music');

    // Slide up animation
    envelope.classList.add('open-up');
    
    // Play music
    bgMusic.play().catch(error => {
        console.log("Audio autoplay prevented by browser.");
        musicBtn.classList.add('paused');
        musicBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
    });
    
    // Show music button
    musicBtn.classList.remove('hidden');

    // Remove envelope from DOM after animation and refresh AOS
    setTimeout(() => {
        envelope.style.display = 'none';
        AOS.refresh();
    }, 1500);
}

// 5. Music Control
const musicBtn = document.getElementById('music-btn');
const bgMusic = document.getElementById('bg-music');

musicBtn.addEventListener('click', function() {
    if (bgMusic.paused) {
        bgMusic.play();
        musicBtn.classList.remove('paused');
        musicBtn.innerHTML = '<i class="fas fa-music"></i>';
    } else {
        bgMusic.pause();
        musicBtn.classList.add('paused');
        musicBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
    }
});

// 6. Countdown Timer
// Set date to 15 August 2026 09:00:00
const countDownDate = new Date("Aug 15, 2026 09:00:00").getTime();

const x = setInterval(function() {
    const now = new Date().getTime();
    const distance = countDownDate - now;

    if (distance < 0) {
        clearInterval(x);
        document.getElementById("cd-days").innerText = "00";
        document.getElementById("cd-hours").innerText = "00";
        document.getElementById("cd-mins").innerText = "00";
        document.getElementById("cd-secs").innerText = "00";
        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    document.getElementById("cd-days").innerText = days.toString().padStart(2, '0');
    document.getElementById("cd-hours").innerText = hours.toString().padStart(2, '0');
    document.getElementById("cd-mins").innerText = minutes.toString().padStart(2, '0');
    document.getElementById("cd-secs").innerText = seconds.toString().padStart(2, '0');
}, 1000);

// 7. WhatsApp RSVP Submission (Konfirmasi Kehadiran)
const waForm = document.getElementById('wa-form');
if(waForm) {
    waForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('wa-name').value;
        const attendance = document.getElementById('wa-attendance').value;
        const count = document.getElementById('wa-count').value;
        const message = document.getElementById('wa-message').value;

        // Nomor WhatsApp tujuan (Format: 628xxxxxxxxxx tanpa tanda +)
        const targetNumber = '6281234567890'; // GANTI DENGAN NOMOR WA ASLI
        
        // Format pesan WhatsApp
        let text = `*Konfirmasi Kehadiran Tasyakuran Ananda Fajar*%0A%0A`;
        text += `Nama: ${name}%0A`;
        text += `Kehadiran: ${attendance}%0A`;
        if(attendance === 'Hadir') {
            text += `Jumlah Tamu: ${count} Orang%0A`;
        }
        text += `Ucapan: ${message}%0A`;
        
        // Kirim ucapan ke list internal web (guestbook) secara otomatis
        addGuestbookMessage(name, message, attendance);

        // Redirect ke WhatsApp
        const waURL = `https://api.whatsapp.com/send?phone=${targetNumber}&text=${text}`;
        window.open(waURL, '_blank');
        
        // Reset form
        waForm.reset();
        document.getElementById('wa-name').value = name; // keep name
    });
}

// 8. Guestbook Logic (Local Array)
const guestMessages = [
    {
        name: "Keluarga Besar Budi",
        message: "Barakallah fii umrik Ananda Fajar. Semoga menjadi anak yang sholeh, berbakti kepada orang tua, dan berguna bagi agama, nusa, dan bangsa. Aamiin.",
        time: "Baru saja",
        status: "Hadir"
    }
];

const listContainer = document.getElementById('guestbook-list');

function addGuestbookMessage(name, message, status) {
    const safeName = name.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const safeMessage = message.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    
    const newMessage = {
        name: safeName,
        message: safeMessage,
        time: "Baru saja",
        status: status || 'Hadir'
    };

    guestMessages.unshift(newMessage);
    renderNewMessage(newMessage);
}

function renderNewMessage(msg) {
    const div = document.createElement('div');
    div.className = 'guest-message-card';
    div.setAttribute('data-aos', 'fade-left');
    
    let badgeHTML = '';
    if(msg.status === 'Hadir') {
        badgeHTML = `<span class="guest-badge" style="background:#d1e7dd; color:#0f5132;"><i class="fas fa-check-circle"></i> Hadir</span>`;
    } else if(msg.status === 'Tidak Hadir') {
        badgeHTML = `<span class="guest-badge" style="background:#f8d7da; color:#842029;"><i class="fas fa-times-circle"></i> Tidak Hadir</span>`;
    }

    div.innerHTML = `
        <div class="guest-name">${msg.name} ${badgeHTML}</div>
        <span class="guest-time"><i class="far fa-clock"></i> ${msg.time}</span>
        <p class="guest-text">"${msg.message}"</p>
    `;
    
    listContainer.insertBefore(div, listContainer.firstChild);
}

// Render dynamic forms UI changes
document.getElementById('wa-attendance').addEventListener('change', function(e) {
    const countField = document.getElementById('count-wrapper');
    if(this.value === 'Hadir') {
        countField.style.display = 'block';
    } else {
        countField.style.display = 'none';
    }
});

// 9. Copy to Clipboard Logic
function copyToClipboard(text, btnElement) {
    navigator.clipboard.writeText(text).then(function() {
        const originalText = btnElement.innerHTML;
        btnElement.innerHTML = '<i class="fas fa-check"></i> Berhasil Disalin';
        btnElement.classList.add('copied');
        
        setTimeout(() => {
            btnElement.innerHTML = originalText;
            btnElement.classList.remove('copied');
        }, 3000);
    }).catch(function(err) {
        console.error('Async: Could not copy text: ', err);
        // Fallback
        alert("Gagal menyalin, silakan salin manual nomor: " + text);
    });
}
