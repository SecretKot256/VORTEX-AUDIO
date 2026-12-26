const API_URL = 'https://vortex-audio-2ea62.containers.snapdeploy.app';

// ========== ДАННЫЕ ПОЛЬЗОВАТЕЛЯ ==========
let userData = {
    isLoggedIn: false,
    nickname: 'User',
    email: '',
    avatar: 'default-avatar.png',
    phone: null,
    notesBalance: 0,
    songsTranslated: 0,
    freeChecks: 1,
    lang: 'ru',
    subscription: null,
    cleanCount: 0,
    dirtyCount: 0
};

// Загружаем из localStorage
function loadUser() {
    const savedUser = localStorage.getItem('vortex_logged_user');
    const savedEmail = localStorage.getItem('vortex_logged_email');
    const savedAvatar = localStorage.getItem('vortex_avatar');

    if (!savedUser) {
        window.location.href = 'auth.html';
        return;
    }

    userData.isLoggedIn = true;
    userData.nickname = savedUser;
    
    // Обновляем партнерскую ссылку
    const refInput = document.getElementById('refLink');
    if (refInput) {
        refInput.value = `https://secretkot256.github.io/VORTEX-AUDIO/?ref=${savedUser}`;
    }
    userData.email = savedEmail || '';
    userData.avatar = savedAvatar || 'default-avatar.png';
    userData.notesBalance = parseInt(localStorage.getItem('vortex_notes') || '0');
    userData.freeChecks = parseInt(localStorage.getItem('vortex_free_checks') || '1');
    userData.subscription = localStorage.getItem('vortex_subscription') || null;
    userData.cleanCount = parseInt(localStorage.getItem('vortex_clean') || '0');
    userData.dirtyCount = parseInt(localStorage.getItem('vortex_dirty') || '0');

    document.getElementById('headerNickname').textContent = savedUser;
    document.getElementById('headerAvatar').src = userData.avatar;
    document.getElementById('topIcons').style.display = 'flex';
}

// ========== ТЕМА ==========
function toggleTheme() {
    const isLight = document.getElementById('themeToggle').checked;
    document.body.classList.toggle('light', isLight);
    localStorage.setItem('vortex_theme', isLight ? 'light' : 'dark');
}

const savedTheme = localStorage.getItem('vortex_theme');
if (savedTheme === 'light') {
    document.body.classList.add('light');
    document.getElementById('themeToggle').checked = true;
}

// ========== ПРОФИЛЬ (вкладки) ==========
function switchProfileTab(tab, event) {
    document.querySelectorAll('.profile-tab-content').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.profile-tab').forEach(el => {
        el.classList.remove('active');
        el.style.background = '#333';
    });
    document.getElementById('tab-' + tab).style.display = 'block';
    if (event && event.target) {
        event.target.classList.add('active');
        event.target.style.background = '#6C5CE7';
    }
}

function openProfile() {
    document.getElementById('profileAvatar').src = userData.avatar;
    document.getElementById('profileNickname').textContent = userData.nickname;
    document.getElementById('profileEmail').textContent = userData.email;
    document.getElementById('notesBalance').textContent = userData.notesBalance;
    document.getElementById('songsTranslated').textContent = userData.songsTranslated;
    document.getElementById('freeChecks').textContent = userData.freeChecks;

    const ring = document.getElementById('avatarRing');
    ring.classList.remove('bronze', 'gold', 'diamond');
    if (userData.subscription) ring.classList.add(userData.subscription);

    if (userData.phone) {
        document.getElementById('phoneText').textContent = 'Заканчивается на ' + userData.phone.slice(-2);
        document.getElementById('connectPhoneBtn').style.display = 'none';
    } else {
        document.getElementById('phoneText').textContent = 'Номер не подключён';
        document.getElementById('connectPhoneBtn').style.display = 'inline-block';
    }
    
    // Отрисовываем достижения и ауру
    renderProfileAchievements();
    applyAura();
    renderProfileStats();
    // Подгружаем статы (вкладка статистики)
    if (typeof renderProfileStats === 'function') renderProfileStats();

    document.getElementById('profileOverlay').classList.add('show');
}

