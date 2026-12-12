// уровень 2: несколько условий или образ из двух вещей

function makeLevel2Task(clothes) {
    var color = pickRandom(COLORS);
    var season = pickRandom(SEASONS);
    var variant = Math.floor(Math.random() * 5);

    if (variant === 0) {
        var spec3 = { color: color, season: season, category: pickRandom(['top', 'bottom']) };
        return { text: 'Подбери ' + describeSpec(spec3), slots: [spec3] };
    }
    if (variant === 1) {
        var spec2 = { color: color, season: season };
        return { text: 'Найди ' + describeSpec(spec2), slots: [spec2] };
    }
    if (variant === 2) {
        return {
            text: 'Собери ' + SEASON_FORMS[season][0] + ' образ из светлого верха и юбки',
            slots: [
                { category: 'top', season: season, colors: LIGHT_COLORS },
                { type: 'skirt', season: season }
            ]
        };
    }
    if (variant === 3) {
        return {
            text: 'Подбери одежду для ' + SEASON_FOR[season] + ': верх и низ',
            slots: [
                { category: 'top', season: season },
                { category: 'bottom', season: season }
            ]
        };
    }
    return {
        text: 'Собери ' + COLOR_FORMS[color][0] + ' образ: верх и низ',
        slots: [
            { category: 'top', color: color },
            { category: 'bottom', color: color }
        ]
    };
}

var LEVEL_2 = {
    id: 2,
    name: 'Fashion Stylist',
    about: 'Условий несколько: подбери одну или две вещи и собери образ.',
    tasks: 3,
    need: 2,
    points: 150,
    penalty: 30,
    time: 25,
    timeStep: 3,
    wardrobeSize: 16,
    maxErrors: 3,
    hint: 'Подойдёт только вещь, подходящая под условие. Ошибок можно сделать не больше 2.',
    canDraw: false,
    resetOutfit: true,
    checkPossible: true,
    makeTask: makeLevel2Task,
    makeWardrobe: function (task, allClothes, wornIds) {
        return wardrobeForSlots(LEVEL_2, task, freeClothes(allClothes, wornIds));
    }
};
