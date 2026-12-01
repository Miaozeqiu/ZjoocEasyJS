// ==UserScript==
// @name         在浙学助手（本地开发）
// @namespace    https://github.com/Miaozeqiu/ZjoocEasyJS/dev
// @version      1.0.0
// @description  从本机的 npm run dev 服务加载在浙学助手
// @match        https://www.zjooc.cn/*
// @match        https://background.zjooc.cn/gxptLogin*
// @run-at       document-start
// @early-start
// @noframes
// @inject-into  page
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      127.0.0.1
// ==/UserScript==

(() => {
  'use strict';

  const bundleUrl = 'http://127.0.0.1:17680/main.js';
  const label = '[在浙学助手·本地开发]';

  // gxptLogin replaces window.URL during startup, and the ScriptCat request
  // uses that constructor. Fetch early, then run the bundle once the DOM exists.
  GM_xmlhttpRequest({
    method: 'GET',
    url: bundleUrl,
    anonymous: true,
    timeout: 5000,
    onload(response) {
      if (response.status !== 200 || !response.responseText) {
        console.error(`${label} 未取得脚本（HTTP ${response.status}）。`);
        return;
      }
      const run = () => {
        if (document.getElementById('scriptWindow-root') || document.getElementById('zerror-login-captcha')) {
          console.warn(`${label} 页面已有助手。请停用已安装的正式版，再刷新页面。`);
          return;
        }
        const info = JSON.stringify({ script: { version: 'dev' } });
        try {
          unsafeWindow.eval(`(function (GM_info) {\n${response.responseText}\n})(${info});\n//# sourceURL=${bundleUrl}`);
        } catch (error) {
          console.error(`${label} 本地脚本执行失败。`, error);
        }
      };
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', run, { once: true });
      } else {
        run();
      }
    },
    onerror() {
      console.error(`${label} 无法连接本地服务，请在项目目录运行 npm run dev。`);
    },
    ontimeout() {
      console.error(`${label} 本地服务请求超时，请检查 npm run dev 是否仍在运行。`);
    }
  });
})();
