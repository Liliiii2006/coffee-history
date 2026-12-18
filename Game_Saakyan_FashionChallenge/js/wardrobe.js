// готовая одежда. чтобы добавить вещь, положи png в images/clothes/<сезон>/ и добавь строку ниже
// color: red pink white black gray beige blue brown
// season: spring summer autumn winter
// category: top bottom dress
// type: blouse jacket cardigan sweater top hoodie coat tee dress skirt shorts pants

const CLOTHES = [
    { id: "white_ruffle_blouse", name: "Белая блузка с рюшами", image: "../images/clothes/spring/white_ruffle_blouse.png", color: "white", season: "spring", category: "top", type: "blouse", custom: false },
    { id: "white_bow_jacket", name: "Белый жакет с бантом", image: "../images/clothes/spring/white_bow_jacket.png", color: "white", season: "spring", category: "top", type: "jacket", custom: false },
    { id: "pink_cardigan", name: "Розовый кардиган", image: "../images/clothes/spring/pink_cardigan.png", color: "pink", season: "spring", category: "top", type: "cardigan", custom: false },
    { id: "beige_knit_sweater", name: "Бежевый вязаный свитер", image: "../images/clothes/winter/beige_knit_sweater.png", color: "beige", season: "winter", category: "top", type: "sweater", custom: false },
    { id: "white_star_top", name: "Белый топ со звездой", image: "../images/clothes/summer/white_star_top.png", color: "white", season: "summer", category: "top", type: "top", custom: false },
    { id: "pink_gingham_top", name: "Розовый клетчатый топ", image: "../images/clothes/summer/pink_gingham_top.png", color: "pink", season: "summer", category: "top", type: "top", custom: false },
    { id: "red_hoodie", name: "Красное худи", image: "../images/clothes/winter/red_hoodie.png", color: "red", season: "winter", category: "top", type: "hoodie", custom: false },
    { id: "argyle_sweater", name: "Белый свитер с ромбами", image: "../images/clothes/autumn/argyle_sweater.png", color: "white", season: "autumn", category: "top", type: "sweater", custom: false },
    { id: "black_turtleneck", name: "Чёрная водолазка", image: "../images/clothes/winter/black_turtleneck.png", color: "black", season: "winter", category: "top", type: "sweater", custom: false },
    { id: "cream_coat", name: "Кремовый жакет с бантом", image: "../images/clothes/winter/cream_coat.png", color: "beige", season: "winter", category: "top", type: "coat", custom: false },
    { id: "pink_floral_dress", name: "Платье с цветами", image: "../images/clothes/spring/pink_floral_dress.png", color: "pink", season: "spring", category: "dress", type: "dress", custom: false },
    { id: "pink_corset_top", name: "Розовый топ-корсет", image: "../images/clothes/summer/pink_corset_top.png", color: "pink", season: "summer", category: "top", type: "top", custom: false },
    { id: "white_long_blouse", name: "Белая блузка с длинным рукавом", image: "../images/clothes/spring/white_long_blouse.png", color: "white", season: "spring", category: "top", type: "blouse", custom: false },
    { id: "floral_sundress", name: "Цветочный сарафан", image: "../images/clothes/summer/floral_sundress.png", color: "white", season: "summer", category: "dress", type: "dress", custom: false },
    { id: "white_tie_shirt", name: "Белая рубашка с узлом", image: "../images/clothes/summer/white_tie_shirt.png", color: "white", season: "summer", category: "top", type: "blouse", custom: false },
    { id: "striped_tee", name: "Полосатая футболка", image: "../images/clothes/summer/striped_tee.png", color: "blue", season: "summer", category: "top", type: "tee", custom: false },
    { id: "plaid_blazer", name: "Клетчатый жакет", image: "../images/clothes/autumn/plaid_blazer.png", color: "brown", season: "autumn", category: "top", type: "jacket", custom: false },
    { id: "beige_trench", name: "Бежевый тренч", image: "../images/clothes/autumn/beige_trench.png", color: "beige", season: "autumn", category: "top", type: "coat", custom: false },
    { id: "brown_puff_top", name: "Коричневый топ с бантами", image: "../images/clothes/autumn/brown_puff_top.png", color: "brown", season: "autumn", category: "top", type: "top", custom: false },
    { id: "white_black_bow_blouse", name: "Белая блузка с чёрным бантом", image: "../images/clothes/autumn/white_black_bow_blouse.png", color: "white", season: "autumn", category: "top", type: "blouse", custom: false },
    { id: "red_tier_dress", name: "Красное платье с оборками", image: "../images/clothes/winter/red_tier_dress.png", color: "red", season: "winter", category: "dress", type: "dress", custom: false },
    { id: "white_pleated_skirt", name: "Белая плиссированная юбка", image: "../images/clothes/spring/white_pleated_skirt.png", color: "white", season: "spring", category: "bottom", type: "skirt", custom: false },
    { id: "pink_plaid_skirt", name: "Розовая клетчатая юбка", image: "../images/clothes/spring/pink_plaid_skirt.png", color: "pink", season: "spring", category: "bottom", type: "skirt", custom: false },
    { id: "denim_shorts", name: "Джинсовые шорты", image: "../images/clothes/summer/denim_shorts.png", color: "blue", season: "summer", category: "bottom", type: "shorts", custom: false },
    { id: "denim_shorts_cuffed", name: "Джинсовые шорты с отворотами", image: "../images/clothes/summer/denim_shorts_cuffed.png", color: "blue", season: "summer", category: "bottom", type: "shorts", custom: false },
    { id: "white_shorts", name: "Белые шорты", image: "../images/clothes/summer/white_shorts.png", color: "white", season: "summer", category: "bottom", type: "shorts", custom: false },
    { id: "pink_tier_skirt", name: "Розовая юбка с оборками", image: "../images/clothes/summer/pink_tier_skirt.png", color: "pink", season: "summer", category: "bottom", type: "skirt", custom: false },
    { id: "brown_plaid_skirt", name: "Коричневая клетчатая юбка", image: "../images/clothes/autumn/brown_plaid_skirt.png", color: "brown", season: "autumn", category: "bottom", type: "skirt", custom: false },
    { id: "black_chain_skirt", name: "Чёрная юбка с цепочкой", image: "../images/clothes/autumn/black_chain_skirt.png", color: "black", season: "autumn", category: "bottom", type: "skirt", custom: false },
    { id: "white_frill_skirt", name: "Белая юбка с рюшами", image: "../images/clothes/summer/white_frill_skirt.png", color: "white", season: "summer", category: "bottom", type: "skirt", custom: false },
    { id: "burgundy_pleated_skirt", name: "Бордовая плиссированная юбка", image: "../images/clothes/winter/burgundy_pleated_skirt.png", color: "red", season: "winter", category: "bottom", type: "skirt", custom: false },
    { id: "black_ruffle_dress", name: "Чёрное платье с оборками", image: "../images/clothes/autumn/black_ruffle_dress.png", color: "black", season: "autumn", category: "dress", type: "dress", custom: false },
    { id: "red_plaid_dress", name: "Красное клетчатое платье", image: "../images/clothes/autumn/red_plaid_dress.png", color: "red", season: "autumn", category: "dress", type: "dress", custom: false },
    { id: "black_chain_dress", name: "Чёрное платье с цепочкой", image: "../images/clothes/winter/black_chain_dress.png", color: "black", season: "winter", category: "dress", type: "dress", custom: false },
    { id: "blue_dress", name: "Голубое платье", image: "../images/clothes/summer/blue_dress.png", color: "blue", season: "summer", category: "dress", type: "dress", custom: false },
    { id: "white_dress", name: "Белое платье", image: "../images/clothes/summer/white_dress.png", color: "white", season: "summer", category: "dress", type: "dress", custom: false },
    { id: "black_lace_dress", name: "Чёрное платье с рюшами", image: "../images/clothes/winter/black_lace_dress.png", color: "black", season: "winter", category: "dress", type: "dress", custom: false },
    { id: "black_star_hoodie", name: "Чёрное худи со звездой", image: "../images/clothes/winter/black_star_hoodie.png", color: "black", season: "winter", category: "top", type: "hoodie", custom: false },
    { id: "white_star_hoodie", name: "Белое худи со звездой", image: "../images/clothes/winter/white_star_hoodie.png", color: "white", season: "winter", category: "top", type: "hoodie", custom: false },
    { id: "red_07_hoodie", name: "Красное худи 07", image: "../images/clothes/autumn/red_07_hoodie.png", color: "red", season: "autumn", category: "top", type: "hoodie", custom: false },
    { id: "black_raglan", name: "Чёрно-белый реглан", image: "../images/clothes/autumn/black_raglan.png", color: "black", season: "autumn", category: "top", type: "tee", custom: false },
    { id: "star_raglan", name: "Реглан со звездой", image: "../images/clothes/spring/star_raglan.png", color: "white", season: "spring", category: "top", type: "tee", custom: false },
    { id: "black_offshoulder", name: "Чёрный топ с открытыми плечами", image: "../images/clothes/summer/black_offshoulder.png", color: "black", season: "summer", category: "top", type: "top", custom: false },
    { id: "blue_cargo", name: "Джинсовые карго", image: "../images/clothes/winter/blue_cargo.png", color: "blue", season: "winter", category: "bottom", type: "pants", custom: false },
    { id: "gray_cargo", name: "Серые карго", image: "../images/clothes/autumn/gray_cargo.png", color: "gray", season: "autumn", category: "bottom", type: "pants", custom: false },
    { id: "white_stripe_pants", name: "Белые брюки с лампасами", image: "../images/clothes/spring/white_stripe_pants.png", color: "white", season: "spring", category: "bottom", type: "pants", custom: false },
    { id: "black_wide_pants", name: "Чёрные утеплённые брюки", image: "../images/clothes/winter/black_wide_pants.png", color: "black", season: "winter", category: "bottom", type: "pants", custom: false },
    { id: "gray_pleated_skirt", name: "Серая плиссированная юбка", image: "../images/clothes/autumn/gray_pleated_skirt.png", color: "gray", season: "autumn", category: "bottom", type: "skirt", custom: false },
    { id: "black_chain_shorts", name: "Чёрные шорты с цепочкой", image: "../images/clothes/summer/black_chain_shorts.png", color: "black", season: "summer", category: "bottom", type: "shorts", custom: false },
];

