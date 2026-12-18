// режим: игрок или преподаватель (у преподавателя все уровни открыты)
var mode = getMode();
var isTeacher = (mode === 'teacher');

// состояние игры
var session;
var level = null;
var sandbox = false;
var tasks = [];
var taskIndex = -1;
var task = null;
var taskDone = true;
var errors = 0;
var levelCorrect = 0;
var worn = { top: null, bottom: null, dress: null };
var wardrobeItems = [];
var itemsById = {};
var activeTab = 'all';
var hintOn = false;
var noTimer = false;

// таймер
var timerId = null;
var deadline = 0;
var taskStart = null;

document.addEventListener('DOMContentLoaded', init);

// запуск страницы
function init() {
    session = getSession(mode);
    if (!session) {
        if (isTeacher) {
            session = newSession('Преподаватель', 'teacher');
        } else {
            location.href = 'index.html';
            return;
        }
    }
    if (isTeacher) {
        document.body.classList.add('is-teacher');
    }
    byId('hudName').textContent = session.name;

    initEditor(handleSaveCloth);
    bindEvents();
    renderDoll();
    updateHud();

    var param = new URLSearchParams(location.search).get('level');
    if (param === 'sandbox' && isTeacher) {
        startSandbox();
    } else if (param && isLevelOpen(Number(param))) {
        startLevel(Number(param));
    } else {
        showLevelSelect();
    }
}

function bindEvents() {
    bindDragAndDrop();
    bindTooltip();
    bindButtons();
}

// drag&drop: вещь перетаскиваем на куклу
function bindDragAndDrop() {
    var doll = byId('doll');

    doll.addEventListener('dragover', function (e) {
        e.preventDefault();
        doll.classList.add('is-over');
    });
    doll.addEventListener('dragleave', function () {
        doll.classList.remove('is-over');
    });
    doll.addEventListener('drop', function (e) {
        e.preventDefault();
        doll.classList.remove('is-over');
        var id = e.dataTransfer.getData('text/plain');
        var item = itemsById[id];
        if (item) {
            tryDress(item);
        }
    });
}

// подсказка при наведении мыши
function bindTooltip() {
    var tip = byId('tooltip');

    document.addEventListener('mouseover', function (e) {
        var el = e.target.closest('[data-id]');
        if (!el) {
            return;
        }
        var item = itemsById[el.dataset.id];
        if (!item) {
            return;
        }
        tip.textContent = itemInfo(item);
        tip.classList.add('is-visible');
    });
    document.addEventListener('mousemove', function (e) {
        tip.style.left = (e.clientX + 14) + 'px';
        tip.style.top = (e.clientY + 16) + 'px';
    });
    document.addEventListener('mouseout', function (e) {
        if (e.target.closest && e.target.closest('[data-id]')) {
            tip.classList.remove('is-visible');
        }
    });
}

function bindButtons() {
    byId('btnFinishLevel').addEventListener('click', function () {
        if (!level) {
            showLevelSelect();
            return;
        }
        confirmDialog('Ты действительно хочешь завершить уровень? Он не будет засчитан как пройденный.', function () {
            finishLevel('early');
        });
    });

    byId('btnExit').addEventListener('click', function () {
        var text;
        if (isTeacher) {
            text = 'Завершить тестовую игру и открыть экран результатов? В рейтинг она не попадёт.';
        } else {
            text = 'Ты действительно хочешь завершить игру? Результат будет записан в рейтинг.';
        }
        confirmDialog(text, endGame);
    });

    byId('btnOpenEditor').addEventListener('click', function () {
        if (level && task) {
            openEditor(task.text);
        } else {
            openEditor('');
        }
    });
    byId('btnFinishGame').addEventListener('click', endGame);
    byId('btnSandbox').addEventListener('click', startSandbox);
    byId('btnSkip').addEventListener('click', skipTask);
    byId('btnReroll').addEventListener('click', rerollTask);

    byId('btnHint').addEventListener('click', function () {
        hintOn = !hintOn;
        renderWardrobe();
    });

    byId('chkNoTimer').addEventListener('change', function (e) {
        noTimer = e.target.checked;
        if (noTimer) {
            stopTimer();
            showTimer('∞', 1);
        } else if (level && task && !taskDone) {
            startTimer(taskSeconds(level, taskIndex));
        }
    });

    var jumpButtons = document.querySelectorAll('#jumpButtons button');
    for (var i = 0; i < jumpButtons.length; i++) {
        bindJumpButton(jumpButtons[i]);
    }

    var dollButtons = document.querySelectorAll('#dollPicker button');
    for (var j = 0; j < dollButtons.length; j++) {
        bindDollButton(dollButtons[j]);
    }

    var tabButtons = document.querySelectorAll('#wardrobeTabs button');
    for (var k = 0; k < tabButtons.length; k++) {
        bindTabButton(tabButtons[k]);
    }
}

