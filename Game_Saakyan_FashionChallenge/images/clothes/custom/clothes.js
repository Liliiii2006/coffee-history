// Папка assets/clothes/custom - сюда кладутся вещи, нарисованные в игре (Canvas).
// Игра сама читает этот список, выбирать папку не нужно.
//
// Как добавить вещь в папку:
// 1. Нарисуй вещь в игре и нажми «Сохранить одежду». Браузер скачает файл custom_....png
// 2. Положи этот PNG в эту папку (assets/clothes/custom).
// 3. Добавь строку в список ниже. Пример:
//    { id: "custom_1700000000000", name: "Моя футболка", file: "custom_1700000000000.png",
//      color: "red", season: "summer", category: "top", type: "top" },
//
// color:    red, pink, white, black, gray, beige, blue, brown
// season:   spring, summer, autumn, winter
// category: top (верх), bottom (низ), dress (платье)
//
// Вещь, которую уже нарисовали в игре, всё равно остаётся в гардеробе (она хранится
// в localStorage), поэтому игра работает и без этого шага.

var CUSTOM_CLOTHES = [
];
