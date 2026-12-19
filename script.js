// TELEGRAM SOZLAMALARI
const BOT_TOKEN = "SIZNING_BOT_TOKENINGIZ";
const ADMIN_CHAT_ID = "SIZNING_TELEGRAM_ID_RAQAMINGIZ";
const ADMIN_PASSWORD = "12345678"; // Yangi parol

const MIN_WITHDRAW = 100000;
const REWARD_PER_AD = 10;
const REWARD_PER_FRIEND = 50;

// Ma'lumotlarni yuklash
let balance = parseInt(localStorage.getItem('adsPayBalance')) || 0;
let totalAds = parseInt(localStorage.getItem('adsPayTotalAds')) || 0;
let friends = parseInt(localStorage.getItem('adsPayFriends')) || 0;
let withdrawLogs = JSON.parse(localStorage.getItem('adsPayWithdraws')) || [];
let feedbackLogs = JSON.parse(localStorage.getItem('adsPayFeedbacks')) || [];

updateUI();

function switchTab(tabName, btnElement) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));

    document.getElementById('tab-' + tabName).classList.add('active');
    if (btnElement) btnElement.classList.add('active');
}

function updateUI() {
    document.getElementById('balance').innerText = balance.toLocaleString('uz-UZ');
    document.getElementById('friendCount').innerText = friends;

    let percent = Math.min((balance / MIN_WITHDRAW) * 100, 100);
    document.getElementById('progressBar').style.width = percent + '%';
    document.getElementById('percentText').innerText = percent.toFixed(2);

    const withdrawBtn = document.getElementById('withdrawBtn');
    if (balance >= MIN_WITHDRAW) {
        withdrawBtn.disabled = false;
        withdrawBtn.innerText = "Kartaga yechish (" + balance.toLocaleString('uz-UZ') + " so‘m)";
    } else {
        withdrawBtn.disabled = true;
        withdrawBtn.innerText = "Kartaga yechish (100 000 so‘m kerak)";
    }
}

// 1. Reklama ko'rish
function startAd() {
    const watchBtn = document.getElementById('watchBtn');
    const adText = document.getElementById('adText');
    const timerDisplay = document.getElementById('timerDisplay');

    watchBtn.disabled = true;
    adText.innerText = "Reklama ko‘rilmoqda... Kuting:";
    timerDisplay.style.display = "block";

    let timeLeft = 5;
    timerDisplay.innerText = timeLeft + " soniya";

    const countdown = setInterval(() => {
        timeLeft--;
        timerDisplay.innerText = timeLeft + " soniya";

        if (timeLeft <= 0) {
            clearInterval(countdown);
            balance += REWARD_PER_AD;
            totalAds++;
            localStorage.setItem('adsPayBalance', balance);
            localStorage.setItem('adsPayTotalAds', totalAds);

            adText.innerHTML = "Tabriklaymiz! Hisobingizga <b>+10 so‘m</b> qo‘shildi.";
            timerDisplay.style.display = "none";
            watchBtn.disabled = false;
            updateUI();
        }
    }, 1000);
}

// 2. Do'st qo'shish
function copyRefLink() {
    const link = document.getElementById('refLink').innerText;
    navigator.clipboard.writeText(link);
    const refMsg = document.getElementById('refMsg');
    refMsg.style.color = "#22c55e";
    refMsg.innerText = "Havola nusxalandi! Do‘stlaringizga yuboring.";
}

function simulateFriendInvite() {
    friends++;
    balance += REWARD_PER_FRIEND;
    localStorage.setItem('adsPayFriends', friends);
    localStorage.setItem('adsPayBalance', balance);
    updateUI();

    const refMsg = document.getElementById('refMsg');
    refMsg.style.color = "#38bdf8";
    refMsg.innerText = "Yangi do‘st qo‘shildi! Balansga +50 so‘m tushdi.";
}