var COLOR_NAMES = { red: 'красный', pink: 'розовый', white: 'белый', black: 'чёрный', gray: 'серый', beige: 'бежевый', blue: 'голубой', brown: 'коричневый' };
var SEASON_NAMES = { spring: 'весна', summer: 'лето', autumn: 'осень', winter: 'зима' };
var CATEGORY_NAMES = { top: 'верх', bottom: 'низ', dress: 'платье' };

var COLOR_HEX = { red: '#c0392b', pink: '#f2a7bd', white: '#ffffff', black: '#2b2b2b', gray: '#9a9a9a', beige: '#e0c9a6', blue: '#9cc3e6', brown: '#8a5a3b' };

// где вещь лежит на кукле: w - ширина, y - отступ сверху (кукла 512x1024)
var FIT = {
    blouse:   { w: 240, y: 214 },
    jacket:   { w: 250, y: 212 },
    cardigan: { w: 250, y: 212 },
    sweater:  { w: 250, y: 212 },
    top:      { w: 175, y: 226 },
    hoodie:   { w: 255, y: 208 },
    coat:     { w: 270, y: 208 },
    tee:      { w: 215, y: 218 },
    dress:    { w: 240, y: 214 },
    skirt:    { w: 215, y: 396 },
    shorts:   { w: 185, y: 400 },
    pants:    { w: 200, y: 398 }
};

