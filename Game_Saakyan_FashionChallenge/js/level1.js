// уровень 1: найти вещь по одному условию

function makeLevel1Task(clothes) {
    var color = pickRandom(COLORS);
    var season = pickRandom(SEASONS);
    var variant = Math.floor(Math.random() * 7);
    var spec;
    var text;

    if (variant === 0) {
        spec = { color: color };
        text = 'Найди ' + describeSpec(spec);
    } else if (variant === 1) {
        spec = { season: season };
        text = 'Найди одежду для ' + SEASON_FOR[season];
    } else if (variant === 2) {
        spec = { color: color, category: 'dress' };
        text = 'Найди ' + describeSpec(spec);
    } else if (variant === 3) {
        spec = { color: color, category: 'top' };
        text = 'Найди ' + describeSpec(spec);
    } else if (variant === 4) {
        spec = { type: 'skirt' };
        text = 'Найди ' + describeSpec(spec);
    } else if (variant === 5) {
        spec = { type: 'shorts' };
        text = 'Найди ' + describeSpec(spec);
    } else {
        spec = { season: season, category: 'dress' };
        text = 'Найди ' + describeSpec(spec);
    }
    return { text: text, slots: [spec] };
}

var LEVEL_1 = {
    id: 1,
    name: 'Fashion Beginner',
    about: 'Найди вещь по одному условию и перетащи её на куклу.',
    tasks: 3,
    need: 2,
    points: 100,
    penalty: 20,
    time: 30,
    timeStep: 3,
    wardrobeSize: 12,
    maxErrors: 0,
    hint: 'Перетащи подходящую вещь на куклу (или кликни по ней дважды).',
    canDraw: false,
    resetOutfit: false,
    checkPossible: true,
    makeTask: makeLevel1Task,
    makeWardrobe: function (task, allClothes, wornIds) {
        return wardrobeForSlots(LEVEL_1, task, freeClothes(allClothes, wornIds));
    }
};
