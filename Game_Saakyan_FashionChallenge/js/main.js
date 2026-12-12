// общие функции для всех страниц: уведомления и окна

function byId(id) {
    return document.getElementById(id);
}

// всплывающее уведомление, type: good, bad или info
function toast(text, type) {
    var box = byId('toasts');
    if (box === null) {
        box = document.createElement('div');
        box.id = 'toasts';
        box.className = 'fc-toasts';
        document.body.appendChild(box);
    }
    if (!type) {
        type = 'info';
    }
    var el = document.createElement('div');
    el.className = 'fc-toast fc-toast--' + type;
    el.textContent = text;
    box.appendChild(el);

    setTimeout(function () { el.classList.add('is-hiding'); }, 2200);
    setTimeout(function () { el.remove(); }, 2700);
}

function addModalButton(container, b) {
    var btn = document.createElement('button');
    if (b.primary) {
        btn.className = 'fc-btn';
    } else {
        btn.className = 'fc-btn fc-btn--ghost';
    }
    btn.textContent = b.text;
    btn.addEventListener('click', function () {
        closeModal();
        if (b.onClick) {
            b.onClick();
        }
    });
    container.appendChild(btn);
}

// окно с кнопками: [{text, primary, onClick}]
function showModal(title, text, buttons) {
    closeModal();
    var overlay = document.createElement('div');
    overlay.className = 'fc-overlay fc-modal-overlay';
    overlay.id = 'fcModal';

    var box = document.createElement('div');
    box.className = 'fc-modal';
    box.innerHTML = '<h3></h3><p></p><div class="fc-modal-buttons"></div>';
    box.querySelector('h3').textContent = title;
    box.querySelector('p').textContent = text;

    var buttonsBox = box.querySelector('.fc-modal-buttons');
    for (var i = 0; i < buttons.length; i++) {
        addModalButton(buttonsBox, buttons[i]);
    }

    overlay.appendChild(box);
    document.body.appendChild(overlay);
}

function closeModal() {
    var old = byId('fcModal');
    if (old) {
        old.remove();
    }
}

function confirmDialog(text, onYes) {
    showModal('Подтверждение', text, [
        { text: 'Отмена' },
        { text: 'Да', primary: true, onClick: onYes }
    ]);
}

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        closeModal();
    }
});