function closeProfile() {
    document.getElementById('profileOverlay').classList.remove('show');
    document.getElementById('avatarEditMenu').classList.remove('show');
}

document.getElementById('profileOverlay').addEventListener('click', function(e) {
    if (e.target === this) closeProfile();
});

// ===== ТУТОРИАЛ =====
function checkTutorial() {
    const done = localStorage.getItem('vortex_tutorial_done');
    if (done) {
        document.getElementById('welcomeOverlay').style.display = 'none';
    }
}

function skipTutorial() {
    localStorage.setItem('vortex_tutorial_done', 'true');
    const overlay = document.getElementById('welcomeOverlay');
    overlay.style.opacity = '0';
    setTimeout(() => overlay.style.display = 'none', 500);
}

function startTutorial() {
    const overlay = document.getElementById('welcomeOverlay');
    overlay.style.opacity = '0';
    setTimeout(() => {
        overlay.style.display = 'none';
        window.location.href = 'tutorial.html';
    }, 500);
}
checkTutorial();

// ========== АВАТАР ==========
function toggleAvatarMenu() {
    document.getElementById('avatarEditMenu').classList.toggle('show');
}
function uploadAvatar() {
    document.getElementById('avatarEditMenu').classList.remove('show');
    document.getElementById('avatarFileInput').click();
}
function handleAvatarUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            userData.avatar = e.target.result;
            document.getElementById('profileAvatar').src = userData.avatar;
            document.getElementById('headerAvatar').src = userData.avatar;
            localStorage.setItem('vortex_avatar', userData.avatar);
        };
        reader.readAsDataURL(file);
    }
    event.target.value = '';
}
function deleteAvatar() {
    document.getElementById('avatarEditMenu').classList.remove('show');
    userData.avatar = 'default-avatar.png';
    document.getElementById('profileAvatar').src = userData.avatar;
    document.getElementById('headerAvatar').src = userData.avatar;
    localStorage.removeItem('vortex_avatar');
}
document.addEventListener('click', function(e) {
    if (!e.target.closest('.avatar-edit-btn') && !e.target.closest('.avatar-edit-menu')) {
        document.getElementById('avatarEditMenu').classList.remove('show');
    }
});

// ========== ТЕЛЕФОН ==========
function connectPhone() {
    let phone = prompt('Введите номер телефона (только цифры):');
    if (phone) {
        phone = phone.replace(/\D/g, '');
        if (phone.length >= 2) {
            userData.phone = phone;
            document.getElementById('phoneText').textContent = 'Заканчивается на ' + phone.slice(-2);
            document.getElementById('connectPhoneBtn').style.display = 'none';
        } else {
            showToast('Номер должен содержать минимум 2 цифры', 'warning');
        }
    }
}

// ========== ВЫХОД ==========
function logout() {
    localStorage.removeItem('vortex_logged_user');
    localStorage.removeItem('vortex_logged_email');
    localStorage.removeItem('vortex_notes');
    localStorage.removeItem('vortex_free_checks');
    localStorage.removeItem('vortex_subscription');
    window.location.href = 'auth.html';
}

// ========== КНОПКА ПРОВЕРКИ ==========
function updateCheckButton() {
    const btn = document.getElementById('checkTrackBtn');
    if (!btn) return;
    btn.classList.remove('disabled');
    btn.style.background = '#6C5CE7';
    btn.style.color = '#fff';

    if (userData.notesBalance > 0) {
        btn.textContent = 'Проверить (1 нота)'; 
        btn.onclick = tryCheckTrack;
    } else if (userData.freeChecks > 0) {
        btn.textContent = '🎁 Бесплатно (' + userData.freeChecks + ')';
        btn.style.background = '#4CAF50';
        btn.onclick = tryCheckTrack;
    } else {
        btn.classList.add('disabled');
        btn.textContent = '❌ Не хватает нот';
        btn.style.background = '#444';
        btn.style.color = '#999';
        btn.onclick = null;
    }
}

// ========== СЧЁТЧИК ==========
let totalChecked = 25000;
setInterval(() => {
    totalChecked += Math.floor(Math.random() * 5) + 1;
    const el = document.getElementById('totalChecked');
    if (el) el.textContent = totalChecked.toLocaleString('ru-RU');
    const progressFill = document.getElementById('progressFill');
    if (progressFill) progressFill.style.width = Math.min((totalChecked / 1000000) * 100, 100) + '%';
}, 2000);

