import { pluginIcon } from '../assets/pluginIcon.js';

let nextDialogId = 0;

export function createDialog(title) {
    const dialog = document.createElement('dialog');
    dialog.className = 'ze-dialog';

    const heading = document.createElement('h3');
    heading.className = 'ze-dialog-heading';
    heading.id = `ze-dialog-title-${++nextDialogId}`;
    heading.textContent = title;
    dialog.setAttribute('aria-labelledby', heading.id);

    const body = document.createElement('div');
    body.className = 'ze-dialog-body';
    const actions = document.createElement('div');
    actions.className = 'ze-dialog-actions';
    const header = document.createElement('div');
    header.className = 'ze-dialog-header';
    header.append(heading);
    header.insertAdjacentHTML('afterbegin', pluginIcon);
    dialog.append(header, body, actions);
    dialog.addEventListener('close', () => dialog.remove(), { once: true });

    return { dialog, heading, body, actions };
}

export function createDialogButton(label, onClick, { primary = false } = {}) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = primary ? 'ze-dialog-button ze-dialog-button-primary' : 'ze-dialog-button';
    button.textContent = label;
    button.addEventListener('click', onClick);
    return button;
}

export function showConfirmDialog(message, title = '是否确认开启') {
    return new Promise(resolve => {
        const { dialog, heading, body, actions } = createDialog(title);
        const description = document.createElement('p');
        description.id = `${heading.id}-description`;
        description.textContent = message;
        dialog.setAttribute('aria-describedby', description.id);
        body.append(description);

        const cancel = createDialogButton('取消', () => dialog.close());
        cancel.autofocus = true;
        actions.append(cancel, createDialogButton('确认开启', () => dialog.close('confirmed'), { primary: true }));
        dialog.addEventListener('close', () => resolve(dialog.returnValue === 'confirmed'), { once: true });
        document.body.append(dialog);
        dialog.showModal();
    });
}
