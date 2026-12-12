// страница преподавателя: сброс тестовых данных (рейтинг игроков не трогаем)

document.addEventListener('DOMContentLoaded', function () {
    byId('btnResetTest').addEventListener('click', function () {
        confirmDialog('Удалить тестовую игру и вещи, нарисованные в режиме проверки?', function () {
            clearSession('teacher');
            clearCustomClothes('teacher');
            toast('Тестовые данные сброшены', 'good');
        });
    });
});