function bindJumpButton(b) {
    b.addEventListener('click', function () {
        jumpToTask(Number(b.dataset.i));
    });
}

function bindDollButton(b) {
    b.addEventListener('click', function () {
        session.doll = b.dataset.doll;
        saveSession(session);
        renderDoll();
        updateHud();
    });
}

function bindTabButton(b) {
    b.addEventListener('click', function () {
        activeTab = b.dataset.tab;
        renderWardrobe();
    });
}

// уровень открывается после прохождения предыдущего
function isLevelOpen(n) {
    if (n < 1 || n > 3) {
        return false;
    }
    if (isTeacher) {
        return true;
    }
    var previousDone = (n === 1) || (session.levelsDone.indexOf(n - 1) !== -1);
    var alreadyDone = session.levelsDone.indexOf(n) !== -1;
    return previousDone && !alreadyDone;
}

function makeLevelCard(l) {
    var done = session.levelsDone.indexOf(l.id) !== -1;
    var open = isLevelOpen(l.id);

    var card = document.createElement('div');
    card.className = 'fc-level-card';
    if (!open) card.className += ' is-locked';
    if (done) card.className += ' is-done';

    card.innerHTML =
        '<span class="fc-level-num">0' + l.id + '</span>' +
        '<h3>' + l.name + '</h3><p>' + l.about + '</p>' +
        '<ul><li>+' + l.points + ' / −' + l.penalty + ' очков</li><li>' + l.time + ' сек. на задание</li></ul>';

    var status = document.createElement('div');
    if (open) {
        var b = document.createElement('button');
        b.className = 'fc-btn';
        b.textContent = done ? 'Играть ещё раз' : 'Играть';
        b.addEventListener('click', function () {
            startLevel(l.id);
        });
        status.appendChild(b);
    } else {
        status.className = 'fc-level-status';
        status.textContent = done ? '✓ Пройден' : '🔒 Пройди предыдущий уровень';
    }
    card.appendChild(status);
    return card;
}

function showLevelSelect() {
    stopTimer();
    level = null;
    sandbox = false;
    task = null;
    taskDone = true;
    worn = { top: null, bottom: null, dress: null };
    renderDoll();
    byId('taskText').textContent = 'Выбери уровень';
    byId('slotList').innerHTML = '';
    showTimer('—', 0);
    updateHud();

    var box = byId('levelCards');
    box.innerHTML = '';
    for (var i = 0; i < LEVELS.length; i++) {
        box.appendChild(makeLevelCard(LEVELS[i]));
    }
    byId('btnSandbox').hidden = !isTeacher;
    byId('levelSelect').classList.add('is-open');
}

function startLevel(n) {
    closeModal();
    if (!isLevelOpen(n)) {
        toast('Этот уровень пока закрыт', 'bad');
        return;
    }
    byId('levelSelect').classList.remove('is-open');
    level = LEVELS[n - 1];
    sandbox = false;
    refreshItems();
    tasks = buildTasks(level, getAllClothes(mode));
    levelCorrect = 0;
    taskIndex = -1;
    worn = { top: null, bottom: null, dress: null };
    byId('btnOpenEditor').hidden = !level.canDraw;
    nextTask();
}

