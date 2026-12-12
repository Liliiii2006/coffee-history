// редактор одежды на canvas

var drawCanvas;
var drawCtx;
var drawTool = 'brush';
var drawColor = '#c0392b';
var drawSize = 8;
var isDrawing = false;
var lastPoint = null;
var undoList = [];
var onSaveCloth = null;
var editorOpen = false;

function initEditor(saveFunction) {
    drawCanvas = byId('drawCanvas');
    drawCtx = drawCanvas.getContext('2d');
    onSaveCloth = saveFunction;
    buildEditorForm();

    drawCanvas.addEventListener('pointerdown', startDraw);
    drawCanvas.addEventListener('pointermove', moveDraw);
    window.addEventListener('pointerup', endDraw);

    byId('toolBrush').addEventListener('click', function () { setTool('brush'); });
    byId('toolEraser').addEventListener('click', function () { setTool('eraser'); });
    byId('btnUndo').addEventListener('click', undoDraw);
    byId('btnClear').addEventListener('click', clearDraw);
    byId('btnSaveCloth').addEventListener('click', saveCloth);
    byId('btnCloseEditor').addEventListener('click', closeEditor);

    byId('brushSize').addEventListener('input', function (e) {
        drawSize = Number(e.target.value);
        byId('brushSizeLabel').textContent = drawSize;
    });
    byId('brushColor').addEventListener('input', function (e) {
        drawColor = e.target.value;
        setTool('brush');
    });

    document.addEventListener('keydown', function (e) {
        if (editorOpen && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
            e.preventDefault();
            undoDraw();
        }
    });
}

function addSwatch(container, colorName) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'fc-swatch';
    b.style.background = COLOR_HEX[colorName];
    b.title = COLOR_NAMES[colorName];
    b.addEventListener('click', function () {
        drawColor = COLOR_HEX[colorName];
        byId('brushColor').value = drawColor;
        setTool('brush');
    });
    container.appendChild(b);
}

function buildEditorForm() {
    var swatches = byId('swatches');
    for (var name in COLOR_HEX) {
        addSwatch(swatches, name);
    }
    fillSelect('clothColor', COLOR_NAMES);
    fillSelect('clothSeason', SEASON_NAMES);
    fillSelect('clothCategory', CATEGORY_NAMES);
}

function fillSelect(id, names) {
    var select = byId(id);
    select.innerHTML = '<option value="">— выбери —</option>';
    for (var key in names) {
        var option = document.createElement('option');
        option.value = key;
        option.textContent = names[key];
        select.appendChild(option);
    }
}

function setTool(tool) {
    drawTool = tool;
    byId('toolBrush').classList.toggle('is-active', tool === 'brush');
    byId('toolEraser').classList.toggle('is-active', tool === 'eraser');
}

function getPoint(e) {
    var rect = drawCanvas.getBoundingClientRect();
    return {
        x: (e.clientX - rect.left) * drawCanvas.width / rect.width,
        y: (e.clientY - rect.top) * drawCanvas.height / rect.height
    };
}

// запоминаем холст для отмены
function saveSnapshot() {
    undoList.push(drawCtx.getImageData(0, 0, drawCanvas.width, drawCanvas.height));
    if (undoList.length > 30) {
        undoList.shift();
    }
}

function startDraw(e) {
    e.preventDefault();
    saveSnapshot();
    isDrawing = true;
    lastPoint = getPoint(e);
    drawLine(lastPoint, lastPoint);
}

function moveDraw(e) {
    if (!isDrawing) {
        return;
    }
    var point = getPoint(e);
    drawLine(lastPoint, point);
    lastPoint = point;
}

function endDraw() {
    isDrawing = false;
}

// кисть и ластик (ластик стирает через destination-out)
function drawLine(from, to) {
    if (drawTool === 'eraser') {
        drawCtx.globalCompositeOperation = 'destination-out';
    } else {
        drawCtx.globalCompositeOperation = 'source-over';
    }
    drawCtx.strokeStyle = drawColor;
    drawCtx.lineWidth = drawSize;
    drawCtx.lineCap = 'round';
    drawCtx.lineJoin = 'round';
    drawCtx.beginPath();
    drawCtx.moveTo(from.x, from.y);
    drawCtx.lineTo(to.x, to.y);
    drawCtx.stroke();
}

function undoDraw() {
    if (undoList.length === 0) {
        toast('Нечего отменять', 'info');
        return;
    }
    drawCtx.putImageData(undoList.pop(), 0, 0);
}

function clearDraw() {
    saveSnapshot();
    drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
}

// ищем рамку вокруг рисунка, чтобы обрезать пустые поля
function getDrawBounds() {
    var w = drawCanvas.width;
    var h = drawCanvas.height;
    var data = drawCtx.getImageData(0, 0, w, h).data;
    var minX = w;
    var minY = h;
    var maxX = -1;
    var maxY = -1;

    for (var y = 0; y < h; y++) {
        for (var x = 0; x < w; x++) {
            var alpha = data[(y * w + x) * 4 + 3];
            if (alpha > 10) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }
    if (maxX < 0) {
        return null;
    }
    return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

// проверяем поля, делаем png и отдаём в game.js
function saveCloth() {
    var bounds = getDrawBounds();
    if (bounds === null) {
        toast('Сначала нарисуй одежду!', 'bad');
        return;
    }

    var name = byId('clothName').value.trim();
    if (name === '') {
        name = 'Моя вещь';
    }
    var category = byId('clothCategory').value;
    var color = byId('clothColor').value;
    var season = byId('clothSeason').value;
    if (category === '' || color === '' || season === '') {
        toast('Укажи категорию, цвет и сезон', 'bad');
        return;
    }

        // уменьшаем до 320px, чтобы вещь занимала мало места
    var pad = 4;
    var scale = 1;
    var biggest = Math.max(bounds.w, bounds.h);
    if (biggest > 320) {
        scale = 320 / biggest;
    }
    var small = document.createElement('canvas');
    small.width = Math.ceil(bounds.w * scale) + pad * 2;
    small.height = Math.ceil(bounds.h * scale) + pad * 2;
    small.getContext('2d').drawImage(drawCanvas, bounds.x, bounds.y, bounds.w, bounds.h,
        pad, pad, bounds.w * scale, bounds.h * scale);

    var item = {
        id: 'custom_' + Date.now(),
        name: name,
        image: small.toDataURL('image/png'),
        color: color,
        season: season,
        category: category,
        type: category,
        custom: true
    };

    var wrap = drawCanvas.parentElement;
    wrap.classList.remove('saved');
    void wrap.offsetWidth;
    wrap.classList.add('saved');

    if (onSaveCloth(item)) {
        undoList = [];
        drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
        byId('clothName').value = '';
        setTimeout(closeEditor, 700);
    }
}

function openEditor(taskText) {
    editorOpen = true;
    if (taskText) {
        byId('editorTask').textContent = taskText;
    } else {
        byId('editorTask').textContent = 'Свободное рисование: нарисуй вещь и сохрани её в гардероб';
    }
    byId('editor').classList.add('is-open');
}

function closeEditor() {
    editorOpen = false;
    byId('editor').classList.remove('is-open');
}
