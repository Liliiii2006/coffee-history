// главная страница: ввод имени и старт игры

document.addEventListener('DOMContentLoaded', function () {
    var form = byId('startForm');
    var input = byId('playerName');

    // если уже играли, подставляем прошлое имя
    var last = getSession('player');
    if (last) {
        input.value = last.name;
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = input.value.trim();
        if (name.length < 2) {
            toast('Введи имя игрока (минимум 2 символа)', 'bad');
            input.classList.remove('shake');
            void input.offsetWidth;
            input.classList.add('shake');
            input.focus();
            return;
        }
        newSession(name.slice(0, 20), 'player');
        location.href = 'pages/game.html';
    });
});