// проверка canvas без заданий (для преподавателя)
function startSandbox() {
    stopTimer();
    closeModal();
    byId('levelSelect').classList.remove('is-open');
    level = null;
    sandbox = true;
    task = null;
    taskDone = true;
    worn = { top: null, bottom: null, dress: null };
    refreshItems();
    wardrobeItems = getAllClothes(mode);
    byId('taskText').textContent = 'Проверка Canvas и гардероба';
    byId('taskHint').textContent = 'Нарисуй вещь, сохрани её и перетащи на куклу. Наведи мышь на вещь, чтобы увидеть характеристики. Двойной клик надевает вещь.';
    byId('slotList').innerHTML = '';
    byId('btnOpenEditor').hidden = false;
    showTimer('—', 0);
    activeTab = 'all';
    renderDoll();
    renderWardrobe();
    updateHud();
}

function refreshItems() {
    itemsById = {};
    var all = getAllClothes(mode);
    for (var i = 0; i < all.length; i++) {
        itemsById[all[i].id] = all[i];
    }
}

function nextTask() {
    taskIndex++;
    if (taskIndex >= tasks.length) {
        finishLevel('done');
        return;
    }
    startTask();
}

function startTask() {
    task = tasks[taskIndex];
    task.filled = [];
    for (var i = 0; i < task.slots.length; i++) {
        task.filled.push(null);
    }
    errors = 0;
    taskDone = false;

    if (level.resetOutfit) {
        worn = { top: null, bottom: null, dress: null };
    }
    wardrobeItems = level.makeWardrobe(task, getAllClothes(mode), wornIds());
    activeTab = 'all';

    byId('taskText').textContent = task.text;
    byId('taskText').classList.remove('fc-fade');
    void byId('taskText').offsetWidth;
    byId('taskText').classList.add('fc-fade');

    byId('taskHint').textContent = level.hint;
    renderSlots();
    renderDoll();
    renderWardrobe();
    updateHud();

    taskStart = Date.now();
    if (noTimer) {
        showTimer('∞', 1);
    } else {
        startTimer(taskSeconds(level, taskIndex));
    }
}

function renderSlots() {
    var ul = byId('slotList');
    ul.innerHTML = '';
    if (task.slots.length < 2) {
        return;
    }
    for (var i = 0; i < task.slots.length; i++) {
        var li = document.createElement('li');
        if (task.filled[i]) {
            li.className = 'is-ok';
            li.textContent = '✓ ' + describeSpec(task.slots[i]);
        } else {
            li.textContent = '○ ' + describeSpec(task.slots[i]);
        }
        ul.appendChild(li);
    }
}

function wornIds() {
    var ids = [];
    if (worn.top) ids.push(worn.top.id);
    if (worn.bottom) ids.push(worn.bottom.id);
    if (worn.dress) ids.push(worn.dress.id);
    return ids;
}

function isWorn(item) {
    return wornIds().indexOf(item.id) !== -1;
}

// платье заменяет верх и низ, верх или низ заменяют платье
function wear(item) {
    if (item.category === 'dress') {
        worn.top = null;
        worn.bottom = null;
        worn.dress = item;
    } else {
        worn.dress = null;
        worn[item.category] = item;
    }
}

function syncFilled() {
    if (!task) {
        return;
    }
    var ids = wornIds();
    for (var i = 0; i < task.filled.length; i++) {
        if (task.filled[i] && ids.indexOf(task.filled[i]) === -1) {
            task.filled[i] = null;
        }
    }
}

// главная проверка, вызывается при drop и при двойном клике
function tryDress(item) {

    if (sandbox) {
        wear(item);
        renderDoll(item.id);
        toast('Надето: ' + item.name, 'info');
        return;
    }
    if (!level || !task || taskDone) {
        return;
    }
    if (isWorn(item)) {
        toast('Эта вещь уже надета. Сними её двойным кликом.', 'info');
        return;
    }

        // ищем свободное условие, под которое подходит вещь
    var slotIndex = -1;
    for (var i = 0; i < task.slots.length; i++) {
        if (!task.filled[i] && matchSpec(item, task.slots[i])) {
            slotIndex = i;
            break;
        }
    }
    if (slotIndex === -1) {
        mistake(item);
        return;
    }

    wear(item);
    task.filled[slotIndex] = item.id;
    syncFilled();
    renderDoll(item.id);
    renderSlots();

    var allFilled = true;
    for (var j = 0; j < task.filled.length; j++) {
        if (!task.filled[j]) {
            allFilled = false;
        }
    }
    if (allFilled) {
        taskSuccess();
    } else {
        toast('Верно! Теперь подбери остальное.', 'good');
    }
}

