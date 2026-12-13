export function bindControls(actions) {
    const keys = {
        ArrowLeft: false,
        ArrowRight: false,
        ArrowDown: false
    };

    document.addEventListener('keydown', (e) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(e.code)) {
            e.preventDefault();
        }

        if (e.code === 'ArrowLeft' && !keys.ArrowLeft) {
            keys.ArrowLeft = true;
            actions.move(-1);
        }
        if (e.code === 'ArrowRight' && !keys.ArrowRight) {
            keys.ArrowRight = true;
            actions.move(1);
        }
        if (e.code === 'ArrowDown') {
            keys.ArrowDown = true;
            actions.softDrop();
        }
        if (e.code === 'ArrowUp' && !e.repeat) {
            actions.rotate();
        }
        if (e.code === 'Space' && !e.repeat) {
            actions.hardDrop();
        }
        if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) {
            actions.togglePause();
        }
    });

    document.addEventListener('keyup', (e) => {
        if (e.code === 'ArrowLeft') keys.ArrowLeft = false;
        if (e.code === 'ArrowRight') keys.ArrowRight = false;
        if (e.code === 'ArrowDown') keys.ArrowDown = false;
    });

    // Сброс зажатых клавиш, если вкладка потеряла фокус
    window.addEventListener('blur', () => {
        keys.ArrowLeft = false;
        keys.ArrowRight = false;
        keys.ArrowDown = false;
    });

    document.getElementById('btn-left').addEventListener('click', () => actions.move(-1));
    document.getElementById('btn-right').addEventListener('click', () => actions.move(1));
    document.getElementById('btn-down').addEventListener('click', () => actions.softDrop());
    document.getElementById('btn-drop').addEventListener('click', () => actions.hardDrop());
    document.getElementById('btn-rotate').addEventListener('click', () => actions.rotate());

    document.getElementById('restart-btn').addEventListener('click', () => actions.restart());
    document.getElementById('pause-btn').addEventListener('click', () => actions.togglePause());

    const soundBtn = document.getElementById('sound-btn');
    soundBtn.addEventListener('click', () => {
        const isEnabled = actions.toggleSound();
        soundBtn.textContent = isEnabled ? 'Звук: ВКЛ' : 'Звук: ВЫКЛ';
    });

    return keys;
}