// ========== ПРОВЕРКА ПЕСНИ ==========
async function tryCheckTrack() {
    const trackName = document.getElementById('trackInputName').value.trim();
    const artistName = document.getElementById('artistInputName').value.trim();

    if (!trackName) { showToast('Введите название трека!', 'warning'); return; }

    const secretArtist = artistName.toLowerCase().trim();
    const secretTrack = trackName.toLowerCase().trim();

    if (secretArtist === 'dasha gavrilenko') { window.location.href = 'dasha.html'; return; }
    if (secretArtist === 'savelii petrov') { window.location.href = 'https://steamcommunity.com/id/SecretKotGames/'; return; }
    if (secretArtist === 'secret kot') { window.location.href = 'https://secretkot256.github.io/Secret.Kot.ru/Glavnaia.html'; return; }

    const today = new Date();
    const isVortexDay = (today.getMonth() === 7 && today.getDate() === 22);
    const notesGift = today.getFullYear() - 2020;

    if (secretTrack === 'vortex audio' && secretArtist === 'savelii petrov' && isVortexDay) {
        alert(`🎉 С Днем Vortex! +${notesGift} нот в подарок!`);
        userData.notesBalance += notesGift;
        localStorage.setItem('vortex_notes', userData.notesBalance);
        updateCheckButton();
        return;
    }
    if (secretArtist === 'дипик') { window.location.href = 'https://platform.deepseek.com'; return; }

    const btn = document.getElementById('checkTrackBtn');
    btn.innerHTML = '⏳ Анализируем...';
    btn.classList.add('disabled');
    btn.onclick = null;

    if (userData.notesBalance > 0) userData.notesBalance--;
    else if (userData.freeChecks > 0) userData.freeChecks--;
    else { updateCheckButton(); return; }

    localStorage.setItem('vortex_notes', userData.notesBalance);
    localStorage.setItem('vortex_free_checks', userData.freeChecks);

    try {
        const checkHealth = await fetch(API_URL + '/health', { method: 'GET', cache: 'no-store' });
        if (!checkHealth.ok) {
            showToast('Сервер просыпается, подожди...', 'warning');
            if (userData.notesBalance > 0) userData.notesBalance++;
            else if (userData.freeChecks > 0) userData.freeChecks++;
            localStorage.setItem('vortex_notes', userData.notesBalance);
            localStorage.setItem('vortex_free_checks', userData.freeChecks);
            updateCheckButton();
            return;
        }
        const url = `select.html?track=${encodeURIComponent(trackName)}&artist=${encodeURIComponent(artistName)}`;
        window.location.href = url;
    } catch (error) {
        console.error(error);
        showToast('Сервер недоступен', 'error');
        if (userData.notesBalance > 0) userData.notesBalance++;
        else if (userData.freeChecks > 0) userData.freeChecks++;
        localStorage.setItem('vortex_notes', userData.notesBalance);
        localStorage.setItem('vortex_free_checks', userData.freeChecks);
    } finally {
        updateCheckButton();
    }
}

// ========== ИНФО / ЛИДЕРЫ ==========
function showInfoPopup() {
    document.getElementById('infoPopup').classList.add('show');
    setTimeout(() => document.getElementById('infoPopup').classList.remove('show'), 2500);
}
function hideInfoPopup() { document.getElementById('infoPopup').classList.remove('show'); }
function openLeaderboard() { window.location.href = 'leaderboard.html'; }

// ========== ТОСТЫ ==========
function showToast(message, type = 'info', duration = 3000) {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const existingToasts = container.querySelectorAll('.toast');
    if (existingToasts.length >= 3) existingToasts[0].remove();

    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type]}</span><span class="toast-text">${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 600);
    }, duration);
}