function taskSuccess() {
    if (taskDone) {
        return;
    }
    taskDone = true;
    stopTimer();
    addPlayTime();
    levelCorrect++;
    session.correct++;
    changeScore(level.points);
    flash('good');
    toast('Отлично! Правильный ответ!', 'good');
    setTimeout(function () {
        if (level && task) {
            nextTask();
        }
    }, 1400);
}

function mistake(item) {
    errors++;
    session.wrong++;
    changeScore(-level.penalty);
    flash('bad');

    var card = document.querySelector('.fc-card[data-id="' + item.id + '"]');
    if (card) {
        card.classList.remove('shake');
        void card.offsetWidth;
        card.classList.add('shake');
    }
    toast('Попробуй ещё раз! −' + level.penalty, 'bad');

    if (level.maxErrors && errors >= level.maxErrors) {
        failTask('Слишком много ошибок. Задание не выполнено.', false);
    }
}

function failTask(message, addPenalty) {
    if (taskDone) {
        return;
    }
    taskDone = true;
    stopTimer();
    addPlayTime();
    if (addPenalty) {
        session.wrong++;
        changeScore(-level.penalty);
    }
    saveSession(session);
    flash('bad');
    toast(message, 'bad');
    setTimeout(function () {
        if (level && task) {
            nextTask();
        }
    }, 1400);
}

// очки не уходят ниже нуля
function changeScore(delta) {
    var before = session.score;
    session.score = session.score + delta;
    if (session.score < 0) {
        session.score = 0;
    }
    saveSession(session);
    updateHud();

    var real = session.score - before;
    if (real > 0) {
        floatText('+' + real, true);
    } else if (real < 0) {
        floatText('−' + Math.abs(real), false);
    }
}

function addPlayTime() {
    if (taskStart) {
        session.playMs = session.playMs + (Date.now() - taskStart);
        taskStart = null;
        saveSession(session);
    }
}

// таймер всегда один, старый останавливаем
function startTimer(seconds) {
    stopTimer();
    deadline = Date.now() + seconds * 1000;
    tick(seconds);
    timerId = setInterval(function () {
        tick(seconds);
    }, 200);
}

function stopTimer() {
    if (timerId) {
        clearInterval(timerId);
        timerId = null;
    }
}

function tick(total) {
    var left = deadline - Date.now();
    if (left < 0) {
        left = 0;
    }
    showTimer(Math.ceil(left / 1000), left / (total * 1000));

    if (left <= 0) {
        stopTimer();
        if (level && task && !taskDone) {
            failTask('Время закончилось!', true);
        }
    }
}

function showTimer(text, fraction) {
    byId('hudTimer').textContent = text;
    var bar = byId('timerBar');
    bar.style.width = Math.round(fraction * 100) + '%';
    bar.classList.toggle('is-low', typeof text === 'number' && text <= 8);
}

// уровень пройден, если дошли до конца и выполнили достаточно заданий
function finishLevel(reason) {
    stopTimer();
    addPlayTime();
    task = null;
    taskDone = true;

    var passed = (reason === 'done' && levelCorrect >= level.need);
    if (passed && session.levelsDone.indexOf(level.id) === -1) {
        session.levelsDone.push(level.id);
    }
    saveSession(session);
    updateHud();

    var n = level.id;
    var buttons = [];
    var title;
    var text;

    if (passed) {
        title = 'Уровень успешно пройден!';
        text = 'Правильных заданий: ' + levelCorrect + ' из ' + level.tasks + '. Очки: ' + session.score + '.';
        if (n < 3) {
            toast('Ты готов к следующему уровню!', 'good');
            buttons.push({ text: 'Следующий уровень', primary: true, onClick: function () { startLevel(n + 1); } });
        } else {
            buttons.push({ text: 'К результатам', primary: true, onClick: endGame });
        }
        if (isTeacher) {
            buttons.push({ text: 'Повторить уровень', onClick: function () { startLevel(n); } });
        }
    } else {
        if (reason === 'early') {
            title = 'Уровень завершён досрочно';
            text = 'Уровень не засчитан. Можно попробовать снова.';
        } else {
            title = 'Уровень не пройден';
            text = 'Нужно выполнить минимум ' + level.need + ' из ' + level.tasks + ' заданий, у тебя ' + levelCorrect + '. Попробуй ещё раз!';
        }
        buttons.push({ text: 'Повторить уровень', primary: true, onClick: function () { startLevel(n); } });
    }
    buttons.push({ text: 'К выбору уровней', onClick: showLevelSelect });
    showModal(title, text, buttons);
}

