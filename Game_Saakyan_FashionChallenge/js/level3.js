// уровень 3: нарисовать вещь в Canvas и надеть её

var DESIGN_TASKS = [
    { text: 'Создай красную летнюю футболку',   spec: { color: 'red',   season: 'summer', category: 'top' } },
    { text: 'Нарисуй розовую весеннюю юбку',    spec: { color: 'pink',  season: 'spring', category: 'bottom' } },
    { text: 'Создай тёплый зимний свитер',      spec: { season: 'winter', category: 'top' } },
    { text: 'Нарисуй чёрный осенний верх',      spec: { color: 'black', season: 'autumn', category: 'top' } },
    { text: 'Создай белое летнее платье',       spec: { color: 'white', season: 'summer', category: 'dress' } },
    { text: 'Нарисуй голубые летние шорты',     spec: { color: 'blue',  season: 'summer', category: 'bottom' } },
    { text: 'Нарисуй коричневую осеннюю юбку',  spec: { color: 'brown', season: 'autumn', category: 'bottom' } },
    { text: 'Создай красное зимнее платье',     spec: { color: 'red',   season: 'winter', category: 'dress' } },
    { text: 'Нарисуй бежевую весеннюю кофту',   spec: { color: 'beige', season: 'spring', category: 'top' } }
];

function makeLevel3Task(clothes) {
    var d = pickRandom(DESIGN_TASKS);
    var slot = { custom: true };
    for (var key in d.spec) {
        slot[key] = d.spec[key];
    }
    return { text: d.text, slots: [slot] };
}

var LEVEL_3 = {
    id: 3,
    name: 'Fashion Designer',
    about: 'Нарисуй вещь в Canvas, сохрани её и надень на куклу.',
    tasks: 3,
    need: 2,
    points: 200,
    penalty: 50,
    time: 90,
    timeStep: 10,
    wardrobeSize: 8,
    maxErrors: 3,
    hint: 'Нарисуй вещь («Нарисовать одежду»), укажи характеристики, сохрани и надень на куклу.',
    canDraw: true,
    resetOutfit: true,
    checkPossible: false,
    makeTask: makeLevel3Task,
    // свои вещи показываем всегда, к ним добавляем немного готовых
    makeWardrobe: function (task, allClothes, wornIds) {
        var free = freeClothes(allClothes, wornIds);
        var mine = [];
        var ready = [];
        for (var i = 0; i < free.length; i++) {
            if (free[i].custom) {
                mine.push(free[i]);
            } else {
                ready.push(free[i]);
            }
        }
        ready = shuffle(ready).slice(0, LEVEL_3.wardrobeSize);
        return mine.concat(ready);
    }
};