// для нарисованных вещей
var FIT_BY_CATEGORY = {
    top:    { w: 230, y: 214 },
    bottom: { w: 200, y: 398 },
    dress:  { w: 240, y: 214 }
};

function getFit(item) {
    if (item.fit) {
        return item.fit;
    }
    if (FIT[item.type]) {
        return FIT[item.type];
    }
    return FIT_BY_CATEGORY[item.category];
}

// вещи из images/clothes/custom/clothes.js
function getFolderClothes() {
    var result = [];
    if (typeof CUSTOM_CLOTHES === 'undefined') {
        return result;
    }
    for (var i = 0; i < CUSTOM_CLOTHES.length; i++) {
        var entry = CUSTOM_CLOTHES[i];
        result.push({
            id: entry.id,
            name: entry.name,
            image: '../images/clothes/custom/' + entry.file,
            color: entry.color,
            season: entry.season,
            category: entry.category,
            type: entry.type || entry.category,
            custom: true
        });
    }
    return result;
}

// все вещи: свои + из папки custom + готовые
function getAllClothes(mode) {
    var mine = getCustomClothes(mode);
    var fromFolder = getFolderClothes();
    var list = [];

    for (var i = 0; i < mine.length; i++) {
        list.push(mine[i]);
    }

    for (var j = 0; j < fromFolder.length; j++) {
        var exists = false;
        for (var k = 0; k < list.length; k++) {
            if (list[k].id === fromFolder[j].id) {
                exists = true;
            }
        }
        if (!exists) {
            list.push(fromFolder[j]);
        }
    }
    return list.concat(CLOTHES);
}

// перемешать массив
function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = a[i];
        a[i] = a[j];
        a[j] = tmp;
    }
    return a;
}

function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

// текст подсказки при наведении
function itemInfo(item) {
    return item.name + ' · ' + COLOR_NAMES[item.color] + ' · ' +
           SEASON_NAMES[item.season] + ' · ' + CATEGORY_NAMES[item.category];
}