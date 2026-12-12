// данные игры лежат в localStorage: fc_session, fc_rating, fc_custom_player (для преподавателя с _teacher)

// режим берём из адреса: game.html?mode=teacher
function getMode() {
    var params = new URLSearchParams(location.search);
    if (params.get('mode') === 'teacher') {
        return 'teacher';
    }
    return 'player';
}

// читаем из localStorage
function loadJSON(key, fallback) {
    var text = localStorage.getItem(key);
    if (text === null) {
        return fallback;
    }
    try {
        return JSON.parse(text);
    } catch (e) {
        return fallback;
    }
}

// пишем в localStorage, false если не получилось
function saveJSON(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (e) {
        return false;
    }
}

function sessionKey(mode) {
    if (mode === 'teacher') {
        return 'fc_session_teacher';
    }
    return 'fc_session';
}

// новая игра
function newSession(name, mode) {
    var session = {
        name: name,
        mode: mode,
        doll: 'brunette',
        score: 0,
        correct: 0,
        wrong: 0,
        levelsDone: [],
        playMs: 0,
        early: false,
        saved: false,
        date: Date.now()
    };
    saveJSON(sessionKey(mode), session);
    return session;
}

function getSession(mode) {
    return loadJSON(sessionKey(mode), null);
}

function saveSession(session) {
    saveJSON(sessionKey(session.mode), session);
}

function clearSession(mode) {
    localStorage.removeItem(sessionKey(mode));
}

function getRating() {
    return loadJSON('fc_rating', []);
}

// результат добавляем в конец, старые не удаляем
function addToRating(session) {
    var list = getRating();
    list.push({
        name: session.name,
        score: session.score,
        correct: session.correct,
        wrong: session.wrong,
        levels: session.levelsDone.length,
        timeMs: session.playMs,
        date: Date.now()
    });
    saveJSON('fc_rating', list);
}

function clearRating() {
    localStorage.removeItem('fc_rating');
}

// больше очков выше, при равенстве меньше время
function sortedRating() {
    var list = getRating();
    list.sort(function (a, b) {
        if (b.score !== a.score) {
            return b.score - a.score;
        }
        return a.timeMs - b.timeMs;
    });
    return list;
}

function customKey(mode) {
    if (mode === 'teacher') {
        return 'fc_custom_teacher';
    }
    return 'fc_custom_player';
}

function getCustomClothes(mode) {
    return loadJSON(customKey(mode), []);
}

// нарисованная вещь хранится как png в виде текста (data URL)
function addCustomCloth(mode, item) {
    var list = getCustomClothes(mode);
    list.unshift(item);
    return saveJSON(customKey(mode), list);
}

function clearCustomClothes(mode) {
    localStorage.removeItem(customKey(mode));
}

// 75000 -> 1:15
function formatTime(ms) {
    var total = Math.round(ms / 1000);
    var minutes = Math.floor(total / 60);
    var seconds = total % 60;
    return minutes + ':' + String(seconds).padStart(2, '0');
}

function formatDate(timestamp) {
    var d = new Date(timestamp);
    return d.toLocaleDateString('ru-RU') + ' ' +
           d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}
