// общее для всех уровней: проверка вещи, текст заданий, сборка списка заданий

function matchSpec(item, spec) {
    if (spec.color && item.color !== spec.color) return false;
    if (spec.colors && spec.colors.indexOf(item.color) === -1) return false;
    if (spec.season && item.season !== spec.season) return false;
    if (spec.category && item.category !== spec.category) return false;
    if (spec.type && item.type !== spec.type) return false;
    if (spec.custom && !item.custom) return false;
    return true;
}

// формы слов: муж., жен., сред., мн. число
var COLOR_FORMS = {
    red: ['красный', 'красную', 'красное', 'красные'],
    pink: ['розовый', 'розовую', 'розовое', 'розовые'],
    white: ['белый', 'белую', 'белое', 'белые'],
    black: ['чёрный', 'чёрную', 'чёрное', 'чёрные'],
    gray: ['серый', 'серую', 'серое', 'серые'],
    beige: ['бежевый', 'бежевую', 'бежевое', 'бежевые'],
    blue: ['голубой', 'голубую', 'голубое', 'голубые'],
    brown: ['коричневый', 'коричневую', 'коричневое', 'коричневые']
};
var SEASON_FORMS = {
    spring: ['весенний', 'весеннюю', 'весеннее', 'весенние'],
    summer: ['летний', 'летнюю', 'летнее', 'летние'],
    autumn: ['осенний', 'осеннюю', 'осеннее', 'осенние'],
    winter: ['зимний', 'зимнюю', 'зимнее', 'зимние']
};
var SEASON_FOR = { spring: 'весны', summer: 'лета', autumn: 'осени', winter: 'зимы' };
var LIGHT_FORMS = ['светлый', 'светлую', 'светлое', 'светлые'];
var LIGHT_COLORS = ['white', 'pink', 'beige'];

var NOUN_FOR_TYPE = { skirt: ['юбку', 1], shorts: ['шорты', 3], pants: ['брюки', 3] };
var NOUN_FOR_CATEGORY = { top: ['верх', 0], bottom: ['низ', 0], dress: ['платье', 2] };

// из условия делаем фразу, например "красную зимнюю вещь"
function describeSpec(spec) {
    var noun = ['вещь', 1];
    if (spec.type && NOUN_FOR_TYPE[spec.type]) {
        noun = NOUN_FOR_TYPE[spec.type];
    } else if (spec.category && NOUN_FOR_CATEGORY[spec.category]) {
        noun = NOUN_FOR_CATEGORY[spec.category];
    }
    var form = noun[1];

    var words = [];
    if (spec.colors) words.push(LIGHT_FORMS[form]);
    if (spec.color) words.push(COLOR_FORMS[spec.color][form]);
    if (spec.season) words.push(SEASON_FORMS[spec.season][form]);
    words.push(noun[0]);
    return words.join(' ');
}

var SEASONS = ['spring', 'summer', 'autumn', 'winter'];
var COLORS = ['red', 'pink', 'white', 'black', 'gray', 'beige', 'blue', 'brown'];

function hasMatch(clothes, spec) {
    for (var i = 0; i < clothes.length; i++) {
        if (matchSpec(clothes[i], spec)) {
            return true;
        }
    }
    return false;
}

// список заданий для уровня: без повторов и только такие, которые можно выполнить
function buildTasks(level, clothes) {
    var tasks = [];
    var usedTexts = [];
    var tries = 0;

    while (tasks.length < level.tasks && tries < 300) {
        tries++;
        var task = level.makeTask(clothes);

        if (usedTexts.indexOf(task.text) !== -1) {
            continue;
        }
        if (level.checkPossible) {
            var possible = true;
            for (var i = 0; i < task.slots.length; i++) {
                if (!hasMatch(clothes, task.slots[i])) {
                    possible = false;
                }
            }
            if (!possible) {
                continue;
            }
        }
        usedTexts.push(task.text);
        tasks.push(task);
    }
    return tasks;
}

// чем дальше задание, тем меньше времени, но не меньше 10 секунд
function taskSeconds(level, index) {
    var seconds = level.time - level.timeStep * index;
    if (seconds < 10) {
        seconds = 10;
    }
    return seconds;
}

// вещи, которые сейчас не надеты
function freeClothes(allClothes, wornIds) {
    var free = [];
    for (var i = 0; i < allClothes.length; i++) {
        if (wornIds.indexOf(allClothes[i].id) === -1) {
            free.push(allClothes[i]);
        }
    }
    return free;
}

// гардероб для уровней 1 и 2: по одной подходящей вещи на каждое условие + случайные
function wardrobeForSlots(level, task, free) {
    var picked = [];
    for (var s = 0; s < task.slots.length; s++) {
        var options = [];
        for (var b = 0; b < free.length; b++) {
            if (matchSpec(free[b], task.slots[s]) && picked.indexOf(free[b]) === -1) {
                options.push(free[b]);
            }
        }
        options = shuffle(options);
        if (options.length > 0) {
            picked.push(options[0]);
        }
    }

    var rest = [];
    for (var c = 0; c < free.length; c++) {
        if (picked.indexOf(free[c]) === -1) {
            rest.push(free[c]);
        }
    }
    rest = shuffle(rest).slice(0, level.wardrobeSize - picked.length);
    return shuffle(picked.concat(rest));
}
