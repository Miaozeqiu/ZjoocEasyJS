import { createDialog, createDialogButton } from '../../ui/dialog.js';

export default function checkIfZJLLL() {
    if (!/(^|\.)zjlll\.cn$/i.test(window.location.hostname)) {
        return false;
    }

    const { dialog, body, actions } = createDialog('在浙学助手无法在当前网站运行');
    body.innerHTML = `
        <p>请使用<strong>浙江省全民终身学习公共服务平台自动播放</strong>脚本。</p>
        <p><a href="https://scriptcat.org/zh-CN/script-show-page/4095" target="_blank" rel="noopener noreferrer">在脚本站查看</a></p>
    `;
    actions.append(createDialogButton('确定', () => dialog.close(), { primary: true }));
    document.body.append(dialog);
    dialog.show();
    return true;
}