// конец игры, переходим к результатам
function endGame() {
    stopTimer();
    addPlayTime();
    session.early = (session.levelsDone.length < 3);
    saveSession(session);
    if (isTeacher) {
        location.href = 'result.html?mode=teacher';
    } else {
        location.href = 'result.html';
    }
}

// кнопки преподавателя
function skipTask() {
    if (!level || !task) {
        toast('Сначала запусти уровень', 'info');
        return;
    }
    stopTimer();
    addPlayTime();
    taskDone = true;
    nextTask();
}

function rerollTask() {
    if (!level || !task) {
        return;
    }
    var fresh = buildTasks(level, getAllClothes(mode));
    tasks[taskIndex] = fresh[0];
    taskIndex--;
    stopTimer();
    addPlayTime();
    taskDone = true;
    nextTask();
}

function jumpToTask(i) {
    if (!level) {
        toast('Сначала запусти уровень', 'info');
        return;
    }
    stopTimer();
    addPlayTime();
    taskDone = true;
    taskIndex = i - 1;
    nextTask();
}

// скачиваем png, его можно положить в images/clothes/custom
function downloadCloth(item) {
    var link = document.createElement('a');
    link.href = item.image;
    link.download = item.id + '.png';
    document.body.appendChild(link);
    link.click();
    link.remove();
}

// вызывается из canvas.js после "сохранить"
function handleSaveCloth(item) {

    if (!addCustomCloth(mode, item)) {
        toast('Не хватило места в браузере. Удали старые вещи или очисти данные сайта.', 'bad');
        return false;
    }

    downloadCloth(item);

    itemsById[item.id] = item;
    wardrobeItems.unshift(item);
    activeTab = 'all';
    renderWardrobe(item.id);
    toast('Созданная одежда сохранена!', 'good');
    setTimeout(function () {
        toast('Предмет добавлен в гардероб!', 'info');
    }, 700);
    setTimeout(function () {
        toast('Файл ' + item.id + '.png скачан, положи его в images/clothes/custom', 'info');
    }, 1400);

    if (task && !matchSpec(item, task.slots[0])) {
        setTimeout(function () {
            toast('Внимание: характеристики не совпадают с заданием', 'bad');
        }, 2100);
    }
    return true;
}

function updateHud() {
    if (level) {
        byId('hudLevel').textContent = 'Уровень ' + level.id + ' · ' + level.name;
    } else if (sandbox) {
        byId('hudLevel').textContent = 'Проверка Canvas';
    } else {
        byId('hudLevel').textContent = 'Выбор уровня';
    }

    if (level && task) {
        byId('hudTask').textContent = 'Задание ' + (taskIndex + 1) + ' из ' + tasks.length;
    } else {
        byId('hudTask').textContent = '—';
    }

    var scoreEl = byId('hudScore');
    if (scoreEl.textContent !== String(session.score)) {
        scoreEl.textContent = session.score;
        scoreEl.classList.remove('pop');
        void scoreEl.offsetWidth;
        scoreEl.classList.add('pop');
    }

    var dollButtons = document.querySelectorAll('#dollPicker button');
    for (var i = 0; i < dollButtons.length; i++) {
        dollButtons[i].classList.toggle('is-active', dollButtons[i].dataset.doll === session.doll);
    }
}