function toggleBurger() {
    const menu = document.getElementById('burgerMenu');
    const overlay = document.getElementById('burgerOverlay');
    const btn = document.getElementById('burgerBtn');
    if (menu.classList.contains('open')) { closeBurger(); } 
    else { menu.classList.add('open'); overlay.classList.add('show'); btn.classList.add('active'); }
}
function closeBurger() {
    document.getElementById('burgerMenu').classList.remove('open');
    document.getElementById('burgerOverlay').classList.remove('show');
    document.getElementById('burgerBtn').classList.remove('active');
}

document.addEventListener('click', (e) => {
    const popup = document.getElementById('langPopup');
    if (popup && popup.classList.contains('show') && !e.target.closest('.lang-popup') && !e.target.closest('[onclick*="toggleLangPopup"]')) {
        popup.classList.remove('show');
    }
});

// ========== ВЫБОР МЕТОДА ПРОВЕРКИ ==========
let currentMethod = localStorage.getItem('vortex_method') || 'genius';
function toggleMethodPopup() {
    const popup = document.getElementById('methodPopup');
    const btn = document.getElementById('methodBtn');
    popup.classList.toggle('show');
    btn.classList.toggle('open');
}
function selectMethod(method) {
    currentMethod = method;
    localStorage.setItem('vortex_method', method);
    const btn = document.getElementById('methodBtn');
    const methodName = document.getElementById('methodName');
    let methodIcon = document.getElementById('methodIcon');
    let emojiIcon = btn.querySelector('.method-emoji-icon');

    document.querySelectorAll('.method-option').forEach(o => o.classList.remove('active'));
    document.querySelector(`.method-option[data-method="${method}"]`).classList.add('active');

    if (methodIcon) methodIcon.style.display = 'none';
    if (emojiIcon) emojiIcon.style.display = 'none';

    if (method === 'genius') {
        methodName.textContent = 'Genius и LRCLIB';
        if (methodIcon) methodIcon.style.display = 'block';
    } else {
        if (!emojiIcon) {
            emojiIcon = document.createElement('span');
            emojiIcon.className = 'method-emoji-icon';
            emojiIcon.style.fontSize = '20px';
            btn.insertBefore(emojiIcon, btn.firstChild);
        }
        emojiIcon.textContent = method === 'mp3' ? '📁' : '🎵';
        emojiIcon.style.display = 'block';
        methodName.textContent = method === 'mp3' ? 'MP3' : 'Стриминговые';
    }
    document.getElementById('methodPopup').classList.remove('show');
    btn.classList.remove('open');
}
document.addEventListener('click', (e) => {
    const popup = document.getElementById('methodPopup');
    const btn = document.getElementById('methodBtn');
    if (popup && !e.target.closest('.method-wrapper')) { popup.classList.remove('show'); btn.classList.remove('open'); }
});
(function restoreMethod() {
    const method = localStorage.getItem('vortex_method') || 'genius';
    const option = document.querySelector(`.method-option[data-method="${method}"]`);
    if (option) option.classList.add('active');
})();

// ===== АЧИВКИ И АУРЫ =====
const ACHIEVEMENTS = [
    { id: 'first', icon: '🥉', name: 'Первый шаг', need: 1, type: 'checks', desc: 'Проверить 1 песню', color: '#cd7f32' },
    { id: 'ten', icon: '🥈', name: 'Мелодист', need: 10, type: 'checks', desc: 'Проверить 10 песен', color: '#C0C0C0' },
    { id: 'fifty', icon: '🥇', name: 'Меломан', need: 50, type: 'checks', desc: 'Проверить 50 песен', color: '#ffd700' },
    { id: 'dirty', icon: '🔥', name: 'Детектив', need: 5, type: 'dirty', desc: 'Найти 5 грязных песен', color: '#e74c3c' },
    { id: 'clean', icon: '✨', name: 'Чистюля', need: 10, type: 'clean', desc: 'Найти 10 чистых песен', color: '#00FF88' }
];

