// страница результатов: итог игры и рейтинг

var mode = getMode();
var onlyRating = new URLSearchParams(location.search).get('view') === 'rating';

document.addEventListener('DOMContentLoaded', function () {

    byId('btnClearRating').hidden = (mode === 'teacher');

    if (!onlyRating) {
        showResult();
    }
    renderRating();

    byId('linkMenu').href = 'index.html';

    byId('btnClearRating').addEventListener('click', function () {
        confirmDialog('Очистить весь рейтинг? Это действие нельзя отменить.', function () {
            clearRating();
            renderRating();
            toast('Рейтинг очищен', 'info');
        });
    });
});

// в рейтинг пишем один раз и только настоящих игроков
function showResult() {
    var s = getSession(mode);
    if (!s) {
        byId('noResult').hidden = false;
        return;
    }

    if (mode === 'player' && !s.saved) {
        addToRating(s);
        s.saved = true;
        saveSession(s);
    }

    byId('resultCard').hidden = false;
    byId('resultBadge').hidden = (mode !== 'teacher');
    byId('resName').textContent = s.name;
    byId('resScore').textContent = s.score;
    byId('resCorrect').textContent = s.correct;
    byId('resWrong').textContent = s.wrong;
    byId('resLevels').textContent = s.levelsDone.length + ' из 3';
    byId('resTime').textContent = formatTime(s.playMs);

    if (s.levelsDone.length === 3) {
        byId('resVerdict').textContent = 'Ты прошла все три уровня. Настоящий стилист!';
    } else if (s.early) {
        byId('resVerdict').textContent = 'Игра завершена досрочно.';
    } else {
        byId('resVerdict').textContent = 'Хороший результат, можно ещё лучше!';
    }

    var suffix = '';
    if (mode === 'teacher') {
        suffix = '?mode=teacher';
    }

    byId('btnAgain').addEventListener('click', function () {
        newSession(s.name, mode);
        location.href = 'game.html' + suffix;
    });

    byId('btnOtherName').addEventListener('click', function () {
        clearSession(mode);
        if (mode === 'teacher') {
            location.href = 'teacher.html';
        } else {
            location.href = 'index.html';
        }
    });
}

function renderRating() {
    var list = sortedRating();
    var body = byId('ratingBody');
    body.innerHTML = '';
    byId('ratingEmpty').hidden = (list.length > 0);

    for (var i = 0; i < list.length; i++) {
        var r = list[i];
        var cells = [i + 1, r.name, r.score, formatTime(r.timeMs), formatDate(r.date)];
        var tr = document.createElement('tr');
        for (var j = 0; j < cells.length; j++) {
            var td = document.createElement('td');
            td.textContent = cells[j];
            tr.appendChild(td);
        }
        body.appendChild(tr);
    }
}