// Telegramga xabar yuborish funksiyasi
async function sendTelegram(text) {
    if (BOT_TOKEN === "SIZNING_BOT_TOKENINGIZ") return false;
    try {
        const res = await fetch(`https://telegram.org{BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: ADMIN_CHAT_ID, text: text })
        });
        return res.ok;
    } catch (e) {
        return false;
    }
}

// 3. Pul yechish
async function withdrawMoney() {
    const card = document.getElementById('cardNumber').value.trim();
    const name = document.getElementById('userName').value.trim();
    const statusMsg = document.getElementById('statusMsg');

    if (card.length < 16 || name === "") {
        statusMsg.style.color = "#ef4444";
        statusMsg.innerText = "Karta raqami va ismingizni to‘liq kiriting!";
        return;
    }

    if (balance < MIN_WITHDRAW) {
        statusMsg.style.color = "#ef4444";
        statusMsg.innerText = "Hisobingizda yetarli mablag‘ yo‘q!";
        return;
    }

    const amount = balance;
    const msg = `💸 PUL YECHISH SO‘ROVI (Ads-Pay)\n\n👤 Ism: ${name}\n💳 Karta: ${card}\n💰 Summa: ${amount.toLocaleString('uz-UZ')} so‘m`;

    withdrawLogs.unshift({ name, card, amount, date: new Date().toLocaleString() });
    localStorage.setItem('adsPayWithdraws', JSON.stringify(withdrawLogs));

    await sendTelegram(msg);

    statusMsg.style.color = "#22c55e";
    statusMsg.innerText = "So‘rov adminga yuborildi! Tez orada to‘lab beriladi.";
    balance = 0;
    localStorage.setItem('adsPayBalance', balance);
    document.getElementById('cardNumber').value = "";
    updateUI();
}

// 4. Fikr va xatolik yuborish
async function sendFeedback() {
    const user = document.getElementById('fbUser').value.trim() || "Noma'lum";
    const text = document.getElementById('fbText').value.trim();
    const fbMsg = document.getElementById('fbMsg');

    if (text === "") {
        fbMsg.style.color = "#ef4444";
        fbMsg.innerText = "Iltimos, avval xabar matnini yozing!";
        return;
    }

    const msg = `⚠️ SAYT XATOSI / FIKR (Ads-Pay)\n\n👤 Kimdan: ${user}\n📝 Xabar: ${text}`;

    feedbackLogs.unshift({ user, text, date: new Date().toLocaleString() });
    localStorage.setItem('adsPayFeedbacks', JSON.stringify(feedbackLogs));

    await sendTelegram(msg);

    fbMsg.style.color = "#22c55e";
    fbMsg.innerText = "Xabaringiz adminga yuborildi. Rahmat!";
    document.getElementById('fbText').value = "";
}

// 5. Admin Panelni ochish
function openAdmin() {
    const pass = prompt("Admin parolini kiriting:");
    if (pass === ADMIN_PASSWORD) {
        document.getElementById('adminTotalAds').innerText = totalAds;
        document.getElementById('adminTotalBal').innerText = balance.toLocaleString('uz-UZ') + " so‘m";

        const wList = document.getElementById('adminWithdrawList');
        wList.innerHTML = withdrawLogs.length ? withdrawLogs.map(w =>
            `<div class="admin-item"><b>${w.name}</b> | ${w.card} <br> Summa: <b style="color:#22c55e">${w.amount.toLocaleString('uz-UZ')} so‘m</b> (${w.date})</div>`
        ).join('') : "<div class='empty-msg'>Hozircha so‘rovlar yo‘q</div>";

        const fList = document.getElementById('adminFeedbackList');
        fList.innerHTML = feedbackLogs.length ? feedbackLogs.map(f =>
            `<div class="admin-item"><b>${f.user}:</b> ${f.text} <br><span class="date-text">${f.date}</span></div>`
        ).join('') : "<div class='empty-msg'>Hozircha xabarlar yo‘q</div>";

        switchTab('admin', null);
    } else if (pass !== null) {
        alert("Parol noto‘g‘ri!");
    }
}