async function renderProfileAchievements() {
    const container = document.getElementById('profileAchievementsList');
    if (!container) return;

    let serverAch = {};
    try {
        const username = localStorage.getItem('vortex_logged_user');
        if (username) {
            const res = await fetch(`${API_URL}/api/achievements?username=${username}`);
            const data = await res.json();
            if (data.success) serverAch = data.achievements || {};
        }
    } catch (e) {
        console.log('Сервер недоступен, используем локальные данные');
    }

    const checks = parseInt(localStorage.getItem('vortex_songs') || '0');
    const dirty = parseInt(localStorage.getItem('vortex_dirty') || '0');
    const clean = parseInt(localStorage.getItem('vortex_clean') || '0');
    const activeAura = localStorage.getItem('vortex_active_aura') || '';

    container.innerHTML = ACHIEVEMENTS.map(a => {
        let progress = 0;
        if (a.type === 'checks') progress = checks;
        if (a.type === 'dirty') progress = dirty;
        if (a.type === 'clean') progress = clean;

        // Если ачивка уже есть на сервере, считаем её открытой
        const unlocked = progress >= a.need || serverAch[a.id] === true;
        const displayProgress = Math.min(progress, a.need);
const percent = Math.min((displayProgress / a.need) * 100, 100);
        const isActive = activeAura === a.id;

        return `
            <div style="background: #1a1a1a; border: 1px solid ${unlocked ? a.color : '#333'}; border-radius: 12px; padding: 12px; display: flex; align-items: center; gap: 15px; margin-bottom: 10px;">
                <div style="font-size: 24px;">${a.icon}</div>
                <div style="flex: 1;">
                    <div style="font-weight: bold; font-size: 14px; color: ${unlocked ? a.color : '#fff'};">${a.name}</div>
                    <div style="font-size: 11px; color: #888; margin-bottom: 5px;">${a.desc}</div>
                    <div style="height: 6px; background: #333; border-radius: 3px; overflow: hidden;">
                        <div style="height: 100%; width: ${percent}%; background: ${unlocked ? a.color : '#6C5CE7'};"></div>
                    </div>
                </div>
                <div style="text-align: right;">
                    <div style="font-size: 12px; color: #aaa; font-weight: bold; margin-bottom: 5px;">
                        ${progress} / ${a.need}
                    </div>
                    ${unlocked ? `
                        <button onclick="toggleAura('${a.id}', '${a.color}')" 
                            style="padding: 5px 10px; font-size: 11px; border-radius: 8px; cursor: pointer; border: none; background: ${isActive ? a.color : '#333'}; color: ${isActive ? '#000' : '#fff'};">
                            ${isActive ? '✅ Надето' : 'Надеть ауру'}
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}

function toggleAura(id, color) {
    let activeAura = localStorage.getItem('vortex_active_aura');
    if (activeAura === id) {
        localStorage.removeItem('vortex_active_aura');
    } else {
        localStorage.setItem('vortex_active_aura', id);
    }
    applyAura();
    renderProfileAchievements();
}

function applyAura() {
    const nicknameEl = document.getElementById('headerNickname');
    const profileNickEl = document.getElementById('profileNickname');
    const activeAuraId = localStorage.getItem('vortex_active_aura');
    let currentAuraColor = '#ddd';

    if (activeAuraId) {
        const auraObj = ACHIEVEMENTS.find(a => a.id === activeAuraId);
        if (auraObj) currentAuraColor = auraObj.color;
    }

    const shadow = `0 0 10px ${currentAuraColor}`;
    if (nicknameEl) { nicknameEl.style.color = currentAuraColor; nicknameEl.style.textShadow = shadow; }
    if (profileNickEl) { profileNickEl.style.color = currentAuraColor; profileNickEl.style.textShadow = shadow; }
}

// ===== ДОНАТЫ / ПОДДЕРЖКА =====
function openDonatePopup() { document.getElementById('donateOverlay').classList.add('show'); }
function closeDonatePopup() { document.getElementById('donateOverlay').classList.remove('show'); }
function selectDonate(amount) {
    document.getElementById('customDonateAmount').value = amount;
    document.querySelectorAll('.donate-option').forEach(btn => btn.classList.remove('selected'));
    event.target.classList.add('selected');
}
function submitDonate() {
    const amount = document.getElementById('customDonateAmount').value;
    if (!amount || amount < 10) { showToast('Введите сумму (минимум 10 ₽)', 'warning'); return; }
    closeDonatePopup();
    showToast(`Спасибо за поддержку ${amount} ₽! (Оплата скоро появится)`, 'success');
}
function showSupport() { document.getElementById('donateOverlay').classList.add('show'); }
document.getElementById('donateOverlay').addEventListener('click', function(e) { if (e.target === this) closeDonatePopup(); });

// ===== ПАРТНЕРКА =====
function copyRefLink() {
    const linkInput = document.getElementById('refLink');
    if (!linkInput) return;
    linkInput.select();
    linkInput.setSelectionRange(0, 99999);
    navigator.clipboard.writeText(linkInput.value);
    showToast('Ссылка скопирована!', 'success');
}
function checkReferral() {
    const urlParams = new URLSearchParams(window.location.search);
    const refUser = urlParams.get('ref');
    if (refUser && refUser !== userData.nickname) {
        const hasBonus = localStorage.getItem('vortex_ref_bonus');
        if (!hasBonus) {
            localStorage.setItem('vortex_ref_bonus', 'true');
            userData.notesBalance += 10;
            localStorage.setItem('vortex_notes', userData.notesBalance);
            updateCheckButton();
            showToast(`Вам начислено 10 нот за переход по ссылке!`, 'success');
        }
    }
}

// ===== ОТПРАВКА АЧИВОК НА СЕРВЕР =====
async function syncAchievementsToServer() {
    const username = localStorage.getItem('vortex_logged_user');
    if (!username) return;

    // Собираем, какие ачивки открыты локально
    const checks = parseInt(localStorage.getItem('vortex_songs') || '0');
    const dirty = parseInt(localStorage.getItem('vortex_dirty') || '0');
    const clean = parseInt(localStorage.getItem('vortex_clean') || '0');

    const localAch = [];
    if (checks >= 1) localAch.push('first');
    if (checks >= 10) localAch.push('ten');
    if (checks >= 50) localAch.push('fifty');
    if (dirty >= 5) localAch.push('dirty');
    if (clean >= 10) localAch.push('clean');

    // Отправляем на сервер
    try {
        for (const achId of localAch) {
            await fetch(`${API_URL}/api/achievements`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: username, task_id: achId })
            });
        }
        console.log('✅ Ачивки сохранены на сервере!');
    } catch (e) {
        console.error('Ошибка сохранения ачивок:', e);
    }
}

