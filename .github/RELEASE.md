# 在浙学助手发布

推送 `main` 后，GitHub Actions 会安装依赖、运行测试、构建并检查 `zaizhexue.user.js`，再发布 GitHub Release。发布版本取 `src/metadata.js` 的 `@version`，并按工作流运行编号递增补丁版本。标签和安装包使用同一个版本号，重跑同一次工作流会沿用原标签。

在 GitHub Actions 手动运行 `Release userscript` 时，默认只测试和构建。在 `main` 上勾选 `publish` 可以手动发布。

## 脚本站和 Greasy Fork

两个平台都从这一地址拉取已发布的安装包：

`https://github.com/Miaozeqiu/ZjoocEasyJS/releases/latest/download/zaizhexue.user.js`

1. 在[脚本站条目 2522 的脚本管理](https://scriptcat.org/zh-CN/script-show-page/2522/manage)中，将该地址设为同步地址，选择自动同步并保存。在[脚本站账号设置](https://scriptcat.org/zh-CN/users/settings)中取得 Webhook URL 和 Secret。
2. 在 [Greasy Fork 条目 520141](https://greasyfork.org/zh-CN/scripts/520141)的管理页面中，将该地址设为同步地址并保存。在 Greasy Fork 的账号页面打开 Webhook 配置，取得 Webhook URL 和 Secret。
3. 在 [GitHub 仓库的 Webhooks 设置](https://github.com/Miaozeqiu/ZjoocEasyJS/settings/hooks)为两个平台各添加一个 Webhook。内容类型选择 `application/json`，事件只选 `Releases`，填入各平台给出的 URL 和 Secret。Secret 直接填在 GitHub Webhook 设置中。
4. 检查两个 Webhook 的 Ping 是否成功。在第一次正式 Release 后，核对 `published` 投递结果以及两个脚本站点公开页面的版本号。若同步设置要求先下载脚本，等第一次 GitHub Release 完成后再保存并同步。

脚本站的更新地址保留在安装包中，Greasy Fork 会为从其站点安装的用户使用自己的更新地址。