// слой одежды на кукле, размеры в процентах
function makeLayer(category, item, justWornId) {
    var fit = getFit(item);
    var img = document.createElement('img');
    img.className = 'fc-layer fc-layer--' + category;
    if (item.id === justWornId) {
        img.className += ' fc-appear';
    }
    img.src = item.image;
    img.alt = item.name;
    img.draggable = false;
    img.dataset.id = item.id;
    img.style.left = ((256 - fit.w / 2) / 512 * 100) + '%';
    img.style.top = (fit.y / 1024 * 100) + '%';
    img.style.width = (fit.w / 512 * 100) + '%';

    img.addEventListener('dblclick', function () {
        worn[category] = null;
        syncFilled();
        renderDoll();
        if (task) {
            renderSlots();
        }
        toast('Вещь снята: ' + item.name, 'info');
    });
    return img;
}

function renderDoll(justWornId) {
    var doll = byId('doll');
    var layers = doll.querySelectorAll('.fc-layer');
    for (var i = 0; i < layers.length; i++) {
        layers[i].remove();
    }
    byId('dollBase').src = '../images/dolls/' + session.doll + '.png';

        // сначала низ, потом верх, платье сверху
    var order = ['bottom', 'top', 'dress'];
    for (var j = 0; j < order.length; j++) {
        var category = order[j];
        if (worn[category]) {
            doll.appendChild(makeLayer(category, worn[category], justWornId));
        }
    }
}

function fitsTask(item) {
    if (!task) {
        return false;
    }
    for (var i = 0; i < task.slots.length; i++) {
        if (matchSpec(item, task.slots[i])) {
            return true;
        }
    }
    return false;
}

// карточка вещи в гардеробе
function makeCard(item, justAddedId) {
    var card = document.createElement('div');
    card.className = 'fc-card';
    if (item.custom) card.className += ' is-custom';
    if (hintOn && fitsTask(item)) card.className += ' is-hint';
    if (item.id === justAddedId) card.className += ' fc-appear';
    card.draggable = true;
    card.dataset.id = item.id;
    card.innerHTML = '<img alt=""><span></span>';
    card.querySelector('img').src = item.image;
    card.querySelector('img').draggable = false;
    card.querySelector('span').textContent = item.name;

    card.addEventListener('dragstart', function (e) {
        e.dataTransfer.setData('text/plain', item.id);
        e.dataTransfer.effectAllowed = 'move';
        var im = card.querySelector('img');
        e.dataTransfer.setDragImage(im, im.width / 2, im.height / 2);
        card.classList.add('is-dragging');
    });

    card.addEventListener('dragend', function () {
        card.classList.remove('is-dragging');
    });

    card.addEventListener('dblclick', function () {
        tryDress(item);
    });
    return card;
}

function renderWardrobe(justAddedId) {
    var grid = byId('wardrobeGrid');
    grid.innerHTML = '';

    var tabButtons = document.querySelectorAll('#wardrobeTabs button');
    for (var i = 0; i < tabButtons.length; i++) {
        tabButtons[i].classList.toggle('is-active', tabButtons[i].dataset.tab === activeTab);
    }

    var list = [];
    for (var j = 0; j < wardrobeItems.length; j++) {
        var item = wardrobeItems[j];
        if (activeTab === 'all') {
            list.push(item);
        } else if (activeTab === 'mine') {
            if (item.custom) list.push(item);
        } else if (item.category === activeTab) {
            list.push(item);
        }
    }

    if (list.length === 0) {
        var message = 'В этой категории пусто.';
        if (activeTab === 'mine') {
            message = 'Здесь появятся вещи, которые ты нарисуешь.';
        }
        grid.innerHTML = '<p class="fc-empty">' + message + '</p>';
        return;
    }
    for (var k = 0; k < list.length; k++) {
        grid.appendChild(makeCard(list[k], justAddedId));
    }
}

function flash(type) {
    var doll = byId('doll');
    doll.classList.remove('flash-good', 'shake');
    void doll.offsetWidth;
    if (type === 'good') {
        doll.classList.add('flash-good');
    } else {
        doll.classList.add('shake');
    }
}

function floatText(text, good) {
    var el = document.createElement('div');
    if (good) {
        el.className = 'fc-float is-good';
    } else {
        el.className = 'fc-float is-bad';
    }
    el.textContent = text;
    byId('doll').appendChild(el);
    setTimeout(function () { el.remove(); }, 1200);
}