// ===== ГОРЯЧИЕ КЛАВИШИ =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
            const trackInput = document.getElementById('trackInputName');
                    const artistInput = document.getElementById('artistInputName');
                            
                                    if (document.activeElement === trackInput || document.activeElement === artistInput) {
                                                e.preventDefault();
                                                            tryCheckTrack();
                                                                    }
                                                                        }
                                                                        });

async function renderProfileStats() {
    let songs = parseInt(localStorage.getItem('vortex_songs') || '0');
    let puks = parseInt(localStorage.getItem('vortex_puks') || '0');
    let claps = parseInt(localStorage.getItem('vortex_claps') || '0');
    let spent = parseInt(localStorage.getItem('vortex_spent_notes') || '0');

    const username = localStorage.getItem('vortex_logged_user');
    
    if (username) {
        try {
            const res = await fetch(`${API_URL}/api/achievements?username=${username}`);
            const data = await res.json();
            if (data.success && data.stats) {
                puks = Math.max(puks, data.stats.puks || 0);
                claps = Math.max(claps, data.stats.claps || 0);
            }
        } catch (e) { }
    }

    const elSongs = document.getElementById('statSongs');
    const elPuks = document.getElementById('statPuks');
    const elClaps = document.getElementById('statClaps');
    const elSpent = document.getElementById('statSpent');

    if (elSongs) elSongs.textContent = songs;
    if (elPuks) elPuks.textContent = puks;
    if (elClaps) elClaps.textContent = claps;
    if (elSpent) elSpent.textContent = spent;
}

(function restoreColorTheme() {
        const savedTheme = localStorage.getItem('vortex_theme_color') || 'default';
            document.body.classList.remove('theme-neon', 'theme-space', 'theme-retro');
                if (savedTheme !== 'default') {
                        document.body.classList.add(`theme-${savedTheme}`);
                            }
                            })();

// ========== ЗАПУСК ==========
loadUser();
syncAchievementsToServer();
updateCheckButton();
checkReferral();