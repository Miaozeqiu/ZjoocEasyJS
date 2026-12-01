function displayNotification(heading, messages, error) {
    let stack = document.getElementById('ze-notifications');
    if (!stack) {
        stack = document.createElement('div');
        stack.id = 'ze-notifications';
        document.body.append(stack);
    }

    const notification = document.createElement('section');
    notification.className = error ? 'ze-notification ze-notification-error' : 'ze-notification';
    notification.setAttribute('role', error ? 'alert' : 'status');

    const mark = document.createElement('span');
    mark.className = 'ze-notification-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = error ? '!' : '✓';

    const content = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = heading;
    content.append(title);
    for (const message of messages) {
        if (!message) continue;
        const line = document.createElement('p');
        line.textContent = message;
        content.append(line);
    }
    notification.append(mark, content);
    stack.append(notification);

    setTimeout(() => {
        notification.remove();
        if (!stack.childElementCount) stack.remove();
    }, 3000);
}

export function displaySuccessNotification(heading, prompt) {
    displayNotification(heading, [prompt], false);
}

export function displayErrorNotification(heading, details) {
    displayNotification(heading, details, true);
}
