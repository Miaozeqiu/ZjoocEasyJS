// ==UserScript==
// @name         在浙学助手
// @namespace    http://tampermonkey.net/
// @homepage     https://pages.zaizhexue.top/
// @version      2.1.5
// @description  完全免费的在浙学脚本，支持答案显示，自动挂课，粘贴限制解除 官网：https://pages.zaizhexue.top/
// @author       Miaoz
// @match        *://www.zjooc.cn/*
// @match        https://background.zjooc.cn/gxptLogin*
// @match        *://*.zjlll.cn/*
// @icon         https://ss.csid.cc/i/iwqteoqy.png
// @license      MIT
// @downloadURL  https://scriptcat.org/scripts/code/2522/%E5%9C%A8%E6%B5%99%E5%AD%A6%E7%BD%91%E8%AF%BE%E5%8A%A9%E6%89%8B(%E5%8E%9F%E5%9C%A8%E6%B5%99%E5%AD%A6%E9%A2%98%E5%BA%93%E6%90%9C%E7%B4%A2).user.js
// @updateURL    https://scriptcat.org/scripts/code/2522/%E5%9C%A8%E6%B5%99%E5%AD%A6%E7%BD%91%E8%AF%BE%E5%8A%A9%E6%89%8B(%E5%8E%9F%E5%9C%A8%E6%B5%99%E5%AD%A6%E9%A2%98%E5%BA%93%E6%90%9C%E7%B4%A2).user.js
// ==/UserScript==

(() => {
  "use strict";
  const settings = class {
    static STORAGE_KEY_TOKEN="floating_window_token";
    static STORAGE_KEY_POSITION="floating_window_position";
    static STORAGE_KEY_MUTE="video_mute";
    static STORAGE_KEY_SPEED="video_speed";
    static STORAGE_KEY_USERNAME="username";
    static STORAGE_KEY_USER_ID="user_id";
    static STORAGE_KEY_CREATE_TIME="create_time";
    static STORAGE_KEY_DO_VIDEO="do_video";
    static STORAGE_KEY_AUTO_ANSWER_INTERVAL="auto_answer_interval_seconds";
    static get autoAnswerInterval() {
      const stored = localStorage.getItem(this.STORAGE_KEY_AUTO_ANSWER_INTERVAL), seconds = Number(stored);
      return stored?.trim() && Number.isFinite(seconds) && seconds >= 0 ? seconds : 3;
    }
    static set autoAnswerInterval(seconds) {
      Number.isFinite(seconds) && seconds >= 0 && localStorage.setItem(this.STORAGE_KEY_AUTO_ANSWER_INTERVAL, String(seconds));
    }
    static get createTime() {
      return localStorage.getItem(this.STORAGE_KEY_CREATE_TIME);
    }
    static set createTime(value) {
      localStorage.setItem(this.STORAGE_KEY_CREATE_TIME, value);
    }
    static get speedRun() {
      return "true" === localStorage.getItem(this.STORAGE_KEY_DO_VIDEO);
    }
    static set speedRun(value) {
      localStorage.setItem(this.STORAGE_KEY_DO_VIDEO, value.toString());
    }
    static get username() {
      return localStorage.getItem(this.STORAGE_KEY_USERNAME);
    }
    static set username(value) {
      localStorage.setItem(this.STORAGE_KEY_USERNAME, value);
    }
    static get userId() {
      return localStorage.getItem(this.STORAGE_KEY_USER_ID);
    }
    static set userId(value) {
      null != value && "" !== value ? localStorage.setItem(this.STORAGE_KEY_USER_ID, String(value)) : localStorage.removeItem(this.STORAGE_KEY_USER_ID);
    }
    static get token() {
      return localStorage.getItem(this.STORAGE_KEY_TOKEN);
    }
    static set token(value) {
      localStorage.setItem(this.STORAGE_KEY_TOKEN, value);
    }
    static get position() {
      const position = localStorage.getItem(this.STORAGE_KEY_POSITION);
      return position ? JSON.parse(position) : {
        left: 0,
        top: 0
      };
    }
    static set position(value) {
      localStorage.setItem(this.STORAGE_KEY_POSITION, JSON.stringify(value));
    }
    static get speed() {
      return localStorage.getItem(this.STORAGE_KEY_SPEED) || "1";
    }
    static set speed(value) {
      localStorage.setItem(this.STORAGE_KEY_SPEED, String(value));
    }
    static get mute() {
      return "true" === localStorage.getItem(this.STORAGE_KEY_MUTE);
    }
    static set mute(value) {
      localStorage.setItem(this.STORAGE_KEY_MUTE, value.toString());
    }
  }, runtime = {
    loginState: {
      logged: !1,
      code: ""
    },
    isPlaying: !1,
    autoPlayRunId: 0,
    routeGuard: {
      listenRoute: !0
    },
    paperData: {},
    answerMode: null,
    cachedPaperSubjectList: null,
    alerted: 0,
    boundAnswerNavElements: new WeakSet
  };
  const zjooc_getCourseId = function() {
    const match = window.location.href.match(/course\/study\/([a-zA-Z0-9]+)/);
    return match ? match[1] : null;
  }, ZE_DEBUG = "true" === localStorage.getItem("ze_debug");
  function debugLog(...args) {
    ZE_DEBUG && console.log(...args);
  }
  let latestCourseChapters = null;
  const imageData_weChatQr = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAGuAa4DASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD9U6KKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiuS+KnxR8M/BnwLqfjHxhqf9j+HNN8r7Xe+RLP5fmSpEnyRKznLyIOAcZycAE0AdbRXykP8AgqL+zH/0U0f+CDVP/kaj/h6L+zH/ANFNH/gg1T/5GoA+raK+Uv8Ah6L+zH/0U0f+CDVP/kaj/h6L+zH/ANFNH/gg1T/5GoA+raK+Uv8Ah6L+zH/0U0f+CDVP/kaj/h6L+zH/ANFNH/gg1T/5GoA+raK+Uv8Ah6L+zH/0U0f+CDVP/kaj/h6L+zH/ANFNH/gg1T/5GoA+raK8o+Bf7Ufwx/aT/tv/AIVx4m/4SP8AsXyPt/8AoF1a+T53meV/r4k3Z8qT7ucbecZGfV6ACikNfKX/AA9E/Zjz/wAlM/8AKDqn/wAjUAfV1FfKo/4Kifsx/wDRTP8Ayg6p/wDI1eq/Az9qL4Y/tJ/23/wrnxN/wkX9i+R9v/0C6tfJ87zPK/18Sbs+VJ93ONvOMjIB6rRXKfFH4oeGPgx4F1Pxl4x1M6P4b0zyvtd6LeWfy/MlSJPkiVnOXkQcKcZycAE18/8A/D0b9mL/AKKb/wCUHVP/AJGoA+q6K+VP+Ho37MX/AEU3/wAoOqf/ACNR/wAPRv2Yv+im/wDlB1T/AORqAPquivKfgX+1H8MP2lP7b/4Vx4m/4SP+xfI+3/6BdWvk+d5nlf6+JN2fKk+7nG3nGRn1agAoor5R/wCHon7Mef8Akpn/AJQdU/8AkagD6uor5VH/AAVE/Zj/AOimf+UHVP8A5Gr1X4GftRfDH9pP+2/+Fc+Jv+Ei/sXyPt/+gXVr5PneZ5X+viTdnypPu5xt5xkZAPVaK5T4o/FDwx8GPAup+MvGOpnR/DemeV9rvRbyz+X5kqRJ8kSs5y8iDhTjOTgAmvn/AP4ejfsxf9FN/wDKDqn/AMjUAfVdFfKn/D0b9mL/AKKb/wCUHVP/AJGr6A+FvxR8MfGnwJpnjLwbqf8AbPhvUvN+yXvkSweZ5crxP8kqq4w8bjlRnGRwQaAOrooooAKKKKACivAPil+3p8Cvgr461Lwb4z8c/wBjeJNN8r7VZf2Rfz+X5kSSp88UDIcpIh4Y4zg8giuU/wCHo/7MX/RTf/KBqn/yNQB9VUV8/fC/9vf4EfGbxzpng7wd46/tjxJqXm/ZLL+yL+DzPLieV/nlgVBhI3PLDOMDJIFfQAOaAFoorwD4pft6fAr4K+OtS8G+M/HP9jeJNN8r7VZf2Rfz+X5kSSp88UDIcpIh4Y4zg8gigD3+ivlX/h6P+zF/0U3/AMoGqf8AyNR/w9H/AGYv+im/+UDVP/kagD6qor5V/wCHo/7MX/RTf/KBqn/yNR/w9H/Zi/6Kb/5QNU/+RqAPqqivlX/h6P8Asxf9FN/8oGqf/I1H/D0f9mL/AKKb/wCUDVP/AJGoA+qqK+Vf+Ho/7MX/AEU3/wAoGqf/ACNR/wAPR/2Yv+im/wDlA1T/AORqAPqqiiigAooooAKKKKACvlT/AIKh/wDJifxN/wC4b/6c7WvquvlT/gqH/wAmJ/E3/uG/+nO1oA/AKiiv6qKAP5V6K/qoooA/lXor+qiigD+Veiv6qK/AH/gqJ/yfV8TP+4Z/6a7SgD6o/wCCGf8AzWz/ALgn/t/X6rV+VP8AwQz/AOa2f9wT/wBv6/VU80AJ0OTyTX8rm3GcjjrxX9UYGKaibAMDn3oA/lcBGe/51+qv/BDPp8a/+4J/7f18p/8ABUT/AJPq+Jn/AHDP/TZaV8r0Afv3/wAFRf8Akxb4m/8AcM/9OdpX4BV9Wf8ABLv/AJPp+GX/AHE//TZd1+/lAH8q9Ff1UUUAflX/AMEMf+a2f9wT/wBv6/VSkPSvlT/gqL/yYl8TP+4Z/wCnS0oA+rK/lXoooAB1r9Vv+CGfT41/9wT/ANv6+qP+CXX/ACYr8Mv+4n/6c7uvqqgD5U/4Ki/8mLfE3/uGf+nO0r8Aq/f3/gqL/wAmLfE3/uGf+nO0r8AqACv3+/4Jcf8AJifwy/7if/p0u6+qqQ9KAFor8q/+C5n/ADRX/uNf+2FflbQB/VNRX8rNf1TUAfgB/wAFRf8Ak+n4l/8AcM/9NlpXytX1T/wVF/5Pp+Jf/cM/9NlpX1X/AMENP+a1f9wT/wBv6APlX/gl1/yfT8Mv+4n/AOmy7r9/qKKACvwA/wCCov8AyfT8S/8AuGf+my0r9/6/AD/gqL/yfT8S/wDuGf8ApstKAPlaiv1U/wCCGn/Nav8AuCf+39fqpQB/KvRX9VFFAH8q9Ff1UUUAfyr0V+/v/BUT/kxL4mf9wz/06WlfgFQB/VRRRRQAUUUUAFFFFABXyp/wVD/5MT+Jv/cN/wDTna19V18qf8FQ/wDkxP4m/wDcN/8ATna0AfgFX9VFfyr1/VRQB+QH7eX7efx0+DX7Vnjnwb4O8bnRvDmmfYfstkdJsLjy/MsbeV/nlgZzl5HPLHGcDAAFeAD/AIKjftO/9FN/8oGl/wDyNTv+Co3/ACfT8TP+4Z/6a7SvlOgD6q/4ejftO/8ARTR/4IdL/wDkaj/h6N+07/0U0f8Agh0v/wCRq+VaKAP6ootxjG/qOOe/vX4D/wDBUT/k+r4mf9wz/wBNdpX7+H/P51+Af/BUT/k+r4mf9wz/ANNdpQB9Uf8ABDP/AJrZ/wBwT/2/r7W/b2+KPif4MfsneOfGXg3U/wCx/EmmfYPsl79nin8vzL+3if5JVZDlJHHKnGcjBANfFP8AwQz/AOa2f9wT/wBv6/QH9qP4F/8ADSnwJ8TfDj+2/wDhHP7a+y/8TP7J9q8nybqKf/Vb03Z8rb94Y3Z5xggH4q/8PRv2nf8Aopn/AJQNL/8Akav38LCvyu/4cY/9Vs/8tT/7tpf+H5n/AFRM/wDhVf8A3FQB9pfFD9gv4E/Gfx1qfjLxl4G/tnxJqXlfa73+17+DzPLiSJPkinVBhI0HCjOMnkk1y3/Drv8AZi/6Jn/5XtU/+Sa+Vv8Ah+Z/1RM/+FV/9xUf8PzP+qJn/wAKr/7ioA+0/hd+wZ8Cfgx460zxl4N8D/2N4j03zfst7/a99P5fmRPE/wAks7IcpI45B656gGvoCvz/AP2X/wDgq0P2kfjn4a+HP/Crv+Ec/tn7T/xMz4g+1eT5NrLP/q/sqbs+Vt+8Mbs84wfv2gB9FFfn/wDtRf8ABVs/s1/HXxN8OD8Lf+EiOi/Zf+JkPEP2XzvOtYp/9X9lfbjzdv3jnbnjOAAff56V8qf8FRP+TEviZ/3DP/TpaV8r/wDD87/qif8A5df/ANxUn/Dc/wDw8o/4xw/4Qn/hXX/Caf8AMy/2t/an2P7H/p//AB7eRB5m/wCyeX/rF2793O3aQD8rK/fz/h15+zJ/0TL/AMr2qf8AyTXyv/w4x/6rZ/5an/3bSf8AD8w/9ET/APLs/wDuKgD9KPhb8LvDPwW8C6Z4O8Hab/ZHhzTfN+y2X2iWfy/MleV/nlZnOXkY8k4zgcACutr8qv8Ah+X/ANUT/wDLs/8AuKvqr9hf9uX/AIbQ/wCE2/4on/hDv+Ea+w/8xb7d9p+0faP+mMWzb9n987u2OQD374qfC3wz8aPAmp+DvGOm/wBr+HNSEf2qzE8sHmeXKkqfPEyuMPGh4YZxg8Eivn//AIdd/sx/9EzP/g+1P/5Jr6tpMCgD8Bv+Hon7Tf8A0U3/AMoOl/8AyNX69fsFfFDxN8Z/2TvA3jLxjqX9seJNSN/9rvfs8UHmeXf3ESfJEqoMJGg4UZxk5JJr4s/4cZ/9Vs/8tT/7tr7+/Zc+Bn/DNfwK8M/Dj+2/+Ej/ALF+1f8AEz+yfZfO866ln/1W99uPN2/eOdueM4AAfHT9l34Y/tJjRP8AhY3hn/hIv7F8/wCwf6fdWvk+d5fmf6iVN2fKj+9nG3jGTn4q/by/YO+BfwX/AGUvHHjHwd4GOjeI9N+w/Zb0avfz+X5l/bxP8ks7IcpI45U4zkcgGv0pPSvKP2o/gX/w0p8C/E3w5/tv/hHP7aFt/wATL7J9q8nybqGf/V703Z8nb94Y3Z5xggH819f1T5FflV/w4z/6rZ/5an/3bTv+H5v/AFRX/wAur/7ioA+VP+Cov/J9HxL/AO4Z/wCmy0r6r/4Iaf8ANav+4J/7f18AftRfHL/hpT46eJfiN/Yn/CO/2z9m/wCJb9r+1eT5NrFB/rNibs+Vu+6Mbsc4yfVv2Gv25f8Ahi//AITX/iif+Ex/4ST7D/zFvsP2f7P9o/6YS793n+2NvfPAB+vv7e3xR8T/AAY/ZO8c+MvBup/2P4k0z7B9kvfs8U/l+Zf28T/JKrIcpI45U4zkYIBr8gf+Ho/7Tv8A0Uz/AMoGl/8AyNX1Wf25v+HlA/4Zx/4Qn/hXX/Caf8zL/a39qfY/sf8Ap/8Ax7eRB5m/7J5f+sXbv3c7dpT/AIcY/wDVbP8Ay1P/ALtoA/U6POwb/vcCvwG/4Ki/8n0fEv8A7hn/AKbLSv36CsEHqK/AX/gqL/yfR8Sv+4Z/6bLSgD6r/wCCGn/Nav8AuCf+39fan7e3xR8T/Bj9k7xz4y8G6n/Y/iTTPsH2S9+zxT+X5l/bxP8AJKrIcpI45U4zkYIBr4r/AOCGn/Nav+4J/wC39fVX/BUf/kxP4m/9wz/06WlAH5V/8PR/2nf+im/+UDS//kaj/h6P+07/ANFN/wDKBpf/AMjV8q0UAfVX/D0f9p3/AKKb/wCUDS//AJGr7/8A+CUn7UfxP/aU/wCFo/8ACx/E3/CR/wBi/wBl/YP9AtbXyfO+1+b/AKiJN2fKj+9nG3jGTn8Vq/VT/ghj/wA1s/7gn/t/QB9U/wDBUT/kxL4mf9wz/wBOlpX4BV+/v/BUT/kxL4mf9wz/ANOlpX4BUAf1UUUUUAFFFFABRRRQAV8qf8FQ/wDkxP4m/wDcN/8ATna19V18qf8ABUP/AJMT+Jv/AHDf/Tna0AfgFX9VFfyr1/VRQB+Af/BUb/k+r4mf9wz/ANNdpXynX1Z/wVG/5Pq+Jn/cM/8ATXaV8p0AFFFFAH9Uxr8A/wDgqJ/yfV8TP+4Z/wCmu0r9/DX4B/8ABUT/AJPq+Jn/AHDP/TXaUAfVH/BDP/mtn/cE/wDb+v0r+J/xR8M/BjwJqfjLxlqf9j+G9M8s3d6LeWfy/MlSJPkiVnOXkQcKcZycAE1+av8AwQy6/Gv/ALgn/t/X1T/wVD/5MW+Jv/cM/wDTna0AO/4ej/sxf9FN/wDKBqn/AMjV+WP/AA69/ac/6Jp/5XtM/wDkmvk+v6qKAP5iPif8MfE3wa8c6l4O8Y6b/Y/iPTfK+1WXnxT+X5kSSp88TMhykiHgnGcHBBFdV8Dv2Yfib+0idaHw58Nf8JEdG8j7ePt9tbeT53meX/r5U3Z8qT7ucbecZGfUf+Cof/J9fxO+mmf+my0r6o/4IZnP/C7P+4J/7f0AeWfsx/sufE79jP45eGfjH8Y/DP8Awh/w38N/av7V1o6ha332b7Ray2sP7m2llmfdNPEnyIcbsnABI++f+Ho37MmMf8LLx/3AdT/+Rqf/AMFR/wDkxT4mf9wz/wBOdpX4BUAf1RAgxJgM24A55Br8Bv8AgqNx+3X8TP8AuGf+mu0r9/V7V+Af/BUf/k+z4m/9wz/012lAHlXwL/Zc+J/7Sn9t/wDCuPDP/CR/2L5H2/8A0+1tfJ87zPK/18qbs+VJ93ONvOMjP1V+y3+y18T/ANi/47eGfjJ8ZPDP/CHfDfw19q/tXWzqFrffZvtFrNaw/ubaWWZ9008SfIhxuycAEj1T/ghicf8AC7P+4J/7f19V/wDBUf8A5MT+Jv8A3DP/AE6WlAB/w9H/AGYv+im/+UDVP/kavyt/4dc/tOf9Ez/8r+mf/JNfKdf1UUAfgH/w65/ac/6Jn/5X9M/+Sa+/v+CU37LnxO/Zr/4Wj/wsfwz/AMI5/bX9l/YP9PtbrzvJ+1+b/qJX2482P72M7uM4OPv6igDlfij8UfDHwY8C6n4y8Y6l/Y/hvTPL+13ot5Z/L8yVIk+SJWc5eRBwpxnJwATXz/8A8PR/2Yv+im/+UDVP/kak/wCCov8AyYt8Tf8AuGf+nO0r8AqAP6qKKKax7UAeV/HP9qL4Y/s2nRB8RvEw8Of215/2DNhc3PneT5fm/wCoifbjzY/vYzu4zg45L4Yft7fAn4y+OdN8HeDvHX9seI9S837LZf2Rfweb5cTyv88sCoMJG55YZxgZJAr4s/4Lmf8ANE/+43/7YV8sf8Euv+T6fhj/ANxP/wBNl3QB+/tfgJ/w66/aa/6Jp/5X9L/+Sa/fuigD8A/+HXP7TP8A0TT/AMr+l/8AyTXlXxz/AGXfib+zZ/Yn/CxvDX/CO/215/2D/T7W687yfL8z/USvtx5sf3sZ3cZwcf0o1+VX/Bcr/min/cb/APbCgD4u/YK+KHhn4M/tY+BvGPjHUv7I8Oab9u+13v2eWfyvMsLiJPkiVnOXkUcKcZycAE1+vx/4KhfsyEf8lNX/AMEWp/8AyNX4BA4pKAP6oYdrRqwJYMAcnIz+FfgL/wAFRf8Ak+j4l/8AcM/9NlpX7/ev1r8Af+Cov/J9PxL/AO4Z/wCmy0oA+q/+CGn/ADWr/uCf+39fVX/BUf8A5MT+Jv8A3DP/AE6WlfKv/BDT/mtX/cE/9v6+qv8AgqP/AMmJ/E3/ALhn/p0tKAPwBooooAK/VT/ghj/zWz/uCf8At/X5V1+qf/BDE/8AJbP+4J/7f0AfVX/BUT/kxL4mf9wz/wBOlpX4BV+/v/BUT/kxL4mf9wz/ANOlpX4BUAf1UUUUUAFFFFABRRRQAV8qf8FQ/wDkxP4m/wDcN/8ATna19V18qf8ABUP/AJMT+Jv/AHDf/Tna0AfgFX9VFfyr19Vf8PRP2nP+imf+UHS//kagD9+PKTzAcYb1x1qUdK/AL/h6J+05/wBFM/8AKDpf/wAjUf8AD0T9pz/opn/lB0v/AORqAP37K59TSouBX4B/8PRP2m/+imf+UHS//kaj/h6J+05/0Uz/AMoOl/8AyNQB+/1fgD/wVE/5Pq+Jn/cM/wDTXaUf8PRP2nP+imf+UHS//kavAfij8UfE/wAafHWp+MvGWp/2z4k1Lyvtd75EUHmeXEkSfJEqoMJGg4UZxk5JJoA/Sf8A4IZdfjX/ANwT/wBv6+qf+Cof/Ji3xN/7hn/pzta+Vv8Aghl1+Nf/AHBP/b+vqn/gqH/yYt8Tf+4Z/wCnO1oA/AOiiv38/wCHXX7MX/RNB/4P9U/+SaAPwIc5ILMWJHUn24r9Tv8Aghl/zWz/ALgn/t/Xxj+3b8LfDPwb/au8ceDvCOl/2P4b0z7F9ks/tElxs8ywt5X+eRmc5d3PLHGcDgAV9n/8EM+vxtx0zon/ALf0AfqpRXz/APt7fFDxN8GP2TvHPjLwdqQ0fxJpn2A2l6beKfy/Mv7eJ/klVkOUkccqcZyMEA1+QP8Aw9H/AGnf+im/+UDS/wD5GoA+V+9fvv8A8Evv+TE/hp/3Ev8A06XdSD/glz+zF/0TP/yv6n/8k1+f/wC1L+1D8Tf2L/jv4m+Dfwb8Tf8ACHfDfw19l/srRfsFrffZvtFrFdTfvrqKWZ9008r/ADucbsDCgAAH7SoiswbHPI9OhqXHHWvz+/4JSftRfE79pJvih/wsbxN/wkX9i/2X9g/0C1tfJ877X5v+oiTdnyo/vZxt4xk5+gv29vih4m+DH7J3jnxl4O1IaP4k0z7AbS9NvFP5fmX9vE/ySqyHKSOOVOM5GCAaAPfNoBIJz0PSng5FfgD/AMPRv2nf+imf+UDS/wD5Gr9/6ACvyr/4Lm9fgp/3Gv8A2wrk/wBvT9vT46/BX9rDx14M8GeOjo/hvTfsP2SyOk2M/l+ZY28r/PLAznLyOeWOM4GAAK6z9hj/AI2Uf8Jt/wANHf8AFxf+EL+w/wBg/wDML+x/a/tH2n/jx8jzN/2S3/1m7bs+XG5sgH5Yhiv3izBsbhnrUJ6mv1+/bx/YO+BfwW/ZU8ceMfBfgc6L4j077CLa+Gr30/l+Zf28T/JLOyHKSOOVOM5HIBr8gT1NABRX79/8Ouv2Yf8Aomg/8H+p/wDyTX5B/t6/C3wx8Fv2sfHPg3wbpn9j+G9N+w/ZLL7RLP5fmWFvK/zysznLyOeWOM4HAAoA+1v+CGv/ADWz/uB/+39fU/8AwVF/5MU+Jn/cN/8ATpaV8sf8ENf+a2f9wP8A9v6+p/8AgqL/AMmKfEz/ALhv/p0tKAPwE7fjX9UgPzfhX8rfb8a/qjHU/SgB46UtfkF+3l+3l8c/gr+1Z468G+DfHR0bw9phsfsll/ZFhOIxJYW8r/PLAznLyOeWOM4GAAK9+/4JSftR/E/9pT/haP8AwsfxN/wkf9i/2X9g/wBAtbXyfO+1+b/qIk3Z8qP72cbeMZOQD1P/AIKi/wDJifxM/wC4b/6dLSvwDr9/P+Cov/JifxM/7hv/AKdLSvwDoA/qmFfgF/wVF/5Pp+Jf/cM/9NlpX7+ivwC/4Ki/8n0/Ev8A7hn/AKbLSgD6r/4Iaf8ANav+4J/7f1+qlfzW/A39qL4nfs2jW/8AhXHib/hHf7a8j7efsFtded5PmeX/AK+N9uPNk+7jO7nOBXqn/D0L9pv/AKKWP/Cf0v8A+RqAP37K5xyTSouAK/AP/h6F+03/ANFLH/hP6X/8jUf8PQv2m/8AopY/8EGl/wDyNQB+/ZXOOSaVFwK/AP8A4ehftN/9FLH/AIT+l/8AyNR/w9C/ab/6KWP/AAQaX/8AI1AH6p/8FRP+TEviZ/3DP/TpaV+AVfQHxR/by+Ovxn8C6n4O8Y+Of7X8N6l5f2qyGkWEHmeXKkqfPFArjDxqeGGcYPBIr5/oA/qoooooAKKKKACiiigAryr9qL4Gf8NJ/AnxN8OP7b/4Rz+2vs3/ABM/sn2ryfJuop/9VvTdnytv3hjdnnGD6rRQB+Vf/DjH/qtn/lqf/dtH/DjH/qtn/lqf/dtfqpXyif8AgqJ+zJn/AJKZ/wCUHVP/AJGoA+Wf+HGP/VbP/LU/+7aP+HGP/VbP/LU/+7a/Sf4XfFLwz8ZvA2meMPB2p/2x4c1Lzfst79nlg8zy5Xif5JVVxh43HKjOMjIINdbQB+Vf/DjH/qtn/lqf/dtH/DjH/qtn/lqf/dtfpV8Ufij4Y+DHgXU/GXjHUv7H8N6Z5f2u9FvLP5fmSpEnyRKznLyIOFOM5OACa+f/APh6P+zF/wBFN/8AKBqn/wAjUAfKv/DjH/qtn/lqf/dtH/DjH/qtn/lqf/dtfqpXgHxS/b0+BXwV8dal4N8Z+Of7G8Sad5RurL+yL+fy/MiSVPnigZDlJFPDHGcHkEUAcn+wx+wv/wAMXf8ACbf8Vt/wmP8Awkn2H/mE/Yfs32f7R/03l37vtHtjb3zx6p+1F8Cv+GkvgV4n+HP9t/8ACO/219m/4mf2T7V5Pk3UU/8Aqt6bs+Vt+8Mbs84wXfAv9qP4YftKf23/AMK48Tf8JH/Yvkfb/wDQLq18nzvM8r/XxJuz5Un3c4284yM9X8Ufij4Y+DHgXU/GXjHUv7H8N6Z5f2u9FvLP5fmSpEnyRKznLyIOFOM5OACaAPzU/wCHGJ/6LX/5an/3bX6o4FfLP/D0f9mL/opv/lA1T/5Gr6noA/Ab/gqJ/wAn1fEwdv8AiWf+my0r6o/4IZ9fjb/3BP8A2/rlf28/2DPjr8aP2sPHPjLwb4F/tnw3qX2H7Je/2vYQeZ5djbxP8ks6uMPG45UZxkcEGvf/APglN+y58Tv2bP8AhaP/AAsfwz/wjn9tf2X9g/0+1uvO8n7X5v8AqJX2482P72M7uM4OAD1X/gqP/wAmJ/E3/uGf+nS0r8Aa/f7/AIKj/wDJifxN/wC4Z/6dLSvwBoA/qmC18BftR/8ABKT/AIaU+O3ib4j/APC0f+Ec/tr7L/xLP+Ee+1eT5NrFB/rftSbs+Vu+6Mbsc4yfUh/wVE/Zi/6KZ/5QtU/+RqX/AIei/sxf9FM/8oOqf/I1AHyuFH/BF7JyfjCfiR7f2GNO/s//AMCfN8z7f/sbfK/i3cH/AA3P/wAPKP8AjHH/AIQn/hXX/Caf8zN/a39qfY/sf+n/APHt5EHmb/snl/6xdu/dzt2nyn/gqz+1H8Mf2k/+FXf8K48Tf8JF/Yv9qfb/APQLq18nzvsnlf6+JN2fKk+7nG3nGRnwL9gj4neGfgz+1f4I8ZeMdT/sfw7pYvjdXn2eWfy/MsbiJPkiVnOXkQcKcZycAE0Afaf/AA4x/wCq2f8Alqf/AHbSf8Pym/6IoP8Awqj/APIVfVX/AA9F/Zk/6KaP/BDqf/yNX5Zf8Ovf2nP+iaf+V7TP/kmgDyT9qT45f8NJ/HbxN8R/7E/4R3+2vsv/ABLPtX2ryfJtYoP9bsTdnyt33RjdjnGT9/8A/BDH/mtn/cE/9v6/Nn4pfDHxN8GvHOpeDvGOm/2P4j03yvtVl58U/l+ZEkqfPEzIcpIh4JxnBwQRX2j/AMEpf2ovhl+zX/wtH/hY3ib/AIR3+2v7L+wf6Bc3PneT9r8z/URPtx5sf3sZ3cZwcAH35/wVD/5MV+Jp9Dpn/p0tK/ASv2n/AGoP2ovhl+2h8CvE/wAG/g34l/4TD4keJfs39laL9gubH7T9nuorqb99cxxQptht5X+dxnbgZYgH4D/4dc/tOf8ARMv/ACvaX/8AJNAH1L/w/J/6op/5df8A9xV8B/tR/HP/AIaU+Ovib4j/ANif8I5/bX2X/iWfa/tXk+TaxQf63Ym7PlbvujG7HOMn1f8A4dc/tOf9Ey/8r2l//JNeAfFP4WeJ/gr461Lwb4z0v+xvEmneUbqy8+Kfy/MiSVPniZkOUkU8McZweQRQB+lP/BDX/mtn/cD/APb+vqf/AIKi/wDJinxM/wC4b/6dLSvlj/ghr/zWz/uB/wDt/X1P/wAFRf8AkxT4mf8AcN/9OlpQB+AdfqmP+C5mP+aJ/wDl1/8A3FX5WUUAfqp/wwx/w8o/4yO/4Tb/AIV1/wAJp/zLX9k/2p9j+x/6B/x8+fB5m/7J5n+rXbv287dx+qv2GP2GP+GLv+E2/wCK2/4TH/hJfsP/ADCfsP2b7P8AaP8ApvLv3faPbG3vng/4Jcf8mJ/DL/uJ/wDp0u69V+Of7UXwx/ZrGiH4j+Jv+EdGs+eLA/2fdXXneT5fmf6iJ9uPNj+9jOeM4OABP2ovgV/w0n8CfE3w4/tv/hHf7a+zf8TP7J9q8nybqK4/1W9N2fK2/eGN2ecYPwD/AMOMf+q2f+Wp/wDdtfVX/D0f9mL/AKKb/wCUDVP/AJGo/wCHo/7MX/RTf/KBqn/yNQB9U+tfAP7Uf/BKT/hpP46eJfiN/wALR/4R3+2fs3/Es/4R77V5Pk2sUH+t+1Juz5W77oxuxzjJ9V/4ej/sxf8ARTP/ACgap/8AI1e//C34peGPjT4E0zxl4N1P+2fDepeb9kvfs8sHmeXK8T/JKquMPG45UZxkcEGgD81v+HGP/VbP/LU/+7aP+HGP/VbP/LU/+7a+/wD45ftRfDH9mw6IPiP4mHhz+2vP+wZsLm587yfL83/URPtx5sf3sZ3cZwceVf8AD0f9mL/opv8A5QNT/wDkagD5V/4cY/8AVbP/AC1P/u2j/hxj/wBVs/8ALU/+7a+qv+Ho/wCzF/0U3/ygap/8jV9VUAflX/w4x/6rZ/5an/3bR/w4x/6rZ/5an/3bX2r8Uv29PgV8FfHWpeDfGfjn+xvEmneUbqy/si/n8vzIklT54oGQ5SRTwxxnB5BFdV8C/wBqP4YftKf23/wrjxN/wkf9i+R9v/0C6tfJ87zPK/18Sbs+VJ93ONvOMjIB8Af8OMf+q2f+Wp/920f8OMf+q2f+Wp/921+qlFABRRRQAUUUUAFFFFABRSHpXyp/wVF/5MS+Jn/cM/8ATpaUAfVlfyr0V/VRQB8pf8Eux/xgp8Mv+4n/AOnS7r6toooA+VP+Cov/ACYt8Tf+4Z/6c7SvwCr+qiigAr8AP+Cov/J9HxL/AO4b/wCmy0r9/wCkPSgD8rP+CGP/ADWz/uCf+39fVP8AwVF/5MW+Jv8A3DP/AE52lfK3/Bc3/mif/cb/APbCvlX/AIJdf8n2fDP/ALif/pru6APlWv6pR1or+VqgD+qcdKWvlT/gl8f+MFvhl/3E/wD053dfVQ6UAfK3/BUf/kxP4m/9wz/06WlfgDX9VFFAH8rHHv8AnRx7/nX9UZB9R+dABPcfnQB/K3QOO9f1TbT60bT6mgD+Vmv6qKbg+po2+9AH4B/8FR/+T6/ib/3DP/TXaV8q1/VOOOK/Kz/gud/zRP8A7jf/ALYUAfK3/BLn/k+r4Zf9xP8A9Nd3X7+1/KvRQB/VRX4Af8FRf+T6PiX/ANw3/wBNlpX7/L0FB6UAflb/AMENf+a2f9wP/wBv6+p/+Cov/JinxM/7hv8A6dLSvlf/AILm/wDNE/8AuN/+2FfKv/BLr/k+z4Z/9xP/ANNd3QB8q0V/VLX8rVAH7/f8EuP+TE/hl/3E/wD06XdfKv8AwXO/5on/ANxv/wBsK/Kuv1V/4Ia/81s/7gf/ALf0AflVRX9VFFAH8q9fv9/wS4/5MT+GX/cT/wDTpd19VV+Av/BUf/k+f4lf9w3/ANNdpQB9Tf8ABc7/AJon/wBxv/2wr8q6/VT/AIIaf81r/wC4H/7f1+qlAH8q9f1UUV/KzQB9T/8ABUX/AJPo+Jf/AHDf/TZaV9V/8EMf+a2f9wT/ANv6+qf+CXP/ACYn8M/+4n/6c7uvlX/guZx/wpT/ALjX/thQB+qtFfgH/wAEuv8Ak+r4Z/8AcT/9Nd3X7+UAFFFFABRRRQAUUUUAIelfKn/BUX/kxL4mf9wz/wBOlpX1ZXlH7UfwL/4aT+BXif4cf23/AMI7/bX2X/iZ/ZPtXk+TdRT/AOq3puz5W37wxuzzjBAP5rq+qv8Ah6J+05/0Uz/yg6X/API1fVH/AA4z/wCq2f8Alqf/AHbR/wAOM/8Aqtn/AJan/wB20AfaX7BPxR8TfGf9lLwR4x8Y6n/bHiPUvtxur37PFb+Z5d9cRJ8kSqgwkajhRnGTyTXgn/BVn9qT4nfs1r8Lv+FceJv+EdOtf2p9v/0C1uvO8n7J5f8Ar4n2482T7uM7uc4GPqj9l34GD9mz4FeGfhyNa/4SL+xvtP8AxM/sn2XzvOupZ/8AVb32483b945254zgeVftzfsM/wDDaP8AwhP/ABW3/CHf8I19u/5hP277T9o+z/8ATeLZt+z++d3bHIB+Vv8Aw9H/AGnf+im/+UDS/wD5Go/4ej/tO/8ARTf/ACgaX/8AI1fVH/DjP/qtn/lqf/dtH/DjP/qtn/lqf/dtAHyv/wAPR/2nf+im/wDlA0v/AORqP+Ho/wC07/0U3/ygaX/8jV9Uf8OM/wDqtn/lqf8A3bR/w4z/AOq2f+Wp/wDdtAHwF8c/2pPif+0n/Yn/AAsfxN/wkf8AYvn/AGD/AEC1tfJ87y/N/wBREm7PlR/ezjbxjJzyvwv+KHib4M+OtM8ZeDtTGj+JNM8w2l6beKfy/MieJ/klVkOUkccqcZyMEA1+k/8Aw4z/AOq2f+Wp/wDdtH/DjP8A6rZ/5an/AN20AfLA/wCCon7Tmf8Akpv/AJQNL/8AkavlkvmRyQGLEkkDFfqb/wAOM/8Aqtn/AJan/wB21+V6rgZ70AfQHwu/bx+Ofwb8C6d4N8H+OP7H8Nab5n2Wy/siwn8vfI0j/PLA7nLO55Y4zgcACuo/4eh/tNf9FM/8oOmf/I1fKp619UfsM/sNH9tBvGoHjX/hDx4b+xc/2V9u+0faPP8A+m0Wzb9n987u2OQD6A/YO/bu+Ofxr/ar8EeDvGXjj+2vDmo/bjdWR0mxg8wx2FxKnzxQI4w8aHhhnGDkEiv2Ar8q1/YaP/BNlW/aM/4TX/hYv/CGj/kWv7K/sv7Z9r/0H/j58+by9n2vzP8AVtu2beN24O/4flH/AKIp/wCXX/8AcVAHyt/w9F/ac/6KYP8AwQaX/wDI1frr+wd8UfE3xl/ZS8D+MPF+qDWfEmpfbftV4beODf5d/cRJ8kSqgwiIOFGcZOSSa+Mf+HGn/VbP/LT/APu2kf8AbkX/AIJsN/wzoPBH/CxT4N5PiX+1v7L+2fa/9O/49vJn8vZ9q8v/AFjbtm7jdtAB6r/wVY/aj+J37NY+F/8AwrjxMfDp1r+1Pt5+wWt153k/ZPL/ANfE+3HmyfdxndznAx8/fsIft4fHX42ftV+CPB3jPxwNa8Oah9uNzZHSLGDzDHYXEqfPFAjjDxoeGGcYOQSK6ok/8FoWAAHweHw268/25/aP9of+A3leX9g/293m/wAO3n1j9l3/AIJUf8M1/HLw38Rf+Fof8JH/AGMLkf2b/wAI/wDZfO861lg/1n2p9uPN3fdOduOM5AB9+ZJ61+An/D0H9pz/AKKb/wCUDTP/AJGr9+6/K/8A4cbf9Vr/APLU/wDu2gD7P/YP+KPib4x/soeCPGXjDVf7a8Q6j9t+1Xv2eK33+XfXES/JEqoMJGg4UZxk8kmvi7/guacj4Jf9xv8A9sKQftyj/gmuD+zj/wAIV/wsU+DDz4l/tX+y/tn2wfbv+PbyZ/L2favL/wBY2dm7jdtCH/jdAOAPg7/wrX/uOf2j/aH/AIDeV5f2D/b3eb/Dt+YA+Lf2Cvhb4Y+NP7WPgbwb4y0z+2fDepfbvtdl9olg8zy7C4lT54mVxh40PDDOMHgkV+v/APw64/Zi/wCiZf8Alf1T/wCSa+VE/YZP/BNnH7R3/Ca/8LFPgsZ/4Rn+yv7L+2fa/wDQP+Pnz5vL2fa/M/1bbtm3jduC/wDD87/qif8A5df/ANxUAfqpX5Bft6ft6fHP4M/tWeOvBvg3xydH8O6Z9h+yWP8AZFhOIxJYW8r/ADywM5y8jnljjOBgACup/wCH53/VE/8Ay6//ALir4A/ai+On/DSfx08T/Eb+xP8AhHf7aFr/AMS37X9q8nybWGD/AFmxN2fK3fdGN2OcZIAfHH9qL4nftJnRP+Fj+Jv+Ei/sXz/sH/EvtbXyfO8vzP8AURJuz5Uf3s428Yyc8v8AC/4o+Jvgx4403xh4O1L+x/EeneZ9lvvIinMfmRvE/wAkqshykjDlTjORggGve/2Gf2Gj+2g3jUDxr/wh48Niy5/sr7d9o+0ef/02i2bfs/vnd2xz6v8AtRf8Ep/+GbPgX4m+I3/C0P8AhIv7F+zf8Sz/AIR/7L53nXMUH+s+1Ptx5u77pztxxnIAPKv+HoX7Tv8A0U3/AMoOmf8AyNXyrTt5/wAmv1R/4cZH/otX/lq//dtAH5WV6r8Df2ovib+zd/bX/CufEv8Awjv9teR9v/0C1uvO8nzPL/18T7cebJ93Gd3OcDC/tQ/Asfs2fHTxN8Of7b/4SP8Asb7N/wATP7L9m87zraKf/V732483b945254zgeV0AfpL+wf+3b8c/jT+1b4G8GeMfG66z4d1L7cbmy/sixg8wx2FxKnzxQI4w8aHhhnGDkEiv1/UEda/mw/Zc+Of/DNnx28M/Ef+xP8AhIv7F+1f8Sz7X9l87zrWWD/W7H2483d905244zkff3/D8z/qif8A5df/ANxUAfLH/D0b9pn/AKKZ/wCUDS//AJHr76/Zb/Zf+GP7Z/wM8N/GL4yeGf8AhMfiP4k+1HVNaN/dWX2j7PdS2sP7m2ljhTbDbxJ8iLnbk5JJP4tyMGckfqM1++//AAS6/wCTFfhp9NT/APTpd0Aer/A39l74Y/s2/wBt/wDCuPDP/COf215H2/8A0+6uvO8nzPK/18r7cebJ93Gd3OcDHK/t7fFDxN8GP2TvHPjLwdqQ0fxJpn2A2l6beKfy/Mv7eJ/klVkOUkccqcZyMEA1yv7cX7cY/YxXwV/xRX/CYHxJ9t4/tX7D9n+z/Z/+mMu/d9o9sbe+ePgL9qX/AIKsr+0n8CvE/wAN/wDhV58O/wBtfZf+Jmdf+0+T5N1FP/qvsybs+Vt+8Mbs84wQDyj/AIej/tO/9FN/8oGl/wDyNX6oj/gl/wDsyFiz/DQMSSc/27qYz+AucV+AlfqiP+C5YCgf8KT6f9TX/wDcVAHlv7Uf7UnxN/Yu+OniT4N/BrxMfB3w38Ni2/svRPsFrffZvtFtFdTfvrqKWZ901xK/zu2N2BhQAPU/2G3b/gpIvjdv2jP+LinwX9h/sH/mF/Y/tn2j7T/x4+R5m/7Lb/6zdt2fLjc2fgH9qL45/wDDSfx18TfEf+xP+Ed/tr7L/wASz7X9q8nybWKD/W7E3Z8rd90Y3Y5xk/f/APwQz5X42f8AcE/9v6APtL4WfsHfAz4MeOdN8Y+DvA39j+JNO8z7LenV7+fy/MieJ/klnZDlJHHKnGcjBANfQVeV/tP/ABwH7N3wN8TfEX+xf+EhGi/Zv+Jb9r+y+d51zFB/rNj7cebu+6c7ccZyPgFv+C5wBOPgpkev/CV//cVAH6p0UUUAFFFFABRRRQAVyvxR+KHhj4MeBNU8ZeMtT/sfw3pvl/a70W8s/l+ZKkSfJErOcvIg4U4zk4AJrqq+VP8AgqL/AMmLfE3/ALhn/pztKAD/AIei/sw/9FN/8oGp/wDyNX1RX8rVf1S0AeA/FL9vP4FfBbx1qXg3xn45/sbxJpvlfarL+yL+fy/MiSVPnigZDlJEPDHGcHkEV1PwM/aj+GP7Sn9t/wDCuPE3/CR/2L5H2/8A0C6tfJ87zPK/18Sbs+VJ93ONvOMjP4uf8FSf+T5/iV/3DP8A02WlfUv/AAQz/wCa2f8AcE/9v6AP0p+KHxQ8M/BjwLqfjLxjqX9j+G9N8v7Xei3ln8vzJUiT5IlZzl5EHCnGcnABNeAf8PRv2Y/+imf+UDU//kan/wDBUP8A5MX+Jn00z/052tfgAetAH9UteA/FL9vP4FfBbx1qXg3xn44/sbxJp3lfarL+yL+fy/MiSVPnigZDlJFPDHGcHkEV79X4D/8ABUj/AJPm+Jf/AHDP/TZaUAfqf/w9G/Zj/wCimf8AlA1P/wCRqP8Ah6N+zH/0Uz/ygan/API1fgHRQB+/n/D0b9mP/opn/lA1P/5Gr8rf+HXP7T3/AETP/wAr+mf/ACTXyrX9VFAH4A/8Ouf2nf8Aomf/AJX9L/8Akmvqn9hlT/wTYHjY/tHD/hXQ8afYf7BP/IU+2fZPtH2n/jx8/wAvZ9qg/wBZt3b/AJc7Wx+qtflX/wAFzv8Amif/AHG//bCgDqf28/28/gX8af2T/HXg3wZ45Os+JNS+w/ZbL+yL+DzPLv7eV/nlgVBhEc8sM4wMkgV+QWTSg4B96SgD+qcdBX5Aft5fsFfHb40ftXeOPGXg3wN/bHhvUvsH2S9/tewg8zy7C3if5JZ1cYeNxyozjI4INfr+OgpaAPyq/YZU/wDBNgeNj+0cP+FdDxn9hGgn/kKfbPsn2j7T/wAePn+Xs+1Qf6zbu3/Lna2Pqn/h6N+zH/0Uz/ygan/8jV8r/wDBc7/mif8A3G//AGwr8q6AP37P/BUX9mM/81N/8oGp/wDyNX1OGD7cbgGGQelfyu1/VMF7nk0AfgF/wVF/5Pq+Jn/cM/8ATZaV9Uf8ENv9X8b/APd0X/2/r5X/AOCo3/J9fxM/7hn/AKbLSvqj/ght/q/jf/u6L/7f0AfVn/BUX/kxH4l/TS//AE52lfgFX7+/8FRf+TEviX9NM/8ATnaV+AVABXv/AMLf2Cvjt8afAmmeMvBvgb+2fDepeb9kvf7XsIPM8uV4n+SWdXGHjccqM4yOCDXgFfv9/wAEuP8AkxP4Zf8AcT/9Ol3QB8q/sMA/8E118bn9o4f8K6HjT7CNBP8AyFPtn2T7R9p/48fP8vZ9qg/1m3dv+XO1sdT+3n+3p8CvjR+yj448HeDfHP8AbHiTUvsP2Sy/si/g8zy763lf55YFQYRHPLDOMDkgVy3/AAXO/wCaJ/8Acb/9sK/KugAr+qiv5V6/qooA/H/9vD9g346/Gr9q3xx4x8GeBv7Z8N6j9iFre/2vYweZ5djbxP8AJLOrjDow5UZxkcYNeBf8Ouv2nf8AomX/AJX9L/8Akmv36p9AH4Bf8Ouv2nf+iZf+V/S//kmj/h11+07/ANEy/wDK/pf/AMk1+/tFAH4Bf8Ouv2nf+iZf+V/S/wD5Jr78/Ze/ah+GH7F3wK8NfBv4x+J/+EP+JHhsXP8AauinT7q++zfaLqW7h/fWscsL7obiJ/kc43YOGBA/QGvwB/4Kj/8AJ9nxN/7hn/prtKAPVP8Agqx+1H8Mf2kv+FXf8K48Tf8ACRf2L/an2/8A0C6tfJ877J5X+viTdnypPu5xt5xkZ+BCcnJplOoAbX1V/wAOuv2mv+iaf+V/S/8A5Jr5Vr+qWgD8BP8Ah11+01/0TT/yv6X/APJNfVX7DIH/AATa/wCE2H7Rn/Fuz40+xf2Dj/iafbPsf2j7T/x4+f5ez7VB/rNud/y52tj9Ua/K3/guYcf8KUx/1G//AGwoA6r9vP8Ab2+BXxm/ZS8c+DfBnjj+2fEepiy+y2X9k38HmeXfW8r/ADywKgwkbnlhnGByQK/IKiigD+qiiiigAooooAKKKKACvlT/AIKi/wDJi3xN/wC4Z/6c7SvquuR+KXwv8M/GfwRqXg/xjpn9seHNR8v7XZefLB5nlypKnzxMrrh41PDDOMHIyKAP5ha/qlr5Y/4ddfsx/wDRND/4P9T/APkmvytP/BUX9pzP/JTf/KDpf/yNQAv/AAVJ/wCT5/iV/wBwz/02WlfUv/BDP/mtn/cE/wDb+vVv2Wv2YPhl+2l8C/Dfxj+Mvhn/AITH4keIzdDVNa+33Vj9p+z3MtrD+5tpYoU2wwRJ8iLnbk5Ykn6q+B37Lvwx/ZsGt/8ACuPDP/COf215H2//AE+6uvO8nzPK/wBfK+3HmyfdxndznAwAep0V8/8A7evxQ8TfBj9k7xz4y8HakNH8SaZ9gNpem3in8vzL+3if5JVZDlJHHKnGcjBANfkH/wAPRv2nP+imf+UDTP8A5GoA+Vj1r9/P+CXX/Jinwz/7iX/p0u6P+HXX7MX/AETQf+D/AFT/AOSa+Af2pP2ovid+xf8AHbxN8G/g34m/4Q74b+Gvsv8AZWifYLW++zfaLWK6m/fXUUsz7priV/nc43YGFAAAP2nPWvlb/gqGxH7C/wATOP8AoGdv+ona15V/wSl/ai+J37Sf/C0f+Fj+Jv8AhIv7F/sv7B/oFra+T532vzf9REm7PlR/ezjbxjJz6z/wVD/5MW+Jn003/wBOdrQB/P8A1/VRX8q9fVf/AA9H/ac/6KZ/5QNM/wDkagB//BUb/k+j4lf9w3/012lfKNdX8T/ij4m+MvjnUvGHjHU/7Y8R6l5X2q9+zxQeZ5cSRJ8kSqgwkaDhRnGTkkmvtT/glL+y58MP2lP+Fo/8LH8M/wDCR/2L/Zf2D/T7q18nzvtfm/6iVN2fKj+9nG3jGTkA+AKK/f7/AIdcfsxf9Ey/8r+qf/JNH/Drj9mL/omX/lf1T/5JoA/AGtTwv4U1vxvrtronhzR7/X9Zutwt9O0u1e5uJtql22RoCzYVWY4HABPal8J+FtU8c+KtG8N6Ja/bda1i9h0+xtvMWPzp5XEcabnIVcswGWIAzyQK/fn4C/Ab4f8A7CHwi0+xs7KHUPF18iJqOrKim81W7IUuquQDHboR8qcKijJ3SMzOAfk1pH/BL39pXWLOO5X4dfZI5FVlW81ixifBGeUM25SO4YA89OtfQ/7Cv7APxu+CP7Vfgfxp4v8ACttp3h3Sze/arpdVtJynmWNxEmEjlLHLyKOBxnPQGvvSf44eMriWGS3j0W2iuHAjga1lnZFIyMuJVDH6KKsad8X/ABpcQDzv7Ejm/wBiwl28/wDbxWXtYdzX2U+x7zha/BP/AIdV/tK/9CLa/wDg9sP/AI9X7CWPxM8XXE8sXn6J8jAf8g+XuCf+fj2qS9+JHi63/wBXcaKf+4fL/wDJFHtYdw9lPsZH7CHwq8S/BD9lXwT4L8YWEemeItNN8bq1jnjmCeZfTyp88ZKnKSIeDxnHUV75uHtXhlh8WfF955n7zROP+ofL6kf8/HtV0fErxgOPN0T/AMF8v/yRR7WHcPZT7GV+3b8KfEvxu/ZV8beCvCFimpeIdT+w/ZrV544Q/l31vK/zyMqjCRseSM4x1NfkX/w6q/aV/wChEt//AAe2H/x6v2Wj+IHinYDJdaOrEZwLCXp/3/qi3xN8W5G2fRsFmBB0+bgAkZP+ke1P2ke4eyn2PZWTcG7Z61+M/wDwUh/Y/wDjJ4t/aW8dfEPw94B1TX/CeoSafHa3OkeXdzyFLC3iY/ZomacAPG4LFAOM5wQT+nw+IXirH/Hzo34afL/8fqe1+JPiKzmWTULOw1OyP3xYRtBMg9QHdgx/2cr9aPaR7i9nPsfzZYKE5UgjrkdK+pv+CXX/ACfZ8M/+4n/6a7uvun/gpZ+xt4b+K/wr1H4z+BdOt7LxXo9q2o6m1tshj1WwVS80kqnAM8ShnD8Oyo0ZDkRBPhb/AIJdf8n2fDT/ALif/pru600eqMz9+6fTK/Af/h6N+0z/ANFM/wDKBpf/AMj0AJ/wVG/5Pn+JX/cN/wDTXaV9Uf8ABDH/AJrZ/wBwT/2/r81/ij8UPE3xn8b6j4y8Y6l/bHiPUihu70W8UHmeXEkSfJEqoMJGg4UZxk5JJrqPgZ+1H8Tv2bBrf/CuPEv/AAjv9teR9v8A9AtrrzvJ8zy/9fG+3HmyfdxndznAoA/aj/gqL/yYn8TP+4Z/6dLSvwDr7+/Zb/ai+Jv7aHx28M/Br4yeJR4w+G3iX7V/auiDT7Wx+0/Z7WW6h/fWsUUybZreJ/kcZ24OVJB/QD/h1x+zF/0TL/yv6p/8k0AfgIQ24c+nev35/wCCXqj/AIYY+GjBixI1LOe//Ezuh/8AW/Cnf8OuP2Yv+iZ/+V/VP/kmvz//AGpf2o/id+xh8d/E3wb+Dfib/hDvhv4a+yjStFGn2t79m+0WsN1N++uYpZn3TTyv87nG7AwAAAD9pVKhjx2H8P1r5X/4KiFf+GF/iZgc/wDEs7f9RO1r8rP+Hon7Tn/RTP8Ayg6Z/wDI1erfst/tRfE79tD47eGfg38ZPE3/AAmPw38S/av7V0X7Ba2P2n7Pay3UP761iimTbNbxP8jjO3BypIIB8A1/VLXyx/w64/Zi/wCiZf8Alf1T/wCSa/K0/wDBUX9pr/opn/lv6X/8jUAH/BUb/k+f4lf9w3/012lfKddd8T/if4l+M3jjUvGPjDUv7Y8R6l5f2q98iKDzfLiSJPkiVUGEjQcAZxk5JJr7T/4JT/st/DD9pP8A4Wj/AMLH8M/8JH/Yv9l/YP8AT7q18nzvtfm/6iVN2fKj+9nG3jGTkA8q/wCCXX/J9Xwz/wC4n/6a7uv38r5/+F37BXwJ+C/jrTPGPg3wL/Y/iTTfM+y3v9r38/l+ZE8T/JLOyHKSOOVOM5HIBr6AoAKKKKACiiigAooooAKZT65P4o/FDwz8F/Aup+MvGOp/2P4b03y/td79nln8vzJUiT5IlZzl5EHCnGcnABNAHWV/Kuetfv5/w9G/Zj/6KZ/5QNT/APkavwDoA/fz/glx/wAmL/DP6an/AOnS7r6sr5T/AOCXH/Ji/wAM/pqf/p0u69X+Of7UXwx/ZrGiH4j+Jv8AhHBrXn/YD/Z91ded5Pl+Z/qIn2482P72M7uM4OADyj/gqN/yYp8TP+4Z/wCnO0r8A6/X39vT9vP4FfGn9k/x14N8GeOf7Z8Sal9h+y2X9kX8HmeXf28r/PLAqDCRseWGcYHJAr8gqAP6pMCvgL9qP/glN/w0p8dvE3xH/wCFo/8ACOf219l/4ln/AAj/ANq8nybWKD/W/ak3Z8rd90Y3Y5xk/f1eA/FL9vP4FfBbx1qXg3xn44/sbxJp3lfarL+yL+fy/MiSVPnigZDlJFPDHGcHkEUAcp+wz+wz/wAMXf8ACbf8Vt/wmP8Awkv2H/mE/Yfs32f7R/03l37vtHtjb3zxJ/wVD/5MW+Jn003/ANOdrXqHwM/aj+GP7Sn9t/8ACuPE3/CR/wBi+R9v/wBAurXyfO8zyv8AXxJuz5Un3c4284yM8v8At6fDDxN8Zv2T/HPg7wdpv9seI9T+wi1sjcRQeZsv7eV/nlZUGERzywzjAySBQB/OvX6qf8ONP+q2f+Wn/wDdtfK//Drn9pr/AKJp/wCV3TP/AJJr9UP+Hov7MX/RTP8Ayhap/wDI1AH4s/tRfAk/s2fHPxJ8Ojrf/CRf2N9m/wCJn9k+y+d51tFP/q977dvm7fvHO3PGcD7+/wCCGP8AzWz/ALgn/t/XxX+3n8UPDXxl/av8ceMPB+p/2x4c1H7D9kvfIlh8zy7G3if5JFVxh42HIGcZHBBr3/8A4JSftR/DL9mz/haP/CxvEv8Awjv9tf2X9g/0G5ufO8n7X5n+oifbjzY/vYzu4zg4AP2por59+GH7fHwK+M3jnTPB3g7xwdY8R6l5v2Wy/sm+g8zy4nlf55YFQYSNzyRnGBkkCvoFuhoA/Pr9mb/gkzb/ALPPxx8L/EO5+JcfiqPRJJpRpUvhwW4ld4JIkbzDcybSjSK4O0nKDGDyPe/juLrUPihp9tvD2ttp0DLC4yFMss+9vx+zx5/3RX0M55QV4P8AFpGk+Klwo+7/AGNZk+v+vvP/AK9c1dtRujWmk5JM4xJZo7XT5GjAi/db+OQSuyrdnaS2lvBubgKqr64qRERrXIO50kAcdhhias20purowhMtEME9upFef0PTLeizBtQn7DYp4+rCrlzbrJE+35ix7/596q6VaG11IL0MkWef94f/ABVaF1GYBuJ3ADtW1vcAz9Os0W68pHBwDx170+4doLoZCpgnvmqsl2IJ/OSM8qec4rOhne/v8NG0mSeOlYoDs40Wa2VuDkdcdvSs57cLGWIyRIxP0LE4rU0wM0KIYyOP0z1qtfFkmnjCdJB+RUc1uhND7aISRhy3IqwpMkgJY4FUrMSCXZtytbiRxiDBT5qViTW+GWnxyaP4k0u7jS5sv7Qkj+zyqGjMckETshB4IJkckdPmNfid/wAEyLQ2P7e/w6t2O4xvqqbsYzjTLsf0r9vPhgP3HiP/ALCX/ttBX4lf8E1v+UgfgH/rvq//AKbryu+mrRPOqO8mfvbX5Wf8OM/+q2f+Wp/921+qYOaK0Mz+bH9qL4G/8M2fHPxL8OP7b/4SL+xfs3/Ez+y/ZfO861in/wBXvfbt83b945254zgeUV+lH7eH7Bvx1+NX7Vvjjxj4M8Df2z4b1H7ELW9/texg8zy7G3if5JZ1cYdGHKjOMjjBrwL/AIdc/tO/9Ey/8r+l/wDyTQAn/BLj/k+z4Zf9xP8A9Nd3X7/V+K/7Lf7LfxP/AGL/AI7eGfjJ8ZPDA8G/Dfw19q/tXW/7Qtb77N9otZrWH9zbSyzPumniT5EON2TgAkff3/D0f9mL/opv/lA1T/5GoA+qq/AD/gqN/wAn1/E3/uGf+my0r9Vf+Ho/7MX/AEU3/wAoGqf/ACNX5Aft6/FHwx8aP2sfHPjLwbqf9s+G9S+w/ZL37PLB5nl2FvE/ySqrjDxuOVGcZHBBoA8Ar1X9lz46f8M1/Hbwz8R/7E/4SP8AsX7V/wASz7X9l87zrWWD/W7H2483d905244zkeVV1Pww+GHib4zeOdM8HeDtM/tjxHqXm/ZLL7RFB5vlxPK/zysqDCRueSM4wMkgUAfpX/w/O/6on/5df/3FR/w40/6rX/5aX/3bXyt/w66/ab/6Jkf/AAfaZ/8AJNfqj/w9F/Zi/wCimf8AlC1T/wCRqAPxa/ah+Bv/AAzZ8dPE3w5/tv8A4SL+xvs3/Ez+y/ZfO862in/1e99uPN2/eOdueM4H3/8A8ENP+a1/9wT/ANv6+Kf28vij4Y+M/wC1b448Y+DdT/tnw3qP2H7Je/Z5YPM8uxt4n+SVVcYdHHKjOMjgg19rf8ENOnxr/wC4J/7f0AfqlRXJfFT4oeGvgz4F1Lxj4w1L+yPDmm+X9qvRbyz+X5kqRJ8kSs5y8iDhTjOTgAmvn8f8FRf2Zf8Aopf/AJQdT/8AkagD6topKWgAooooAKKKKACvlT/gqL/yYp8TP+4b/wCnO1r6rr5U/wCCov8AyYp8TP8AuG/+nO1oA/ATp7UbcDnkUq8YOePev6oUTYBxz70AfK//AAS4/wCTF/hn9NT/APTpd18r/wDBc7/mif8A3G//AGwr5W/4Kjf8n1fEz66Z/wCmu0r5UPWgBQcA+9JX1V/wS6/5Pn+Gn/cT/wDTXd1+/dABX4D/APBUj/k+b4l/9wz/ANNlpX78UUAflZ/wQz/5rZ/3BP8A2/r9UzyMV+V//BchRj4K5yuP7b6HH/PhXyt/wS9Vv+G6fhnzx/xM+/8A1C7qgD9+v5e9fyuFc9QS3vX9UQG4c+vNMRM/3SpGOKAP5XSMHFFfVX/BUQY/bo+Jf/cN/wDTZaV8q0AfVn/BLr/k+j4Y/wDcT/8ATZd1+/lfyr0UAf1Qt/r4/wDPrXhfxYn8j4p3A679FtP0muzX5E/8Eqv+T3/Af/XDUv8A0gnr9f8A4lWIufitP3xo1p/6OuqwrRvBmtL40cPPCbfQ3W3iK4ZD0+ldXYaabO1WQjLyMTj8qt3lkXsJcRhU2A8D0rWgVfJ3EZEdcKVkemc7c/L4gtTL/qvs0gf81Pb0qa4aK/hk8qVJh9xvIcN2yAcdDjmvn/8Ab+0/Wp/ga8+hy3ELQ3qNdi2JDPAQ2Qcds7c/SvDf+CbXhvxHcePvEWqvdyjw8NNaK5jdiRNKXXyxgnBOFetIrQD7oXSUIU72UN8nzDNWYNCt4pFLyFtxxwdtbDxqYI8x7cPu4NGpqkMSMoBw3cZpcoGpbQKQhUVl38BbUZ8DgxqfyzWtZnNrGwqtKu+/Hq0DfoapAU9OtN0mT1Ax/OtX7MDuGO1UdJ3fa5wegf8ApWwSqH8AKCC58NF2x+Ih/wBRIf8ApNBX4jf8E1/+UgngH/r41j/03Xlft98PQMeI8f8AQSH/AKTQV8+f8FNm8z9hP4mFycbtMzj0/tS0rugtDzJ/Ez6xD4cjGKdkbSa/lbyBjAPSnbtoBBP51diD+p8SBR0xzTywBBzX8rhkI4xRuIIOf1pDP37/AOCo3/JifxM/7hn/AKdLSvwBpzuWNNp2AXj3/Ojj3/Ov6o8H2/OlAPt+dID+Vqvqv/gl1/yfT8Mv+4n/AOmy7r9/a+U/+Cov/JifxM/7hv8A6dLSgD6sr+Veiv6paAP5Wq/Vb/ghn0+Nf/cE/wDb+v1PooA+WP8AgqJ/yYv8S/8AuGf+nS0r8Aa/qoooAQdKWiigAooooAKKKKACuS+KXwv8M/GbwPqXg7xhpn9seHNR8v7XZefLB5nlypKnzxMrjDxqeGGcYORkV1teU/tR/HIfs2fArxN8Rzon/CRDRfsudN+1fZfO866ig/1mx9uPN3fdOduOM5AB5QP+CXn7Mmcf8K0/8r2p/wDyTX1X1I+lflX/AMPzP+qJ/wDl1/8A3FS/8Pzf+qJ/+XX/APcVAH2t8UP2DPgV8afHWp+MvGXgb+2PEmp+V9rvf7Xv4PM8uJIk+SKdUGEjQcKM4yeSTX5q/wDBVv8AZc+GP7Nn/Crv+FceGf8AhHP7a/tT7f8A6fdXXneT9k8r/Xyvtx5sn3cZ3c5wMep/8PzP+qJ/+XX/APcVIx/4fQDPHwd/4Vt6n+3P7R/tD/wG8ry/sH+3u83+Hb8wB+bPws+KPif4MeOdN8Y+DtT/ALH8Sab5v2S9+zxT+X5kTxP8kqshykjjlTjORggGvfv+Ho37Tn/RTP8AygaZ/wDI1fVX/DjP/qtf/lqf/dtH/DjP/qtf/lqf/dtAHyr/AMPRv2nP+imf+UDTP/kaj/h6N+05/wBFM/8AKBpn/wAjV8rV9/8A7Ln/AASk/wCGlPgT4Z+I/wDwtH/hHP7a+1f8Sz/hHvtXk+TdSwf637Um7PlbvujG7HOMkA+Vfjl+1H8Tv2k/7E/4WP4m/wCEi/sXz/sH+gWtr5PneX5n+oiTdnyo/vZxt4xk59X/AOCXf/J9Xwy/7if/AKa7qvqj/hxj/wBVs/8ALU/+7aB+wwP+CbBH7Rx8b/8ACxR4L6+GhpP9mfbPtn+gf8fPnzeXs+1+Z/q23bNvG7cAD9VK/AP/AIei/tNf9FM/8t/S/wD5Gr6o/wCH53/VE/8Ay6//ALio/wCHGn/Va/8Ay0v/ALtoA9X/AGXv2XPhh+2h8C/DPxk+Mnhn/hMfiR4k+1f2rrX2+6sftP2e6ltYf3NrLFCm2G3iT5EGduTliSfU/wDh1z+zF/0TIf8Ag+1P/wCSa9V/Zd+Bv/DNvwL8M/Dj+2/+Ei/sX7T/AMTL7J9l87zrqWf/AFW99uPN2/eOdueM4Hlf7c37cw/YuXwUT4KPjA+JDe/8xX7CLf7P5H/TGXdu+0e2NvfPAB4B+3n+wZ8CPgt+yj448ZeD/Av9jeI9N+wfZb0avfT+WJL+3ik+SWdkOUkccqcZyOQDX5Att7Zr9Uz+3KP+ClB/4ZxHgv8A4V1/wmn/ADMv9q/2p9j+yf6f/wAe3kQeZv8Asnl/6xdu/dzt2lP+HGP/AFWz/wAtT/7toA+Yv+CVX/J7/gP/AK4al/6QT1+yPjbyoPipcyy8/wDEmtv/AEfc1+Nv/BKr/k+HwH/1w1L/ANIJ6/ZHx5CJPiS7tyP7LgQj/ttNj+tZ1PgZrS+NFaMxNpkxHm4Kn9P/AK1aGmYNqvoVFMVQNMn4wPKb/wBBNYvivWj4b+G/iPV0IV7DSri6BLYxsgdv6CuBHpM+Sf2tf22/CdnpPiHwT4VSTWtVmiuNPnvwgW0gJDI+0tzIwBI4GPc141+yr+2Zo3wM0ebQNT0GW8sL6RXkvrRx56sDjlW+8oDdMg8nrXyc8Ul5el5Mu7Hvznr/AI1djto4iPNXGE+f/eHH8625LanIpyb1P3L0/WLPX/D1nqlhMtxZXUMd1DKnRo2AZT+IOataqM2Uhx0ANeQfsca7/wAJN+zF4RlZtzQWbWjD08p2UD8lA/CvY9Tw2myH1ANSzrWxa0iTfpsf0pJUZb6Bh0wy/nUOgyrJpsOB1NWbwlJIW/6agfnSGULSR4r6Yf3ua1wcsSfWsmQ+Vqsf+0MVtRgSKeMU+pDNP4efd8Rf9hIf+k0Ffgn8Xv24/jb8WPCev+B/FXjX+1fC19MqXFh/ZVjDvWKZZYx5kcCuMPGh4YZxzkE5/e34eD5fEQ/6iQ/9JoK/nv8A2efgd/w0h+0RpPw6/tseHf7Zub3/AImRtftPk+VBNP8A6rem7PlbfvDG7POMHuhseXP4meMGiv1TP/BDNj/zWlf/AAlf/uyj/hxm3/Rah/4Sv/3ZV3JudZ+wX+wX8CvjR+yf4G8ZeMvA39seJNS+3fa73+17+DzPLv7iJPkinVBhI0HCjOMnkk18/wD/AAVb/Zc+GP7Ng+F3/CuPDP8Awjn9tf2p9v8A9PurrzvJ+yeV/r5X2482T7uM7uc4GP1U/Zc+Bn/DNnwJ8M/Dj+2/+Ei/sX7V/wATP7J9l87zrqWf/V732483b945254zgeVftz/sMf8ADaP/AAhP/Fbf8Id/wjX23/mE/bvtP2j7P/03i2bfs/vnd2xyhn5AfsFfC3wx8af2sfA3g3xlpn9s+G9S+3fa7L7RLB5nl2FxKnzxMrjDxoeGGcYPBIr9f/8Ah1x+zF/0TL/yv6p/8k15V+y5/wAEpP8Ahmv47eGfiP8A8LR/4SP+xftX/Es/4R77L53nWssH+t+1Ptx5u77pztxxnI+/6GAmBRgUtFID4A/4KtftSfE79msfC7/hXHib/hHDrX9qfb/9AtbrzvJ+yeX/AK+J9uPNk+7jO7nOBj81fil+3r8dvjT4E1Pwb4y8c/2x4b1Lyvtdl/ZFhB5nlypKnzxQK4w8aHhhnGDwSK/X/wDbn/YY/wCG0f8AhCf+K2/4Q7/hGvt3/MJ+3faftH2f/pvFs2/Z/fO7tjn5V/4cY/8AVbP/AC1P/u2gD8q6/qlr8rv+HGP/AFWz/wAtT/7to/4fm/8AVFP/AC6v/uKgDlf28/28/jn8GP2q/HPg7wb45Oj+HdN+wm0sv7IsJxGJLC3lf55YGc5eRzyxxnAwABXvv/BKX9qL4nftJ/8AC0f+FjeJv+Ei/sX+y/sH/EvtbXyfO+2eb/qIk3Z8qP72cbeMZOfyt/ai+OY/aS+Onib4jf2J/wAI7/bQtR/Zv2v7V5Pk2sMH+s2Juz5W77oxuxzjJ9U/YZ/bm/4Yu/4Tb/iif+Ex/wCEl+w/8xb7D9m+z/aP+mEu/d9o9sbe+eAD9/6K/Kn/AIfmf9UT/wDLr/8AuKl/4fmf9UT/APLr/wDuKgD9VaKKKACiiigAooooAK+fv29/hh4m+M37J3jnwd4P00av4j1L7D9lszcRQeZ5d9byv88rKgwkbnlh0wMnAr6BpOtAH4Bf8Ouv2nf+iZj/AMH+l/8AyTXyrX9VFfyr0AFfql/wQ0H/ACWr/uCf+5Cvytr9U/8Aghp/zWr/ALgn/uQoA/Sj4n/FDwz8GPAmp+MvGOpf2P4b03y/td6LeWfy/MlSJPkiVnOXkQcKcZycAE14B/w9G/Zj/wCimf8AlA1P/wCRqX/gqGc/sJ/E3/uGf+nO0r8AqAPqr/h1x+07/wBEy/8AK/pf/wAk19//ALLv7Ufww/Yt+BXhn4NfGTxOfB/xI8Nfaf7V0U6fdX32b7RdS3UP761jlhfdDcRP8jnG7BwwIH3/AF+AP/BUf/k+z4m/9wz/ANNdpQB+1PwL/aj+GH7Sn9t/8K48Tf8ACR/2L5H2/wD0C6tfJ87zPK/18Sbs+VJ93ONvOMjPKft6/C7xP8aP2TvHXg3wbpn9seJNS+w/ZLITxQeZ5d9byv8APKyoMJG55YZxgZJAr4r/AOCGP/NbP+4J/wC39fqpQB+AH/Drz9pr/omZ/wDB/pf/AMk1+qf/AA9F/Zi/6KZ/5QtU/wDkavqyv5Vz1oA/fz/h6J+zF/0Uz/yg6p/8jV8Bf8FWP2o/hh+0mvww/wCFceJv+Ei/sX+1Pt/+gXVr5PnfZPK/18Sbs+TJ93ONvOMjPwBR2oA+gP2Cfih4Z+DH7WPgbxl4x1L+x/Demfbzd3ot5Z/L8ywuIk+SJWc5eRBwpxnJwATX6/f8PR/2Yv8Aopv/AJQNU/8AkavwCU7TSZzQB9bf8Eqv+T4fAf8A1w1L/wBIJ6/Zfxxx8RpfT+zIP/Q7mvxo/wCCVX/J8PgP/rhqX/pBPX7LePsf8LG4/wCgfbfq91WdT4WaU/jQ7aTYyKO6MP0Nc94o8LJ4/wDhzrvh5rqSyTV9OnsDcxctF5kZTcB3xnpXQxT/AOjsCOxqvoJP9nwr6MRXAemz8XviT4asPhH8TNe8Lm4i1ibSLk2kl9ApQOwA3gKScEMSPwrnDfw6hcWM0gjwj7Xj2fw+pyMEnP8AOnfFfUZdV+KHi67mP76fVruVweoLTuT/AD/SsC2fbiulRsjgU7S5bH7p+DNK07SPCtlZ6VZW1hYi3+SG0iWOMArngKAOp7CtC4/eaacc/uq8t/ZV+Jdl8S/g14euYp9+pWllFa3sbA5Dovl7xxyrbNwI/vY6ivU7QbtJjB5+Qj+n9KyZ3rYj8LvmwRf7hYfrWjqgzaMR1DBqx/CzbVnQ9mYVt3Q32jj/AGCfypIZQ1H/AI/rZ+nNbUHIXisfUxhbZq1rNsqPpQQzY+Hv3vEX/YSH/pNBX5Z/sP8A7D3xs+E/7XnhDxz4r8Ff2V4YsZtSe4vv7VsZtglsrmJPkjnZzl5EHCnGecAGv1L+H/XxF/2Eh/6TQV0Wl/8AHsv0rvh8J5c/iZcHNLRRTMwryr45/tRfDH9msaKfiP4m/wCEdGs+eLA/2fdXXneT5fmf6iJ9uPNj+9jOeM4OPVa/Kv8A4Ll/80W/7jf8rCmWfafww/b4+BHxm8c6Z4O8HeOv7Y8R6l5v2Sy/si/g83y4nlf55YFQYSNzyRnGBkkCvoGvwC/4Jdf8n0/DH/uJ/wDpsu6/f2hgFeAfFL9vT4FfBXx1qXg3xn45/sbxJp3lG6sv7Iv5/L8yJJU+eKBkOUkU8McZweQRXv8AX4Af8FRf+T6PiX/3Df8A02WlID9qvgX+1H8MP2lP7b/4Vx4m/wCEj/sXyPt/+gXVr5PneZ5X+viTdnypPu5xt5xkZ9Vr8q/+CGP/ADWz/uCf+39fqpQAV+AP/Drr9pr/AKJp/wCV/S//AJJr9/qZQB/MP8Ufhb4l+DHjjU/B3jHTRo/iTTfK+1WX2iKfy/MiSVPniZkOUkQ8E4zg4IIHJV9Uf8FQ/wDk+f4lf9wz/wBNlrXyvQB1Xwu+F3if4z+OtM8G+DtM/tjxJqXm/ZLL7RFB5nlxPK/zysqDCRueWGcYGSQK+gf+HXX7Tf8A0TJv/B/pf/yTR/wS9/5Pp+GX11L/ANNd1X7+0AFFFFABRRRQAUUUUAIelfKn/BUX/kxL4mf9wz/06WlfVZ6V8qf8FRP+TEviZ/3DP/TpaUAfgHX9VFfyr19V/wDD0T9pz/opn/lB0v8A+RqAP39or5//AGCvij4n+NH7J/gbxl4y1P8AtjxJqX277Xe/Z4oPM8u/uIk+SJVQYSNBwozjJySTXgH/AAVb/aj+J37NY+F3/CuPE3/COnWv7U+3/wCgWt153k/ZPL/18T7cebJ93Gd3OcDAB99FUIxtDAnnI9DUgH51+P8A+wf+3f8AHT41ftV+CPB3jLxwNZ8Oah9uNzZHSLGDzDHYXEqfPFArjDxoeGGcYOQSK/X7JoAfRX4B/wDD0H9pof8ANS//ACgaX/8AI1H/AA9G/aaH/NS//KBpf/yNQB9T/wDBcr7/AME/prX87Cvlr/gl4rf8N0/DPJ/6Cff/AKhd1Xk/x0/ak+Jv7SZ0T/hY3iX/AISL+xfP+wf6Ba2vk+d5fmf6iJN2fKj+9nG3jGTnmPhh8UfE3wa8c6Z4y8G6l/Y/iTTfMNpe/Z4p/L8yJ4n+SVWQ5R2HKnGcjBANAH9PNFfgH/w9E/ad/wCimf8AlB0v/wCRq/fygD8Av+Co/wDyfV8TP+4Z/wCmy0r6p/4IY/8ANa/+4L/7f18rf8FR/wDk+r4mf9wz/wBNlpX1T/wQx6fGv/uC/wDt/QB+qlIelLRQBC/+vj+leG/FTWP7P+KsUX/UNtP/AEZdV+cP7IP/AAUd+MfjD9pb4e6B8Q/HMur+FdY1D+zLqzj0exiMs08bxWo3xQo6gXDQkkMOAc5GQf0C/aWsrnQfGWi+I5Sq6bdWy6e0x4EEyPIy5P8AtLM2P+uZ9qzqfCzSn8aNNNcVg2HHQdD71Lo3iGOGMgv3PYeteZWurq6N/pGeB/F71ntrTRMwWTPJ/nXno9NM+Bv25bDT9P8A2lvFK6dbQ2sMvkTusCBVaR4UaR8DuzFiT3JrwkHHSvoX9sX4deJn8f6t43NkJdBm+zwC4SVSwZY1X7uc9VqnoX7PdlL+zze+L9SuWttYDm5szEx8tY9yLsk45J2kjGOtbt6I45RfO7I+tP8AgmlqSah8IdahKRG5sdTdfMwN3lNGjKvrjcXIzxyfSvrqxP8AoAX+68g/8fP+NfFf/BOw6X4O+HeuXLSyNc3+pCOXc2VEcajbgdj+8bmvqrQvGVldJexfaE/d3Uiht4wQcH+tSzsWxv6B8t1ep/t7q6B+bcj1Qj8+K81svHum6TrdxDNMv70fI7OAvHXnpn2ro7LxtYXuVinV8dlYGkMuTzedpVo5cY2A/wDjoH9K19PmBhiJcZYZrlLLUo7vQljDpujLRj6hm/wrb064jltEkDrhFz+HemSzsvh6cnxF/wBhIf8ApNBX4ef8E0uP+CgPgD/rtq3/AKbruv2m0rxRZeAPhr4s8day0keh2sNzrkpiQvILSC3XLqvcskJcD0YV+KP/AATEne4/bx+G8zEu0j6q5zxknTLsmu6Gx5U/iZ+/Nfys1/VNXyp/w65/Zj/6Jn/5X9T/APkmqRmJ/wAEuf8AkxT4Z/8AcS/9Ol3Xyv8A8Fy/+aLf9xv+VhX6UfC/4XeGfgz4F0zwb4O0z+yPDemeYLSyNxLP5fmSvK/zysznLyOeWOM4GAAK/Nf/AILldPgt/wBxv+VhTLPlb/gl1/yfT8Mf+4n/AOmy7r9/a/AL/gl1/wAn0/DH/uJ/+my7r9/aTA/lZr9+/wDgl9/yYt8NP+4n/wCnS7r8BK/fv/gl9/yYt8NP+4n/AOnS7pAfVdfKf/BUX/kxP4mf9wz/ANOlpX1ZXKfE/wCF3hn4z+A9T8G+MtN/tjw3qfl/a7IXEsHmeXKsqfPEyuMPGh4YZxg5BIoA/mFO7cOfTvR0r9+/+HXH7MX/AETP/wAr+qf/ACTR/wAOuP2Yv+iZf+V/VP8A5JoAT/gl6C37C3w1w2c/2nyRn/mJ3dfKv/Bc0YHwSH/Yb/8AbCvLv2ov2ovib+xn8dPEvwc+DniUeDvhx4aFqNK0Uafa332f7Raw3U3766ilmfdNcSv8znG7AwAAPVP2G0H/AAUl/wCE1/4aNH/Cxf8AhDPsX9g/8wv7H9r+0faf+PHyPM3/AGS3/wBZu27PlxubIB8qf8Euv+T6Phn9dT/9Nl3X7+18/wDwu/YK+BPwX8daZ4x8G+Bf7H8Sab5n2W9/te/n8vzInif5JZ2Q5SRxypxnI5ANfQFABRRRQAUUUUAFFFFACHpXyp/wVE/5MS+Jn/cM/wDTpaV9Vnmvn79vP4X+JvjP+yd458GeDtN/tfxHqX2H7LZ/aIoPM8u/t5X+eVlQYSNzywzjAySBQB/OzX6p/wDDjUf9Ft/8tP8A+7a+Vf8Ah13+01/0TU/+D7S//kqv1SH/AAVC/ZkIz/wss7fX+wNU/wDkagD5ZX9uYf8ABNkD9nL/AIQsfET/AIQv/mZf7W/sv7Z9r/07/j28ify9n2vy/wDWtu2buN20Ncj/AILQdCPg8PhsDk/8hv8AtH+0P/AbyvL+wf7e7zf4dvzfFf7enxO8MfGb9q/xx4x8G6p/bPhzU/sJtb37PLB5nl2NvE/ySqrjDxuOQM4yOMGvf/8AglN+1H8Mf2bP+Foj4j+Jf+Ed/toaX9g/0C6uvO8n7X5n+oifbjzY/vYzu4zg4APqv9lv/glP/wAM2/HLw18Rf+FojxH/AGOLkf2b/wAI/wDZfO861lg/1v2p9uPN3fdOduOM5H35ivlVf+CoX7MgAx8Sh/4ItU/+RaX/AIeh/sy/9FKH/gi1T/5FoA+WP+HG3/Va/wDy1P8A7to/4ca/9Vq/8tT/AO7a+p/+Hof7Mv8A0Uof+CLVP/kWj/h6H+zL/wBFKH/gi1T/AORaAPlj/hxr/wBVq/8ALU/+7aP+HGv/AFWr/wAtT/7tr79+Bf7UPwx/aT/tv/hXPiX/AISL+xfI+34sbq28nzvM8v8A18Sbs+VJ93ONvOMjPqu0UAflb/w42/6rX/5an/3bSn/guYoY4+CpxnjPirB/9Iq/VHaK/lYJzQB+qp/YY/4eUf8AGR3/AAm3/Cuv+E0/5lr+yf7U+x/Y/wDQP+Pnz4PM3/ZPM/1a7d+3nbuIAP8Agi6vJPxhPxJPp/YY07+z/wDwJ83zPt/+xt8r+Ldx9U/8EuP+TE/hl/3E/wD06XdeVf8ABVv9l/4m/tIr8L/+Fc+GT4i/sb+1Pt/+nW1t5PnfY/L/ANfIm7PlSfdzjbzjjIB5Z/w/MX/oio/8Kv8A+4qP+H5g/wCiK/8Al1//AHFXxR8Uf2Cvjp8GPAWpeM/GPgf+yPDWm+V9rvf7WsZ/L8yVIk+SKdnOXkQcKcZycAE14BQBL5hEpYAq2cqVxkHt0r+gv9jr4pT/ALQv7IfgfVPiLDaanfatZXFpfPPGfKu/s9zLbiSTcSA7LCjseBvLFQvCj8mv+HXf7TXX/hWnP/Yf0v8A+Sa/WT9iL4O+JvhZ+yp4J8GeMtMGj+I9NF8Lux8+Ofy/MvriVPniZkOUdDwx64OCMUmNCX37B3gC5vJrjTta8UaHDK29bbT7+IxIMdFMkTtj6saZH+wn4fgwYPiN8QIP9lb6yZfya0Net33w+inOQmCO4rgvigfDXwe8Eap4w8Yak+k+G9NMX2q8WGWby/MlWJPkjVnOXdBwD1yeMmp5I9iueXcxPF/7B/hLxx4bTRNY8Y+L7q1WVZS/nWKyMy9MsLSoj+wL4H/4QL/hDz4m8U/2T5fl5M9n5uN+/g/ZsdfavI/+G7f2ZwP+Sjt/4JdS/wDkavxgOualnnULnP8A11b/ABo5I9g55dz+gLwJ+wj4L+HmkS6dpfiTxU9vJK0v+ky2bEMcZ6Ww9BW4n7IXh2PO3xP4nTJyds9qOf8AwHr4d/Y7/a6+B3w9/Zu8IeHvG/jo6b4ntPtZu7V9Ov7gx77uZ4/njhZT+7ZDwxxnBwQRX1r8EPid8MP2jxrX/CuvEa+Iv7G8j7fixurbyfO3+V/rkTdnypPu5xt5xkUckewc8u50kn7GHhu5uBM/ivxUT7z2v/yPWtY/sp6Ppw2w+L/FBj7JJLaN/O2zXmP7Yn7Pnib4g/s5+LvD/gvTZNT8UXYtTZWsNysBfZdwvJ88jKoxGrnlhnoMkgV+ZP8Aw7d/ar/6EC8/8KDT/wD5Ko5I9g55dz9lrX9nnS7S3MC+JdfcSFj85tGY/ibfNQaz4I8D/C7SjrPjXxYLfRYXVBN4o1G2trNZD90MdsaNnnCvke1fjf8A8O3P2qs5/wCFf3mR/wBTBp//AMk18+fFf4b+K/hD491Pwl44sX0zxRp4iN5Zvcx3DR+ZEkqZkjZlOUkQ8McZwcEEA5I9g55dz9d/HnxD0/8A4Kg6L4x+GPwx8XT+FPBWgy2Fxqut3GjvPJrTyNO0cMUTTRNHAjW6uS43u5UBUWMmTymH9h1/+Cb2z9o1vGY+IT+DOvhj+y/7M+1/bP8AQP8Aj586bZs+1eZ/qm3bNvG7cI/+CHUQeX40PjO0aKPz+3V9W/8ABUMY/YW+Jn00v/06WlaLQg+WP+H5Z/6Ip/5dX/3FX6qV/K1k1+/P/D0f9mP/AKKb/wCUDU//AJGp2Ezyz9qT/gq1/wAM1fHXxN8OP+FXf8JH/Y32X/iZ/wDCQ/ZfO861in/1X2V9uPN2/eOdueM4HlG4/wDBZ9WwB8Hv+Fbep/tv+0f7Q/8AAbyvL+wf7e7zf4dvzfFn7evxR8M/Gj9rDxz4y8HamNY8Oal9h+y3oglh8zy7G3if5JVVxh43HKjpkZGDXv8A/wAEpv2ofhl+zcPikPiN4m/4R0a2NLFh/oFzded5P2vzP9TE+3Hmx/exndxnnAM+qP2Wv+CVH/DNvx18M/Ef/haH/CRjRftP/Et/4R/7L53nWssH+s+1Ptx5u77pztxxnI/QKvn34W/t4/Ar4yeN9M8G+DfHJ1jxHqPm/ZbL+x7+DzPLieV/nlgVBhI3PLDOMDkgH3+kwPyv/wCHGf8A1Wz/AMtT/wC7a+/v2XvgX/wzb8C/DPw5/tv/AISL+xftX/Ey+yfZfO866ln/ANVvfbjzdv3jnbnjOB6rXgHxS/b0+BXwV8dal4N8Z+Of7G8Sad5RurL+yL+fy/MiSVPnigZDlJFPDHGcHkEUgOV/bm/bmH7Fy+CifBR8YHxJ9t4/tX7D9nFv5H/TGXdu+0e2NvfPHlH7L/8AwVbP7SXxz8NfDkfC3/hHv7ZNz/xMv+Eh+1eT5VtLP/q/sqbs+Vt+8Mbs84xXln7cx/4eUL4KH7OP/Fxf+EM+2/29/wAwv7H9r+z/AGb/AI/vI8zf9kuP9Xu27PmxuXPlf7Ln7LvxO/Yv+Ofhr4xfGTwx/wAId8OPDf2k6rrf9oWt99n+0W0trD+5tpZZn3TTxJ8iNjdk4UEhgftPRXyr/wAPRv2Yv+im/wDlB1P/AORq+qc0gPwD/wCCopx+3T8S/wDuGf8AprtKX9hr9uf/AIYv/wCE1/4on/hMf+Ek+xf8xb7D9n+z/aP+mEu/d5/tjb3zx79+3p+wV8dfjT+1d448ZeDfA39seG9S+w/ZL3+17CDzPLsLeJ/klnVxh43HKjOMjgg14B/w63/ac/6Jp/5XtM/+SaAPqr/h+Z/1RP8A8uv/AO4qP+H5n/VE/wDy6/8A7ir4r+KP7BHx2+DHgXU/GXjLwN/Y/hvTPK+13v8Aa1jP5fmSpEnyRTs5y8iDhTjOTgAmvn/A9aAP6p6KKKACiiigAooooAKZT6+Vf+Con/JivxM/7hn/AKdLSgD6nr+VtfvfnSV/VRQB/KyOlFfU/wDwVE/5Pq+Jn/cM/wDTXaV9U/8ABDX/AJrX/wBwT/2/oA/K2iv37/4KiFR+wv8AEzjn/iWdv+ona1+AlABQOtFfv5/wS6/5MT+Gn/cT/wDTpd0AfLP/AAQz6fGv/uCf+39fqjTV7V8q/wDBUQ5/YT+Jf/cN/wDTpaUAfVtfyr0UUAfv9/wS4/5MT+GX/cT/APTpd19UnpXyt/wS4/5MT+GX/cT/APTpd18qf8Fzv+aKf9xr/wBsKAPqr/gqL/yYn8Tf+4Z/6c7SvwCr6q/4Jcf8n2fDL/uJ/wDpru6/f6gBlKFwa/lZPWv39/4Jc/8AJivwz/7if/pzu6APqrAr5S/4Khj/AIwW+Jv/AHDP/TpaV8sf8FzuvwU/7jX/ALYV+VlAD9u4/wCJpCv50qdvXPbrX9T6R+/y4xweKAP5YCMHFfqd/wAENef+F1/XRP539fqrtCrgdK/K3/guZ/zRP/uN/wDthQB+qeMUtfys0UAf1TV+AP8AwVH/AOT7Pib/ANwz/wBNdpXyvnFfv3/wS5/5MT+Gf/cT/wDTnd0AfKv/AAQzGR8bP+4J/wC39fVH/BUT/kxf4m/TTP8A06WlfK//AAXM6fBP/uN/+2FflZQA6m0UVVwCiv38/wCCXX/Ji3wz/wC4n/6dLuvqyi4H4A/8EuP+T6vhp/3E/wD02Xdfv3Xyt/wVH/5MV+Jv/cM/9OdpX4B0twP6qK/AD/gqL/yfR8S/+4Z/6bLSvlaimB+qn/BDH/mtn/cE/wDb+vqn/gqL/wAmMfEv/uG/+nS0r8AqB1osAvLcD8q/qjVg3Ixj+dfyvMw4xnI/WnSMTyc9fzpMD+qIUtfyrk5r9VP+CGP/ADWz/uCf+39ID6p/4Ki/8mLfE3/uGf8ApztK/AKv6qKKACiiigAooooAKKKKACuT+KXwv8M/GbwPqXg7xhpn9seHNR8v7XZefLB5nlypKnzxMrrh41PDDOMHIyK6yigD5T/4defsyA/8kz/8r2p//JNfVCYUYGeMDJ5zT8A0YxQB+AP/AAVE/wCT6viZ/wBwz/012lfVP/BDX/mtf/cE/wDb+vVv2ov+CUn/AA0n8dfE3xH/AOFo/wDCO/219l/4ln/CPfavJ8m1ig/1v2pN2fK3fdGN2OcZPqv7DX7C/wDwxh/wmv8AxW3/AAmP/CSfYf8AmE/Yfs/2fz/+m8u/d5/tjb3zwAN/4Kjf8mL/ABM/7hn/AKc7WvwEr+lH9qP4Ff8ADSnwL8TfDn+2/wDhHP7a+zf8TL7J9q8nybmKf/V703Z8rb94Y3Z5xg/AJ/4IY4/5rZ/5an/3bQB9U/8ADrr9mLH/ACTQf+D/AFP/AOSa+A/2of2o/if+xj8dPEvwc+DXib/hDvhv4b+y/wBlaL9gtb77P9otYrqb99dRSzPumnlb5nON2BhQAP2iRCyDcOe+CRXwL+0//wAEpj+0j8dPEvxF/wCFof8ACO/2z9l/4lv/AAj/ANq8nybWG3/1v2pN2fK3fdGN2OcZIAv/AASn/ai+J/7Sf/C0P+Fj+J/+Ej/sX+y/sH+gWtr5Pnfa/N/1ESbs+VH97ONvGMnPqP8AwVE/5MT+Jf8A3Df/AE6WlS/sNfsM/wDDGH/Ca/8AFbf8Jj/wkn2L/mE/Yfs/2f7R/wBN5d+7z/bG3vniP/gqJ/yYp8S/+4b/AOnS0oA/ASv38/4ddfsxf9E0H/g/1T/5Jr8A6/ql2+1AHL/C34X+Gfgz4E0zwb4O03+x/DemeYLSyNxLP5fmSvK/zysznLyOeWOM4GAAK5b45fsvfDL9pL+xP+FjeGv+Ei/sbz/sH+n3Nr5PneX5n+olTdnyo/vZxt4xk16jin0AeAfDD9gv4FfBrx1pfjLwf4H/ALJ8SaZ5ptL06tfT+X5kTxP8ks7IcpI45U4zkYIBr3+vKv2ovjmP2a/gV4m+I50T/hIhov2XOmi6+y+d511FB/rNj7dvm7vunO3HGcj4A/4fnf8AVE//AC6//uKgD8qz1r6B+F/7efx1+C3gPS/Bvgzxz/Y3hvTfN+y2X9kWE/l+ZK8r/PLAznLyMeWOM4GBgD5+zzX6A/su/wDBKb/hpP4FeGfiN/wtH/hHP7a+1f8AEs/4R/7V5Pk3UsH+t+1Juz5W77oxuxzjJAPlT45/tRfE/wDaU/sT/hY/if8A4SP+xfP+wf8AEvtbXyfO8vzP9REm7PlR/ezjbxjJz5TX6q/8OM/+q2f+Wp/9215T+1H/AMEpv+Ga/gX4l+I3/C0B4j/sX7N/xLP+Ef8AsvnedcxQf6z7U+3Hm7vunO3HGcgA+AAcV/VOFCjA4r+VnPsK/VP/AIfm/wDVE/8Ay7P/ALioA/VSvK/jl+y98Mv2kv7E/wCFjeGv+Ei/sXz/ALB/p9za+T53l+Z/qJE3Z8qP72cbeMZNH7L3xy/4aS+Bfhr4jf2J/wAI7/bP2n/iW/a/tXk+TdSwf6zYm7PlbvujG7HOMnyr9ub9uYfsXL4KJ8FHxgfEhveP7V+w/Z/s/kf9MZd277R7Y2988AC/8Ovf2Zf+ibH/AMH2p/8AyTSH/gl5+zKf+aan/wAH2p//ACTXlH7L/wDwVbP7SXxz8NfDkfC3/hHv7ZNz/wATL/hIftXk+TbSz/6v7Km7PlbfvDG7POMV+gFAH8rrku2AFXGeOOK97+GP7d3xz+DfgfTfB/g/xx/ZHhzTvM+y2R0iwn8vzJGlf55YGc5d2PLHGcDAAFfP+cGv0B/Zc/4JT/8ADSfwK8M/Eb/haP8Awjv9tfaf+JZ/wj/2ryfJupYP9b9qTdnyt33RjdjnGSAfKfxz/ae+J37SX9if8LG8TDxENF8/7B/xL7W18nzvL8z/AFESbs+VH97ONvGMnPVfsF/Cvwx8Z/2sPAvg3xnpn9s+G9T+3fa7L7RLB5nl2FxKnzxMrjDxoeGGcYPBIrrv25f2Gv8Ahi//AIQn/itv+Ex/4ST7b/zCfsP2b7P9n/6by7932j2xt754T/gl5/yfX8Mv+4n/AOmu7oA/VH/h1x+zF/0TL/yv6p/8k0f8OuP2Yv8AomX/AJX9U/8AkmvqqigD8Wf2n/2oPib+xl8cvEvwd+DniX/hDfhx4b+zDStFGn2t99n+0WsV1N++uYpZn3TTyv8AO5xuwMAAD6o/4JT/ALUfxN/aTPxRHxG8Tf8ACRf2L/Zf2D/QLW18nzvtfm/6iJN2fKj+9nG3jGTn4A/4Kicft1/Ev/uGf+mu0r6o/wCCGX3vjZ/3BP8A2/qgPqn/AIKj/wDJivxN/wC4Z/6c7SvwDr+lH9qT4Gf8NKfAvxN8OP7b/wCEc/tr7L/xM/sn2ryfJuop/wDVb03Z8rb94Y3Z5xg/AH/DjP8A6rZ/5an/AN20kB+VtFGKKoAr6A/YJ+F3hj40ftYeBvBvjLTP7Y8N6l9u+12X2iWDzPLsLiVPniZXGHjQ8MM4weCRXUfsM/sNH9tBvGoHjX/hDx4b+xc/2V9u+0faPP8A+m0Wzb9n987u2Of0A/Zb/wCCU/8AwzX8dfDPxH/4Wh/wkf8AYv2r/iWf8I/9l87zrWWD/W/an2483d905244zkID1f8A4dd/sx/9Ez/8r2p//JNfgE77vpX9U1flX/w4x/6rZ/5an/3bUgdV+wV+wV8CfjT+yd4G8ZeMvA39s+JNS+3fa73+17+DzPLv7iJPkinVBhI0HCjOMnkk19q/Av8AZc+GH7Nf9t/8K48M/wDCOf215H2//T7q687yfM8r/Xyvtx5sn3cZ3c5wMH7LnwL/AOGa/gT4Z+HH9t/8JH/Yv2r/AImf2T7L53nXUs/+q3vtx5u37xztzxnA9VoAKK8q/ai+OY/Zr+BXib4jnRP+EiGi/Zc6aLr7L53nXUUH+s2Ptx5u77pztxxnI+AP+H53/VE//Lr/APuKgD9VKKKKACiiigAooooAK5X4o/FHwx8GPAup+MvGOp/2P4b0zyvtd6LeWfy/MlSJPkiVnOXkQcKcZycAE11VfKn/AAVF/wCTFvib/wBwz/052lAC/wDD0f8AZi/6Kb/5QNU/+RqP+Ho/7MX/AEU3/wAoGqf/ACNX4A0UAfv9/wAPR/2Yv+im/wDlA1T/AORqP+Ho/wCzF/0U3/ygap/8jV+ANFAH7/f8PR/2Yv8Aopv/AJQNU/8Akaj/AIej/sxf9FN/8oGqf/I1fgDRQB/VRXgHxS/b0+BXwV8dal4N8Z+Of7G8Sad5RurL+yL+fy/MiSVPnigZDlJFPDHGcHkEV7/X4Af8FRf+T6PiX/3Df/TZaUAftV8C/wBqP4YftKf23/wrjxN/wkf9i+R9v/0C6tfJ87zPK/18Sbs+VJ93ONvOMjPk/wDwVF/5MU+Jf/cN/wDTpaV8r/8ABDE4/wCF2f8AcE/9v6+qP+Cov/JinxL/AO4b/wCnS0oA/ASv39/4eifsyf8ARSh/4ItT/wDkavwCooA/f3/h6H+zL/0Uof8Agi1P/wCRq9V+Bf7UXwy/aT/tv/hXPiX/AISL+xfI+3/6DdW3k+d5nl/6+JN2fKk+7nG3nGRn+a0da/Vb/ghn0+Nf/cE/9v6APtL9vX4W+J/jR+yd458G+DdM/tnxJqX2H7JZfaIoPM8u/t5X+eVlQYSNzywzjA5IFfkCP+CXP7Tuf+SZf+V/S/8A5Jr9/qKAP5WypWQoSoIJHY4/Gv17/YO/b1+BnwV/ZR8DeDfGXjf+x/Emm/bjdWR0m+m8vzL64lT54oGQ5SRDwxxnBwQQPyCb/WN9TQOlAH9KHwK/ak+GX7Sn9t/8K58S/wDCRf2L5H2//QLq28nzvM8v/XxJuz5Un3c4284yM8n+3t8MPE3xm/ZS8beDvB2mf2x4k1P7ELSy8+KDzPLvreV/nlZUGERzyw6YHOBXxb/wQx/5rZ/3BP8A2/r9UyA2KAPwCH/BLn9p3P8AyTL/AMr+l/8AyTXyyVKyMhKggkdjj8a/qkr+VgnHSgD9/f8Agl/x+wt8M/8AuJf+nO6ryr/gq3+y/wDE39pFfhf/AMK58MnxF/Y39qfb/wDTra28nzvsfl/6+RN2fKk+7nG3nHGfVf8Agl9/yYt8M/8AuJf+nS6r6nPWgD8XP2W/2Xfib+xj8cfDPxk+MfhoeD/hv4b+0nVdb+32t79m+0WstrD+5tpZJn3TTxJ8iHG7JwASPvz/AIej/sxf9FN/8oGqf/I1N/4Kif8AJiXxM/7hn/p0tK/AOgCTKlm3HPpxX79/8Eu/+TFfhn/3E/8A053dfgBmv3//AOCXX/Jivwz/AO4n/wCnO7oA8p/4KtfswfE39pAfC7/hXPhk+I/7F/tT7f8A6fbWvk+d9j8v/XyJuz5Un3c4284yK8B/YM/YN+OnwY/av8C+M/GPgb+x/Dem/bvtV7/a1jP5fmWFxEnyRTs5y8iDhT1ycAE1+vtFABRRRQB+P/7en7B/xz+M/wC1j458Y+DfA/8AbHhzUfsP2W9/texg8zy7C3if5JZ1dcPG45AzjI4INdV+wwf+HbJ8bH9ozHw7/wCE0+wjQcH+1Ptn2T7R9p/48fP8vZ9qt/8AWbd2/wCXO1sfqtX5W/8ABcz/AJon/wBxv/2wp3A+pv8Ah6N+zEevxM/8oOqf/I1H/D0X9mL/AKKZ/wCUHVP/AJGr8Az1oAzTsA9jnvnj+tHykkAc0mGC9OKFJD570wPv3/glN+1D8Mv2a/8AhaP/AAsfxN/wjn9tf2X9g/0G5uvO8n7X5n+ojfbjzY/vYzu4zg4+/f8Ah6L+zJ/0Uo/+CHU//kavwDJyTRSsB+/n/D0X9mT/AKKX/wCUHU//AJGr6sr+Vev6qKTAK8q+OX7UXwx/ZsOiD4j+Jh4c/trz/sGbC5ufO8ny/N/1ET7cebH97Gd3GcHHqtflX/wXO/5on/3G/wD2wpAdX+3p+3p8CfjV+yd468G+DfHQ1jxJqX2H7LZf2RfQeZ5d9byv88sCoMJG55YdOOcA/kBRRQB/VRRRRQAUUUUAFFFFABSUtfP/AO3t8UfE/wAGP2TvHPjLwbqf9j+JNM+wfZL37PFP5fmX9vE/ySqyHKSOOVOM5GCAaAPfiAT2oJ/KvwC/4ejftO/9FM/8oGl//I1L/wAPRv2nf+imf+UDS/8A5GoA/ftlBbt0p3b2r8Af+Ho37Tn/AEUz/wAoGl//ACNR/wAPRv2nf+imf+UDS/8A5GoA/fsFeePTtTxX4A/8PRv2nP8Aopn/AJQNL/8Akaj/AIejftO/9FM/8oGl/wDyNQB+/wDSYr8Af+Ho37Tv/RTP/KBpf/yNR/w9G/ad/wCimf8AlA0v/wCRqAP37VVZt2Oemfx//XXyr/wVE/5MU+Jf/cN/9OlpXln/AASl/aj+J37SZ+KH/CxvE3/CRf2L/Zf2D/QLW18nzvtfm/6iJN2fKj+9nG3jGTn7U+KXwt8MfGjwLqng3xjpn9r+G9S8r7VZC4lg8zy5UlT54mVxh40PBGcYOQSKAP5hK/qlr5V/4ddfsx/9Ez/8r+qf/JNflh/w9F/aa/6KZ/5b+l//ACNQB+/I27zgc4HanV+An/D0X9pr/opn/lv6X/8AI1ff3/BKb9qL4nftJ/8AC0f+FjeJh4i/sX+y/sH/ABL7W18nzvtfm/6iNN2fKj+9nG3jGTkA9S/4Ki/8mJ/Ez/uGf+nS0r8A6/fz/gqL/wAmJ/Ez/uG/+nS0r8A6AP6pa/AP/gqN/wAn1fEz/uGf+my0p3/D0f8Aac/6KZ/5QNM/+Rq+/v2Xf2W/hh+2j8CvDPxk+Mnhn/hMfiR4l+1f2rrX2+6sftP2e6ltYf3NrLFCm2G3iT5EGduTliSQDyr/AIIY/wDNbP8AuCf+39fVH/BUX/kxP4mf9wz/ANOlpXq/wL/Zc+GH7Nf9t/8ACuPDP/COf215H2//AE+6uvO8nzPK/wBfK+3HmyfdxndznAx5R/wVF/5MT+Jn/cN/9OlpQB+AdFFfv5/w66/Zi/6Jp/5X9U/+SaAHf8Evv+TFvhn/ANxL/wBOl1Xyr/wXN6fBT/uNf+2FfpR8Lvhf4Z+DPgbS/Bvg7Tf7H8N6Z5gtLI3Es/l+ZK8r/PKzOcvI55Y4zgYAArl/jl+y98Mv2kv7E/4WN4a/4SL+xvP+wf6fc2vk+d5fmf6iRN2fKj+9nG3jGTQB/Nf5pKlQeuODSHrX7+/8Ovf2Zv8Aomx/8H2p/wDyTR/w69/Zm/6Jsf8Awfan/wDJNAH8/wDRX7//APDrz9mX/omp/wDB9qf/AMk0f8OvP2Zf+ian/wAH2p//ACTQB+AbBiwGfTvX1X/wS9D/APDdPwzyf+gn3/6hd1Xqf/BVv9l74Zfs2D4XH4c+Gv8AhHv7Z/tT7fm/ubrzvJ+yeX/r5H2482T7uM7uc4GPiz4XfFDxN8GfHGl+MvB2pf2P4k03zDaXpt4p/L8yJ4n+SVWQ5SRxypxnIwQDQB/T1RX4B/8AD0T9p3/opn/lB0v/AORq/fygD8Bf+Co3/J9HxK/7hv8A6a7SvqT/AIIZKCfjWT1H9if+39fLH/BUU/8AGc/xK/7hv/prtK8o+Bn7UfxO/ZsGt/8ACuPEv/CO/wBteR9v/wBAtrrzvJ8zy/8AXxvtx5sn3cZ3c5wKAP2o/wCCohI/YX+JmB/0DO3/AFE7WvwDr374oft6fHX4z+BNT8G+MfHA1jw3qflfa7IaRYQeZ5cqSp88UCuMPGh4YZxg8EivAaaA/qopD0pa/H/9vT9vT46/BX9rDx14M8GeOjo/hvTfsP2SyOk2M/l+ZY28r/PLAznLyOeWOM4GAAKQH6+Ark8enavlb/gqGf8AjBb4mYH/AEDO3/UUtK8r/wCCUv7UfxO/aUPxQ/4WP4m/4SL+xf7L+wf6Ba2vk+d9r83/AFESbs+VH97ONvGMnPrH/BUL/kxb4l/9wz/06WlMD8AKKKKoD9/P+CXX/Jifwz/7if8A6dLuvlf/AILnf80T/wC43/7YV8VfC39vX47fBbwJpng3wb45/sfw3pvm/ZLL+yLCfy/MleV/nlgZzl5HPLHGcDgAV9q/sMf8bKP+E2/4aO/4uL/whf2H+wf+YX9j+2faPtP/AB4+R5m/7Jb/AOs3bdny43NmbAfK3/BLv/k+n4a/9xP/ANNd3X79V4F8Lv2CvgV8FvHWmeMfBvgb+xvEem+b9lvf7Xv5/L8yJ4n+SWdkOUkccqcZyOQDX0BSAKKKKACiiigAooooAK+Vf+Co/wDyYn8Tf+4Z/wCnS0r6qr5V/wCCo/8AyYn8Tf8AuGf+nS0oA/AGv1U/4caf9Vt/8tP/AO7a/Kuv6p8UAflZ/wAOMf8Aqtn/AJan/wB20f8ADjH/AKrZ/wCWp/8AdtfavxS/b0+BXwV8dal4N8Z+Of7G8Sab5X2qy/si/n8vzIklT54oGQ5SRDwxxnB5BFcp/wAPR/2Yv+im/wDlA1T/AORqAPlX/hxj/wBVs/8ALU/+7aP+HGP/AFWz/wAtT/7tr6q/4ej/ALMX/RTf/KBqn/yNSH/gqN+zER/yU3/ygap/8jUAfK3/AA4x/wCq2f8Alqf/AHbX5/8A7UXwM/4Zs+OniX4c/wBt/wDCR/2N9m/4mf2T7L53nWsU/wDq977cebt+8c7c8ZwP6T1IMa43NuGc8g1+Av8AwVCGP25viSP+wZ/6a7SgD6q/4IY/e+Nf/cE/9v6/VSvyr/4IZfe+Nf8A3BP/AG/r9K/ij8UfDHwY8C6n4y8Y6l/Y/hvTPL+13ot5Z/L8yVIk+SJWc5eRBwpxnJwATQB1VflX/wAOMf8Aqtn/AJan/wB219Vf8PR/2Yv+im/+UDVP/kaj/h6P+zF/0U3/AMoGqf8AyNQB8q/8OMf+q2f+Wp/9219VfsM/sM/8MXf8Jt/xW3/CY/8ACS/Yf+YT9h+zfZ/tH/TeXfu+0e2NvfPHv/wt+KXhj40+BNM8ZeDdT/tnw3qXm/ZL37PLB5nlyvE/ySqrjDxuOVGcZHBBrlfjl+1F8Mf2bDog+I/iYeHP7a8/7BmwubnzvJ8vzf8AURPtx5sf3sZ3cZwcAHlH/BUX/kxP4mf9w3/06WlfgHX7UftR/tR/DD9tH4FeJvg38GvE3/CY/EnxL9m/srRPsF1Y/afs91Fdzfv7qKKFNsNvK/zuM7cDLEA/AP8Aw64/ad/6Jl/5X9L/APkmgD5Vr7//AGXP+Crf/DNnwK8M/Dj/AIVd/wAJF/Yv2r/iZ/8ACQfZfO866ln/ANV9lfbjzdv3jnbnjOB5V/w64/ad/wCiZf8Alf0v/wCSaP8Ah1x+07/0TL/yv6X/APJNAH1V/wAPzv8Aqif/AJdf/wBxUn/Dc3/Dyg/8M4/8IT/wrr/hNP8AmZf7W/tT7H9k/wBP/wCPbyIPM3/ZPL/1i7d+7nbtPwD8dP2XPif+zX/Yn/Cx/DP/AAjn9tef9g/0+1uvO8ny/N/1Er7cebH97Gd3GcHHqv8AwS4/5Ps+GX/cT/8ATXd0AfVX/DjH/qtn/lqf/dtfqiV9qfXyof8AgqH+zLn/AJKUP/BFqf8A8jUAfVIHNOr5U/4eh/sy/wDRSh/4ItT/APkaj/h6J+zL/wBFLH/gi1P/AORqAPquivn34X/t6/Av4y+OdN8HeD/HI1fxHqXm/ZLIaTfw+b5cTyv88sCoMJG55IzjAySBX0CGzQAtfAH7Un/BVn/hmr46+Jfhx/wq7/hI/wCxvsp/tP8A4SH7L53nW0U/+q+yvtx5u37xztzxnA+/6/AH/gqP/wAn2fEz/uGf+my0oAP25/26P+G0R4JH/CE/8Id/wjf23/mLfbvtP2jyP+mEWzb5Hvnd2xz5Z+y18Dv+Gk/jr4Z+HH9t/wDCOf219p/4mf2T7V5Pk2ss/wDqt6bs+Vt+8Mbs84wfKME19AfsE/FDwz8F/wBrHwN4y8ZakdH8N6aL/wC13v2eWfy/MsLiJPkiVnOXkQcKcZycAE0Afa3/AA40/wCq1/8Alqf/AHbX6pV8q/8AD0f9mL/opv8A5QNU/wDkavqqgD8Af+Cov/J8/wAS/wDuG/8AprtKb+w1+w0f20G8ageNf+EPHhv7Fz/ZX277R9o+0f8ATaLZt+z++d3bHPv/AO3p+wf8c/jR+1d458Y+DfA/9seHNR+w/Zb3+17GDzPLsLeJ/klnVxh43HIGcZHBBr6A/wCCUv7L3xN/ZtX4pf8ACxvDQ8Pf21/Zf2DGoWt153k/bPM/1Er7cebH97Gd3GcHAB8r/tP/APBKQfs3fAvxN8Rj8Uv+Eh/sb7N/xLf+Ee+y+d51zFB/rPtT7cebu+6c7ccZyPgKv35/4Kif8mJ/Es/9gz/052tfgNQB/VNXwB+1H/wSk/4aU+O3ib4j/wDC0f8AhHP7a+y/8Sz/AIR77V5Pk2sUH+t+1Juz5W77oxuxzjJ9T/4ei/sxf9FM/wDKDqn/AMjUf8PRf2Yv+imf+UHVP/kamAv7DH7DH/DFx8bf8Vt/wmP/AAkn2L/mE/Yfs32f7R/03l37vtHtjb3zw7/gqH/yYt8S/wDuGf8Ap0tKZ/w9F/Zi/wCimf8AlB1T/wCRq8B/bx/b0+BXxo/ZR8c+DfBvjn+2fEmpfYfsll/ZF/B5nl39vK/zywKgwkbnlhnGByQKAPyBr9VP+HGn/VbP/LT/APu2vyrr9/P+Hov7MX/RTP8Ayhap/wDI1MD8Wf2ovgSf2bPjn4k+HR1v/hIv7G+zf8TP7J9l87zraKf/AFe99u3zdv3jnbnjOB6r+wx+3L/wxd/wm3/FE/8ACY/8JL9h/wCYt9h+zfZ/tH/TCXfu+0e2NvfPHKft5fFLwz8Z/wBq7xx4x8G6p/bPhvUfsP2S9+zyweZ5djbxP8kqq4w8bjlRnGRwQa8BoA/VP/h+Z/1RP/y6/wD7io/4fmf9UT/8uv8A+4q/Nb4X/C/xP8Z/HWmeDvB2mf2x4k1Lzfstl9oig8zy4nlf55WVBhI3PLDOMDkgV77/AMOuv2nf+iaf+V7TP/kmiwH7/wBFFFSAUUUUAFFFFABXyr/wVH/5MT+Jv/cM/wDTpaV9VV8q/wDBUf8A5MT+Jv8A3DP/AE6WlAH4A1/VRX8q9f1UUAfgB/wVF/5Pp+Jf/cM/9NlpXytX1T/wVF/5Pp+Jf/cM/wDTZaV8rUAFFFFAH9UkfRP93/CvwF/4Kif8n1/Ev/uGf+mu0r9+o+if7v8AhX4C/wDBUT/k+z4l/wDcM/8ATXaUAfVX/BDP7/xs/wC4J/7f19U/8FRf+TFvib/3DP8A052lfK3/AAQz+/8AGz/uCf8At/X6qUAfyr0V/VRRQB8q/wDBLj/kxP4Zf9xP/wBOl3Xyr/wXO/5on/3G/wD2wr9VK/Kv/gud/wA0T/7jf/thQB8q/wDBLj/k+z4Zf9xP/wBNd3X7/V+AP/BLj/k+z4Zf9xP/ANNd3X7/AFABRX8rNfv1/wAEuv8AkxP4Z/8AcT/9Ol3QB8r/APBc7/mif/cb/wDbCvlX/glx/wAn2fDL/uJ/+mu7r6q/4Lnf80T/AO43/wC2FflXQB/VRX8q560V/VLQB/K1RX1X/wAFR/8Ak+r4mf8AcM/9NlpXypQB9Vf8Eux/xnX8Mv8AuJ/+my7r9/q/lbUuGyjMpA6g89OaRRjr1oA/qlr8Af8AgqP/AMn2fE3/ALhn/prtK/foqcj/ABp56UAfysjvQrbTnJHWv6pAeTyPzozgHkdfWgD+Vqv6pS3IUcn+VKTX8rNAH9UuKQ8A18sf8Euv+TFPhl/3E/8A06XdfK3/AAXO6fBT/uNf+2FAH1P/AMFRP+TE/iX/ANwz/wBOdrX4DV9Uf8EuP+T7Phl/3E//AE13dfv9QB/KvRiv6piuRySa/AX/AIKjD/jOj4lf9w3/ANNdpVXA+U6MUV9Wf8EuR/xnR8Nf+4l/6a7umB8p0V/VLX8rVIAoor9VP+CGv/NbP+4H/wC39MD5U/4Jdf8AJ9Xwz/7if/psu6/f+mnt0pakBaKKKQBRRRQAUUUUAFfKv/BUf/kxP4m/9wz/ANOlpX1VXyr/AMFR/wDkxP4m/wDcM/8ATpaUAfgDX9VFfyr1/VRQB+AH/BUX/k+n4l/9wz/02WlfK1ftT+1H/wAEpP8AhpP46eJfiN/wtH/hHf7Z+zf8Sz/hHvtXk+TaxQf637Um7PlbvujG7HOMnyr/AIcY/wDVbP8Ay1P/ALtoA/Kuiv1U/wCHGP8A1Wz/AMtT/wC7aP8Ahxj/ANVs/wDLU/8Au2gD9UI+if7v+FfgL/wVE/5Ps+Jf/cM/9NdpX79qNpUegx/KvwE/4Kif8n2fEv8A7hn/AKa7SgD6q/4IZ/f+Nn/cE/8Ab+v1Ur8q/wDghn9/42f9wT/2/r7/AP2ovjmP2a/gV4m+I50T/hIhov2XOmi6+y+d511FB/rNj7dvm7vunO3HGcgA9Vor8q/+H53/AFRP/wAuv/7ir9VKACvK/jl+y98Mv2kv7E/4WN4a/wCEi/sXz/sH+n3Nr5PneX5n+okTdnyo/vZxt4xk18qftSf8FWf+Gavjr4l+HH/Crv8AhI/7G+yn+0/+Eh+y+d51tFP/AKr7K+3Hm7fvHO3PGcDyr/h+d/1RP/y6/wD7ioA+1fhh+wX8Cvg1460vxl4P8D/2T4k0zzTaXp1a+n8vzInif5JZ2Q5SRxypxnIwQDXv9flX/wAPzv8Aqif/AJdf/wBxUf8AD87/AKon/wCXX/8AcVAH1T/w65/Zj/6Jn/5X9T/+Sa+Af2n/ANqD4ofsYfHTxP8ABv4OeJh4O+G/ho239laILC1vvswuLaK6m/fXUUsz7priV/nc43YGFAA9V/4fnf8AVE//AC6//uKnJ+w3/wAPJh/w0d/wmv8Awrr/AITT/mWv7K/tT7H9j/0D/j586HzN/wBk8z/Vrt37edu4gH5//HX9qH4n/tJf2J/wsjxN/wAJH/Yvn/YP9AtbXyfO8vzf9REm7PlR/ezjbxjJz5TX1Z+3V+w3/wAMYf8ACEf8Vr/wmH/CSfbv+YV9h+zfZ/s//TaXfu+0e2NvfPHynQAV9V/8PR/2nP8Aopn/AJQNM/8AkavlSigDq/if8UPEvxm8c6n4w8Y6n/bHiPUvK+1Xv2eKDzPLiSJPkiVUGEjQcAZxk5JJr7U/4JS/sufDD9pT/haP/Cx/DP8Awkf9i/2X9g/0+6tfJ877X5v+olTdnyo/vZxt4xk5+AK/VP8A4IY9fjZ/3BP/AG/oA6z9vH9g74F/BT9lLxz4y8F+B/7F8R6b9hFtejV76fyxJf28T/JLOyHKSOOVOM5HIBr8gM1/Sh+1J8Df+GkvgX4n+HH9t/8ACO/219l/4mf2T7V5Pk3UU/8Aqt6bs+Vt+8Mbs84wfgL/AIcaf9Vq/wDLU/8Au2gD5W/4ejftOf8ARTB/4INM/wDkal/4ejftOf8ARTB/4INM/wDkavlSigD9pv8AglT+1F8Tf2lP+Fo/8LG8TDxF/Yv9l/YMafa2vk+d9r8z/URJuz5Uf3s428Yyc/f6KNvSvyr/AOCGvT42f9wT/wBv6/QH9p/45j9mv4E+JfiOdE/4SIaKbXOmi6+zed511FB/rNj7dvm7vunO3HGcgA9Wr+Vev1U/4fnf9UT/APLr/wDuKl/4ca/9Vs/8tP8A+7aAPqj/AIJdf8mKfDL/ALif/p0u6+Vv+C53T4Kf9xr/ANsK+/v2XPgX/wAM2fAnwz8OP7b/AOEi/sX7T/xM/sn2XzvOupZ/9Vvfbjzdv3jnbnjOB8A/8FzunwU/7jX/ALYUAfmp8Lvih4m+DHjrTPGXg7Uho/iTTPMNpem3in8vzInif5JVZDlJHHKnGcjBANfQP/D0f9p3/opv/lA0v/5Gryr9lz4F/wDDSnx28M/Dj+2/+Ec/tr7V/wATP7J9q8nybWWf/Vb03Z8rb94Y3Z5xg/f/APw4x/6rZ/5an/3bQB8q/wDD0f8Aad/6KZ/5QNL/APkavAPih8UvE/xp8d6n4y8Zan/bPiTUvK+1Xv2eKDzPLiSJPkiVUGEjQcKM4yeSTX6U/wDDjH/qtn/lqf8A3bX5/wD7UfwM/wCGa/jp4l+HP9t/8JF/Y32b/iZfZPsvnedbRT/6ve+3Hm7fvHO3PGcAA+rP+CU37Lnwx/aU/wCFo/8ACx/DP/CR/wBi/wBl/YP9PurXyfO+1+b/AKiVN2fKj+9nG3jGTn9KPhf+wT8Cfgz460zxj4O8C/2P4k03zDaXp1e+n8vzInif5JZ2Q5SRxypxnIwQDXxZ/wAEMunxr/7gn/t/X39+1F8cx+zX8CvE3xHOif8ACRDRfsudNF19l87zrqKD/WbH27fN3fdOduOM5DYHqVfytV+qX/D8z/qif/l1/wD3FT/+HGv/AFWz/wAtP/7toQHU/sFfsFfAn40/sneBvGXjLwN/bPiTUvt32u9/te/g8zy7+4iT5Ip1QYSNBwozjJ5JNcv+3Kq/8E2B4LP7OZ/4Vz/wmf27+3QP+Jp9tNp5H2b/AI/vP8vZ9ruP9Xt3b/mzhcLH+3IP+CbSD9nI+Cj8RD4L/wCZlGqf2Z9s+1/6f/x7eTN5ez7X5f8ArG3bN3G7aPlT9ur9uQftn/8ACEY8Ff8ACH/8I39u/wCYr9u+0faPs/8A0xi2bfI987u2OWB73+wb+3n8dPjV+1h4G8HeM/HA1nw3qX277VZf2RYQeZ5djcSp88UCuMPGp4YZxg8Eiv2Br8AP+CXX/J9Xw0/7if8A6bLuv3/pMAooopAFFFFABRRRQAV8q/8ABUf/AJMT+Jv/AHDP/TpaV9VV8q/8FR/+TE/ib/3DP/TpaUAfgDX7+/8AD0T9mH/opn/lB1T/AORq/AKigD9/f+Hon7MP/RTP/KDqn/yNR/w9E/Zh/wCimf8AlB1T/wCRq/AKigD9/f8Ah6J+zD/0Uz/yg6p/8jUf8PRP2Yf+imf+UHVP/kavwCooA/f3/h6J+zD/ANFM/wDKDqn/AMjV+Qf7efxQ8MfGf9rLxx4y8Han/bHhvUvsP2S9+zyweZ5dhbxP8kqq4w8bjlRnGRkEGvn6jNAH6p/8EM/v/Gz/ALgn/t/X2r+3t8LvE/xn/ZN8deDfBumf2x4k1L7D9ksvtEUHmeXf28r/ADysqDCRueWGcYGSQK+Kv+CGX3vjX/3BP/b+v1VoA/AH/h1x+07/ANEy/wDK/pn/AMk1+/1FFAH4A/8ABUf/AJPs+Jn/AHDP/TZaV8q19Vf8FR/+T7Pib/3DP/TXaV8q0AdT8L/hf4m+M3jnTPB3g7TP7Y8R6l5v2Sy8+KDzfLieV/nlZUGEjc8sM4wMkgV9AD/glz+06QD/AMKy/PXtM/8Akml/4Jdf8n0/DL/uJ/8Apsu6/f6gD+Vtk2cHaTnkjmv36/4Jc/8AJinwz/7if/p0u6/AQ/dH+e9fv3/wS4/5MT+GX/cT/wDTpd0AfKv/AAXO/wCaJ/8Acb/9sK/Kuv1U/wCC53/NE/8AuN/+2FflXQAV9V/8OvP2nMf8ky/8r2l//JNfKlf1S0AfzCfFH4X+Jvgz461Pwd4x0z+x/Eem+ULuy8+Kfy/MiSVPniZkOUkU8MeuDyCK+1P+CUv7Ufwx/Zr/AOFo/wDCxvE3/CO/21/Zf2D/AEC6uvO8n7X5n+oifbjzY/vYzu4zg48s/wCCov8AyfR8Tfrpn/prta+VKAP6Jfhb+3n8DPjT4703wd4O8cf2z4k1LzfstkNIv4PM8uJ5X+eWBEGERjywzjA5IFfQWK/AT/glz/yfX8M/pqf/AKbLuv38oA/AI/8ABLz9pz/omX/le0v/AOSa+fvij8L/ABN8GfHWp+DvGOmf2P4j03yhd2XnxT+X5kSSp88TMhykinhj1weQRX9P1fgF/wAFRf8Ak+j4m/XTP/TXa0Aepf8ABKb9qH4Zfs2n4oj4jeJv+EcGtf2X9g/0C5uvO8n7X5n+oifbjzY/vYznjODj6q/aj/aj+GP7Z/wI8TfBv4O+JD4v+I/iX7N/ZWi/2fdWP2j7PdRXU3765iihTbDbyv8AM4ztwMsQD+LAr6q/4Je/8n0/DX/uJ/8Apsu6AD/h11+07/0TL/yvaZ/8k1+qn/D0b9mPGf8AhZnHr/YGqf8AyNX1VX8rP8NAH9Pnwu+KPhj4z+BdM8ZeDtT/ALY8N6l5v2S9+zyweZ5crxP8kqq4w8bjlRnGRkEGvin/AIKt/su/E39pL/hV3/CufDP/AAkX9jf2p9v/ANPtbXyfO+yeX/r5U3Z8qT7ucbecZGfVv+CXX/Jinwy/7iX/AKdLuvqqgD8gP2Cv2DPjn8F/2sPA3jPxl4H/ALH8OaZ9u+1Xv9r2E/l+ZYXESfJFOznLyIOFPXJwATX6/wBJiloA+UT/AMFRP2ZP+imf+UHVP/kavyH/AG8fih4X+M37Vnjnxj4O1P8Atnw5qRsvsl79nlg8zy7G3if5JVVxh0ccgZxkZBBr5+Vc80h4NAH6Af8ABKb9qP4Zfs2f8LR/4WN4m/4R3+2v7L+wf6BdXXneT9r8z/URPtx5sf3sZ3cZwce+/t5/t5/Az40/sneOvBvg7xwNY8Sal9h+y2Q0i/h8zy7+3lf55YFQYSNzywzjAySBX5BUUwCv6qK/lXr+qihgfgF/wVG/5Pr+Jf8A3DP/AE12lfK5JNfVH/BUb/k+v4mf9wz/ANNdpXytTA9//YM+J/hn4M/tYeBvGPjHUv7I8Oab9v8AtV79nln8vzLC4iT5IlZzl5EHCnGcnABNfr3/AMPRv2Yv+il/+UHU/wD5Gr8BabQB/VRRRRUgFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFAH//2bhK9z8AAAAA+NalPSB03rj7PoYA79ek/w==", imageData_fingerEmoji = "data:image/png;base64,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", imageData_zzxLogo = "data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyBpZD0iX+WbvuWxgl8xIiBkYXRhLW5hbWU9IuWbvuWxgiAxIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTAuMjQgNTEwLjI0Ij4KICA8ZGVmcz4KICAgIDxzdHlsZT4KICAgICAgLmNscy0xIHsKICAgICAgICBmaWxsOiAjZjdmOGY4OwogICAgICAgIHN0cm9rZS13aWR0aDogMHB4OwogICAgICB9CgogICAgICAuY2xzLTIgewogICAgICAgIGZpbGw6ICM2YWM2ZGM7CiAgICAgICAgc3Ryb2tlOiAjYTJkOWVkOwogICAgICAgIHN0cm9rZS1taXRlcmxpbWl0OiAxMDsKICAgICAgICBzdHJva2Utd2lkdGg6IC41cHg7CiAgICAgIH0KICAgIDwvc3R5bGU+CiAgPC9kZWZzPgogIDxyZWN0IGNsYXNzPSJjbHMtMiIgd2lkdGg9IjUxMC4yNCIgaGVpZ2h0PSI1MTAuMjQiIHJ4PSI5My4zIiByeT0iOTMuMyIvPgogIDxwYXRoIGNsYXNzPSJjbHMtMSIgZD0iTTQyNi44NCwyMzQuNDhjMi4wMSwxLjU3LDEuOTIsOC42OCwxLjkzLDEzLjg2LS4xNywxMi4wOC4zNiwyNy44OC0uMjcsMzkuODQtLjMsNi4zNC00LjU5LDYuNjEtOS44MSw2LjY2LTcuMTQuMDctMTQuNjQuMDEtMjEuODkuMDMtMy4wMiwwLTUuOTcsMC04LjY5LDAtOS40Ni4wNi0xNi4xNS0uMjItMjIuNDkuOS0yLjY5LjUxLTUuMzUsMS40LTcuNjksMy4wMy04LjQ0LDUuNC03LjY2LDE5LjI3LDEuNzYsMjIuNjksOC4xMiwzLjA1LDE2LjAzLDIuMjcsMjQuODEsMi41MiwxMi4zOS4wNCwzMS4wMy0uMDYsNDEuMDYuMDQsNC40MS4wOCw4LjgzLjEzLDguODcsNi41LjQzLDE1LjEzLjA0LDQ2LjU3LjE1LDYyLjcxLS4wOSw0Ljc1LjQsMTAuNzEtNS4xNCwxMC43Ni0xMy45OS42NS0zNi4zNiwwLTUxLjguMjItOS44Ni4wMy0xOS4yMiwwLTI5LjQyLS45Ny00NC4zMy0zLjM4LTgxLjYxLTI2LjM0LTg0LjM3LTc5LjkyLS45Mi0yOS44LS4xLTY5LjQ3LS4zNy05OC43LTEuMDYtMzUuNSw0LjU3LTY1LjMzLDMyLjAyLTg1LjAxLDMyLjczLTIyLjc5LDc0LjQ1LTE1LjkzLDExMi43OC0xNy4wNCwxMC41OS4zMywxNi40Ni0uNjgsMjMuMjMuNTgsNC4zOC44NCwyLjc0LDExLjU0LDMuMDgsMTcuMjcsMCwxMy45MSwwLDM2LjE4LDAsNTAuMjktLjA0LDcuNjguMzYsMTIuNjUtNi4zNywxMi43NS0xMC43OC40NC0yMi40LjA4LTMzLjIyLjE5LTExLjU1LjI0LTE4LjQ5LS44NS0yOC4xNSwyLjU1LTEwLjI1LDMuNDMtMTMuNDEsMTUuMTgtMy44MiwyMS45LDQuMDgsMi43Myw4LjgzLDMuNDksMTMuNiwzLjg4LDguNDEuNjEsMjIuMTYuMzIsMzIuNjYuMzksNC45NS4yMiwxNC43Mi0uODYsMTcuNDYsMi4wMmwuMDguMDlaIi8+CiAgPHJlY3QgY2xhc3M9ImNscy0xIiB4PSI3OC43OCIgeT0iMTI0LjQiIHdpZHRoPSIxNzcuMjMiIGhlaWdodD0iNTYuNjkiIHJ4PSIyNS41MSIgcnk9IjI1LjUxIi8+CiAgPHJlY3QgY2xhc3M9ImNscy0xIiB4PSIxMzAuMzIiIHk9IjE5OC4xNCIgd2lkdGg9Ijk1LjQzIiBoZWlnaHQ9IjU2LjY5IiByeD0iMjUuNTEiIHJ5PSIyNS41MSIvPgogIDxyZWN0IGNsYXNzPSJjbHMtMSIgeD0iMTAwLjkyIiB5PSIyNzEuODgiIHdpZHRoPSI5NS40MyIgaGVpZ2h0PSI1Ni42OSIgcng9IjI1LjUxIiByeT0iMjUuNTEiLz4KICA8cmVjdCBjbGFzcz0iY2xzLTEiIHg9Ijc4Ljc4IiB5PSIzNDQuODMiIHdpZHRoPSIxNzcuMjMiIGhlaWdodD0iNTYuNjkiIHJ4PSIyNS41MSIgcnk9IjI1LjUxIi8+Cjwvc3ZnPg==";
  function checkRightAnswer(obj) {
    if (!obj || !obj.data || !Array.isArray(obj.data.paperSubjectList)) return !1;
    for (const subject of obj.data.paperSubjectList) {
      if ("rightAnswer" in subject) return !0;
      if (subject.childrenList) for (const child of subject.childrenList) if ("rightAnswer" in child) return !0;
    }
    return !1;
  }
  async function fetchOriginalJson(id, needData = !0) {
    try {
      console.log("正在发请求");
      const token = settings.token, response = await fetch(`https://app.zaizhexue.top/originalJson?id=${id}&need_data=${needData}&token=${token}`);
      if (!response.ok) throw new Error(`Error: ${response.statusText}`);
      return await response.json();
    } catch (error) {
      return console.error("Failed to fetch original JSON:", error), null;
    }
  }
  function displayNotification(heading, messages, error) {
    let stack = document.getElementById("ze-notifications");
    stack || (stack = document.createElement("div"), stack.id = "ze-notifications", 
    document.body.append(stack));
    const notification = document.createElement("section");
    notification.className = error ? "ze-notification ze-notification-error" : "ze-notification", 
    notification.setAttribute("role", error ? "alert" : "status");
    const mark = document.createElement("span");
    mark.className = "ze-notification-mark", mark.setAttribute("aria-hidden", "true"), 
    mark.textContent = error ? "!" : "✓";
    const content = document.createElement("div"), title = document.createElement("strong");
    title.textContent = heading, content.append(title);
    for (const message of messages) {
      if (!message) continue;
      const line = document.createElement("p");
      line.textContent = message, content.append(line);
    }
    notification.append(mark, content), stack.append(notification), setTimeout((() => {
      notification.remove(), stack.childElementCount || stack.remove();
    }), 3e3);
  }
  function displaySuccessNotification(heading, prompt) {
    displayNotification(heading, [ prompt ], !1);
  }
  function displayErrorNotification(heading, details) {
    displayNotification(heading, details, !0);
  }
  /**
 * @license lucide v1.49.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
  const defaultAttributes = {
    xmlns: "http://www.w3.org/2000/svg",
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 2,
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  }, createSVGElement = ([tag, attrs, children]) => {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
    return Object.keys(attrs).forEach((name => {
      element.setAttribute(name, String(attrs[name]));
    })), children?.length && children.forEach((child => {
      const childElement = createSVGElement(child);
      element.appendChild(childElement);
    })), element;
  }, DEFAULT_ATTRS = {
    width: 20,
    height: 20,
    "stroke-width": 2,
    "aria-hidden": "true"
  };
  function createIcon(iconNode, attrs = {}) {
    return ((iconNode, customAttrs = {}) => {
      const attrs = {
        ...defaultAttributes,
        ...customAttrs
      };
      return createSVGElement([ "svg", attrs, iconNode ]);
    })(iconNode, {
      ...DEFAULT_ATTRS,
      ...attrs
    });
  }
  const icons = {
    home: [ [ "path", {
      d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"
    } ], [ "path", {
      d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
    } ] ],
    settings: [ [ "path", {
      d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"
    } ], [ "circle", {
      cx: "12",
      cy: "12",
      r: "3"
    } ] ],
    links: [ [ "path", {
      d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
    } ], [ "path", {
      d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
    } ] ],
    pencil: [ [ "path", {
      d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"
    } ], [ "path", {
      d: "m15 5 4 4"
    } ] ]
  };
  function copyText(element) {
    const range = document.createRange();
    range.selectNodeContents(element), window.getSelection().removeAllRanges(), window.getSelection().addRange(range);
    try {
      document.execCommand("copy"), displaySuccessNotification("复制成功");
    } catch (err) {
      displayErrorNotification("复制失败", []);
    }
    window.getSelection().removeAllRanges();
  }
  const titleSelector = ".question_title, .questiono-header h6, h6";
  function questionElements(question, selector) {
    const containerSelector = question.matches("li") ? ".questiono-item, .questiono-main, .question_content, li" : ".questiono-item, .questiono-main, .question_content", inAnswerCard = Boolean(question.closest(".question_content"));
    return [ ...question.querySelectorAll(selector) ].filter((element => {
      let owner = element.parentElement?.closest(containerSelector);
      for (;owner && owner !== question && question.contains(owner) && !owner.hasAttribute("data-subject-id") && !owner.hasAttribute("data-question-id"); ) {
        const cardArea = inAnswerCard && owner.matches(".question_content") && !owner.querySelector(titleSelector), examArea = owner.matches(".questiono-main") && !owner.querySelector(":scope > .pb15 > .processing_img") && !owner.querySelector(":scope > .questiono-header h6, :scope > .question_title, :scope > h6");
        if (!cardArea && !examArea) break;
        owner = owner.parentElement?.closest(containerSelector);
      }
      return !owner || owner === question || !question.contains(owner);
    }));
  }
  function contentKey(element, stripOptionLabel = !1) {
    element.querySelector(".modified") && (element = element.cloneNode(!0)).querySelectorAll(".modified").forEach((node => node.remove()));
    const text = element.textContent.replace(/[\s\u200b]+/g, ""), content = stripOptionLabel ? text.replace(/^[A-Z][.．、)]/, "") : text, images = [ ...element.querySelectorAll("img") ].map((image => image.getAttribute("data-src") || image.getAttribute("src") || ""));
    return content || images.some(Boolean) ? JSON.stringify([ content, images ]) : "";
  }
  function htmlContentKey(html) {
    const template = document.createElement("template");
    return template.innerHTML = String(html ?? ""), contentKey(template.content);
  }
  function pageOptions(question) {
    return questionElements(question, ".common_test_option, .radio_content").map((option => {
      const content = option.querySelector(".processing_img");
      return contentKey(content || option, !content);
    }));
  }
  function subjectOptions(subject) {
    return Array.isArray(subject.subjectOptions) ? subject.subjectOptions.filter((option => 0 === Number(option?.delFlag ?? 0))).map((option => htmlContentKey(option?.optionContent))) : [];
  }
  function optionKey(options) {
    return options.length && options.every(Boolean) ? JSON.stringify(options) : "";
  }
  function questionIdentity(question) {
    if (!question) return null;
    const [title] = questionElements(question, titleSelector), stem = title?.querySelector(":scope > .processing_img") ?? title ?? (question.matches(".questiono-main") ? question.querySelector(":scope > .pb15 > .processing_img") : null);
    return {
      id: question.getAttribute("data-subject-id") || question.getAttribute("data-question-id") || "",
      title: stem ? contentKey(stem) : "",
      options: optionKey(pageOptions(question))
    };
  }
  function createSubjectMatcher(subjects) {
    const records = subjects.filter(Boolean).map((subject => ({
      subject: subject,
      id: String(subject.id ?? ""),
      title: htmlContentKey(subject.subjectName),
      options: optionKey(subjectOptions(subject))
    })));
    return question => {
      const identity = questionIdentity(question);
      if (!identity) return;
      const byId = identity.id ? records.filter((record => record.id === identity.id)) : [], candidates = byId.length ? byId : records.filter((record => identity.title && record.title === identity.title && (!identity.id || !record.id)));
      if (candidates.length > 1 && (!identity.options || candidates.some((record => !record.options)))) return;
      const matches = candidates.filter((record => !identity.options || !record.options || identity.options === record.options));
      return 1 === matches.length ? matches[0].subject : void 0;
    };
  }
  const judgementLabels = new Map([ [ "正确", "YES" ], [ "错误", "NO" ] ]);
  function parseBlankAnswers(rawAnswer) {
    if ("string" != typeof rawAnswer) return null;
    try {
      const json = rawAnswer.replace(/"(?:\\.|[^"\\])*"|\|/g, (token => "|" === token ? "," : token)), groups = JSON.parse(json);
      return Array.isArray(groups) ? groups.map((group => (Array.isArray(group) ? group : [ group ]).filter((value => "string" == typeof value || Number.isFinite(value))).map((value => String(value).trim())).filter(Boolean))) : null;
    } catch {
      return null;
    }
  }
  function fillCardBlanks(boxes, answers, isCurrent) {
    if (boxes.length !== answers.length) return !1;
    const fields = boxes.map((box => box.querySelectorAll('input:not([type]), input[type="text"], textarea')));
    if (fields.some((group => 1 !== group.length))) return !1;
    let filled = !1;
    for (const [index, [field]] of fields.entries()) {
      if (!isCurrent()) break;
      const answer = answers[index][0];
      if (!answer || "" !== field.value || field.matches(":disabled") || field.readOnly || field.maxLength >= 0 && answer.length > field.maxLength) continue;
      field.value = answer, filled = !0;
      const Event = field.ownerDocument.defaultView.Event;
      field.dispatchEvent(new Event("input", {
        bubbles: !0
      })), isCurrent() && field.dispatchEvent(new Event("change", {
        bubbles: !0
      }));
    }
    return filled;
  }
  async function fillCardChoices(question, rawAnswer, isCurrent) {
    const cardOptions = questionElements(question, ".radio_content"), options = (cardOptions.length ? cardOptions : questionElements(question, ".common_test_option")).map((option => option.querySelectorAll('input[type="radio"], input[type="checkbox"]')));
    if (!options.length || options.some((group => 1 !== group.length))) return !1;
    const controls = options.map((([control]) => control)), type = controls[0].type;
    if (controls.some((control => control.type !== type || control.checked))) return !1;
    const values = controls.map((control => {
      const value = control.getAttribute("value")?.trim().toUpperCase();
      return judgementLabels.get(value) ?? value;
    })), hasLetterValues = values.some((value => /^[A-Z]$/.test(value ?? ""))), answers = [ ...new Set(String(rawAnswer).split(",").map((answer => {
      const value = answer.trim().toUpperCase();
      return judgementLabels.get(value) ?? value;
    }))) ];
    if ("radio" === type && 1 !== answers.length) return !1;
    const selected = answers.map((answer => {
      if (!/^(?:[A-Z]|YES|NO)$/.test(answer)) return;
      const matches = controls.filter(((_, index) => values[index] === answer));
      if (matches.length) return 1 === matches.length ? matches[0] : void 0;
      if (("YES" === answer || "NO" === answer) && "radio" === type && 2 === controls.length) {
        if (hasLetterValues || values.includes("YES") || values.includes("NO")) return;
        return controls["YES" === answer ? 0 : 1];
      }
      return 1 !== answer.length || hasLetterValues ? void 0 : controls[answer.charCodeAt(0) - 65];
    }));
    if (selected.some((control => !control || control.matches(":disabled")))) return !1;
    let filled = !1;
    for (const control of selected) {
      if (!isCurrent() || !control.isConnected || controls.some((input => input.checked && !selected.includes(input)))) break;
      control.checked || control.matches(":disabled") || (control.click(), await new Promise((resolve => setTimeout(resolve, 0))), 
      filled ||= control.checked);
    }
    return filled;
  }
  function wait(ms, signal) {
    return new Promise((resolve => {
      if (signal?.aborted) return resolve();
      const timeout = setTimeout(finish, ms);
      function finish() {
        clearTimeout(timeout), signal?.removeEventListener("abort", finish), resolve();
      }
      signal?.addEventListener("abort", finish, {
        once: !0
      });
    }));
  }
  function waitBetweenQuestions(interval, signal) {
    return wait(Math.min(2147483647, Math.max(180, interval())), signal);
  }
  function cardItems() {
    return [ ...document.querySelectorAll(".index_box li") ].filter((item => /^\d+$/.test(item.textContent.trim())));
  }
  function currentQuestion() {
    const number = document.querySelector(".index_box li.show_select")?.textContent.trim(), question = document.querySelector(".question_content"), identity = questionIdentity(question);
    if (!number || !identity?.title && !identity?.id) return null;
    const control = question.querySelector("input, textarea, [contenteditable]");
    return {
      number: number,
      question: question,
      identity: JSON.stringify(identity),
      control: control
    };
  }
  function sameContent(first, second) {
    return first.question === second?.question && first.identity === second.identity && first.control === second.control;
  }
  async function waitForQuestion(number, previous, isActive) {
    const deadline = Date.now() + 5e3;
    let ready;
    for (;isActive() && Date.now() < deadline; ) {
      const current = currentQuestion();
      if (current?.number !== number || sameContent(previous, current)) ready = void 0; else {
        if (ready && sameContent(ready, current)) return current;
        ready = current;
      }
      await wait(80);
    }
    return null;
  }
  async function nextControl(isActive) {
    const deadline = Date.now() + 5e3;
    for (;isActive() && Date.now() < deadline; ) {
      const button = [ ...document.querySelectorAll('.question_btn button[type="button"]') ].find((element => "下一题" === element.textContent.trim()));
      if (!button || !button.matches(':disabled, [aria-disabled="true"]') && !1 !== button.checkVisibility?.()) return button;
      await wait(80);
    }
    return null;
  }
  const linkIcons = {
    site: {
      type: "img",
      src: imageData_zzxLogo
    },
    github: {
      type: "svg",
      html: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>'
    },
    ocs: {
      type: "img",
      src: "data:image/png;base64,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"
    },
    tiku: {
      type: "img",
      src: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAARGVYSWZNTQAqAAAACAABh2kABAAAAAEAAAAaAAAAAAADoAEAAwAAAAEAAQAAoAIABAAAAAEAAAAgoAMABAAAAAEAAAAgAAAAAKyGYvMAAAF/SURBVFgJY2RAAreON52Xe7/SAEmI6sxbItlz9cyyUmAGM8IYP7Zp/4ex6UFzeF0F2w0m6G05zIMgRzCBgh0mQG/64JU9OYwD5XuYZ5lgjIGiRx3Agi3o/zmewSaMVYxpvwlcnJA+ZLUwTVSLAkKWwyxEp6niAHItBzkGaxRgCyp0l1OLj9UB6Iaj+5CaDiToAHTLQY4DicEc8d9wHrp7wXyYPFZJJEGK0wDjh0tIxiGYYIeLuDH8Z2IHYwZGZoQkEotgCIB8gi0UkMzAyfyn2waXA1W12EKFoANAJmDTCDP5v4AejEkWjdcB2HyOzzHkuACnA7BZTqoFjEecEVr+/UGwkVg4HYCkBi8TlAixRQOxIYW3PfDPagcDA7sI3AG4DCU2tLDpxxsCTMc84JbTioHVAcT6COQobL4ixbEUF0SUOoIqDqDEEXgTISlBSa5aqoXA0HUAqK9Grusp1XdSbprzgHfNBrxzCk+EoI7iSbmJuZQGKyH9oGCH9YxBagGXf20Z0/+CjgAAAABJRU5ErkJggg=="
    }
  };
  function createLinkIcon(key) {
    const icon = linkIcons[key];
    if (!icon) return document.createElement("span");
    if ("img" === icon.type) {
      const img = document.createElement("img");
      return img.className = "ze-link-icon", img.src = icon.src, img.alt = "", img;
    }
    const wrap = document.createElement("span");
    wrap.innerHTML = icon.html;
    const svg = wrap.firstElementChild;
    return svg.classList.add("ze-link-icon"), svg;
  }
  const answerNoteSelector = ".ze-answer-note, .ze-blank-answer-summary, .ze-tiku-credit.modified", wholePaperRoute = /\/(?:exam|homework)\/do\/([^/]+)\/?$/, paperBlankInput = '.el-input > input.el-input__inner:is([type="text"], :not([type]))';
  let matchCurrentQuestion, navigationTimer, autoAnswerRun, answerRender = 0;
  function selectedCardNumber() {
    return document.querySelector(".index_box .show_select")?.textContent.trim();
  }
  function currentWholePaperId() {
    return wholePaperRoute.exec(window.location.pathname)?.[1];
  }
  function wholePaperQuestions() {
    return [ ...document.querySelectorAll(".questiono-item") ].filter((question => !question.parentElement?.closest(".questiono-item") && !1 !== question.checkVisibility?.()));
  }
  function removeAnswerNotes(scope = document) {
    scope.querySelectorAll(answerNoteSelector).forEach((note => note.remove()));
  }
  function appendTikuCredit(target, standalone = !1) {
    target && !target.querySelector(":scope > .ze-tiku-credit, .ze-tiku-credit") && target.appendChild(function({standalone: standalone = !1} = {}) {
      const credit = document.createElement("div");
      credit.className = "ze-tiku-credit", standalone && credit.classList.add("modified");
      const brand = document.createElement("a");
      brand.className = "ze-tiku-credit-brand", brand.href = "https://tiku.zerror.cc", 
      brand.target = "_blank", brand.rel = "noopener noreferrer";
      const icon = createLinkIcon("tiku");
      return icon.classList.add("ze-tiku-credit-icon"), icon.alt = "ZError题库", brand.append(icon, document.createTextNode("ZError题库")), 
      credit.append(document.createTextNode("答案由 "), brand, document.createTextNode("提供")), 
      credit;
    }({
      standalone: standalone
    }));
  }
  function* matchedQuestions(question, subject, fallbackSelector) {
    if (subject) {
      yield [ question, subject ];
      for (const [childElement, child] of function(question, subject, fallbackSelector) {
        if (!Array.isArray(subject.childrenList) || !subject.childrenList.length) return [];
        const directChildren = [ ...question.querySelectorAll(".questiono-main") ].filter((child => {
          const parentQuestion = child.parentElement?.closest(".questiono-main");
          return !parentQuestion || parentQuestion === question || !question.contains(parentQuestion);
        })), subquestions = directChildren.length || !fallbackSelector ? directChildren : [ ...question.querySelectorAll(fallbackSelector) ], matchChild = createSubjectMatcher(subject.childrenList);
        return subquestions.map((element => [ element, matchChild(element) ])).filter((([, child]) => child));
      }(question, subject, fallbackSelector)) yield* matchedQuestions(childElement, child, fallbackSelector);
    }
  }
  async function displayRightAnswers() {
    const mode = runtime.answerMode, page = window.location.href, run = autoAnswerRun, isAutoRun = () => autoAnswerRun === run && run?.page === window.location.href;
    if (!mode || "fill" === mode && !isAutoRun()) return;
    const card = hasAnswerCard(), questions = card ? [] : wholePaperQuestions(), routePaperId = card ? void 0 : currentWholePaperId();
    if (!settings.token) return displayErrorNotification("请先登录", [ "登录后可使用答案功能" ]), 
    void setAnswerMode(null);
    let originalJsonCopy = null;
    try {
      originalJsonCopy = JSON.parse(localStorage.getItem("originalJsonCopy"));
    } catch (e) {
      originalJsonCopy = null;
    }
    const titleElement = document.querySelector(routePaperId ? ".common_look_title h6" : "div.top_title p") ?? document.querySelector("h6");
    if (!titleElement) return console.error("无法获取试卷标题"), displayErrorNotification("无法获取试卷标题", [ "请进入试卷页面再进行答题" ]), 
    void setAnswerMode(null);
    const title = titleElement.textContent.trim(), cachedPaper = originalJsonCopy?.data;
    "string" != typeof cachedPaper?.paperName || cachedPaper.paperName.trim() !== title || routePaperId && String(cachedPaper.id) !== routePaperId || (runtime.paperData = originalJsonCopy, 
    runtime.cachedPaperSubjectList = cachedPaper.paperSubjectList);
    const paperId = routePaperId ?? runtime.paperData?.data?.id;
    if (null == paperId) return console.error("Invalid originalJson structure or missing id"), 
    displayErrorNotification("无法获取试卷ID", [ "不用担心，这可能是因为你刷新了页面，退出后重新进入答题即可" ]), void ("fill" === mode && setAnswerMode(null));
    if (routePaperId && String(runtime.paperData?.data?.id) !== routePaperId || !checkRightAnswer(runtime.paperData)) {
      const fetchedJson = await fetchOriginalJson(paperId);
      if (runtime.answerMode !== mode || window.location.href !== page || "fill" === mode && !isAutoRun()) return;
      if (!checkRightAnswer(fetchedJson) || routePaperId && String(fetchedJson.data.id) !== routePaperId) return displayErrorNotification("很抱歉", [ "暂时没有答案" ]), 
      void ("fill" === mode && setAnswerMode(null));
      runtime.paperData = fetchedJson, runtime.cachedPaperSubjectList = fetchedJson.data.paperSubjectList, 
      localStorage.setItem("originalJsonCopy", JSON.stringify(runtime.paperData));
    }
    const subjects = routePaperId ? runtime.paperData.data.paperSubjectList : runtime.cachedPaperSubjectList;
    if (!Array.isArray(subjects)) return displayErrorNotification("无法获取题目数据", [ "退出后重新进入答题即可" ]), 
    void ("fill" === mode && setAnswerMode(null));
    const matchSubject = createSubjectMatcher(subjects);
    if ("fill" !== mode) if (questions.length > 0) {
      const matches = questions.map((question => [ question, matchSubject(question) ])).filter((([, subject]) => subject));
      if (!matches.length) return void displayErrorNotification("未匹配到题目", [ "页面题目与试卷数据无法对应" ]);
      removeAnswerNotes();
      for (const [question, subject] of matches) renderMatchedAnswers(question, subject, (() => question.isConnected));
    } else {
      matchCurrentQuestion = matchSubject;
      const indexbox = document.querySelector(".index_box");
      if (!indexbox) return void displayErrorNotification("未在页面上找到题目", [ "请在答题页面中尝试显示答案" ]);
      Array.from(indexbox.querySelectorAll("li")).find((li => li.classList.contains("show_select"))) && showAnswerForQuestion(matchCurrentQuestion(document.querySelector(".question_content"))), 
      bindCardNavigation(indexbox);
    } else {
      card && bindCardNavigation(document.querySelector(".index_box"));
      const childFallback = card ? "li" : void 0, fillQuestion = async (question, isCurrent) => {
        const subject = matchSubject(question), applied = await async function(question, subject, isCurrent, childFallback) {
          let filled = !1;
          for (const [element, record] of matchedQuestions(question, subject, childFallback)) {
            const isCurrentElement = () => element.isConnected && !1 !== element.checkVisibility?.() && isCurrent();
            if (!record.rightAnswer || !isCurrentElement()) continue;
            let applied;
            if (7 === Number(record.subjectType)) {
              const answers = parseBlankAnswers(record.rightAnswer);
              applied = answers && fillCardBlanks(blankAnswerBoxes(element), answers, isCurrentElement);
            } else applied = await fillCardChoices(element, record.rightAnswer, isCurrentElement);
            applied && (filled = !0);
          }
          return filled;
        }(question, subject, isCurrent, childFallback);
        return isCurrent() && (removeAnswerNotes(question), renderMatchedAnswers(question, subject, isCurrent, childFallback)), 
        applied;
      }, runOptions = {
        isActive: isAutoRun,
        interval: () => 1e3 * settings.autoAnswerInterval,
        signal: run.controller.signal,
        onProgress(processed, total) {
          run.progress = {
            processed: processed,
            total: total
          }, syncAnswerButtons();
        }
      }, {filled: filled, skipped: skipped, blockedAt: blockedAt} = await (card ? async function(fillQuestion, {isActive: isActive, interval: interval, signal: signal, onProgress: onProgress}) {
        const numbers = cardItems().map((item => item.textContent.trim()));
        let current = currentQuestion(), filled = 0, skipped = 0;
        if (!current || !numbers.includes(current.number) || new Set(numbers).size !== numbers.length) return {
          filled: filled,
          skipped: skipped,
          blockedAt: numbers[0] ?? "?"
        };
        onProgress(0, numbers.length);
        for (const [index, number] of numbers.entries()) {
          if (!isActive()) break;
          if (current.number !== number) {
            const next = index > 0 && current.number === numbers[index - 1] ? await nextControl(isActive) : void 0;
            if (!isActive()) break;
            if (null === next || currentQuestion()?.number !== current.number) return {
              filled: filled,
              skipped: skipped,
              blockedAt: number
            };
            const target = next ?? cardItems().find((item => item.textContent.trim() === number));
            if (!target) return {
              filled: filled,
              skipped: skipped,
              blockedAt: number
            };
            if (target.click(), current = await waitForQuestion(number, current, isActive), 
            !current) return {
              filled: filled,
              skipped: skipped,
              blockedAt: number
            };
          }
          const expected = current, isCurrent = () => {
            const live = currentQuestion();
            return isActive() && live?.number === expected.number && sameContent(expected, live);
          };
          await fillQuestion(current.question, isCurrent) ? filled++ : skipped++, isActive() && onProgress(filled + skipped, numbers.length), 
          index < numbers.length - 1 && isActive() && await waitBetweenQuestions(interval, signal);
        }
        return {
          filled: filled,
          skipped: skipped
        };
      }(fillQuestion, runOptions) : async function(questions, fillQuestion, {isActive: isActive, interval: interval, signal: signal, onProgress: onProgress}) {
        const identities = questions.map((question => JSON.stringify(questionIdentity(question))));
        let filled = 0, skipped = 0;
        onProgress(0, questions.length);
        for (const [index, question] of questions.entries()) {
          if (!isActive()) break;
          const isCurrent = () => isActive() && question.isConnected && !1 !== question.checkVisibility?.() && JSON.stringify(questionIdentity(question)) === identities[index];
          let applied = !1;
          if (isCurrent()) {
            const reducedMotion = question.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
            question.scrollIntoView?.({
              behavior: reducedMotion ? "instant" : "smooth",
              block: "start",
              inline: "nearest"
            }), applied = await fillQuestion(question, isCurrent);
          }
          applied ? filled++ : skipped++, isActive() && onProgress(filled + skipped, questions.length), 
          index < questions.length - 1 && isActive() && await waitBetweenQuestions(interval, signal);
        }
        return {
          filled: filled,
          skipped: skipped
        };
      }(questions, fillQuestion, runOptions));
      if (!isAutoRun()) return;
      if (!blockedAt && (await (run.pencilAnimations?.[0].finished.catch((() => {}))), 
      !isAutoRun())) return;
      setAnswerMode(null);
      const result = `已填写 ${filled} 题，跳过 ${skipped} 题`;
      blockedAt ? displayErrorNotification("自动答题已停止", [ `无法切换到第 ${blockedAt} 题`, result ]) : displaySuccessNotification(card ? "答题卡处理完成" : "试卷处理完成", result);
    }
  }
  function bindCardNavigation(card) {
    if (!card) return;
    const buttons = [ ...document.querySelectorAll("button") ];
    [ ...card.querySelectorAll("li"), buttons.find((button => "上一题" === button.textContent.trim())), buttons.find((button => "下一题" === button.textContent.trim())) ].filter(Boolean).forEach((element => {
      runtime.boundAnswerNavElements.has(element) || (runtime.boundAnswerNavElements.add(element), 
      element.addEventListener("click", scheduleAnswerForCurrentQuestion, {
        capture: !0
      }));
    }));
  }
  function scheduleAnswerForCurrentQuestion() {
    clearTimeout(navigationTimer);
    const previousQuestion = document.querySelector(".question_content");
    if ("show" !== runtime.answerMode) return void (previousQuestion && removeAnswerNotes(previousQuestion));
    const previousIdentity = JSON.stringify(questionIdentity(previousQuestion)), previousNumber = selectedCardNumber(), startedAt = Date.now(), tick = () => {
      if ("show" !== runtime.answerMode) return;
      const question = document.querySelector(".question_content");
      if (question === previousQuestion && JSON.stringify(questionIdentity(question)) === previousIdentity) {
        if (Date.now() - startedAt < 2e3) return void (navigationTimer = setTimeout(tick, 80));
        if (selectedCardNumber() !== previousNumber) return;
      }
      showAnswerForQuestion(matchCurrentQuestion?.(question));
    };
    navigationTimer = setTimeout(tick, 80);
  }
  function createAnswerNote(heading, detail) {
    const note = document.createElement("div");
    note.className = "modified ze-answer-note";
    const header = document.createElement("div");
    header.className = "ze-answer-note-header";
    const title = document.createElement("strong");
    if (title.textContent = heading, header.append(title), detail) {
      const caption = document.createElement("span");
      caption.textContent = detail, header.append(caption);
    }
    return note.append(header), note;
  }
  function renderAnswerNote(question, rawAnswer) {
    const note = createAnswerNote("正确答案");
    note.classList.add("answer-display");
    const content = document.createElement("div"), answer = rawAnswer.trim();
    if (/^(?:[a-z](?:\s*,\s*[a-z])*|yes|no|正确|错误)$/i.test(answer)) {
      content.className = "ze-answer-note-values";
      const choices = new Set(answer.toUpperCase().split(",").map((value => value.trim())));
      for (const choice of choices) {
        const chip = document.createElement("span");
        chip.className = "ze-answer-note-chip", chip.textContent = "YES" === choice ? "正确" : "NO" === choice ? "错误" : choice, 
        content.append(chip);
      }
    } else content.className = "ze-answer-note-content", /<[^>]*>/.test(answer) ? content.innerHTML = answer : content.textContent = rawAnswer;
    note.append(content), appendTikuCredit(note), question.append(note);
  }
  function renderBlankHints(question, boxes, answers) {
    const summary = boxes.length === answers.length ? null : document.createElement("div");
    if (summary) {
      summary.className = "answer-display modified ze-blank-answer-summary";
      const title = document.createElement("strong");
      title.textContent = "正确答案", summary.append(title);
    }
    answers.forEach(((alternatives, index) => {
      if (!alternatives.length) return;
      const line = createAnswerNote(`第 ${index + 1} 问`, alternatives.length > 1 ? "任选一个" : ""), choices = document.createElement("div");
      choices.className = "ze-answer-note-values";
      for (const answer of alternatives) {
        const suggestion = document.createElement("button");
        suggestion.type = "button", suggestion.className = "answer ze-answer-note-chip", 
        suggestion.textContent = answer, suggestion.setAttribute("aria-label", `复制答案 ${answer}`), 
        suggestion.addEventListener("click", (() => copyText(suggestion))), choices.append(suggestion);
      }
      line.append(choices);
      const box = boxes[index];
      summary ? summary.append(line) : box.matches(".el-input") ? box.after(line) : box.append(line);
    })), summary ? (appendTikuCredit(summary), question.append(summary)) : appendTikuCredit(question, !0);
  }
  function blankAnswerBoxes(question) {
    const cardBoxes = questionElements(question, ".blanks_box");
    return cardBoxes.length || !question.matches(".questiono-item, .questiono-main") ? cardBoxes : questionElements(question, paperBlankInput).map((input => input.parentElement));
  }
  function renderMatchedAnswers(question, subject, isCurrent, childFallback) {
    for (const [element, record] of matchedQuestions(question, subject, childFallback)) if (element.isConnected && record.rightAnswer && isCurrent()) if (7 === Number(record.subjectType)) {
      const answers = parseBlankAnswers(record.rightAnswer);
      answers && renderBlankHints(element, blankAnswerBoxes(element), answers);
    } else {
      const [area] = record.childrenList?.length ? [] : questionElements(element, ".questiono-main");
      renderAnswerNote(area || element, record.rightAnswer);
    }
  }
  function showAnswerForQuestion(subject) {
    const render = ++answerRender;
    removeAnswerNotes();
    const question = document.querySelector(".question_content");
    if (!subject || !question) return;
    const number = selectedCardNumber(), page = window.location.href, identity = JSON.stringify(questionIdentity(question)), isCurrent = () => "show" === runtime.answerMode && render === answerRender && question.isConnected && window.location.href === page && selectedCardNumber() === number && JSON.stringify(questionIdentity(question)) === identity;
    setTimeout((() => renderMatchedAnswers(question, subject, isCurrent, "li")), 200);
  }
  function syncAnswerButtons() {
    const showButton = document.querySelector(".showAnswerButton");
    if (showButton) {
      const showing = "show" === runtime.answerMode, label = showing ? "隐藏答案" : "显示答案";
      showButton.textContent !== label && (showButton.textContent = label), showButton.setAttribute("aria-pressed", String(showing));
    }
    const autoButton = document.querySelector(".autoAnswerButton");
    if (!autoButton) return;
    const active = "fill" === runtime.answerMode;
    if (autoButton.setAttribute("aria-pressed", String(active)), !active) return autoButton.textContent = "自动答题", 
    autoButton.removeAttribute("aria-label"), autoButton.removeAttribute("aria-describedby"), 
    void autoButton.style.removeProperty("--ze-answer-progress");
    let counter = autoButton.querySelector(".ze-auto-answer-count");
    counter || (autoButton.innerHTML = '<span class="ze-auto-answer-pencil-wrap" aria-hidden="true">\n                <span class="ze-auto-answer-pencil-mark"></span>\n            </span>\n            <span>停止自动答题</span><span class="ze-auto-answer-count" id="ze-auto-answer-count" hidden></span>', 
    autoButton.querySelector(".ze-auto-answer-pencil-wrap").prepend(createIcon(icons.pencil, {
      class: "ze-auto-answer-pencil",
      width: 16,
      height: 16,
      "stroke-width": 1.6,
      focusable: "false"
    })), autoButton.setAttribute("aria-label", "停止自动答题"), counter = autoButton.querySelector(".ze-auto-answer-count"));
    const run = autoAnswerRun, progress = run?.progress;
    if (progress) {
      const {processed: processed, total: total} = progress, label = `${processed} / ${total} 题`;
      if (counter.textContent === label) return;
      counter.hidden = !1, counter.textContent = label, autoButton.setAttribute("aria-describedby", counter.id), 
      autoButton.style.setProperty("--ze-answer-progress", processed / total);
      const pencil = autoButton.querySelector(".ze-auto-answer-pencil");
      if (!processed || !pencil.animate || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
      run.pencilAnimations?.forEach((animation => animation.cancel()));
      const mark = autoButton.querySelector(".ze-auto-answer-pencil-mark"), timing = {
        duration: 620,
        easing: "ease-out"
      };
      run.pencilAnimations = [ pencil.animate([ {
        transform: "translate(-1px, -2px) rotate(-12deg)"
      }, {
        transform: "translate(0, 1px) rotate(4deg)",
        offset: .28
      }, {
        transform: "translate(3px, 0) rotate(-5deg)",
        offset: .72
      }, {
        transform: "none"
      } ], timing), mark.animate([ {
        transform: "scaleX(0.08) rotate(-5deg)",
        opacity: .35
      }, {
        transform: "scaleX(0.08) rotate(-5deg)",
        offset: .28
      }, {
        transform: "scaleX(1) rotate(-5deg)",
        opacity: 1,
        offset: .72
      }, {
        transform: "scaleX(0.36) rotate(-5deg)",
        opacity: .65
      } ], timing) ];
    }
  }
  function setAnswerMode(mode) {
    clearTimeout(navigationTimer), answerRender++, autoAnswerRun?.controller.abort(), 
    autoAnswerRun?.pencilAnimations?.forEach((animation => animation.cancel())), runtime.answerMode = mode, 
    autoAnswerRun = "fill" === mode ? {
      page: window.location.href,
      controller: new AbortController
    } : void 0, syncAnswerButtons();
  }
  async function toggleAnswers(mode = "show") {
    if ("fill" === mode && "fill" !== runtime.answerMode && !canAutoAnswer()) return;
    const nextMode = runtime.answerMode === mode ? null : mode;
    setAnswerMode(nextMode), "show" === nextMode ? document.querySelectorAll(answerNoteSelector).forEach((element => {
      element.style.display = "";
    })) : document.querySelectorAll(answerNoteSelector).forEach((element => {
      element.style.display = "none";
    })), nextMode && await displayRightAnswers();
  }
  function hasQuestionPage() {
    return [ ...document.querySelectorAll(".questiono-item, .question_content, .index_box") ].some((question => !1 !== question.checkVisibility?.()));
  }
  function hasAnswerCard() {
    const question = document.querySelector(".question_content");
    return Boolean(question && !1 !== question.checkVisibility?.() && document.querySelector(".index_box"));
  }
  function canAutoAnswer() {
    return hasAnswerCard() || Boolean(currentWholePaperId()) && wholePaperQuestions().some((question => question.querySelector(`.common_test_option input:is([type="radio"], [type="checkbox"]):enabled, ${paperBlankInput}:enabled:not([readonly])`)));
  }
  async function refreshAnswersForNewPage() {
    if ("fill" === runtime.answerMode) return void (autoAnswerRun?.page !== window.location.href && setAnswerMode(null));
    if (!runtime.answerMode) return;
    removeAnswerNotes();
    const startedAt = Date.now();
    for (;Date.now() - startedAt < 2e3; ) {
      if (!runtime.answerMode) return;
      if (hasQuestionPage()) break;
      await new Promise((r => setTimeout(r, 100)));
    }
    runtime.answerMode && hasQuestionPage() && await displayRightAnswers();
  }
  let nextDialogId = 0;
  function createDialog(title) {
    const dialog = document.createElement("dialog");
    dialog.className = "ze-dialog";
    const heading = document.createElement("h3");
    heading.className = "ze-dialog-heading", heading.id = "ze-dialog-title-" + ++nextDialogId, 
    heading.textContent = title, dialog.setAttribute("aria-labelledby", heading.id);
    const body = document.createElement("div");
    body.className = "ze-dialog-body";
    const actions = document.createElement("div");
    return actions.className = "ze-dialog-actions", dialog.append(heading, body, actions), 
    dialog.addEventListener("close", (() => dialog.remove()), {
      once: !0
    }), {
      dialog: dialog,
      heading: heading,
      body: body,
      actions: actions
    };
  }
  function createDialogButton(label, onClick, {primary: primary = !1} = {}) {
    const button = document.createElement("button");
    return button.type = "button", button.className = primary ? "ze-dialog-button ze-dialog-button-primary" : "ze-dialog-button", 
    button.textContent = label, button.addEventListener("click", onClick), button;
  }
  function md5(e) {
    function t(e, t) {
      return e << t | e >>> 32 - t;
    }
    function n(e, t) {
      var n, i, r, o, a;
      return r = 2147483648 & e, o = 2147483648 & t, a = (1073741823 & e) + (1073741823 & t), 
      (n = 1073741824 & e) & (i = 1073741824 & t) ? 2147483648 ^ a ^ r ^ o : n | i ? 1073741824 & a ? 3221225472 ^ a ^ r ^ o : 1073741824 ^ a ^ r ^ o : a ^ r ^ o;
    }
    function i(e, i, r, o, a, s, l) {
      return e = n(e, n(n(function(e, t, n) {
        return e & t | ~e & n;
      }(i, r, o), a), l)), n(t(e, s), i);
    }
    function r(e, i, r, o, a, s, l) {
      return e = n(e, n(n(function(e, t, n) {
        return e & n | t & ~n;
      }(i, r, o), a), l)), n(t(e, s), i);
    }
    function o(e, i, r, o, a, s, l) {
      return e = n(e, n(n(function(e, t, n) {
        return e ^ t ^ n;
      }(i, r, o), a), l)), n(t(e, s), i);
    }
    function a(e, i, r, o, a, s, l) {
      return e = n(e, n(n(function(e, t, n) {
        return t ^ (e | ~n);
      }(i, r, o), a), l)), n(t(e, s), i);
    }
    function s(e) {
      var t, n = "", i = "";
      for (t = 0; t <= 3; t++) n += (i = "0" + (e >>> 8 * t & 255).toString(16)).substr(i.length - 2, 2);
      return n;
    }
    var l, c, u, d, h, f, p, g, m, A = Array();
    for (A = function(e) {
      for (var t, n = e.length, i = n + 8, r = 16 * ((i - i % 64) / 64 + 1), o = Array(r - 1), a = 0, s = 0; s < n; ) a = s % 4 * 8, 
      o[t = (s - s % 4) / 4] = o[t] | e.charCodeAt(s) << a, s++;
      return a = s % 4 * 8, o[t = (s - s % 4) / 4] = o[t] | 128 << a, o[r - 2] = n << 3, 
      o[r - 1] = n >>> 29, o;
    }(e = function(e) {
      e = e.replace(/\r\n/g, "\n");
      for (var t = "", n = 0; n < e.length; n++) {
        var i = e.charCodeAt(n);
        i < 128 ? t += String.fromCharCode(i) : i > 127 && i < 2048 ? (t += String.fromCharCode(i >> 6 | 192), 
        t += String.fromCharCode(63 & i | 128)) : (t += String.fromCharCode(i >> 12 | 224), 
        t += String.fromCharCode(i >> 6 & 63 | 128), t += String.fromCharCode(63 & i | 128));
      }
      return t;
    }(e)), f = 1732584193, p = 4023233417, g = 2562383102, m = 271733878, l = 0; l < A.length; l += 16) c = f, 
    u = p, d = g, h = m, f = i(f, p, g, m, A[l + 0], 7, 3614090360), m = i(m, f, p, g, A[l + 1], 12, 3905402710), 
    g = i(g, m, f, p, A[l + 2], 17, 606105819), p = i(p, g, m, f, A[l + 3], 22, 3250441966), 
    f = i(f, p, g, m, A[l + 4], 7, 4118548399), m = i(m, f, p, g, A[l + 5], 12, 1200080426), 
    g = i(g, m, f, p, A[l + 6], 17, 2821735955), p = i(p, g, m, f, A[l + 7], 22, 4249261313), 
    f = i(f, p, g, m, A[l + 8], 7, 1770035416), m = i(m, f, p, g, A[l + 9], 12, 2336552879), 
    g = i(g, m, f, p, A[l + 10], 17, 4294925233), p = i(p, g, m, f, A[l + 11], 22, 2304563134), 
    f = i(f, p, g, m, A[l + 12], 7, 1804603682), m = i(m, f, p, g, A[l + 13], 12, 4254626195), 
    g = i(g, m, f, p, A[l + 14], 17, 2792965006), f = r(f, p = i(p, g, m, f, A[l + 15], 22, 1236535329), g, m, A[l + 1], 5, 4129170786), 
    m = r(m, f, p, g, A[l + 6], 9, 3225465664), g = r(g, m, f, p, A[l + 11], 14, 643717713), 
    p = r(p, g, m, f, A[l + 0], 20, 3921069994), f = r(f, p, g, m, A[l + 5], 5, 3593408605), 
    m = r(m, f, p, g, A[l + 10], 9, 38016083), g = r(g, m, f, p, A[l + 15], 14, 3634488961), 
    p = r(p, g, m, f, A[l + 4], 20, 3889429448), f = r(f, p, g, m, A[l + 9], 5, 568446438), 
    m = r(m, f, p, g, A[l + 14], 9, 3275163606), g = r(g, m, f, p, A[l + 3], 14, 4107603335), 
    p = r(p, g, m, f, A[l + 8], 20, 1163531501), f = r(f, p, g, m, A[l + 13], 5, 2850285829), 
    m = r(m, f, p, g, A[l + 2], 9, 4243563512), g = r(g, m, f, p, A[l + 7], 14, 1735328473), 
    f = o(f, p = r(p, g, m, f, A[l + 12], 20, 2368359562), g, m, A[l + 5], 4, 4294588738), 
    m = o(m, f, p, g, A[l + 8], 11, 2272392833), g = o(g, m, f, p, A[l + 11], 16, 1839030562), 
    p = o(p, g, m, f, A[l + 14], 23, 4259657740), f = o(f, p, g, m, A[l + 1], 4, 2763975236), 
    m = o(m, f, p, g, A[l + 4], 11, 1272893353), g = o(g, m, f, p, A[l + 7], 16, 4139469664), 
    p = o(p, g, m, f, A[l + 10], 23, 3200236656), f = o(f, p, g, m, A[l + 13], 4, 681279174), 
    m = o(m, f, p, g, A[l + 0], 11, 3936430074), g = o(g, m, f, p, A[l + 3], 16, 3572445317), 
    p = o(p, g, m, f, A[l + 6], 23, 76029189), f = o(f, p, g, m, A[l + 9], 4, 3654602809), 
    m = o(m, f, p, g, A[l + 12], 11, 3873151461), g = o(g, m, f, p, A[l + 15], 16, 530742520), 
    f = a(f, p = o(p, g, m, f, A[l + 2], 23, 3299628645), g, m, A[l + 0], 6, 4096336452), 
    m = a(m, f, p, g, A[l + 7], 10, 1126891415), g = a(g, m, f, p, A[l + 14], 15, 2878612391), 
    p = a(p, g, m, f, A[l + 5], 21, 4237533241), f = a(f, p, g, m, A[l + 12], 6, 1700485571), 
    m = a(m, f, p, g, A[l + 3], 10, 2399980690), g = a(g, m, f, p, A[l + 10], 15, 4293915773), 
    p = a(p, g, m, f, A[l + 1], 21, 2240044497), f = a(f, p, g, m, A[l + 8], 6, 1873313359), 
    m = a(m, f, p, g, A[l + 15], 10, 4264355552), g = a(g, m, f, p, A[l + 6], 15, 2734768916), 
    p = a(p, g, m, f, A[l + 13], 21, 1309151649), f = a(f, p, g, m, A[l + 4], 6, 4149444226), 
    m = a(m, f, p, g, A[l + 11], 10, 3174756917), g = a(g, m, f, p, A[l + 2], 15, 718787259), 
    p = a(p, g, m, f, A[l + 9], 21, 3951481745), f = n(f, c), p = n(p, u), g = n(g, d), 
    m = n(m, h);
    return (s(f) + s(p) + s(g) + s(m)).toLowerCase();
  }
  let isDoVideoRunning = !1, doVideoModal = null, doVideoStyle = null;
  function createAjaxTimestamp() {
    return function(length = 32) {
      const chars = "ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz2345678";
      let result = "";
      for (let i = 0; i < length; i++) result += chars.charAt(Math.floor(48 * Math.random()));
      return result;
    }(32) + Date.parse(new Date);
  }
  function signedHeaders() {
    const timedate = Date.parse(new Date);
    return {
      signcheck: md5(timedate + "gxpt_lanao"),
      timedate: String(timedate)
    };
  }
  function updateDoVideoProgress(current, total, currentName) {
    if (!doVideoModal) return;
    const progressElement = doVideoModal.querySelector("#do-video-progress"), currentElement = doVideoModal.querySelector("#do-video-current"), progress = total ? current / total * 100 : 0, filled = Math.floor(progress / 10), bar = "#".repeat(filled) + "-".repeat(10 - filled);
    progressElement.textContent = `进度: ${current}/${total} ${bar} [${Math.floor(progress)}%]`, 
    currentElement.textContent = `当前: ${currentName}`;
  }
  function closeDoVideoModal() {
    doVideoModal && (doVideoModal.remove(), doVideoModal = null), doVideoStyle && (doVideoStyle.remove(), 
    doVideoStyle = null);
  }
  async function doVideo() {
    if (isDoVideoRunning) return;
    isDoVideoRunning = !0, doVideoStyle = document.createElement("style"), doVideoStyle.setAttribute("data-for", "do-video-modal"), 
    doVideoStyle.textContent = "\n    .do-video-modal {\n      position: fixed;\n      top: 50%;\n      left: 50%;\n      transform: translate(-50%, -50%);\n      background: white;\n      padding: 20px;\n      border-radius: 8px;\n      box-shadow: 0 0 10px rgba(0,0,0,0.3);\n      z-index: 9999;\n      width: 400px;\n      height: 200px;\n      text-align: center;\n      font-family: Arial, sans-serif;\n      overflow: auto;\n    }\n    .do-video-spinner {\n      border: 4px solid #f3f3f3;\n      border-top: 4px solid #3498db;\n      border-radius: 50%;\n      width: 30px;\n      height: 30px;\n      animation: spin 2s linear infinite;\n      margin: 15px auto;\n    }\n    @keyframes spin {\n      0% { transform: rotate(0deg); }\n      100% { transform: rotate(360deg); }\n    }\n    .do-video-actions { margin-top: 15px; }\n    .do-video-progress { margin: 10px 0; font-size: 14px; color: #333; }\n    .do-video-current { margin: 5px 0; font-size: 12px; color: #666; word-break: break-all; }\n  ", 
    document.head.appendChild(doVideoStyle), doVideoModal = document.createElement("div"), 
    doVideoModal.className = "do-video-modal", doVideoModal.innerHTML = '\n    <h3>正在完成课程</h3>\n    <div class="do-video-spinner"></div>\n    <div class="do-video-progress" id="do-video-progress">准备中...</div>\n    <div class="do-video-current" id="do-video-current"></div>\n  ', 
    document.body.appendChild(doVideoModal);
    const courseId = zjooc_getCourseId();
    if (!courseId) throw isDoVideoRunning = !1, closeDoVideoModal(), new Error("无法获取课程ID，请进入章节内容后再试");
    try {
      const videoList = await async function(courseId) {
        const time = createAjaxTimestamp(), url = `https://www.zjooc.cn/ajax?service=/jxxt/api/course/courseStudent/getStudentCourseChapters&params[pageNo]=1&params[courseId]=${courseId}&params[urlNeed]=0&time=${time}&checkTimeout=true`, response = await fetch(url, {
          headers: signedHeaders()
        }), data = JSON.parse(await response.text()), videoMsg = [];
        return data.data && Array.isArray(data.data) && data.data.forEach((chapter => {
          Array.isArray(chapter.children) && chapter.children.forEach((section => {
            Array.isArray(section.children) && section.children.forEach((resource => {
              videoMsg.push({
                Name: `${chapter.name}-${section.name}-${resource.name}`,
                courseId: courseId,
                chapterId: resource.id,
                learnStatus: resource.learnStatus || 0,
                time: resource.vedioTimeLength || 0
              });
            }));
          }));
        })), videoMsg;
      }(courseId), videoCount = videoList.length;
      if (0 === videoCount) return updateDoVideoProgress(0, 0, "没有未完成的视频！"), await new Promise((resolve => setTimeout(resolve, 2e3))), 
      closeDoVideoModal(), isDoVideoRunning = !1, !0;
      for (let idx = 0; idx < videoCount; idx++) {
        if (!isDoVideoRunning) return;
        const video = videoList[idx];
        updateDoVideoProgress(idx + 1, videoCount, video.Name);
        const time = createAjaxTimestamp(), url = video.time > 0 ? `https://www.zjooc.cn/ajax?service=/learningmonitor/api/learning/monitor/videoPlaying&params[chapterId]=${video.chapterId}&params[courseId]=${video.courseId}&params[playTime]=${video.time}&params[percent]=100&time=${time}&checkTimeout=true` : `https://www.zjooc.cn/ajax?service=/learningmonitor/api/learning/monitor/finishTextChapter&params[courseId]=${video.courseId}&params[chapterId]=${video.chapterId}&time=${time}&checkTimeout=true`;
        await fetch(url, {
          headers: signedHeaders()
        }), await new Promise((resolve => setTimeout(resolve, 100)));
      }
      return doVideoModal && isDoVideoRunning && (doVideoModal.innerHTML = `\n        <h3>完成</h3>\n        <p>所有课程都已完成！</p>\n        <p>共完成 ${videoCount} 个课程</p>\n        <div class="do-video-actions">\n          <button id="do-video-close-btn">关闭</button>\n        </div>\n      `, 
      doVideoModal.querySelector("#do-video-close-btn").addEventListener("click", closeDoVideoModal)), 
      isDoVideoRunning = !1, !0;
    } catch (error) {
      throw doVideoModal && isDoVideoRunning && (doVideoModal.innerHTML = `\n        <h3>错误</h3>\n        <p>执行失败: ${error.message}</p>\n        <div class="do-video-actions">\n          <button id="do-video-close-btn">关闭</button>\n        </div>\n      `, 
      doVideoModal.querySelector("#do-video-close-btn").addEventListener("click", closeDoVideoModal)), 
      isDoVideoRunning = !1, error;
    }
  }
  let isRunning = !1, runId = 0, cancelCurrentVideo = null, closeTaskModal = null;
  const sleep = ms => new Promise((r => setTimeout(r, ms)));
  function findCompleteButton() {
    return Array.from(document.querySelectorAll("button")).find((btn => btn.textContent.includes("完成学习")));
  }
  function currentVideoKey() {
    const video = document.querySelector("video");
    return video && (video.currentSrc || video.src || video.getAttribute("src")) || "";
  }
  function escapeHtml(text) {
    return String(text ?? "").replace(/[&<>"']/g, (ch => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch])));
  }
  function normalizeText(text) {
    return String(text ?? "").replace(/\s+/g, "");
  }
  function findSections() {
    return Array.from(document.querySelectorAll("li span.of_eno")).filter((span => "LI" === span.parentElement.tagName));
  }
  function isOnChapterPage() {
    return findSections().length > 0;
  }
  function findLessons() {
    const allITags = document.getElementsByTagName("i");
    return Array.from(allITags).filter((tag => tag.classList.contains("iconfont") && "SPAN" === tag.parentElement.tagName && !tag.classList.contains("icon-bianji")));
  }
  function pickByName(elements, name, fallbackIndex, getText) {
    const target = normalizeText(name);
    if (target) {
      const exact = elements.filter((el => normalizeText(getText(el)) === target));
      if (1 === exact.length) return {
        element: exact[0],
        matchedBy: "name"
      };
      const partial = elements.filter((el => normalizeText(getText(el)).includes(target)));
      if (1 === partial.length) return {
        element: partial[0],
        matchedBy: "name"
      };
    }
    return {
      element: elements[fallbackIndex],
      matchedBy: "index"
    };
  }
  function playVideo(active) {
    return active() ? new Promise(((resolve, reject) => {
      let settled = !1, video = null, findTimer = null, checkTimer = null, startTimer = null, retryTimer = null, fallbackTimer = null, started = !1, errorCount = 0, lastTime = null, stuckMs = 0;
      const onEnded = () => finish("done"), onError = () => retry("视频加载出错"), onPlaying = () => {
        started = !0, clearTimeout(startTimer);
      }, onMetadata = () => setupFallback(), cleanup = () => {
        clearInterval(findTimer), clearInterval(checkTimer), clearTimeout(startTimer), clearTimeout(retryTimer), 
        clearTimeout(fallbackTimer), video && (video.removeEventListener("ended", onEnded), 
        video.removeEventListener("error", onError), video.removeEventListener("playing", onPlaying), 
        video.removeEventListener("loadedmetadata", onMetadata)), cancelCurrentVideo === cancel && (cancelCurrentVideo = null);
      };
      function finish(result, error) {
        settled || (settled = !0, cleanup(), error ? reject(error) : (console.log("done" === result ? "视频播放完成" : "视频播放已取消"), 
        resolve(result)));
      }
      function cancel() {
        video && video.pause(), finish("cancelled");
      }
      function applySettings() {
        video.muted = settings.mute;
        const rate = parseFloat(settings.speed) || 1;
        video.playbackRate !== rate && (video.playbackRate = rate);
      }
      function setupFallback() {
        clearTimeout(fallbackTimer), !Number.isFinite(video.duration) || video.duration <= 0 ? (fallbackTimer = setTimeout((() => finish("done")), 1e4), 
        console.log("无法获取视频时长，将播放至少10秒")) : console.log(`视频时长${video.duration}秒`);
      }
      function checkProgress() {
        if (settled) return;
        if (!active()) return void cancel();
        if (applySettings(), !started || video.ended) return;
        const duration = video.duration, currentTime = video.currentTime;
        if (Number.isFinite(duration) && duration > 0 && duration - currentTime < .5) return void finish("done");
        const buffering = video.readyState < 3 || video.seeking;
        null !== lastTime && Math.abs(currentTime - lastTime) < .1 ? stuckMs += 1e3 : stuckMs = 0, 
        lastTime = currentTime;
        stuckMs >= (buffering ? 3e4 : 1e4) && (stuckMs = 0, retry(buffering ? "视频缓冲时间过长" : "视频长时间没有进度"));
      }
      function startPlayback() {
        settled || (lastTime = null, stuckMs = 0, applySettings(), clearTimeout(startTimer), 
        startTimer = setTimeout((() => {
          !started && video.paused && retry("视频未能开始播放");
        }), 15e3), console.log("开始播放视频"), video.play().catch((err => {
          console.log("视频播放失败:", err), retry("浏览器拒绝播放");
        })));
      }
      function retry(reason) {
        settled || (errorCount++, console.log(`视频播放异常（${reason}），第${errorCount}次`), errorCount >= 3 ? finish(null, new Error(reason)) : (clearTimeout(retryTimer), 
        retryTimer = setTimeout(startPlayback, 1e3)));
      }
      cancelCurrentVideo = cancel, console.log("开始准备播放视频...");
      const findStart = Date.now();
      findTimer = setInterval((() => {
        if (!active()) return void cancel();
        const found = document.querySelector("video");
        found ? (clearInterval(findTimer), function(found) {
          video = found, video.addEventListener("ended", onEnded), video.addEventListener("error", onError), 
          video.addEventListener("playing", onPlaying), !video.paused && video.currentTime > 0 && (started = !0), 
          video.readyState >= 1 ? setupFallback() : video.addEventListener("loadedmetadata", onMetadata, {
            once: !0
          }), checkTimer = setInterval(checkProgress, 1e3), startPlayback();
        }(found)) : Date.now() - findStart >= 1e4 && finish(null, new Error("未找到视频元素"));
      }), 500);
    })) : Promise.resolve("cancelled");
  }
  async function completeLesson(active) {
    for (let retry = 0; retry < 3; retry++) {
      if (!active()) return !1;
      const button = findCompleteButton();
      if (button) return button.disabled = !1, button.click(), await sleep(500), !0;
      await sleep(1e3);
    }
    return !1;
  }
  async function clickAndSettle(element, routeGuard, ready, active) {
    routeGuard.listenRoute = !1;
    try {
      element?.click(), await sleep(200), ready ? await async function(predicate, {timeout: timeout = 2e3, interval: interval = 100, active: active} = {}) {
        const start = Date.now();
        for (;Date.now() - start < timeout; ) {
          if (active && !active()) return !1;
          if (predicate()) return !0;
          await sleep(interval);
        }
        return predicate();
      }(ready, {
        timeout: 2e3,
        active: active
      }) : await sleep(2e3);
    } finally {
      routeGuard.listenRoute = !0;
    }
  }
  function stopAutoPlay() {
    console.log("正在停止自动播放..."), isRunning = !1;
    try {
      isDoVideoRunning = !1, closeDoVideoModal();
    } catch (error) {
      console.error("停止课件速刷时出错:", error);
    }
    if (cancelCurrentVideo) try {
      cancelCurrentVideo();
    } catch (error) {
      console.error("停止视频播放时出错:", error);
    }
    closeTaskModal && (console.log("正在关闭任务选择窗口"), closeTaskModal()), console.log("自动播放已停止");
  }
  async function autoPlay(parsedData, routeGuard) {
    const myRun = ++runId;
    isRunning = !0;
    const active = () => isRunning && runId === myRun;
    if (console.log("视频速刷：", settings.speedRun), settings.speedRun) try {
      const ok = await doVideo();
      return active() && ok ? [ "success", "所有任务已完成" ] : [ "info", "用户已停止任务" ];
    } catch (error) {
      return [ "error", "课件速刷失败：" + error.message ];
    }
    const sections = findSections();
    if (!sections.length) return console.log("未找到节元素"), [ "error", "请进入 章节内容>任意课件 再尝试自动播放" ];
    if (!parsedData || !Array.isArray(parsedData.data) || 0 === parsedData.data.length) return console.log("未找到数据"), 
    [ "error", "没有拿到当前课程的章节数据，请刷新页面后重新进入章节内容" ];
    const sectionsData = function(parsedData) {
      return (parsedData.data || []).flatMap((chapter => chapter.children || []));
    }(parsedData);
    sectionsData.length !== sections.length && console.log(`[ZE自动播放] 页面节数(${sections.length})与章节数据节数(${sectionsData.length})不一致，将优先按名称定位`);
    const defaultTasks = function(parsedData) {
      let globalSectionIndex = 0;
      return (parsedData.data || []).flatMap((chapter => (chapter.children || []).map((section => {
        const currentSectionIndex = globalSectionIndex++, lessons = (section.children || []).map(((lesson, lessonIndex) => 2 !== lesson.learnStatus ? {
          index: lessonIndex,
          resourceType: lesson.resourceType,
          chapterName: "",
          sectionName: section.name,
          lessonName: lesson.name
        } : null)).filter(Boolean);
        return lessons.length ? [ currentSectionIndex, lessons ] : null;
      })).filter(Boolean)));
    }(parsedData), taskTree = function(parsedData, defaultTasks) {
      const taskMap = new Map;
      defaultTasks.forEach((([sectionIndex, lessons]) => {
        lessons.forEach((lesson => {
          taskMap.set(`${sectionIndex}-${lesson.index}`, !0);
        }));
      }));
      let globalSectionIndex = 0;
      return (parsedData.data || []).map(((chapter, chapterIndex) => {
        const chapterChildren = (chapter.children || []).map((section => {
          const currentSectionIndex = globalSectionIndex++;
          return {
            name: section.name,
            sectionIndex: currentSectionIndex,
            children: (section.children || []).map(((lesson, lessonIndex) => {
              const isNotCompleted = 2 !== lesson.learnStatus;
              return {
                name: lesson.name,
                chapterIndex: chapterIndex,
                sectionIndex: currentSectionIndex,
                lessonIndex: lessonIndex,
                resourceType: lesson.resourceType,
                defaultSelected: isNotCompleted,
                selected: taskMap.has(`${currentSectionIndex}-${lessonIndex}`) || isNotCompleted
              };
            }))
          };
        }));
        return {
          name: chapter.name,
          children: chapterChildren
        };
      }));
    }(parsedData, defaultTasks), selectedTasks = await function(taskTree) {
      return new Promise((resolve => {
        const {dialog: dialog, body: body, actions: actions} = createDialog("请选择要完成的课件");
        dialog.classList.add("ze-task-dialog");
        const renderTree = items => items.map((item => item.children ? `\n      <div class="ze-task-group">\n        <strong>${escapeHtml(item.name)}</strong>\n        <div class="ze-task-children">${renderTree(item.children)}</div>\n      </div>\n    ` : `\n      <label class="ze-task-choice">\n        <input type="checkbox" class="task-checkbox" ${item.selected ? "checked" : ""}\n          data-section="${item.sectionIndex}" data-lesson="${item.lessonIndex}"\n          data-resource-type="${item.resourceType}">\n        <span>${escapeHtml(item.name)}（${1 === item.resourceType ? "视频" : "文档"}）</span>\n      </label>\n    `)).join("");
        body.innerHTML = renderTree(taskTree);
        const close = result => {
          closeTaskModal = null, dialog.close(), resolve(result);
        }, cancel = createDialogButton("取消", (() => close(null)));
        cancel.autofocus = !0, actions.append(cancel, createDialogButton("开始任务", (() => {
          const selectedTasks = [], checkboxes = body.querySelectorAll("input.task-checkbox:checked");
          console.log("选中的复选框数量:", checkboxes.length), checkboxes.forEach((checkbox => {
            const sectionIndex = parseInt(checkbox.dataset.section, 10), lessonIndex = parseInt(checkbox.dataset.lesson, 10), resourceType = parseInt(checkbox.dataset.resourceType, 10);
            isNaN(sectionIndex) || isNaN(lessonIndex) || isNaN(resourceType) ? console.error("无效的任务数据:", checkbox.dataset) : selectedTasks.push({
              sectionIndex: sectionIndex,
              lessonIndex: lessonIndex,
              resourceType: resourceType
            });
          })), console.log("最终选择的任务:", selectedTasks), close(selectedTasks);
        }), {
          primary: !0
        })), dialog.addEventListener("cancel", (event => {
          event.preventDefault(), close(null);
        })), closeTaskModal = () => close(null), document.body.append(dialog), dialog.showModal();
      }));
    }(taskTree);
    if (console.log(selectedTasks), !selectedTasks) return runId === myRun && (isRunning = !1), 
    [ "info", "用户取消任务" ];
    if (!active()) return [ "info", "已停止自动播放" ];
    const taskMap = new Map;
    selectedTasks.forEach((({sectionIndex: sectionIndex, lessonIndex: lessonIndex, resourceType: resourceType}) => {
      taskMap.has(sectionIndex) || taskMap.set(sectionIndex, []), taskMap.get(sectionIndex).push({
        index: lessonIndex,
        resourceType: resourceType
      });
    }));
    let tasks = Array.from(taskMap.entries());
    if (!tasks.length) return console.log("所有任务已完成"), runId === myRun && (isRunning = !1), 
    [ "success", "所有任务已完成" ];
    const lessonName = (sectionIndex, index) => sectionsData[sectionIndex]?.children?.[index]?.name || `第${sectionIndex + 1}节第${index + 1}课`;
    let failedTasks = new Map;
    try {
      for (let retry = 0; retry < 3; retry++) {
        failedTasks = new Map;
        const markFailed = (sectionIndex, lesson) => {
          failedTasks.has(sectionIndex) || failedTasks.set(sectionIndex, []), failedTasks.get(sectionIndex).push(lesson);
        };
        for (const [sectionIndex, lessons] of tasks) {
          if (!active()) break;
          const section = pickByName(findSections(), sectionsData[sectionIndex]?.name, sectionIndex, (el => el.textContent));
          if (!section.element) {
            console.log("[ZE自动播放] 找不到节，跳过:", sectionsData[sectionIndex]?.name), lessons.forEach((lesson => markFailed(sectionIndex, lesson)));
            continue;
          }
          const firstLessonName = sectionsData[sectionIndex]?.children?.[lessons[0].index]?.name;
          if (await clickAndSettle(section.element, routeGuard, (() => {
            const lessonElements = findLessons();
            return !!lessonElements.length && (!firstLessonName || lessonElements.some((el => normalizeText(el.parentElement?.textContent).includes(normalizeText(firstLessonName)))));
          }), active), !active()) break;
          for (const lesson of lessons) {
            if (!active()) break;
            const {index: index, resourceType: resourceType} = lesson, name = lessonName(sectionIndex, index), lessonElements = findLessons(), picked = pickByName(lessonElements, name, index, (el => el.parentElement?.textContent));
            if (console.log(`[ZE自动播放] 正在完成「${name}」（${"name" === picked.matchedBy ? "按名称" : "按序号"}定位，共${lessonElements.length}个课件）`), 
            !picked.element) {
              console.log("[ZE自动播放] 找不到课件，跳过:", name), markFailed(sectionIndex, lesson);
              continue;
            }
            const previousVideoKey = currentVideoKey();
            if (await clickAndSettle(picked.element, routeGuard, (() => {
              if (1 === resourceType) {
                const key = currentVideoKey();
                return !!key && (!previousVideoKey || key !== previousVideoKey);
              }
              return !!findCompleteButton();
            }), active), !active()) break;
            if (1 === resourceType) try {
              if ("cancelled" === await playVideo(active)) break;
              console.log("视频播放完成，继续下一步");
            } catch (error) {
              console.log(`[ZE自动播放] 视频「${name}」播放失败:`, error.message), markFailed(sectionIndex, lesson);
              continue;
            } else {
              console.log("处理文档类型资源"), routeGuard.listenRoute = !1;
              try {
                if (!await completeLesson(active) && active()) {
                  console.log(`[ZE自动播放] 文档「${name}」没有找到完成学习按钮`), markFailed(sectionIndex, lesson);
                  continue;
                }
              } finally {
                routeGuard.listenRoute = !0;
              }
            }
            await sleep(500);
          }
        }
        if (!active() || 0 === failedTasks.size || 2 === retry) break;
        tasks = Array.from(failedTasks.entries()), console.log("开始重试失败的任务:", tasks);
      }
    } catch (error) {
      return console.error("执行异常:", error), runId === myRun && (isRunning = !1), [ "error", `自动播放出错：${error.message}` ];
    }
    if (!active()) return [ "info", "已停止自动播放" ];
    if (isRunning = !1, failedTasks.size > 0) {
      const names = Array.from(failedTasks.entries()).flatMap((([sectionIndex, lessons]) => lessons.map((({index: index}) => lessonName(sectionIndex, index)))));
      return [ "error", `有${names.length}个课件未完成：${names.join("、")}` ];
    }
    return [ "success", "所有任务已完成" ];
  }
  function I({l: t, c: e, h: n}) {
    let a = n * Math.PI / 180, o = e * Math.cos(a), r = e * Math.sin(a), s = t + .3963377774 * o + .2158037573 * r, c = t - .1055613458 * o - .0638541728 * r, i = t - .0894841775 * o - 1.291485548 * r, l = s * s * s, m = c * c * c, u = i * i * i;
    return [ 4.0767416621 * l - 3.3077115913 * m + .2309699292 * u, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * u, -.0041960863 * l - .7034186147 * m + 1.707614701 * u ];
  }
  var N = t => t.every((e => e >= -1e-4 && e <= 1.0001));
  function Q(t) {
    let e = I(t);
    if (!N(e)) {
      let n = 0, a = t.c;
      for (let o = 0; o < 12; o++) {
        let r = (n + a) / 2;
        N(I({
          ...t,
          c: r
        })) ? n = r : a = r;
      }
      e = I({
        ...t,
        c: n
      });
    }
    return e.map((n => Math.min(1, Math.max(0, n))));
  }
  function V(t) {
    let [e, n, a] = Q(t);
    return .2126 * e + .7152 * n + .0722 * a;
  }
  function O(t, e) {
    let n = V(t), a = V(e);
    return (Math.max(n, a) + .05) / (Math.min(n, a) + .05);
  }
  function E(t, e, n) {
    if (O(t, e) >= n) return t;
    let a = t.l >= e.l ? 1 : -1;
    for (let s of [ a, -a ]) {
      let c = {
        ...t
      };
      for (let i = 0; i < 60; i++) {
        if (c.l = Math.min(1, Math.max(0, c.l + .02 * s)), O(c, e) >= n) return c;
        if (0 === c.l || 1 === c.l) break;
      }
    }
    let o = {
      ...t,
      l: 0,
      c: 0
    }, r = {
      ...t,
      l: 1,
      c: 0
    };
    return O(o, e) >= O(r, e) ? o : r;
  }
  function B(t) {
    return "#" + Q(t).map((e => {
      let n = e <= .0031308 ? 12.92 * e : 1.055 * Math.pow(e, .4166666666666667) - .055;
      return Math.round(255 * n).toString(16).padStart(2, "0");
    })).join("");
  }
  var U = [ [ .2, {
    l: .86,
    c: .085
  } ], [ .36, {
    l: .9,
    c: .028
  } ], [ .62, {
    l: .73,
    c: .135
  } ], [ .8, {
    l: .62,
    c: .165
  } ], [ .93, {
    l: .87,
    c: .16
  } ], [ 1, {
    l: .34,
    c: .035
  } ] ], G = {
    l: .145,
    c: 0,
    h: 0
  }, J = 1.5, vt = (t, e) => {
    let n = (t => U.find((([e]) => t < e))?.[1] ?? U[0][1])(e), a = E({
      l: n.l,
      c: n.c,
      h: t
    }, G, J);
    return {
      bg: {
        l: .965,
        c: .01,
        h: t
      },
      head: a,
      eye: a.l >= .5 ? {
        l: .17,
        c: .02,
        h: t
      } : {
        l: .97,
        c: .012,
        h: t
      }
    };
  }, W = [ [ "head", "bg", 1.25 ], [ "eye", "head", 4.5 ] ];
  function v(t, e = !0, n = 0) {
    let a = function(t, e = !0, n = 0) {
      let a = vt(t, n);
      if (e) for (let [o, r, s] of W) a[o] = E(a[o], a[r], s);
      return a;
    }(t, e, n), o = {};
    for (let r in a) o[r] = B(a[r]);
    return o;
  }
  var y = t => {
    let e = Math.round(100 * t) / 100;
    return Object.is(e, -0) ? "0" : String(e);
  };
  function P({cx: t, cy: e, rx: n, ry: a, n: o = 4, rot: r = 0}) {
    let s = Math.min(1, (8 * Math.pow(2, -1 / o) - 4) / 3), l = n * s, m = a * s, u = [ [ n, 0 ], [ n, m ], [ l, a ], [ 0, a ], [ -l, a ], [ -n, m ], [ -n, 0 ], [ -n, -m ], [ -l, -a ], [ 0, -a ], [ l, -a ], [ n, -m ], [ n, 0 ] ], b = r * Math.PI / 180, p = Math.cos(b), d = Math.sin(b), h = x => {
      let [g, k] = u[x];
      return `${y(t + g * p - k * d)} ${y(e + g * d + k * p)}`;
    }, f = `M${h(0)}`;
    for (let x = 1; x < 13; x += 3) f += `C${h(x)} ${h(x + 1)} ${h(x + 2)}`;
    return f + "Z";
  }
  function R(t, e) {
    for (let n = 0; n < e.length; n++) t = (t = Math.imul(t ^ e[n], 3432918353)) << 13 | t >>> 19;
    return t;
  }
  var at = new TextEncoder;
  function A(t, e) {
    return function(t) {
      return t = Math.imul(t ^ t >>> 16, 2246822507), ((t = Math.imul(t ^ t >>> 13, 3266489909)) ^ t >>> 16) >>> 0;
    }(R(R(t, Uint8Array.of(255)), at.encode(e))) / 4294967296;
  }
  function F(t, e = !0, n) {
    let a = function(t, e = !0) {
      let n = e ? function(t) {
        return t.normalize("NFC").trim().toLowerCase();
      }(t) : t;
      return R(1779033703 ^ n.length, at.encode(n));
    }(t, e), o = r => {
      let s = n?.[r], c = Array.isArray(s) ? s[Math.floor(A(a, r) * s.length)] : s;
      return void 0 === c ? A(a, r) : c > 0 ? c < 1 ? c : .999999 : 0;
    };
    return o.num = (r, s, c) => s + o(r) * (c - s), o.int = (r, s, c) => s + Math.floor(o(r) * (c - s + 1)), 
    o.pick = (r, s) => s[Math.floor(o(r) * s.length)], o.bool = (r, s = .5) => o(r) < s, 
    o.jitter = (r, s) => (2 * o(r) - 1) * s, o;
  }
  function w(t, e, n) {
    let a = e.expression;
    return n || !a ? {
      l: t,
      wrap: ""
    } : a.bake(t, a.p);
  }
  var j = (t, e) => e?.tint ? e.tint(t, e.p) : t, it = (t, e) => e ? `<g transform="${e}">${t}</g>` : t;
  function T(t, e) {
    let n = F(t, e.normalize ?? !0, e.traits);
    return {
      t: n,
      palette: {
        ...v(e.hue ?? n.num("hue", 0, 360), e.contrast ?? !0, e.tone ?? n("tone")),
        ...e.palette
      }
    };
  }
  function L(t, e, n) {
    let a = e.background ?? t.background;
    if (!1 !== a) return {
      d: "square" === a ? "M0 0H100V100H0Z" : P({
        cx: 50,
        cy: 50,
        rx: 50,
        ry: 50,
        n: "circle" === a ? 2 : 6
      }),
      fill: n.bg
    };
  }
  var t, e, yt = t => function({cx: t, cy: e, rx: n, ry: a, sides: o, round: r = .3, rot: s = 0}) {
    let c = r > 0 ? r < 1 ? r / 2 : .5 : 0, i = s * Math.PI / 180 - Math.PI / 2, l = Array.from({
      length: o
    }, ((p, d) => {
      let h = i + 2 * Math.PI * d / o;
      return [ t + n * Math.cos(h), e + a * Math.sin(h) ];
    })), m = p => l[(p % o + o) % o], u = (p, d) => {
      let [h, f] = m(p), [x, g] = m(d);
      return `${y(h + (x - h) * c)} ${y(f + (g - f) * c)}`;
    }, b = `M${u(0, -1)}`;
    for (let p = 0; p < o; p++) {
      let [d, h] = m(p);
      b += `Q${y(d)} ${y(h)} ${u(p, p + 1)}`, c < .5 && (b += `L${u(p + 1, p)}`);
    }
    return b + "Z";
  }(t), bt = t => function(t, e, n, a, o, r = 0) {
    let s = o.length, c = r * Math.PI / 180, i = o.map(((u, b) => {
      let p = c + 2 * Math.PI * b / s;
      return [ t + n * u * Math.cos(p), e + a * u * Math.sin(p) ];
    })), l = u => i[(u % s + s) % s], m = `M${y(l(0)[0])} ${y(l(0)[1])}`;
    for (let u = 0; u < s; u++) {
      let [b, p] = l(u - 1), [d, h] = l(u), [f, x] = l(u + 1), [g, k] = l(u + 2);
      m += `C${y(d + (f - b) / 6)} ${y(h + (x - p) / 6)} ${y(f - (g - d) / 6)} ${y(x - (k - h) / 6)} ${y(f)} ${y(x)}`;
    }
    return m + "Z";
  }(t.cx, t.cy, t.rx, t.ry, t.radii, t.rot), z = t => e => ({
    cx: e.cx,
    cy: e.cy,
    rx: e.rx * t,
    ry: e.ry * t
  }), xt = t => z(.95 * Math.min(...t.radii))(t), dt = {
    name: "organic",
    core: .98,
    path: bt,
    face: xt
  }, gt = {
    name: "capsule",
    core: 1.02,
    body: (t, e) => {
      e.ry *= t.num("capsule.squat", .55, .68);
    },
    face: z(.94),
    decorate: (t, e, n) => {
      for (let a of [ -1, 1 ]) n.petals.push({
        cx: e.cx + a * (e.rx - e.ry),
        cy: e.cy,
        r: e.ry
      });
    },
    path: t => function(t, e, n, a) {
      let o = y(t - n), r = y(t + n);
      return `M${o} ${y(e - a)}H${r}V${y(e + a)}H${o}Z`;
    }(t.cx, t.cy, t.rx - t.ry, t.ry)
  }, Mt = {
    name: "nub",
    core: .88,
    decorate: (t, e, n) => {
      let a = t.int("nub.n", 1, 2);
      for (let o = 0; o < a; o++) {
        let r = t.num(`nub.a${o}`, 0, 2 * Math.PI);
        n.petals.push({
          cx: e.cx + Math.cos(r) * e.rx * .88,
          cy: e.cy + Math.sin(r) * e.rx * .88,
          r: e.rx * t.num(`nub.r${o}`, .24, .4)
        });
      }
    }
  }, kt = {
    name: "cloud",
    core: .78,
    face: xt,
    path: bt,
    decorate: (t, e, n) => {
      let a = t.int("cloud.n", 4, 6);
      for (let o = 0; o < a; o++) {
        let r = Math.PI + Math.PI * (o + .5) / a;
        n.petals.push({
          cx: e.cx + Math.cos(r) * e.rx * .8,
          cy: e.cy + Math.sin(r) * e.rx * .5,
          r: e.rx * t.num(`cloud.r${o}`, .44, .62)
        });
      }
    }
  }, $t = {
    name: "droplet",
    core: .78,
    body: (t, e) => {
      e.cy += .22 * e.ry, e.n = 2;
    },
    face: t => ({
      cx: t.cx,
      cy: t.cy + .05 * t.ry,
      rx: .88 * t.rx,
      ry: .88 * t.ry
    }),
    decorate: (t, e, n) => {
      n.extra.push(function(t, e, n, a, o) {
        let r = Math.max(1.05, o), s = n * Math.sqrt(1 - 1 / (r * r)), c = e - a / r, i = e - r * a, l = .14 * s, m = c + .86 * (i - c);
        return `M${y(t - s)} ${y(c)}L${y(t - l)} ${y(m)}Q${y(t)} ${y(i)} ${y(t + l)} ${y(m)}L${y(t + s)} ${y(c)}Z`;
      }(e.cx, e.cy, e.rx, e.ry, t.num("droplet.tip", 1.4, 1.65)));
    }
  }, Pt = {
    name: "hexagon",
    core: 1.05,
    path: yt,
    face: t => z(.84)(t),
    body: (t, e) => {
      e.sides = 6, e.rot = t.num("body.rot", -12, 12), e.round = t.num("poly.round", .24, .5);
    }
  }, Ot = {
    name: "sun",
    core: .7,
    decorate: (t, e, n) => {
      let a = t.int("sun.n", 6, 9), o = e.rx * t.num("sun.dist", 1, 1.08), r = e.rx * t.num("sun.r", .2, .26), s = t.num("sun.rot", 0, 2 * Math.PI);
      for (let c = 0; c < a; c++) {
        let i = s + 2 * Math.PI * c / a;
        n.petals.push({
          cx: e.cx + Math.cos(i) * o,
          cy: e.cy + Math.sin(i) * o,
          r: r
        });
      }
    }
  }, St = {
    name: "triangle",
    core: 1.15,
    path: yt,
    body: (t, e) => {
      e.sides = 3, e.rot = t.num("body.rot", -5, 5), e.round = t.num("poly.round", .24, .5);
    },
    face: t => ({
      cx: t.cx,
      cy: t.cy + .1 * t.ry,
      rx: .54 * t.rx,
      ry: .36 * t.ry
    })
  }, zt = [ [ {
    name: "round",
    core: 1
  }, .22 ], [ dt, .48 ], [ {
    name: "boxy",
    core: .86,
    body: (t, e) => {
      e.n = t.num("body.n", 3.4, 6), e.rot = t.num("body.rot", -20, 20);
    }
  }, .6 ], [ gt, .7 ], [ Mt, .79 ], [ kt, .86 ], [ $t, .915 ], [ Pt, .95 ], [ Ot, .98 ], [ St, 1 ] ], M = (t = zt, 
  e = (t, e, n) => {
    let a = e.rx, o = t.num("eye.rx", .075, .105) * a, r = t.num("eye.ratio", 1.9, 3.2), s = t.num("eye.scale", .78, 1.24), c = t.num("eye.stretch", .85, 1.18), i = t.num("eye.gap", .1, .24) * a, l = o * Math.max(1, s), m = o * r * Math.max(1, s * c), u = l + .03 * a + i, b = t.jitter("gaze.x", .09) * n.rx, p = t.num("gaze.y", -.2, .08) * n.ry, d = t.jitter("eye.dy", .04) * n.ry, h = Math.hypot(l, m), f = Math.hypot((Math.abs(b) + u + h) / n.rx, (Math.abs(p) + Math.abs(d) + h) / n.ry), x = f > .9 ? .9 / f : 1, g = o * x, k = g * r, C = u * x, Tt = Math.max(0, Math.min(1, i / m)), Bt = Math.min(12, 180 * Math.asin(Tt) / Math.PI), H = t.num("eye.lean", -1, 1) * Bt, Lt = Math.max(-12, Math.min(12, H + t.jitter("eye.lean2", 3.5))), X = n.cx + b * x, Y = n.cy + p * x;
    return [ {
      cx: X - C,
      cy: Y,
      rx: g,
      ry: k,
      n: t.num("eye.n", 3.5, 6),
      rot: H
    }, {
      cx: X + C,
      cy: Y + d * x,
      rx: g * s,
      ry: k * s * c,
      n: t.num("eye.n", 3.5, 6),
      rot: Lt
    } ];
  }, {
    layout: function(r) {
      let s = (r => (t.find((([, s]) => r < s)) ?? t[t.length - 1])[0])(r("shape")), c = r.num("body.r", 31, 38) * s.core, i = {
        cx: 50 + r.jitter("body.x", 1.5),
        cy: 50 + r.jitter("body.y", 1.5),
        rx: c,
        ry: c * r.num("body.ratio", .92, 1.08),
        n: r.num("body.n", 1.9, 2.5),
        rot: 0,
        radii: Array.from({
          length: r.int("body.pts", 6, 8)
        }, ((u, b) => 1 + r.jitter(`body.r${b}`, .16)))
      };
      s.body?.(r, i);
      let l = s.face?.(i) ?? i, m = {
        petals: [],
        extra: []
      };
      return s.decorate?.(r, i, m), {
        shape: s.name,
        draw: s.path,
        body: i,
        face: l,
        petals: m.petals,
        extra: m.extra,
        eyes: e(r, i, l)
      };
    },
    render: function(r, s, c) {
      let i = u => Math.round(100 * u) / 100, m = `<g fill="${s.head}">` + r.petals.map((u => `<circle cx="${i(u.cx)}" cy="${i(u.cy)}" r="${i(u.r)}"/>`)).join("") + r.extra.map((u => `<path d="${u}"/>`)).join("") + `<path d="${r.draw ? r.draw(r.body) : P(r.body)}"/></g><g fill="${s.eye}"${c ? ' class="mo-eyes"' : ""}>` + r.eyes.map(((u, b) => {
        let p = `<path d="${P(u)}"/>`;
        return c ? `<g class="mo-eye" style="--mo-wrap:${b ? 1 : -1};--mo-lean:${i(u.rot)};transform-origin:${i(u.cx)}px ${i(u.cy)}px">${p}</g>` : p;
      })).join("") + "</g>";
      return c ? `<g class="mo-breathe"><g class="mo-bob">${m}</g></g>` : m;
    },
    background: !1
  }), Ct = function(t) {
    return (e, n = {}) => {
      let {t: a, palette: o} = T(e, n), r = j(o, n.expression), s = n.size ? ` width="${n.size}" height="${n.size}"` : "", c = w(t.layout(a), n), i = (t => t.title ? `<title>${(t => t.replace(/[&<>]/g, (e => "&" === e ? "&amp;" : "<" === e ? "&lt;" : "&gt;")))(t.title)}</title>` : "")(n) + (t => t ? `<path d="${t.d}" fill="${t.fill}"/>` : "")(L(t, n, r)) + it(t.render(c.l, r), c.wrap);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"${s}>${i}</svg>`;
    };
  }(M);
  function pickUserId(user) {
    if (!user) return "";
    const id = user.id ?? user.ID ?? user.user_id ?? user.userId ?? user.Id;
    return null == id || "" === id || "未知" === String(id) ? "" : String(id);
  }
  function createUserAvatar({userId: userId, name: name, size: size = 40} = {}) {
    const wrap = document.createElement("div");
    return wrap.id = "avatar", wrap.className = "ze-user-avatar", wrap.style.width = `${size}px`, 
    wrap.style.height = `${size}px`, wrap.innerHTML = Ct(function({userId: userId, name: name} = {}) {
      if (null != userId && "" !== String(userId).trim() && "未知" !== String(userId)) return `ze-user-${userId}`;
      const trimmed = String(name || "").trim();
      return trimmed ? `ze-user-${trimmed}` : "ze-user-guest";
    }({
      userId: userId,
      name: name
    }), {
      size: size,
      background: "circle",
      title: name || ""
    }), wrap;
  }
  async function syncUserAvatar(userHint = {}) {
    const hintId = pickUserId(userHint);
    hintId && (settings.userId = hintId), userHint.nickname && (settings.username = userHint.nickname);
    try {
      const info = await async function(token) {
        if (!token) return null;
        const response = await fetch("https://app.zaizhexue.top/api/user/info", {
          headers: {
            Authorization: `Bearer ${String(token).split("|")[0]}`
          }
        });
        if (!response.ok) return null;
        const payload = await response.json();
        return payload && !1 !== payload.success && payload.data || null;
      }(settings.token);
      if (info) {
        const id = pickUserId(info);
        id && (settings.userId = id), info.nickname && (settings.username = info.nickname);
      }
    } catch (error) {
      console.warn("同步用户头像失败", error);
    }
    const usernameElement = document.getElementById("username");
    usernameElement && settings.username && (usernameElement.textContent = settings.username), 
    function({userId: userId, name: name, size: size = 40} = {}) {
      const current = document.getElementById("avatar");
      current && current.replaceWith(createUserAvatar({
        userId: userId,
        name: name,
        size: size
      }));
    }({
      userId: settings.userId,
      name: settings.username
    });
  }
  function createButton(text = "Get started", onClick = () => {}) {
    if (!createButton.styleAdded) {
      const style = document.createElement("style");
      style.textContent = "\n        .VerificationCode{\n        font-size:14px;\n            color:white;\n        font-weight:600;\n        }\n        .cssbuttons-io-button {\n          background: #e8e8e8;\n          color: rgb(13, 13, 13);\n          font-family: inherit;\n          padding: 0.35em;\n          padding-left: 1.2em;\n          font-size: 12px;\n          font-weight: 500;\n          border-radius: 0.9em;\n          border: none;\n          letter-spacing: 0.05em;\n          display: flex;\n          align-items: center;\n          box-shadow: inset 0 0 1.6em -0.6em #ffffff;\n          overflow: hidden;\n          position: relative;\n          height: 2.8em;\n          padding-right: 3.3em;\n          cursor: pointer;\n        }\n  \n        .cssbuttons-io-button .icon {\n          background: rgb(98 177 251);\n          margin-left: 1em;\n          position: absolute;\n          display: flex;\n          align-items: center;\n          justify-content: center;\n          height: 2.2em;\n          width: 2.2em;\n          border-radius: 0.7em;\n          right: 0.3em;\n          transition: all 0.3s;\n        }\n  \n        .cssbuttons-io-button:hover .icon {\n          width: calc(100% - 0.6em);\n        }\n  \n        .cssbuttons-io-button .icon svg {\n          width: 1.1em;\n          transition: transform 0.3s;\n          color: #e8e8e8;\n        }\n  \n        .cssbuttons-io-button:hover .icon svg {\n          transform: translateX(0.1em);\n        }\n  \n        .cssbuttons-io-button:active .icon {\n          transform: scale(0.95);\n        }\n\n        /* 加载动画样式 */\n        .cssbuttons-io-button .wrapper {\n            position: relative;\n            width: 4.2em;\n            height: 2em;\n            margin-left: 0em;\n        }\n\n        .cssbuttons-io-button .circle {\n            width: 6px;\n            height: 6px;\n            position: absolute;\n            border-radius: 50%;\n            background: #fff;\n            animation: circleBounce 0.5s alternate infinite ease;\n        }\n\n        @keyframes circleBounce {\n            0% { top: 15px; height: 5px; }\n            100% { top: 5px; }\n        }\n\n        .cssbuttons-io-button .shadow {\n            width: 6px;\n            height: 2px;\n            background: rgba(0,0,0,0.2);\n            position: absolute;\n            top: 18px;\n            animation: shadowScale 0.5s alternate infinite ease;\n        }\n\n        @keyframes shadowScale {\n            0% { transform: scaleX(1.5); }\n            100% { transform: scaleX(0.5); }\n        }\n\n        /* 悬停状态调整 */\n        .cssbuttons-io-button.loading:hover .icon {\n            width: 2.2em !important;\n        }\n\n        /* 定位调整 */\n        .cssbuttons-io-button .circle:nth-child(1) { left: 15%; }\n        .cssbuttons-io-button .circle:nth-child(2) { left: 45%; animation-delay: 0.2s; }\n        .cssbuttons-io-button .circle:nth-child(3) { right: 15%; animation-delay: 0.3s; }\n        .cssbuttons-io-button .shadow:nth-child(4) { left: 15%; }\n        .cssbuttons-io-button .shadow:nth-child(5) { left: 45%; animation-delay: 0.2s; }\n        .cssbuttons-io-button .shadow:nth-child(6) { right: 15%; animation-delay: 0.3s; }\n      \n        /* 加载状态下的特殊处理 */\n        .cssbuttons-io-button.loading .icon {\n        width: calc(100% - 0.6em) !important;\n        right: 0.3em !important;\n        }\n        /* 保持悬停效果 */\n        .cssbuttons-io-button.loading:hover .icon {\n        width: calc(100% - 0.6em) !important;\n        }       \n        ", 
      document.head.appendChild(style), createButton.styleAdded = !0;
    }
    const button = document.createElement("button");
    button.className = "cssbuttons-io-button";
    const textNode = document.createTextNode(text);
    button.appendChild(textNode);
    const iconDiv = document.createElement("div");
    iconDiv.className = "icon";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("height", "24"), svg.setAttribute("width", "24"), svg.setAttribute("viewBox", "0 0 24 24");
    const path1 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path1.setAttribute("d", "M0 0h24v24H0z"), path1.setAttribute("fill", "none");
    const path2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    return path2.setAttribute("d", "M16.172 11l-5.364-5.364 1.414-1.414L20 12l-7.778 7.778-1.414-1.414L16.172 13H4v-2z"), 
    path2.setAttribute("fill", "currentColor"), svg.appendChild(path1), svg.appendChild(path2), 
    iconDiv.appendChild(svg), button.appendChild(iconDiv), button.addEventListener("click", onClick), 
    button;
  }
  function pollLogin(verificationCode, loginState) {
    let attempts = 0;
    const interval = setInterval((async () => {
      const user = await (async () => {
        try {
          const response = await fetch("https://app.zaizhexue.top/polling", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              verification_code: verificationCode
            })
          });
          if (!response.ok) throw new Error("请求失败");
          const data = await response.json();
          if (data.logged_in) return loginState.logged = !0, data.user;
        } catch (error) {
          console.error("请求失败:", error);
        }
        if (attempts++, attempts >= 60) return console.log("已发送60次请求，停止请求"), null;
      })();
      if (user) {
        clearInterval(interval), console.log("登录成功！"), settings.token = user.token.split("|")[0];
        const imgContainer = document.getElementById("imgContainer");
        imgContainer && (imgContainer.style.display = "none");
        const username = document.getElementById("username");
        username && (username.innerHTML = user.nickname), settings.username = user.nickname, 
        await syncUserAvatar(user);
        const createTime = document.getElementById("createTime"), userCreatedTime = new Date(user.createdTime), formattedDate = `${userCreatedTime.getMonth() + 1}/${userCreatedTime.getDate()}/${userCreatedTime.getFullYear()}`;
        createTime && (createTime.textContent = formattedDate), settings.createTime = formattedDate;
        const userInfoContainer = document.getElementById("userInfoContainer");
        return userInfoContainer && (userInfoContainer.style.display = "flex"), user;
      }
    }), 3e3);
  }
  async function toggleButtonState(button, isLoading = !0, loginState) {
    const iconContainer = button.querySelector(".icon");
    if (!iconContainer) return;
    isLoading ? (iconContainer.innerHTML = '\n            <div class="wrapper">\n                <div class="circle"></div>\n                <div class="circle"></div>\n                <div class="circle"></div>\n            </div>\n        ', 
    button.classList.add("loading")) : (iconContainer.innerHTML = '\n            <svg viewBox="0 0 24 24">\n                <path fill="none" d="M0 0h24v24H0z"/>\n                <path fill="currentColor" d="M16.172 11l-5.364-5.364 1.414-1.414L20 12l-7.778 7.778-1.414-1.414L16.172 13H4v-2z"/>\n            </svg>\n        ', 
    button.classList.remove("loading")), console.log("切换状态");
    const code = await async function() {
      try {
        const requestBody = {}, response = await fetch("https://app.zaizhexue.top/trigger_login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(requestBody)
        });
        if (!response.ok) throw new Error("网络请求失败");
        return (await response.json()).verification_code;
      } catch (error) {
        return console.error("请求失败:", error), null;
      }
    }();
    iconContainer.innerHTML = `<div class="VerificationCode">${code}<div>`, loginState.code = code, 
    button.disabled = !0, pollLogin(code, loginState);
  }
  createButton.styleAdded = !1;
  let autoPlay_isRunning = !1, autoPlay_runId = 0, cancelWait = null;
  function findEditors() {
    return [ ...document.querySelectorAll('[class*="cke_browser_webkit"]') ].filter((editor => editor.querySelector("iframe") && !1 !== editor.checkVisibility?.()));
  }
  function initializeEditorSync() {
    if (document.querySelector(".ckeditor-container")) return void displayErrorNotification("请勿重复点击", [ "检测到页面中已存在替换后的输入框，已跳过执行解除限制操作" ]);
    const elements = findEditors();
    0 != elements.length ? (elements.forEach((function(element, index) {
      if (!document.getElementById("editor-new-" + index)) {
        var editorContainer = document.createElement("div");
        editorContainer.classList.add("ckeditor-container"), editorContainer.id = "editor-new-" + index, 
        editorContainer.style.marginTop = "10px";
        var hintContainer = document.createElement("div");
        hintContainer.classList.add("editor-hint"), hintContainer.style.marginBottom = "10px", 
        hintContainer.textContent = "在下面输入的内容将同步至上方的输入框，下方的输入框已解除粘贴限制";
        var iframe = element.querySelector("iframe");
        if (iframe) {
          var iframeBody = iframe.contentWindow.document.body;
          element.parentNode.insertBefore(editorContainer, element.nextSibling), element.parentNode.insertBefore(hintContainer, editorContainer), 
          CKEDITOR.replace("editor-new-" + index, {
            on: {
              instanceReady: function() {
                var newEditor = CKEDITOR.instances["editor-new-" + index];
                newEditor.on("change", (function() {
                  iframeBody.innerHTML = newEditor.getData();
                })), iframeBody.addEventListener("input", (function() {
                  newEditor.setData(iframeBody.innerHTML);
                })), newEditor.setData(iframeBody.innerHTML);
              }
            }
          });
        }
      }
    })), displaySuccessNotification("解除粘贴限制成功", "现在可以直接将复制的内容粘贴到输入框中了")) : displayErrorNotification("未检测到输入框", [ "请在有粘贴限制的输入框的页面点击按钮" ]);
  }
  const CHAPTER_SERVICES = [ "/jxxt/api/course/courseStudent/getStudentCourseChapters", "/jxxt/api/course/courseStudent/v2/getStudentCourseChapters" ];
  async function handleXhrLoad() {
    const fullUrl = this._zeUrl;
    if (!fullUrl) return;
    if (this.responseType && "text" !== this.responseType) return;
    const raw = this.responseText || "";
    if (!/^\s*[\[{]/.test(raw)) return;
    let response;
    try {
      response = JSON.parse(raw);
    } catch (e) {
      return void debugLog("[ZE请求] 响应不是有效的 JSON", fullUrl.href, e);
    }
    const urlParams = new URLSearchParams(fullUrl.search), service = urlParams.get("service");
    try {
      if (response && response.data && response.data.paperSubjectList && (runtime.cachedPaperSubjectList = response.data.paperSubjectList, 
      runtime.paperData = response, runtime.paperData.data && runtime.paperData.data.hasOwnProperty("stuName") && delete runtime.paperData.data.stuName, 
      checkRightAnswer(runtime.paperData))) {
        localStorage.setItem("originalJsonCopy", JSON.stringify(runtime.paperData));
        try {
          const paperId = runtime.paperData.data.id, remote = await fetchOriginalJson(paperId, !1);
          remote && remote.has_original_json ? console.log("Paper exists with original JSON") : (console.log("No paper found, uploading..."), 
          async function() {
            console.log(runtime.paperData);
            try {
              const response = await fetch("https://app.zaizhexue.top/upload", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json"
                },
                body: JSON.stringify(runtime.paperData)
              }), data = await response.json();
              console.log("Success:", data);
            } catch (error) {
              console.error("Error:", error);
            }
          }());
        } catch (error) {
          console.error("Error checking originalJson:", error);
        }
      }
      if (CHAPTER_SERVICES.includes(service)) if (Array.isArray(response.data)) {
        const courseId = urlParams.get("params[courseId]") || response.data[0]?.courseId || null;
        !function(courseId, chapters) {
          if (latestCourseChapters = {
            courseId: courseId,
            data: chapters
          }, !courseId) return;
          const key = "CourseChapters:" + courseId, value = JSON.stringify(chapters), cachedKeys = () => Object.keys(localStorage).filter((k => k.startsWith("CourseChapters:") && k !== key));
          localStorage.removeItem("CourseChapters"), cachedKeys().slice(4).forEach((k => localStorage.removeItem(k)));
          try {
            localStorage.setItem(key, value);
          } catch (e) {
            cachedKeys().forEach((k => localStorage.removeItem(k)));
            try {
              localStorage.setItem(key, value);
            } catch (err) {
              console.log("[ZE章节] 章节数据过大，只保存在当前页面内存中", err);
            }
          }
        }(courseId, response), console.log("[ZE章节] 已更新章节数据，课程号:", courseId);
      } else console.log("[ZE章节] 章节接口返回的不是章节列表:", response.message); else Array.isArray(response.data) && response.data.some((item => item && Array.isArray(item.children))) && debugLog("[ZE章节] 响应像章节目录，但接口地址不在列表里，未保存", service, fullUrl.href);
      fullUrl.href.includes("https://course-center-detail.zjlll.cn/api/s-course/stu/chapter/tree/") && (localStorage.setItem("CourseChaptersZJLLL", raw), 
      debugLog("[ZE章节] 已写入 CourseChaptersZJLLL", fullUrl.href));
    } catch (e) {
      console.log("Error processing response:", fullUrl.href, e);
    }
  }
  function normalizeCaptcha(text) {
    const code = String(text || "").replace(/\s/g, "");
    return /^[a-z\d]{5}$/i.test(code) ? code : "";
  }
  function createCaptchaRecognizer({endpoint: endpoint = "https://app.zaizhexue.top/recognize_captcha", fetch: send = globalThis.fetch} = {}) {
    let disposed = !1;
    const controllers = new Set;
    return {
      async recognize(image) {
        if (disposed) throw new Error("识别已停止");
        const source = image.getAttribute("src") || "";
        if (!image.complete || !image.naturalWidth || !image.naturalHeight || image.naturalWidth > 512 || image.naturalHeight > 256 || source.length > 128032 || !/^data:image\/(?:png|jpeg);base64,[a-z\d+/=]+$/i.test(source)) throw new Error("验证码图片尚未就绪，请稍后重试");
        const controller = new AbortController;
        controllers.add(controller);
        const timer = setTimeout((() => controller.abort()), 15e3);
        try {
          const response = await send(endpoint, {
            method: "POST",
            credentials: "omit",
            referrerPolicy: "no-referrer",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              image_base64: source.slice(source.indexOf(",") + 1)
            }),
            signal: controller.signal
          });
          if (disposed) throw new Error("识别已停止");
          const result = await response.json();
          if (!response.ok || 0 !== result.code) {
            if (429 === response.status) throw new Error("识别请求过于频繁，请稍后重试或手动输入");
            throw new Error("识别服务暂不可用，请重试或手动输入");
          }
          return normalizeCaptcha(result.captcha_code);
        } finally {
          clearTimeout(timer), controllers.delete(controller);
        }
      },
      dispose() {
        disposed = !0;
        for (const controller of controllers) controller.abort();
        controllers.clear();
      }
    };
  }
  const INITIALIZED = "data-zerror-login-captcha-initialized";
  function isZjoocLoginPage(location) {
    return "https:" === location.protocol && "background.zjooc.cn" === location.hostname && /^\/gxptLogin\/?$/.test(location.pathname);
  }
  !function() {
    const isLoginPage = isZjoocLoginPage(window.location);
    if (document.getElementById("scriptWindow-root")) return;
    if (window.top != window) return void console.log("当前脚本在iframe中执行，窗口不渲染");
    const style = document.createElement("style");
    if (style.type = "text/css", style.textContent = '.answer {\n    background-color: #f5f5f5;\n    padding: 2px 8px;\n    border-radius: 3px;\n    cursor: pointer;\n    transition: background-color 0.3s ease;\n    margin: 5px;\n}\n\n.answer:hover {\n    background-color: #e0e0e0;\n\n}\n\n.ze-tiku-credit {\n    display: flex;\n    align-items: center;\n    flex-wrap: wrap;\n    gap: 4px;\n    margin-top: 6px;\n    font-size: 12px;\n    font-weight: 400;\n    line-height: 1.4;\n    color: #8e8e93;\n}\n\n.answer-display .ze-tiku-credit,\n.answer-display .ze-tiku-credit-brand {\n    font-weight: 400;\n}\n\na.ze-tiku-credit-brand,\na.ze-tiku-credit-brand:link,\na.ze-tiku-credit-brand:visited,\na.ze-tiku-credit-brand:hover,\na.ze-tiku-credit-brand:active,\na.ze-tiku-credit-brand:focus,\na.ze-tiku-credit-brand:focus-visible {\n    display: inline-flex;\n    align-items: center;\n    gap: 4px;\n    padding: 1px 7px 1px 4px;\n    border: 0;\n    border-bottom: 0;\n    border-radius: 999px;\n    background: #fff1e0;\n    color: #a06b28;\n    -webkit-text-fill-color: #a06b28;\n    font-weight: 400;\n    text-decoration: none !important;\n    text-decoration-line: none !important;\n    box-shadow: none;\n    outline: none;\n    cursor: pointer;\n}\n\na.ze-tiku-credit-brand:hover {\n    background: #ffe4c7;\n    color: #8a5a20;\n    -webkit-text-fill-color: #8a5a20;\n}\n\n.ze-tiku-credit .ze-link-icon,\n.ze-tiku-credit .ze-tiku-credit-icon {\n    width: 14px;\n    height: 14px;\n    border-radius: 3px;\n    object-fit: contain;\n    flex-shrink: 0;\n}\n\n/* 固定窗口样式 */\n#scriptWindow-root {\n    position: fixed;\n    inset: 0;\n    z-index: 10000;\n    overflow: hidden;\n    pointer-events: none;\n}\n\n#scriptWindow {\n    --ze-header-height: 40px;\n    --ze-border-width: 1px;\n    position: absolute;\n    top: 10px;\n    left: 10px;\n    display: flex;\n    flex-direction: column;\n    width: min(300px, 100%);\n    max-height: 100%;\n    box-sizing: border-box;\n    color: #1d1d1f;\n    background: rgba(255, 255, 255, 0.58);\n    -webkit-backdrop-filter: blur(24px) saturate(180%);\n    backdrop-filter: blur(24px) saturate(180%);\n    pointer-events: auto;\n    box-shadow:\n        0 2px 6px rgba(0, 0, 0, 0.12),\n        0 8px 20px rgba(0, 0, 0, 0.24),\n        inset 0 1px 0 rgba(255, 255, 255, 0.55);\n    border-radius: 12px;\n    border: var(--ze-border-width) solid rgba(255, 255, 255, 0.48);\n    overflow: hidden;\n    isolation: isolate;\n    animation: ze-glass-in 280ms ease-out;\n}\n\n@keyframes ze-glass-in {\n    from {\n        opacity: 0;\n        transform: scale(0.96);\n        -webkit-backdrop-filter: blur(0) saturate(100%);\n        backdrop-filter: blur(0) saturate(100%);\n    }\n\n    to {\n        opacity: 1;\n        transform: scale(1);\n        -webkit-backdrop-filter: blur(24px) saturate(180%);\n        backdrop-filter: blur(24px) saturate(180%);\n    }\n}\n\n#window-header {\n    flex: none;\n    box-sizing: border-box;\n    height: var(--ze-header-height);\n    background: rgba(88, 88, 94, 0.28);\n    -webkit-backdrop-filter: blur(24px) saturate(160%);\n    backdrop-filter: blur(24px) saturate(160%);\n    color: #1d1d1f;\n    padding: 0 10px;\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    cursor: move;\n    user-select: none;\n    -webkit-user-select: none;\n    border-bottom: 1px solid rgba(255, 255, 255, 0.22);\n    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28);\n}\n\n#window-header,\n#window-header * {\n    user-select: none;\n    -webkit-user-select: none;\n}\n\n#window-header img {\n    -webkit-user-drag: none;\n}\n\n#window-header button {\n    background: transparent;\n    border: none;\n    padding: 0;\n    color: #1d1d1f;\n    cursor: pointer;\n    display: flex;\n    align-items: center;\n}\n\n#window-header button svg path:last-child {\n    fill: currentColor;\n}\n\n#window-navBar {\n    --ease: linear(0,\n            0.1641 3.52%,\n            0.311 7.18%,\n            0.4413 10.99%,\n            0.5553 14.96%,\n            0.6539 19.12%,\n            0.738 23.5%,\n            0.8086 28.15%,\n            0.8662 33.12%,\n            0.9078 37.92%,\n            0.9405 43.12%,\n            0.965 48.84%,\n            0.9821 55.28%,\n            0.992 61.97%,\n            0.9976 70.09%,\n            1);\n    position: relative;\n    width: 52px;\n    flex-shrink: 0;\n    margin: 0;\n    padding: 10px 0;\n    background: transparent;\n    border: none;\n    display: flex;\n    flex-direction: column;\n    align-items: center;\n}\n\n#window-navBar .nav-indicator {\n    position: absolute;\n    top: 10px;\n    left: 9px;\n    width: 34px;\n    height: 34px;\n    border-radius: 10px;\n    background: #2BA8FB;\n    pointer-events: none;\n    transition: transform 0.3s var(--ease);\n}\n\n#window-navBar[data-active="settings"] .nav-indicator {\n    transform: translateY(34px);\n}\n\n#window-navBar[data-active="links"] .nav-indicator {\n    transform: translateY(68px);\n}\n\n.window-pageLink {\n    width: 100%;\n    height: 34px;\n    padding: 0;\n    border: 0;\n    background: transparent;\n    color: gray;\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    border-radius: 10px;\n    cursor: pointer;\n    position: relative;\n    z-index: 1;\n    font-weight: 600;\n    transition: color 0.3s ease;\n}\n\n.window-pageLink:hover {\n    color: #555;\n}\n\n.window-pageLink:active {\n    transform: scale(0.97);\n}\n\n.window-pageLink.is-active,\n.window-pageLink.is-active:hover {\n    color: #fff;\n}\n\n.ze-action-button {\n    padding: 12.5px 30px;\n    border: 0;\n    outline: none;\n    box-shadow: none;\n    border-radius: 10px;\n    margin-left: 10px;\n    margin-right: 10px;\n    background: #e8e8e8;\n    color: #1d1d1f;\n    font-weight: 700;\n    cursor: pointer;\n    transition: background-color 150ms ease, transform 100ms ease-out;\n}\n\n.ze-action-button:hover {\n    background: #d8d8d8;\n}\n\n.ze-action-button:active {\n    transform: scale(0.97);\n}\n\n.ze-links {\n    display: flex;\n    flex-direction: column;\n    gap: 12px;\n}\n\n.ze-links-group {\n    display: flex;\n    flex-direction: column;\n    gap: 6px;\n}\n\n.ze-links-title {\n    font-size: 11px;\n    font-weight: 700;\n    color: #6e6e73;\n    letter-spacing: 0.04em;\n    padding: 0 2px;\n}\n\n.ze-link-card {\n    display: flex;\n    align-items: flex-start;\n    gap: 8px;\n    padding: 8px 10px;\n    border: 0;\n    border-radius: 10px;\n    background: #f3f3f3;\n    color: #1d1d1f;\n    text-decoration: none;\n    cursor: pointer;\n}\n\n.ze-link-card .ze-link-icon {\n    flex-shrink: 0;\n    width: 20px;\n    height: 20px;\n    margin-top: 1px;\n}\n\n.ze-link-card img.ze-link-icon {\n    object-fit: contain;\n    border-radius: 5px;\n}\n\n.ze-link-card svg.ze-link-icon {\n    fill: currentColor;\n}\n\n.ze-link-card .ze-link-text {\n    min-width: 0;\n    flex: 1;\n}\n\n.ze-link-card:hover {\n    background: #e8e8e8;\n}\n\n.ze-link-card strong {\n    display: block;\n    font-size: 13px;\n    line-height: 1.3;\n    margin-bottom: 2px;\n}\n\n.ze-link-card .ze-link-text > span {\n    display: block;\n    font-size: 12px;\n    color: #6e6e73;\n    line-height: 1.35;\n}\n\n.ze-link-tags {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 4px;\n    margin-top: 6px;\n}\n\n.ze-link-tag {\n    display: inline-flex;\n    align-items: center;\n    padding: 2px 6px;\n    border-radius: 6px;\n    background: rgba(29, 29, 31, 0.06);\n    color: #555;\n    font-size: 10px;\n    line-height: 1.4;\n    white-space: nowrap;\n}\n\n.ze-link-tag.is-wip {\n    color: #8a6d3b;\n    background: rgba(255, 193, 7, 0.18);\n}\n\n.ze-link-badge {\n    display: inline-flex;\n    margin-top: 5px;\n    padding: 2px 6px;\n    border-radius: 6px;\n    background: rgba(0, 115, 235, 0.12);\n    color: #0066cc;\n    font-size: 10px;\n    font-style: normal;\n    line-height: 1.4;\n}\n\n.window-pageLink svg {\n    width: 20px;\n    height: 20px;\n    stroke: currentColor;\n}\n\n#window-content {\n    min-height: 0;\n    overflow: clip;\n    transition: height 220ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n#window-content-layout {\n    display: flex;\n    max-height: max(0px, calc(100dvh - var(--ze-header-height) - 2 * var(--ze-border-width)));\n}\n\n#window-content[hidden],\n.ze-home-actions > [hidden] {\n    display: none !important;\n}\n\n.ze-home-actions {\n    display: flex;\n    flex-direction: column;\n    gap: 18px;\n    padding: 6px 0;\n}\n\n.ze-home-empty {\n    margin: 8px 10px;\n    color: #6e6e73;\n    font-size: 13px;\n}\n\n#window-display {\n    flex: 1;\n    min-width: 0;\n    min-height: 0;\n    padding: 10px 6px 10px 10px;\n    overflow-x: hidden;\n    overflow-y: auto;\n    scrollbar-width: thin;\n    scrollbar-color: rgba(29, 29, 31, 0.28) transparent;\n    opacity: 1;\n    transform: translateY(0);\n    transition:\n        opacity 160ms cubic-bezier(0.23, 1, 0.32, 1),\n        transform 160ms cubic-bezier(0.23, 1, 0.32, 1);\n}\n\n#window-display::-webkit-scrollbar {\n    width: 6px;\n}\n\n#window-display::-webkit-scrollbar-track {\n    background: transparent;\n}\n\n#window-display::-webkit-scrollbar-thumb {\n    background: rgba(29, 29, 31, 0.22);\n    border-radius: 999px;\n}\n\n#window-display.is-switching {\n    opacity: 0;\n    transform: translateY(4px);\n}\n\n#userInfoContainer {\n    display: flex;\n    align-items: center;\n    gap: 10px;\n    margin: 2px 0 12px;\n}\n\n#userTextContainer {\n    display: flex;\n    flex-direction: column;\n    justify-content: center;\n    min-width: 0;\n}\n\n#username {\n    font-family: "SmileySans-Oblique", "SF Pro Text", "PingFang SC", "Helvetica Neue", sans-serif;\n    font-size: 15px;\n    font-weight: 600;\n    line-height: 1.25;\n    letter-spacing: 0.01em;\n    color: #1d1d1f;\n}\n\n#createTime {\n    margin-top: 2px;\n    font-family: "SmileySans-Oblique", "SF Pro Text", "PingFang SC", "Helvetica Neue", sans-serif;\n    font-size: 11px;\n    font-weight: 500;\n    line-height: 1.3;\n    letter-spacing: 0.01em;\n    color: #8e8e93;\n}\n\n.ze-user-avatar {\n    flex-shrink: 0;\n    overflow: hidden;\n    border-radius: 50%;\n    line-height: 0;\n}\n\n.ze-user-avatar svg {\n    display: block;\n    width: 100%;\n    height: 100%;\n}\n\n#checklist {\n    --background: #fff;\n    --text: #414856;\n    --check: #4f29f0;\n    --disabled: #c3c8de;\n    --width: 280px;\n    --height: 180px;\n    --border-radius: 10px;\n    overflow-y: auto;\n    /* 内容超出时显示滚动条 */\n    overflow-x: hidden;\n    /* 内容超出时显示滚动条 */\n    background: var(--background);\n    width: var(--width);\n    max-height: 180px;\n    border-radius: var(--border-radius);\n    position: relative;\n    box-shadow: 0 10px 30px rgba(65, 72, 86, 0.05);\n    display: grid;\n    grid-template-columns: 30px auto;\n    align-items: center;\n    justify-content: left;\n}\n\n#checklist label {\n    color: var(--text);\n    position: relative;\n    cursor: pointer;\n    display: grid;\n    align-items: center;\n    width: fit-content;\n    transition: color 0.3s ease;\n    margin-right: 0px;\n}\n\n#checklist label::before,\n#checklist label::after {\n    content: "";\n    position: absolute;\n}\n\n#checklist label::before {\n    height: 2px;\n    width: 8px;\n    left: -27px;\n    background: var(--check);\n    border-radius: 2px;\n    transition: background 0.3s ease;\n}\n\n#checklist label:after {\n    height: 4px;\n    width: 4px;\n    top: 8px;\n    left: -25px;\n    border-radius: 50%;\n}\n\n#checklist input[type="checkbox"] {\n    position: relative;\n    height: 15px;\n    width: 15px;\n    outline: none;\n    border: 0;\n    margin: 0 15px 0 0;\n    cursor: pointer;\n    background: var(--background);\n    display: grid;\n    align-items: center;\n    margin-right: 20px;\n}\n\n#checklist input[type="checkbox"]::before,\n#checklist input[type="checkbox"]::after {\n    content: "";\n    position: absolute;\n    height: 2px;\n    top: auto;\n    background: var(--check);\n    border-radius: 2px;\n}\n\n#checklist input[type="checkbox"]::before {\n    width: 0px;\n    right: 60%;\n    transform-origin: right bottom;\n}\n\n#checklist input[type="checkbox"]::after {\n    width: 0px;\n    left: 40%;\n    transform-origin: left bottom;\n}\n\n#checklist input[type="checkbox"]:checked::before {\n    animation: check-01 0.4s ease forwards;\n}\n\n#checklist input[type="checkbox"]:checked::after {\n    animation: check-02 0.4s ease forwards;\n}\n\n#checklist input[type="checkbox"]:checked+label {\n    color: var(--disabled);\n    animation: move 0.3s ease 0.1s forwards;\n}\n\n#checklist input[type="checkbox"]:checked+label::before {\n    background: var(--disabled);\n    animation: slice 0.4s ease forwards;\n}\n\n#checklist input[type="checkbox"]:checked+label::after {\n    animation: firework 0.5s ease forwards 0.1s;\n}\n\n@keyframes move {\n    50% {\n        padding-left: 8px;\n        padding-right: 0px;\n    }\n\n    100% {\n        padding-right: 4px;\n    }\n}\n\n@keyframes slice {\n    60% {\n        width: 100%;\n        left: 4px;\n    }\n\n    100% {\n        width: 100%;\n        left: -2px;\n        padding-left: 0;\n    }\n}\n\n@keyframes check-01 {\n    0% {\n        width: 4px;\n        top: auto;\n        transform: rotate(0);\n    }\n\n    50% {\n        width: 0px;\n        top: auto;\n        transform: rotate(0);\n    }\n\n    51% {\n        width: 0px;\n        top: 8px;\n        transform: rotate(45deg);\n    }\n\n    100% {\n        width: 5px;\n        top: 8px;\n        transform: rotate(45deg);\n    }\n}\n\n@keyframes check-02 {\n    0% {\n        width: 4px;\n        top: auto;\n        transform: rotate(0);\n    }\n\n    50% {\n        width: 0px;\n        top: auto;\n        transform: rotate(0);\n    }\n\n    51% {\n        width: 0px;\n        top: 8px;\n        transform: rotate(-45deg);\n    }\n\n    100% {\n        width: 10px;\n        top: 8px;\n        transform: rotate(-45deg);\n    }\n}\n\n@keyframes firework {\n    0% {\n        opacity: 1;\n        box-shadow: 0 0 0 -2px #4f29f0, 0 0 0 -2px #4f29f0, 0 0 0 -2px #4f29f0, 0 0 0 -2px #4f29f0, 0 0 0 -2px #4f29f0, 0 0 0 -2px #4f29f0;\n    }\n\n    30% {\n        opacity: 1;\n    }\n\n    100% {\n        opacity: 0;\n        box-shadow: 0 -15px 0 0px #4f29f0, 14px -8px 0 0px #4f29f0, 14px 8px 0 0px #4f29f0, 0 15px 0 0px #4f29f0, -14px 8px 0 0px #4f29f0, -14px -8px 0 0px #4f29f0;\n    }\n}\n\n.body-container {\n    place-items: left;\n    align-content: left;\n    font-family: "SF Pro Text", "SF Pro Icons", "AOS Icons", "Helvetica Neue",\n        Helvetica, Arial, sans-serif, system-ui;\n\n}\n\n.radio-input {\n    --pad: 3px;\n    --ease: linear(0,\n            0.1641 3.52%,\n            0.311 7.18%,\n            0.4413 10.99%,\n            0.5553 14.96%,\n            0.6539 19.12%,\n            0.738 23.5%,\n            0.8086 28.15%,\n            0.8662 33.12%,\n            0.9078 37.92%,\n            0.9405 43.12%,\n            0.965 48.84%,\n            0.9821 55.28%,\n            0.992 61.97%,\n            0.9976 70.09%,\n            1);\n    position: relative;\n    display: flex;\n    align-items: stretch;\n    width: 136px;\n    padding: var(--pad);\n    border: 0;\n    border-radius: 10px;\n    background-color: #e8e8e8;\n    color: #000;\n    overflow: hidden;\n}\n\n.radio-input input {\n    display: none;\n}\n\n.radio-input label {\n    flex: 1;\n    z-index: 1;\n    display: flex;\n    justify-content: center;\n    align-items: center;\n    padding: 6px 0;\n    cursor: pointer;\n    font-weight: 600;\n    font-size: 12px;\n    letter-spacing: 0;\n    color: gray;\n}\n\n.radio-input label:has(input:checked) {\n    color: #fff;\n}\n\n.selection,\n.selection2 {\n    display: none;\n    position: absolute;\n    top: var(--pad);\n    bottom: var(--pad);\n    left: var(--pad);\n    width: calc((100% - var(--pad) * 2) / 4);\n    height: auto;\n    border-radius: 8px;\n    background-color: #2BA8FB;\n    z-index: 0;\n}\n\n.radio-input label:has(input:checked)~.selection,\n.radio-input label:has(input:checked)~.selection2 {\n    display: block;\n}\n\n.radio-input label:nth-child(1):has(input:checked)~.selection,\n.radio-input label:nth-child(1):has(input:checked)~.selection2 {\n    transform: translateX(0);\n}\n\n.radio-input label:nth-child(2):has(input:checked)~.selection,\n.radio-input label:nth-child(2):has(input:checked)~.selection2 {\n    transform: translateX(100%);\n}\n\n.radio-input label:nth-child(3):has(input:checked)~.selection,\n.radio-input label:nth-child(3):has(input:checked)~.selection2 {\n    transform: translateX(200%);\n}\n\n.radio-input label:nth-child(4):has(input:checked)~.selection,\n.radio-input label:nth-child(4):has(input:checked)~.selection2 {\n    transform: translateX(300%);\n}\n\n.selection {\n    transition: transform 0.3s var(--ease);\n}\n\n.selection2 {\n    transition: transform 0.2s var(--ease);\n}\n\n.ze-speed-row {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    width: 89%;\n    gap: 8px;\n}\n\n.ze-speed-row .ze-speed-label {\n    flex-shrink: 0;\n    white-space: nowrap;\n}\n\n.question-mark{\n    display: flex;\n    justify-content: center;\n    align-items: center;\n}\n\n.question-mark:hover{\n    cursor: pointer;\n}\n\n@media (prefers-reduced-transparency: reduce) {\n    #scriptWindow {\n        background: #fff;\n        -webkit-backdrop-filter: none;\n        backdrop-filter: none;\n        border: 1px solid #ddd;\n        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.16), 0 8px 18px rgba(0, 0, 0, 0.32);\n    }\n\n    #window-header {\n        background: #d8d8dc;\n        color: #1d1d1f;\n        -webkit-backdrop-filter: none;\n        backdrop-filter: none;\n    }\n\n    #window-navBar {\n        background: transparent;\n        border: none;\n    }\n}\n\n@media (prefers-reduced-motion: reduce) {\n    #scriptWindow {\n        animation: none;\n    }\n\n    #window-navBar .nav-indicator,\n    #window-content,\n    #window-display {\n        transition: none;\n    }\n}\n\n/* 助手面板、弹窗、通知和答题提示共用手账配色。 */\n#scriptWindow,\ndialog.ze-dialog,\n#ze-notifications,\n.ze-answer-note,\n.ze-blank-answer-summary {\n    --ze-ink: #63564d;\n    --ze-paper: #fffaf0;\n    --ze-pink: #f5d9d4;\n    --ze-green: #dce8d0;\n    --ze-paper-dots: radial-gradient(#c8b79940 0.7px, transparent 0.7px) 0 0 / 9px 9px;\n    --ze-paper-radius: 19px 22px 17px 24px / 23px 17px 23px 19px;\n    --ze-paper-shadow: 4px 5px 0 #d9c7af, 6px 9px 18px #63564d24;\n    font-family: \'SmileySans-Oblique\', \'Kaiti SC\', KaiTi, \'PingFang SC\', sans-serif;\n}\n\n.ze-blank-answer-summary {\n    display: grid;\n    justify-items: start;\n    gap: 8px;\n    margin-block-start: 10px;\n    color: var(--ze-ink);\n    font-size: 14px;\n}\n\n.ze-answer-note {\n    box-sizing: border-box;\n    width: fit-content;\n    max-width: 100%;\n    margin-block-start: 8px;\n    padding: 8px 10px 10px;\n    color: var(--ze-ink);\n    background: var(--ze-paper) var(--ze-paper-dots);\n    border: 1.5px solid #b3a28d;\n    border-radius: 10px 13px 10px 12px;\n    box-shadow: 1px 2px 0 #e5d7c2;\n    text-align: start;\n    font-size: 13px;\n    line-height: 1.4;\n}\n\n.ze-blank-answer-summary .ze-answer-note { margin-block-start: 0; }\n\n.common_look .questiono-item { scroll-margin-block-start: 64px; }\n\n.questiono-item > :is(.ze-answer-note, .ze-blank-answer-summary, .ze-tiku-credit.modified),\n.questiono-main > :is(.ze-answer-note, .ze-blank-answer-summary, .ze-tiku-credit.modified) {\n    clear: both;\n    margin-inline: 15px;\n    max-width: calc(100% - 30px);\n}\n\n.ze-answer-note-header {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: baseline;\n    gap: 3px 8px;\n    padding-bottom: 5px;\n    border-bottom: 1px dashed #c5b7a2;\n}\n\n.ze-answer-note-header span {\n    color: #796d59;\n    font-size: 12px;\n    font-weight: 400;\n}\n\n.ze-answer-note-values {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 7px;\n    padding-top: 7px;\n}\n\n.ze-answer-note-content {\n    padding-top: 7px;\n    overflow-wrap: anywhere;\n}\n\n.ze-answer-note-content img {\n    max-width: 100%;\n    height: auto;\n}\n\n.ze-answer-note .ze-answer-note-chip {\n    box-sizing: border-box;\n    min-width: 0;\n    max-width: 100%;\n    margin: 0;\n    padding: 3px 8px;\n    color: #425235;\n    background: var(--ze-green);\n    border: 1px solid #8f9b82;\n    border-radius: 7px 9px 6px 9px;\n    box-shadow: 1px 1px 0 #bcbaa3;\n    text-align: start;\n    white-space: normal;\n    overflow-wrap: anywhere;\n    font: 500 13px/1.4 system-ui, sans-serif;\n}\n\n.ze-answer-note button.ze-answer-note-chip:hover { background: #cbdcbe; }\n.ze-answer-note button.ze-answer-note-chip:active { box-shadow: none; }\n.ze-answer-note button.ze-answer-note-chip:focus-visible {\n    outline: 2px dashed #9b715c;\n    outline-offset: 2px;\n}\n\n#scriptWindow {\n    --ze-header-height: 46px;\n    --ze-border-width: 2px;\n    color: var(--ze-ink);\n    background: var(--ze-paper) var(--ze-paper-dots);\n    border: var(--ze-border-width) solid var(--ze-ink);\n    border-radius: var(--ze-paper-radius);\n    box-shadow: var(--ze-paper-shadow);\n    -webkit-backdrop-filter: none;\n    backdrop-filter: none;\n    animation: ze-paper-in 220ms ease-out;\n}\n\n@keyframes ze-paper-in {\n    from { opacity: 0; transform: translateY(5px) rotate(-1deg); }\n    to { opacity: 1; transform: translateY(0) rotate(0); }\n}\n\n#scriptWindow #window-header {\n    background: #f3e7d3;\n    border-bottom: 2px dashed #a79581;\n    box-shadow: none;\n    -webkit-backdrop-filter: none;\n    backdrop-filter: none;\n    color: var(--ze-ink);\n    padding: 0 12px;\n}\n\n#scriptWindow #window-header > div {\n    align-items: center;\n    min-width: 0;\n}\n\n#scriptWindow #window-header > div::before {\n    content: \'•ᴗ•\';\n    display: grid;\n    place-items: center;\n    flex: none;\n    width: 25px;\n    height: 24px;\n    font: 700 13px/1 sans-serif;\n    color: #77574e;\n    background: #f7d5cd;\n    border: 1.5px solid var(--ze-ink);\n    border-radius: 42% 48% 44% 46%;\n    transform: rotate(-7deg);\n    box-shadow: 1px 1px 0 #bfa68e;\n}\n\n#scriptWindow #window-header img { display: none; }\n\n#scriptWindow #window-header span {\n    font-size: 12px;\n    font-weight: 600;\n    letter-spacing: 0.2px;\n    overflow: hidden;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n}\n\n#scriptWindow #window-header button {\n    flex: none;\n    width: 25px;\n    height: 25px;\n    justify-content: center;\n    color: var(--ze-ink);\n    background: #fff9ee;\n    border: 1.5px solid var(--ze-ink);\n    border-radius: 8px 6px 9px 7px;\n    box-shadow: 1px 2px 0 #bda78c;\n}\n\n#scriptWindow #window-header button:active { transform: translateY(1px); box-shadow: none; }\n#scriptWindow #window-header button svg { width: 18px; height: 18px; }\n#scriptWindow #window-navBar { background: #f7eddd; border-right: 1px dashed #c5b7a2; }\n\n#scriptWindow #window-navBar .nav-indicator {\n    background: var(--ze-green);\n    border: 1.5px solid var(--ze-ink);\n    box-sizing: border-box;\n    border-radius: 10px 7px 11px 8px;\n    box-shadow: 1px 2px 0 #bcbaa3;\n}\n\n#scriptWindow .window-pageLink { color: #a29787; }\n#scriptWindow .window-pageLink:hover { color: var(--ze-ink); }\n#scriptWindow .window-pageLink.is-active { color: #526344; }\n#scriptWindow .window-pageLink svg { stroke-width: 1.7; }\n#scriptWindow .ze-home-actions { gap: 16px; padding: 9px 0 12px; }\n\n#scriptWindow .ze-action-button {\n    position: relative;\n    padding: 11px 20px;\n    margin: 0 10px 2px 6px;\n    background: #f6e5b7;\n    border: 1.7px solid var(--ze-ink);\n    border-radius: 10px 14px 10px 13px / 13px 9px 14px 10px;\n    box-shadow: 2px 3px 0 #c2af8f;\n    color: var(--ze-ink);\n    font-family: inherit;\n    font-size: 14px;\n    font-weight: 600;\n    transition: transform 120ms ease, box-shadow 120ms ease, background-color 120ms ease;\n}\n\n#scriptWindow .showAnswerButton { background: var(--ze-pink); }\n#scriptWindow .autoAnswerButton,\n#scriptWindow #autoplay-button-id { background: var(--ze-green); }\n\n#scriptWindow .autoAnswerButton[aria-pressed="true"] {\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    gap: 6px;\n    padding-inline: 9px;\n    overflow: hidden;\n}\n\n#scriptWindow .autoAnswerButton[aria-pressed="true"]::before {\n    content: \'\';\n    position: absolute;\n    inset: auto 0 0;\n    height: 3px;\n    background: #7f916f;\n    transform: scaleX(var(--ze-answer-progress, 0));\n    transform-origin: left;\n    transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1);\n    pointer-events: none;\n}\n\n#scriptWindow .ze-auto-answer-pencil-wrap {\n    position: relative;\n    flex: 0 0 16px;\n    height: 16px;\n}\n\n#scriptWindow .ze-auto-answer-pencil {\n    position: absolute;\n    inset: 0;\n    width: 100%;\n    height: 100%;\n}\n\n#scriptWindow .ze-auto-answer-pencil-mark {\n    position: absolute;\n    inset: auto 2px 0 0;\n    height: 1.5px;\n    border-radius: 30% 70% 35% 60%;\n    background: currentColor;\n    transform: scaleX(0.36) rotate(-5deg);\n    transform-origin: left;\n    opacity: 0.65;\n}\n\n#scriptWindow .ze-auto-answer-count {\n    color: #526344;\n    font-size: 12px;\n    font-variant-numeric: tabular-nums;\n    white-space: nowrap;\n}\n\n@media (prefers-reduced-motion: reduce) {\n    #scriptWindow .autoAnswerButton[aria-pressed="true"]::before { transition: none; }\n}\n\n#scriptWindow .ze-action-button:hover { transform: rotate(-1deg); filter: brightness(1.02); }\n#scriptWindow .ze-action-button:active { transform: translate(1px, 2px); box-shadow: 1px 1px 0 #c2af8f; }\n#scriptWindow .ze-action-button:disabled { opacity: 0.65; cursor: default; }\n#scriptWindow.ze-login-window #window-display { padding: 12px; }\n#scriptWindow #zerror-login-captcha {\n    display: flex;\n    flex-direction: column;\n    align-items: flex-start;\n    gap: 9px;\n    font-size: 13px;\n    line-height: 1.5;\n}\n#scriptWindow #zerror-login-captcha .ze-action-button {\n    margin: 0;\n    padding: 6px 12px;\n    font-size: inherit;\n}\n#scriptWindow button:focus-visible, #scriptWindow a:focus-visible {\n    outline: 2px dashed #9b715c;\n    outline-offset: 3px;\n}\n\n#scriptWindow .ze-link-card {\n    background: #fffdf6;\n    color: var(--ze-ink);\n    border: 1.5px solid #b3a28d;\n    border-radius: 8px 12px 9px 11px;\n    box-shadow: 1px 2px 0 #e5d7c2;\n}\n\n#scriptWindow .ze-link-card:hover { background: #f8edd9; }\n#scriptWindow .ze-link-card strong, #scriptWindow #username { color: var(--ze-ink); }\n#scriptWindow .ze-links-title, #scriptWindow .ze-home-empty { color: #8a7664; }\n#scriptWindow .ze-link-text > span, #scriptWindow #createTime { color: #8a7f71; }\n#scriptWindow .ze-link-tag { background: #eee9d7; color: #796d59; }\n#scriptWindow .ze-link-badge { background: var(--ze-green); color: #526344; }\n#scriptWindow .ze-link-tag.is-wip { background: #f6e5b7; color: #856b3d; }\n#scriptWindow #window-display { scrollbar-color: #c4af95 transparent; }\n#scriptWindow #window-display::-webkit-scrollbar-thumb { background: #c4af95; }\n\n#scriptWindow .ze-answer-interval {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 8px;\n    margin-top: 12px;\n    width: 89%;\n    font-size: 13px;\n}\n\n#scriptWindow .ze-answer-interval > span {\n    display: inline-flex;\n    align-items: center;\n    gap: 5px;\n}\n\n#scriptWindow .ze-answer-interval input {\n    box-sizing: border-box;\n    width: 58px;\n    padding: 4px 6px;\n    border: 1.5px solid #a79581;\n    border-radius: 8px 10px 7px 9px;\n    background: var(--ze-paper);\n    color: var(--ze-ink);\n    font: inherit;\n}\n\n#scriptWindow .ze-answer-interval input:focus-visible {\n    outline: 2px dashed #9b715c;\n    outline-offset: 2px;\n}\n\n#scriptWindow .ze-shortcut-help {\n    margin-top: 12px;\n    padding-top: 8px;\n    border-top: 1px dashed #c5b7a2;\n    font-size: 13px;\n}\n\n#scriptWindow .ze-shortcut-help h3 {\n    margin: 0 0 6px;\n    font-size: 14px;\n}\n\n#scriptWindow .ze-shortcut-help dl { margin: 0; }\n\n#scriptWindow .ze-shortcut-help dl > div {\n    display: flex;\n    align-items: baseline;\n    justify-content: space-between;\n    flex-wrap: wrap;\n    gap: 4px 10px;\n    margin-bottom: 5px;\n}\n\n#scriptWindow .ze-shortcut-help dd { margin: 0; }\n\n#scriptWindow .ze-shortcut-help kbd {\n    padding: 1px 4px;\n    border: 1px solid #c5b7a2;\n    border-radius: 4px;\n    background: #fffdf6;\n    color: inherit;\n    font-size: 11px;\n    white-space: nowrap;\n}\n\n#scriptWindow .radio-input {\n    background: #f3ebdc;\n    border: 1.5px solid #a79581;\n    border-radius: 9px 12px 8px 11px;\n    box-shadow: 1px 2px 0 #dccbb1;\n}\n\n#scriptWindow .radio-input label { color: #9a8b78; }\n#scriptWindow .radio-input label:has(input:checked) { color: #526344; }\n#scriptWindow .selection, #scriptWindow .selection2 {\n    background: var(--ze-green);\n    border-radius: 7px 9px 6px 8px;\n}\n\n#scriptWindow .switch .slider {\n    background: #e9dece !important;\n    border: 1.5px solid #a79581 !important;\n    border-radius: 12px 15px 12px 14px !important;\n    box-shadow: 1px 2px 0 #d1bea4;\n    width: 54px !important;\n    height: 27px !important;\n}\n\n#scriptWindow .switch:has(input:checked) .slider { background: var(--ze-green) !important; }\n#scriptWindow .switch .slider > div {\n    width: 22px !important;\n    height: 21px !important;\n    left: 2px;\n    top: 1px;\n    background: #fffaf0 !important;\n    border: 1.5px solid #a79581;\n    border-radius: 9px 10px 8px 11px !important;\n    box-sizing: border-box;\n    transform: translateX(0) !important;\n}\n\n#scriptWindow .switch:has(input:checked) .slider > div { transform: translateX(26px) !important; }\n#scriptWindow .ze-user-avatar { border: 1.5px solid #a79581; border-radius: 45% 50% 43% 47%; }\n\ndialog.ze-dialog {\n    position: fixed;\n    inset: 0;\n    z-index: 10001;\n    box-sizing: border-box;\n    width: min(var(--ze-dialog-width, 420px), calc(100% - 36px));\n    max-width: none;\n    max-height: min(640px, calc(100vh - 36px));\n    max-height: min(640px, calc(100dvh - 36px));\n    margin: auto;\n    padding: 0;\n    overflow: hidden;\n    color: var(--ze-ink);\n    background: var(--ze-paper) var(--ze-paper-dots);\n    border: 2px solid var(--ze-ink);\n    border-radius: var(--ze-paper-radius);\n    box-shadow: var(--ze-paper-shadow);\n    text-align: start;\n    font-size: 14px;\n    line-height: 1.55;\n}\n\ndialog.ze-dialog[open] {\n    display: flex;\n    flex-direction: column;\n    animation: ze-paper-in 220ms ease-out;\n}\n\ndialog.ze-dialog::backdrop { background: #34271f55; }\n\n.ze-dialog .ze-dialog-heading {\n    flex: none;\n    margin: 0;\n    padding: 13px 18px;\n    color: inherit;\n    background: #f3e7d3;\n    border-bottom: 2px dashed #a79581;\n    font-size: 17px;\n    font-weight: 700;\n    line-height: 1.4;\n    overflow-wrap: anywhere;\n}\n\n.ze-dialog .ze-dialog-body {\n    min-height: 0;\n    padding: 16px 18px;\n    overflow: auto;\n    overscroll-behavior: contain;\n    scrollbar-color: #c4af95 transparent;\n    overflow-wrap: anywhere;\n}\n\n.ze-dialog .ze-dialog-body p { margin: 0; color: inherit; }\n.ze-dialog .ze-dialog-body p + p { margin-top: 8px; }\n.ze-dialog .ze-dialog-body p:empty { display: none; }\n.ze-dialog .ze-dialog-body a { color: #526344; text-decoration: underline; text-underline-offset: 2px; }\n\n.ze-dialog .ze-dialog-actions {\n    display: flex;\n    flex: none;\n    flex-wrap: wrap;\n    justify-content: flex-end;\n    gap: 9px;\n    padding: 10px 18px 14px;\n    background: #f7eddd;\n    border-top: 1px dashed #c5b7a2;\n}\n\n.ze-dialog .ze-dialog-actions:empty { display: none; }\n\n.ze-dialog button.ze-dialog-button {\n    min-height: 34px;\n    margin: 0;\n    padding: 6px 13px;\n    color: var(--ze-ink);\n    background: #fff9ee;\n    border: 1.5px solid var(--ze-ink);\n    border-radius: 9px 12px 8px 11px;\n    box-shadow: 1px 2px 0 #c2af8f;\n    font: inherit;\n    font-weight: 600;\n    cursor: pointer;\n}\n\n.ze-dialog button.ze-dialog-button-primary { background: var(--ze-green); }\n.ze-dialog button.ze-dialog-button:hover { filter: brightness(0.97); }\n.ze-dialog button.ze-dialog-button:active { transform: translate(1px, 1px); box-shadow: none; }\n.ze-dialog :is(button, a, input):focus-visible { outline: 2px dashed #9b715c; outline-offset: 3px; }\n\n.ze-dialog.ze-task-dialog { --ze-dialog-width: 560px; }\n.ze-task-dialog .ze-task-group + .ze-task-group { margin-top: 10px; }\n.ze-task-dialog .ze-task-children { margin-top: 5px; padding-inline-start: 10px; border-inline-start: 1px dashed #c5b7a2; }\n\n.ze-task-dialog .ze-task-choice {\n    display: flex;\n    align-items: flex-start;\n    gap: 8px;\n    margin: 0;\n    padding: 5px 7px;\n    border-radius: 6px 9px 7px 8px;\n    color: inherit;\n    font: inherit;\n    cursor: pointer;\n}\n\n.ze-task-dialog .ze-task-choice:hover { background: #f3e7d3; }\n.ze-task-dialog .task-checkbox {\n    appearance: auto;\n    position: static;\n    flex: none;\n    width: 15px;\n    height: 15px;\n    margin: 3px 0 0;\n    accent-color: #5b6e4d;\n    cursor: pointer;\n}\n\n.ze-dialog .ze-dialog-progress {\n    display: block;\n    width: 100%;\n    height: 14px;\n    margin: 9px 0;\n    accent-color: #5b6e4d;\n}\n\n.ze-dialog .ze-dialog-progress[value] {\n    appearance: none;\n    overflow: hidden;\n    background: #eee3d2;\n    border: 1px solid #a79581;\n    border-radius: 6px 9px 7px 8px;\n}\n\n.ze-dialog .ze-dialog-progress::-webkit-progress-bar { background: #eee3d2; }\n.ze-dialog .ze-dialog-progress::-webkit-progress-value { background: #8da17d; }\n.ze-dialog .ze-dialog-progress::-moz-progress-bar { background: #8da17d; }\n\n#ze-notifications {\n    position: fixed;\n    top: max(14px, env(safe-area-inset-top));\n    right: max(14px, env(safe-area-inset-right));\n    z-index: 10002;\n    display: grid;\n    gap: 10px;\n    width: min(320px, calc(100% - 36px));\n    pointer-events: none;\n}\n\n#ze-notifications .ze-notification {\n    display: grid;\n    grid-template-columns: auto minmax(0, 1fr);\n    align-items: start;\n    gap: 10px;\n    padding: 11px 13px;\n    color: var(--ze-ink);\n    background: var(--ze-paper) var(--ze-paper-dots);\n    border: 1.5px solid var(--ze-ink);\n    border-radius: 12px 16px 11px 15px;\n    box-shadow: 2px 3px 0 #d9c7af;\n    font-size: 13px;\n    line-height: 1.45;\n    overflow-wrap: anywhere;\n    animation: ze-paper-in 220ms ease-out;\n}\n\n#ze-notifications .ze-notification-mark {\n    display: grid;\n    place-items: center;\n    width: 22px;\n    height: 22px;\n    color: #526344;\n    background: var(--ze-green);\n    border: 1px solid var(--ze-ink);\n    border-radius: 40% 46% 43% 49%;\n    font-weight: 700;\n}\n\n#ze-notifications .ze-notification-error .ze-notification-mark { color: #823f35; background: var(--ze-pink); }\n#ze-notifications .ze-notification strong { color: inherit; font-weight: 700; }\n#ze-notifications .ze-notification p { margin: 3px 0 0; color: inherit; }\n\n@media (prefers-reduced-motion: reduce) {\n    #scriptWindow,\n    dialog.ze-dialog[open],\n    #ze-notifications .ze-notification { animation: none; }\n    #scriptWindow .ze-action-button { transition: none; }\n    #scriptWindow .ze-action-button:hover { transform: none; }\n}\n', 
    document.head.appendChild(style), function() {
      if (!/(^|\.)zjlll\.cn$/i.test(window.location.hostname)) return !1;
      const {dialog: dialog, body: body, actions: actions} = createDialog("在浙学助手无法在当前网站运行");
      return body.innerHTML = '\n        <p>请使用<strong>浙江省全民终身学习公共服务平台自动播放</strong>脚本。</p>\n        <p><a href="https://scriptcat.org/zh-CN/script-show-page/4095" target="_blank" rel="noopener noreferrer">在脚本站查看</a></p>\n    ', 
      actions.append(createDialogButton("确定", (() => dialog.close()), {
        primary: !0
      })), document.body.append(dialog), dialog.show(), !0;
    }()) return;
    isLoginPage || async function(fontName, fontUrl) {
      try {
        const fontFace = new FontFace(fontName, `url(${fontUrl})`), loadedFont = await fontFace.load();
        return document.fonts.add(loadedFont), window[`${fontName}Loaded`] = !0, console.log(`字体 ${fontName} 加载成功`), 
        !0;
      } catch (error) {
        return console.error(`字体加载失败: ${error}`), !1;
      }
    }("SmileySans-Oblique", "https://fastly.jsdelivr.net/gh/Miaozeqiu/fontRepository/SmileySans-Oblique.ttf.ec5470fd.woff2").then((success => {
      success && (document.body.style.fontFamily = "SmileySans-Oblique, sans-serif");
    }));
    const loginState = runtime.loginState, routeGuard = runtime.routeGuard;
    function stopAllAutoPlay(reason) {
      console.log("[ZE自动播放] 停止：", reason), stopAutoPlay(), function() {
        autoPlay_isRunning = !1, cancelWait && cancelWait();
        const video = document.querySelector("video");
        video && video.pause();
      }();
    }
    isLoginPage || function() {
      try {
        unsafeWindow.copyText = copyText;
      } catch (e) {
        window.copyText = copyText;
      }
    }();
    const windowRoot = document.createElement("div");
    windowRoot.id = "scriptWindow-root";
    const windowDiv = document.createElement("div");
    windowDiv.id = "scriptWindow", isLoginPage && windowDiv.classList.add("ze-login-window");
    let panelPosition = settings.position || {
      left: 10,
      top: 10
    };
    function applyWindowPosition() {
      const next = function(left, top) {
        const width = windowDiv.offsetWidth || 300, height = windowDiv.offsetHeight, maxLeft = Math.max(0, window.innerWidth - width), maxTop = Math.max(0, window.innerHeight - height);
        return {
          left: Math.min(Math.max(0, Number(left) || 0), maxLeft),
          top: Math.min(Math.max(0, Number(top) || 0), maxTop)
        };
      }(panelPosition.left ?? 10, panelPosition.top ?? 10);
      return windowDiv.style.left = `${next.left}px`, windowDiv.style.top = `${next.top}px`, 
      next;
    }
    const header = document.createElement("div");
    header.id = "window-header";
    const zzxLogo = document.createElement("img");
    zzxLogo.src = imageData_zzxLogo, zzxLogo.style.width = "20px";
    const titleText = document.createElement("span"), scriptVersion = "undefined" != typeof GM_info && GM_info.script ? GM_info.script.version : "";
    titleText.textContent = scriptVersion ? `在浙学助手 v${scriptVersion}` : "在浙学助手", titleText.style.marginLeft = "10px";
    const title = document.createElement("div");
    title.style.display = "flex", title.appendChild(zzxLogo), title.appendChild(titleText), 
    header.appendChild(title);
    const minimizeButton = document.createElement("button");
    minimizeButton.type = "button", minimizeButton.setAttribute("aria-label", "最小化"), 
    minimizeButton.setAttribute("aria-expanded", "true"), minimizeButton.setAttribute("aria-controls", "window-content"), 
    minimizeButton.innerHTML = '\n          <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24">\n              <path d="M0 0h24v24H0V0z" fill="none"></path>\n              <path d="M19 13H5v-2h14v2z"></path>\n          </svg>\n      ', 
    header.appendChild(minimizeButton);
    const contentDiv = document.createElement("div");
    contentDiv.id = "window-content";
    const contentLayout = document.createElement("div");
    contentLayout.id = "window-content-layout";
    let isMinimized = !1;
    function syncPanelHeight() {
      contentDiv.style.height = isMinimized ? "0px" : `${contentLayout.offsetHeight}px`;
    }
    const navBar = document.createElement("div");
    navBar.id = "window-navBar", navBar.dataset.active = "home";
    const navIndicator = document.createElement("div");
    navIndicator.className = "nav-indicator", navBar.appendChild(navIndicator);
    let currentPage = null, pageSwitchToken = 0, refreshHomeActions = () => {};
    function syncNav(pageId) {
      navBar.dataset.active = pageId, navBar.querySelectorAll(".window-pageLink").forEach((el => {
        const active = el.dataset.page === pageId;
        el.classList.toggle("is-active", active), el.setAttribute("aria-current", active ? "page" : "false");
      }));
    }
    [ {
      id: "home",
      label: "首页",
      icon: icons.home
    }, {
      id: "settings",
      label: "设置",
      icon: icons.settings
    }, {
      id: "links",
      label: "链接",
      icon: icons.links
    } ].forEach((page => {
      const pageLink = document.createElement("button");
      pageLink.type = "button", pageLink.className = "window-pageLink", pageLink.dataset.page = page.id, 
      pageLink.title = page.label, pageLink.setAttribute("aria-label", page.label), pageLink.appendChild(createIcon(page.icon)), 
      pageLink.addEventListener("click", (() => function(pageId) {
        if (currentPage === pageId) return;
        currentPage = pageId, syncNav(pageId);
        const token = ++pageSwitchToken, render = {
          home: renderHomePage,
          settings: renderSettingsPage,
          links: renderLinksPage
        }[pageId] || renderHomePage;
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ? render() : (displayArea.classList.add("is-switching"), 
        window.setTimeout((() => {
          token === pageSwitchToken && (render({
            fromSwitch: !0
          }), requestAnimationFrame((() => {
            token === pageSwitchToken && displayArea.classList.remove("is-switching");
          })));
        }), 140));
      }(page.id))), navBar.appendChild(pageLink);
    }));
    const displayArea = document.createElement("div");
    displayArea.id = "window-display";
    const captchaPanel = isLoginPage ? document.createElement("div") : null;
    contentLayout.append(navBar, displayArea), contentDiv.appendChild(contentLayout), 
    windowDiv.appendChild(header), windowDiv.appendChild(contentDiv), windowRoot.appendChild(windowDiv), 
    document.body.appendChild(windowRoot), renderHomePage(), captchaPanel && function({window: win = window, panel: panel, recognizer: recognizer = createCaptchaRecognizer()} = {}) {
      if (!isZjoocLoginPage(win.location)) return !1;
      const doc = win.document;
      if (win.top !== win || doc.documentElement.hasAttribute(INITIALIZED)) return !0;
      let image, input;
      doc.documentElement.setAttribute(INITIALIZED, "");
      let syncTimer, source = "", generation = 0, manualRevision = 0, busy = !1, attempted = "", filledValue = "", applying = !1, stopped = !1;
      const root = doc.createElement("div");
      root.id = "zerror-login-captcha";
      const button = doc.createElement("button");
      button.type = "button", button.className = "ze-action-button", button.textContent = "识别验证码", 
      button.disabled = !0, button.addEventListener("click", (() => {
        recognize(!0);
      }));
      const status = doc.createElement("span");
      status.setAttribute("role", "status"), status.textContent = "等待验证码图片加载", root.append(button, status), 
      panel?.appendChild(root);
      const tell = text => {
        status.textContent = text;
      }, usableSource = node => {
        const value = node?.getAttribute("src") || "";
        return /^data:image\/(?:png|jpeg);base64,[a-z\d+/=]+$/i.test(value) && value.length <= 2e5 ? value : "";
      };
      async function recognize(manual = !1) {
        if (stopped || busy || !image || !input || !source || !image.complete || !image.naturalWidth) return;
        if (!manual && (attempted === source || input.value)) return;
        const current_image = image, current_input = input, current_source = source, current_generation = generation, current_revision = manualRevision, current_value = input.value;
        attempted = source, busy = !0, button.disabled = !0, button.textContent = "识别中…", 
        tell("正在识别验证码…");
        try {
          const code = normalizeCaptcha(await recognizer.recognize(current_image));
          if (stopped || generation !== current_generation || image !== current_image || input !== current_input || !input.isConnected || !image.isConnected || usableSource(image) !== current_source) return;
          if (manualRevision !== current_revision || input.value !== current_value) return void tell("已保留你输入的验证码");
          if (!code) return void tell("未识别出五位字母或数字，请重试或手动输入");
          applying = !0;
          try {
            Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, "value").set.call(input, code), 
            input.dispatchEvent(new win.Event("input", {
              bubbles: !0
            })), input.dispatchEvent(new win.Event("change", {
              bubbles: !0
            })), filledValue = code;
          } finally {
            applying = !1;
          }
          tell("已填入验证码，请核对后登录");
        } catch (error) {
          stopped || generation !== current_generation || tell("识别请求过于频繁，请稍后重试或手动输入" === error?.message ? error.message : "识别暂不可用，请重试或手动输入");
        } finally {
          busy = !1, stopped || (button.textContent = "重新识别", schedule());
        }
      }
      const onInput = () => {
        applying || (manualRevision++, filledValue = "", tell("已保留手动输入"));
      }, onLoad = () => schedule();
      function schedule() {
        stopped || (win.clearTimeout(syncTimer), syncTimer = win.setTimeout(sync, 80));
      }
      function sync() {
        if (stopped) return;
        const nextImage = doc.querySelector('.login_box .forms.code img[alt="点击刷新"]'), nextInput = doc.querySelector('.login_box .forms.code input[name="captchaCode"]');
        if (nextImage?.hasAttribute(":src") && !usableSource(nextImage)) return;
        if (!nextImage || !nextInput) return (image || input) && (generation++, image?.removeEventListener("load", onLoad), 
        input?.removeEventListener("input", onInput), image = input = void 0, source = attempted = filledValue = ""), 
        button.disabled = !0, void tell("等待验证码图片加载");
        image === nextImage && input === nextInput || (generation++, image?.removeEventListener("load", onLoad), 
        input?.removeEventListener("input", onInput), image = nextImage, input = nextInput, 
        source = attempted = filledValue = "", manualRevision = 0, image.addEventListener("load", onLoad), 
        input.addEventListener("input", onInput));
        const nextSource = usableSource(image);
        if (nextSource !== source) {
          if (generation++, filledValue && input.value === filledValue) {
            applying = !0;
            try {
              Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, "value").set.call(input, ""), 
              input.dispatchEvent(new win.Event("input", {
                bubbles: !0
              })), input.dispatchEvent(new win.Event("change", {
                bubbles: !0
              }));
            } finally {
              applying = !1;
            }
          }
          filledValue = "", source = nextSource, attempted = "", tell("验证码已更新，等待图片就绪");
        }
        if (!source || !image.complete || !image.naturalWidth) return button.disabled = !0, 
        void tell("等待验证码图片加载");
        button.disabled = busy, recognize();
      }
      const observer = new win.MutationObserver((records => {
        records.some((record => !root.contains(record.target))) && schedule();
      }));
      observer.observe(doc.documentElement, {
        subtree: !0,
        childList: !0,
        attributes: !0,
        attributeFilter: [ "src" ]
      }), win.addEventListener("pagehide", (event => {
        event.persisted || (stopped = !0, generation++, observer.disconnect(), win.clearTimeout(syncTimer), 
        image?.removeEventListener("load", onLoad), input?.removeEventListener("input", onInput), 
        recognizer.dispose());
      })), sync();
    }({
      panel: captchaPanel
    });
    const canObserveResize = "undefined" != typeof ResizeObserver;
    if (canObserveResize) {
      syncPanelHeight();
      const panelResize = new ResizeObserver((entries => {
        windowDiv.offsetWidth && (entries.some((({target: target}) => target === contentLayout)) && syncPanelHeight(), 
        applyWindowPosition());
      }));
      panelResize.observe(contentLayout), panelResize.observe(windowDiv);
    }
    applyWindowPosition();
    let homeRefreshPending = !1;
    const pageObserver = new MutationObserver((mutations => {
      "home" !== currentPage || homeRefreshPending || mutations.every((({target: target}) => windowRoot.contains(target))) || (homeRefreshPending = !0, 
      requestAnimationFrame((() => {
        homeRefreshPending = !1, "home" === currentPage && refreshHomeActions();
      })));
    }));
    isLoginPage || pageObserver.observe(document.body, {
      childList: !0,
      subtree: !0,
      attributes: !0,
      attributeFilter: [ "class", "hidden", "style" ]
    }), minimizeButton.addEventListener("click", (() => {
      isMinimized = !isMinimized, contentDiv.inert = isMinimized, canObserveResize ? syncPanelHeight() : (contentDiv.hidden = isMinimized, 
      applyWindowPosition()), isMinimized ? (minimizeButton.setAttribute("aria-label", "展开"), 
      minimizeButton.innerHTML = '\n          <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24">\n              <path d="M0 0h24v24H0V0z" fill="none"></path>\n              <path d="M18 4H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H6V6h12v12z" fill="white"></path>\n          </svg>\n      ') : (minimizeButton.setAttribute("aria-label", "最小化"), 
      minimizeButton.innerHTML = '\n          <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24">\n              <path d="M0 0h24v24H0V0z" fill="none"></path>\n              <path d="M19 13H5v-2h14v2z" fill="white"></path>\n          </svg>\n      '), 
      minimizeButton.setAttribute("aria-expanded", String(!isMinimized));
    }));
    let offsetX, offsetY, isDragging = !1;
    function onMouseMove(e) {
      isDragging && (panelPosition = {
        left: e.clientX - offsetX,
        top: e.clientY - offsetY
      }, applyWindowPosition());
    }
    function onMouseUp() {
      isDragging = !1, document.removeEventListener("mousemove", onMouseMove), document.removeEventListener("mouseup", onMouseUp), 
      panelPosition = applyWindowPosition(), settings.position = panelPosition;
    }
    function findVideo() {
      return [ ...document.querySelectorAll("video") ].find((video => !1 !== video.checkVisibility?.()));
    }
    function toggleMute(event) {
      const video = findVideo();
      video && (video.muted = event.currentTarget.checked, settings.mute = video.muted);
    }
    function setVideoSpeed(speed) {
      const video = findVideo();
      video && (video.playbackRate = Number(speed), settings.speed = speed);
    }
    function applySwitchStyles() {
      displayArea.querySelectorAll(".switch").forEach((switchElement => {
        const checkbox = switchElement.querySelector(".checkbox"), slider = switchElement.querySelector(".slider");
        checkbox.style.display = "none", slider.style.width = "60px", slider.style.height = "30px", 
        slider.style.backgroundColor = "lightgray", slider.style.borderRadius = "20px", 
        slider.style.overflow = "hidden", slider.style.display = "flex", slider.style.alignItems = "center", 
        slider.style.border = "4px solid transparent", slider.style.transition = ".3s", 
        slider.style.cursor = "pointer", slider.style.position = "relative";
        const before = document.createElement("div");
        before.style.content = '""', before.style.width = "100%", before.style.height = "100%", 
        before.style.backgroundColor = "#fff", before.style.transform = "translateX(-30px)", 
        before.style.borderRadius = "20px", before.style.transition = ".3s", before.style.position = "absolute", 
        slider.appendChild(before), checkbox.addEventListener("change", (() => {
          checkbox.checked ? (slider.style.backgroundColor = "#2196F3", before.style.transform = "translateX(30px)") : (slider.style.backgroundColor = "lightgray", 
          before.style.transform = "translateX(-30px)");
        })), slider.addEventListener("mousedown", (() => {
          checkbox.checked || (before.style.transform = "translateX(0)");
        })), slider.addEventListener("mouseup", (() => {
          checkbox.checked && (before.style.transform = "translateX(30px)");
        })), checkbox.checked && (slider.style.backgroundColor = "#2196F3", before.style.transform = "translateX(30px)");
      }));
    }
    function renderLinksPage(options = {}) {
      options.fromSwitch || (pageSwitchToken += 1, displayArea.classList.remove("is-switching")), 
      currentPage = "links", syncNav("links"), displayArea.innerHTML = "";
      const root = document.createElement("div");
      root.className = "ze-links", [ {
        title: "本脚本",
        items: [ {
          name: "官网",
          desc: "使用文档与题库",
          href: "https://pages.zaizhexue.top/",
          icon: "site"
        }, {
          name: "GitHub",
          desc: "源码仓库",
          href: "https://github.com/Miaozeqiu/ZjoocEasyJS",
          icon: "github"
        } ]
      }, {
        title: "其他平台",
        items: [ {
          name: "OCS 网课助手",
          tags: [ "学习通", "智慧树", "中国大学MOOC", "雨课堂（更新中）", "职教云", "智慧职教" ],
          href: "https://docs.ocsjs.com/",
          icon: "ocs"
        } ]
      }, {
        title: "题库",
        items: [ {
          name: "ZE 题库",
          desc: "ZError AI 在线题库",
          badge: "OCS 官方授权",
          href: "https://tiku.zerror.cc",
          icon: "tiku"
        } ]
      } ].forEach((group => {
        const section = document.createElement("div");
        section.className = "ze-links-group";
        const heading = document.createElement("div");
        heading.className = "ze-links-title", heading.textContent = group.title, section.appendChild(heading), 
        group.items.forEach((item => {
          const link = document.createElement("a");
          link.className = "ze-link-card", link.href = item.href, link.target = "_blank", 
          link.rel = "noopener noreferrer";
          const text = document.createElement("div");
          text.className = "ze-link-text";
          const title = document.createElement("strong");
          if (title.textContent = item.name, text.appendChild(title), item.desc) {
            const desc = document.createElement("span");
            desc.textContent = item.desc, text.appendChild(desc);
          }
          if (item.badge) {
            const badge = document.createElement("em");
            badge.className = "ze-link-badge", badge.textContent = item.badge, text.appendChild(badge);
          }
          if (item.tags && item.tags.length) {
            const tags = document.createElement("div");
            tags.className = "ze-link-tags", item.tags.forEach((label => {
              const tag = document.createElement("span");
              tag.className = "ze-link-tag", label.includes("更新中") && tag.classList.add("is-wip"), 
              tag.textContent = label, tags.appendChild(tag);
            })), text.appendChild(tags);
          }
          link.appendChild(createLinkIcon(item.icon)), link.appendChild(text), section.appendChild(link);
        })), root.appendChild(section);
      })), displayArea.appendChild(root);
    }
    function renderSettingsPage(options = {}) {
      options.fromSwitch || (pageSwitchToken += 1, displayArea.classList.remove("is-switching")), 
      currentPage = "settings", syncNav("settings"), displayArea.innerHTML = "";
      const userInfoContainer = document.createElement("div");
      userInfoContainer.setAttribute("id", "userInfoContainer");
      const userInfo = document.createElement("div");
      userInfo.appendChild(createUserAvatar({
        userId: settings.userId,
        name: settings.username
      })), loginState.logged && settings.token && !settings.userId && syncUserAvatar();
      const userTextContainer = document.createElement("div");
      userTextContainer.setAttribute("id", "userTextContainer");
      const username = document.createElement("span");
      username.textContent = settings.username, username.setAttribute("id", "username"), 
      userTextContainer.appendChild(username);
      const createTime = document.createElement("span");
      createTime.setAttribute("id", "createTime"), createTime.textContent = settings.createTime || "", 
      userTextContainer.appendChild(createTime);
      document.createElement("div").setAttribute("id", "userDataContainer"), loginState.logged ? userInfoContainer.style.display = "flex" : userInfoContainer.style.display = "none", 
      userInfoContainer.appendChild(userInfo), userInfoContainer.appendChild(userTextContainer), 
      displayArea.appendChild(userInfoContainer);
      const imgContainer = document.createElement("div");
      imgContainer.setAttribute("id", "imgContainer"), loginState.logged ? imgContainer.style.display = "none" : imgContainer.style.display = "flex", 
      imgContainer.style.width = "100%", imgContainer.style.marginBottom = "20px";
      const qrImage = document.createElement("img");
      qrImage.src = imageData_weChatQr, qrImage.style.width = "50%", imgContainer.appendChild(qrImage);
      const rightContainer = document.createElement("div");
      rightContainer.style.width = "50%", rightContainer.style.alignContent = "center", 
      rightContainer.style.justifyItems = "center";
      const instructions = document.createElement("instructions"), span1 = document.createElement("span"), fingerImg = document.createElement("img");
      fingerImg.src = imageData_fingerEmoji, fingerImg.style.width = "16.8px", instructions.appendChild(fingerImg), 
      span1.innerHTML = "关注公众号", span1.style.fontFamily = "SmileySans-Oblique, sans-serif", 
      span1.style.fontSize = "12px";
      const span2 = document.createElement("span");
      span2.innerHTML = "未耕之地", span2.style.color = "#03a9f5", span2.style.fontFamily = "SmileySans-Oblique, sans-serif", 
      span2.style.fontSize = "12px";
      const div2 = document.createElement("div"), span3 = document.createElement("span");
      span3.innerHTML = "发送验证码完成登录", span3.style.fontFamily = "SmileySans-Oblique, sans-serif", 
      span3.style.fontSize = "12px", div2.appendChild(span3), instructions.appendChild(span1), 
      instructions.appendChild(span2), instructions.appendChild(div2);
      const text = document.createElement("p");
      text.innerHTML = "验证码：", text.style.fontFamily = "SmileySans-Oblique, sans-serif";
      const btn = createButton("点击生成", (async () => {
        await toggleButtonState(btn, !0, loginState);
      }));
      if (loginState.code) {
        const iconContainer = btn.querySelector(".icon");
        btn.classList.add("loading"), iconContainer.innerHTML = `<div class="VerificationCode">${loginState.code}<div>`, 
        btn.disabled = !0;
      }
      rightContainer.appendChild(instructions), rightContainer.appendChild(text), rightContainer.appendChild(btn), 
      imgContainer.appendChild(rightContainer), displayArea.appendChild(imgContainer);
      const DoVideoLabel = document.createElement("label");
      DoVideoLabel.classList.add("switch");
      const DoVideoCheckbox = document.createElement("input");
      DoVideoCheckbox.type = "checkbox", DoVideoCheckbox.classList.add("checkbox"), DoVideoCheckbox.classList.add("dovideo");
      const sliderDiv3 = document.createElement("div");
      sliderDiv3.classList.add("slider"), DoVideoLabel.appendChild(DoVideoCheckbox), DoVideoLabel.appendChild(sliderDiv3);
      const DoVideoText = document.createElement("span");
      DoVideoText.textContent = "课件速刷", DoVideoText.style.whiteSpace = "nowrap", DoVideoText.style.marginRight = "0px";
      const DoVideoWrapper = document.createElement("div");
      DoVideoWrapper.setAttribute("id", "DoVideoWrapper"), DoVideoWrapper.style.display = "flex", 
      DoVideoWrapper.style.width = "89%", DoVideoWrapper.style.alignItems = "center", 
      DoVideoWrapper.style.justifyContent = "flex-start", DoVideoWrapper.style.marginBottom = "0px", 
      DoVideoWrapper.style.marginTop = "8px", DoVideoWrapper.appendChild(DoVideoText);
      const questionMark2 = document.createElement("div");
      questionMark2.addEventListener("click", (() => {
        window.open("https://pages.zaizhexue.top/home/QuickCoursewareBrowsing");
      })), questionMark2.classList.add("question-mark"), questionMark2.innerHTML = '<svg t="1741083582512" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5218" width="20" height="20"><path d="M512 981.3C253.2 981.3 42.7 770.8 42.7 512S253.2 42.7 512 42.7 981.3 253.2 981.3 512 770.8 981.3 512 981.3z m0-853.3c-211.7 0-384 172.3-384 384s172.3 384 384 384 384-172.3 384-384-172.3-384-384-384z" fill="#BDBDBD" p-id="5219"></path><path d="M512 640c-23.6 0-42.7-19.1-42.7-42.7 0-53.5 28.7-101.8 74.8-126.2 22.9-12.1 42.6-40.4 35.1-76.2-5.4-25.7-26.2-46.6-51.9-51.9-21.4-4.5-42.3 0.4-58.7 13.8-16.2 13.2-25.5 32.6-25.5 53.5 0 23.6-19.1 42.7-42.7 42.7s-42.7-19.1-42.7-42.7c0-46.6 20.8-90.2 57-119.7 36.2-29.4 83.6-40.8 129.9-31.1 58.4 12.2 105.9 59.6 118.1 118.1 14.3 68.6-17.3 136.6-78.8 169-18.1 9.6-29.4 29.1-29.4 50.8 0.2 23.5-18.9 42.6-42.5 42.6z" fill="#BDBDBD" p-id="5220"></path><path d="M512 725.3m-42.7 0a42.7 42.7 0 1 0 85.4 0 42.7 42.7 0 1 0-85.4 0Z" fill="#BDBDBD" p-id="5221"></path></svg>', 
      questionMark2.style.marginLeft = "4px", questionMark2.style.marginRight = "88px", 
      DoVideoWrapper.appendChild(questionMark2), DoVideoWrapper.appendChild(DoVideoLabel), 
      DoVideoCheckbox.checked = settings.speedRun, DoVideoCheckbox.addEventListener("change", (async function() {
        if (!settings.speedRun) {
          const result = await function(message, title = "是否确认开启") {
            return new Promise((resolve => {
              const {dialog: dialog, heading: heading, body: body, actions: actions} = createDialog(title), description = document.createElement("p");
              description.id = `${heading.id}-description`, description.textContent = message, 
              dialog.setAttribute("aria-describedby", description.id), body.append(description);
              const cancel = createDialogButton("取消", (() => dialog.close()));
              cancel.autofocus = !0, actions.append(cancel, createDialogButton("确认开启", (() => dialog.close("confirmed")), {
                primary: !0
              })), dialog.addEventListener("close", (() => resolve("confirmed" === dialog.returnValue)), {
                once: !0
              }), document.body.append(dialog), dialog.showModal();
            }));
          }('不建议开启，关闭该选项也可以使用"自动播放"挂课，但开启后"自动播放"将在几秒内完成所有课件，会有被清空的风险，因此除真的非来不及，否则不建议开启！');
          if (!result) return void renderSettingsPage();
        }
        settings.speedRun = this.checked;
      })), displayArea.appendChild(DoVideoWrapper);
      const answerInterval = document.createElement("label");
      answerInterval.className = "ze-answer-interval";
      const intervalInput = document.createElement("input");
      intervalInput.type = "number", intervalInput.min = "0", intervalInput.step = "any", 
      intervalInput.value = settings.autoAnswerInterval, intervalInput.setAttribute("aria-label", "自动答题间隔（秒）"), 
      intervalInput.addEventListener("input", (() => {
        settings.autoAnswerInterval = intervalInput.valueAsNumber;
      })), intervalInput.addEventListener("change", (() => {
        intervalInput.value = settings.autoAnswerInterval;
      }));
      const intervalValue = document.createElement("span");
      intervalValue.append(intervalInput, "秒"), answerInterval.append("自动答题间隔", intervalValue), 
      displayArea.appendChild(answerInterval);
      const shortcutHelp = document.createElement("section");
      shortcutHelp.className = "ze-shortcut-help", shortcutHelp.innerHTML = "\n            <h3>快捷键</h3>\n            <dl>\n                <div><dt>显示或隐藏面板</dt><dd><kbd>F9</kbd> / <kbd>Shift+F9</kbd></dd></div>\n                <div><dt>切换答案显示</dt><dd><kbd>F2</kbd></dd></div>\n            </dl>\n        ", 
      displayArea.appendChild(shortcutHelp), applySwitchStyles();
    }
    function renderHomePage(options = {}) {
      if (options.fromSwitch || (pageSwitchToken += 1, displayArea.classList.remove("is-switching")), 
      currentPage = "home", syncNav("home"), displayArea.innerHTML = "", captchaPanel) return void displayArea.appendChild(captchaPanel);
      const buttonContainer = document.createElement("div");
      buttonContainer.className = "ze-home-actions";
      const showAnswerButton = document.createElement("button");
      showAnswerButton.type = "button", showAnswerButton.classList.add("showAnswerButton", "ze-action-button"), 
      showAnswerButton.setAttribute("aria-keyshortcuts", "F2"), showAnswerButton.addEventListener("click", (async () => {
        await toggleAnswers();
      }));
      const autoAnswerButton = document.createElement("button");
      autoAnswerButton.type = "button", autoAnswerButton.classList.add("autoAnswerButton", "ze-action-button"), 
      autoAnswerButton.addEventListener("click", (() => toggleAnswers("fill")));
      const syncButton = document.createElement("button");
      syncButton.textContent = "解除复制限制", syncButton.classList.add("ze-action-button"), 
      syncButton.addEventListener("click", initializeEditorSync);
      const autoplayButton = document.createElement("button");
      autoplayButton.setAttribute("id", "autoplay-button-id"), runtime.isPlaying ? autoplayButton.textContent = "停止自动播放" : autoplayButton.textContent = "自动播放", 
      autoplayButton.classList.add("ze-action-button"), autoplayButton.addEventListener("click", (async function() {
        if ("自动播放" === autoplayButton.innerText) {
          const myRun = ++runtime.autoPlayRunId;
          runtime.isPlaying = !0, autoplayButton.innerText = "停止自动播放";
          let msg = null;
          try {
            if ("www.zjooc.cn" !== window.location.hostname) displaySuccessNotification("该功能尚不完善", "如想为该功能优化做测试，请前往脚本官网联系开发者"), 
            msg = await async function() {
              const myRun = ++autoPlay_runId;
              autoPlay_isRunning = !0;
              const active = () => autoPlay_isRunning && autoPlay_runId === myRun, wait = ms => new Promise((resolve => {
                const timer = setTimeout(done, ms);
                function done() {
                  clearTimeout(timer), cancelWait === done && (cancelWait = null), resolve();
                }
                cancelWait = done;
              })), chapters = (() => {
                const chapters = document.querySelectorAll("div.chapter");
                return console.log("找到的章节数量:", chapters.length), chapters;
              })();
              for (const chapter of chapters) {
                if (!active()) break;
                const chapterText = chapter.textContent;
                if (!chapterText.includes("100%")) {
                  if (console.log("开始播放章节:", chapterText), chapter.click(), await wait(3e3), !active()) break;
                  if (await new Promise((resolve => {
                    const checkVideo = setInterval((() => {
                      const video = document.querySelector("video");
                      active() && video && !video.ended ? video.playbackRate = parseFloat(settings.speed) || 1 : done();
                    }), 1e3);
                    function done() {
                      clearInterval(checkVideo), cancelWait === done && (cancelWait = null), resolve();
                    }
                    cancelWait = done;
                  })), !active()) break;
                  await wait(2e3);
                }
              }
              return active() ? (autoPlay_isRunning = !1, console.log("所有章节播放完成"), [ "success", "所有章节播放完成" ]) : [ "info", "已停止自动播放" ];
            }(); else {
              const chapters = function() {
                const urlCourseId = zjooc_getCourseId();
                if (latestCourseChapters) return urlCourseId && latestCourseChapters.courseId && urlCourseId !== latestCourseChapters.courseId && debugLog("[ZE章节] 地址里的课程号与章节数据不一致", urlCourseId, latestCourseChapters.courseId), 
                latestCourseChapters.data;
                if (!urlCourseId) return null;
                try {
                  return JSON.parse(localStorage.getItem("CourseChapters:" + urlCourseId));
                } catch (e) {
                  return null;
                }
              }();
              msg = chapters ? await autoPlay(chapters, routeGuard) : [ "error", "没有拿到当前课程的章节数据，请刷新页面后重新进入章节内容" ];
            }
          } catch (error) {
            console.error("自动播放出错:", error), msg = [ "error", `自动播放出错：${error.message}` ];
          }
          if (console.log(msg), myRun !== runtime.autoPlayRunId) return;
          autoplayButton.innerText = "自动播放", runtime.isPlaying = !1, refreshHomeActions(), 
          msg && "error" === msg[0] ? displayErrorNotification("自动播放未完成", [ msg[1] ]) : msg && displaySuccessNotification(msg[1], "");
        } else runtime.autoPlayRunId++, runtime.isPlaying = !1, stopAllAutoPlay("用户点击停止"), 
        autoplayButton.innerText = "自动播放", refreshHomeActions(), displaySuccessNotification("已停止自动播放", "");
      }));
      const muteLabel = document.createElement("label");
      muteLabel.classList.add("switch");
      const muteCheckbox = document.createElement("input");
      muteCheckbox.type = "checkbox", muteCheckbox.classList.add("checkbox");
      const sliderDiv = document.createElement("div");
      sliderDiv.classList.add("slider"), muteLabel.appendChild(muteCheckbox), muteLabel.appendChild(sliderDiv);
      const muteText = document.createElement("span");
      muteText.textContent = "视频静音", muteText.style.marginRight = "10px";
      const muteWrapper = document.createElement("div");
      muteWrapper.style.display = "flex", muteWrapper.style.width = "89%", muteWrapper.style.alignItems = "center", 
      muteWrapper.style.justifyContent = "flex-start", muteWrapper.style.marginBottom = "0px", 
      muteWrapper.appendChild(muteText), muteWrapper.appendChild(muteLabel), muteCheckbox.checked = settings.mute, 
      muteCheckbox.addEventListener("change", toggleMute);
      const bodyContainer = document.createElement("div");
      bodyContainer.classList.add("body-container");
      const speedRow = document.createElement("div");
      speedRow.className = "ze-speed-row";
      const speedText = document.createElement("div");
      speedText.className = "ze-speed-label", speedText.textContent = "视频倍速";
      const radioInputDiv = document.createElement("div");
      radioInputDiv.classList.add("radio-input");
      const currentSpeed = settings.speed, label1 = document.createElement("label"), input1 = document.createElement("input");
      input1.type = "radio", input1.name = "video_speed", input1.id = "value-1", input1.value = "1";
      const span1 = document.createElement("span");
      span1.textContent = "1", label1.appendChild(input1), label1.appendChild(span1), 
      input1.addEventListener("change", (e => {
        e.target.checked && setVideoSpeed(e.target.value);
      })), input1.value === currentSpeed && (input1.checked = !0);
      const label2 = document.createElement("label"), input2 = document.createElement("input");
      input2.type = "radio", input2.name = "video_speed", input2.id = "value-2", input2.value = "2";
      const span2 = document.createElement("span");
      span2.textContent = "2", label2.appendChild(input2), label2.appendChild(span2), 
      input2.addEventListener("change", (e => {
        e.target.checked && setVideoSpeed(e.target.value);
      })), input2.value === currentSpeed && (input2.checked = !0);
      const label3 = document.createElement("label"), input3 = document.createElement("input");
      input3.type = "radio", input3.name = "video_speed", input3.id = "value-3", input3.value = "3";
      const span3 = document.createElement("span");
      span3.textContent = "3", label3.appendChild(input3), label3.appendChild(span3), 
      input3.addEventListener("change", (e => {
        e.target.checked && setVideoSpeed(e.target.value);
      })), input3.value === currentSpeed && (input3.checked = !0);
      const label4 = document.createElement("label"), input4 = document.createElement("input");
      input4.type = "radio", input4.name = "video_speed", input4.id = "value-4", input4.value = "4";
      const span4 = document.createElement("span");
      span4.textContent = "4", label4.appendChild(input4), label4.appendChild(span4), 
      label4.appendChild(span4), input4.addEventListener("change", (e => {
        e.target.checked && setVideoSpeed(e.target.value);
      })), input4.value === currentSpeed && (input4.checked = !0);
      const selection1 = document.createElement("span");
      selection1.classList.add("selection");
      const selection2 = document.createElement("span");
      selection2.classList.add("selection2"), radioInputDiv.appendChild(label1), radioInputDiv.appendChild(label2), 
      radioInputDiv.appendChild(label3), radioInputDiv.appendChild(label4), radioInputDiv.appendChild(selection1), 
      radioInputDiv.appendChild(selection2), speedRow.appendChild(speedText), speedRow.appendChild(radioInputDiv), 
      bodyContainer.appendChild(speedRow);
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "ze-home-empty", emptyMessage.textContent = "当前页面没有可用操作", 
      buttonContainer.append(autoAnswerButton, showAnswerButton, syncButton, autoplayButton, muteWrapper, bodyContainer, emptyMessage), 
      displayArea.appendChild(buttonContainer), syncAnswerButtons(), applySwitchStyles(), 
      refreshHomeActions = () => {
        const hasVideo = Boolean(findVideo()), canAutoplay = "www.zjooc.cn" === window.location.hostname ? isOnChapterPage() : Boolean(document.querySelector("div.chapter")), controls = [ [ autoAnswerButton, "fill" === runtime.answerMode || canAutoAnswer() ], [ showAnswerButton, hasQuestionPage() ], [ syncButton, !document.querySelector(".ckeditor-container") && findEditors().length > 0 ], [ autoplayButton, runtime.isPlaying || canAutoplay ], [ muteWrapper, hasVideo ], [ bodyContainer, hasVideo ] ];
        controls.forEach((([control, available]) => {
          control.hidden = !available;
        })), emptyMessage.hidden = controls.some((([, available]) => available));
      }, refreshHomeActions();
    }
    header.addEventListener("mousedown", (e => {
      e.target.closest("button") || (e.preventDefault(), isDragging = !0, offsetX = e.clientX - windowDiv.offsetLeft, 
      offsetY = e.clientY - windowDiv.offsetTop, document.addEventListener("mousemove", onMouseMove), 
      document.addEventListener("mouseup", onMouseUp));
    })), window.addEventListener("resize", applyWindowPosition), window.visualViewport && window.visualViewport.addEventListener("resize", applyWindowPosition), 
    window.addEventListener("keydown", (function(event) {
      event.repeat || event.ctrlKey || event.altKey || event.metaKey || ("F9" === event.key ? (event.preventDefault(), 
      windowDiv.style.display = "none" === windowDiv.style.display ? "" : "none") : !isLoginPage && "F2" === event.key && hasQuestionPage() && (event.preventDefault(), 
      toggleAnswers()));
    })), isLoginPage || (async function(retries = 3) {
      const attemptFetch = async retryCount => {
        try {
          const response = await fetch("https://app.zaizhexue.top/validateToken", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              token: settings.token
            })
          });
          if (!response.ok) {
            throw await response.json();
          }
          {
            const data = await response.json();
            loginState.logged = !0;
            let userInfoContainer = document.getElementById("userInfoContainer");
            userInfoContainer && (userInfoContainer.style.display = "flex");
            let imgContainer = document.getElementById("imgContainer");
            imgContainer && (imgContainer.style.display = "none"), settings.username = data.user.nickname, 
            await syncUserAvatar(data.user);
            const createTimeElement = document.getElementById("createTime"), userCreatedTime = new Date(data.user.createdTime), formattedDate = `${userCreatedTime.getMonth() + 1}/${userCreatedTime.getDate()}/${userCreatedTime.getFullYear()}`;
            createTimeElement && (createTimeElement.textContent = formattedDate), settings.createTime = formattedDate, 
            renderHomePage();
          }
        } catch (error) {
          if (console.error("Error:", error), retryCount > 0) return await new Promise((resolve => setTimeout(resolve, 1e3))), 
          attemptFetch(retryCount - 1);
          "Token expired" === error.error ? displayErrorNotification("登录过期", [ "已过期，请重新登录" ]) : displayErrorNotification("登录信息出错", [ "请重新登录" ]), 
          settings.token = "", renderSettingsPage();
        }
      };
      await attemptFetch(retries);
    }(), function() {
      const currentPath = window.location.pathname;
      "/dist" !== currentPath && "/dist/" !== currentPath || (console.log("跳转到根路径"), window.location.href = "/", 
      runtime.loginState.logged = !0);
    }(), function() {
      const originalOpen = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function(method, url) {
        let fullUrl = null;
        try {
          fullUrl = new URL(url, window.location.href);
        } catch (e) {
          fullUrl = null;
        }
        if (this._zeUrl = fullUrl, this._zeMethod = method, fullUrl && "www.zjooc.cn" === fullUrl.hostname && localStorage.setItem("www.zjooc.cn_cookies", document.cookie), 
        this._requestHeaders = {}, !this._zeHooked) {
          this._zeHooked = !0;
          const originalSetRequestHeader = this.setRequestHeader.bind(this);
          this.setRequestHeader = function(header, value) {
            this._requestHeaders[header.toLowerCase()] = value, originalSetRequestHeader(header, value);
          }, this.addEventListener("load", handleXhrLoad);
        }
        return originalOpen.apply(this, arguments);
      };
      const originalFetch = window.fetch;
      window.fetch = function() {
        const responsePromise = originalFetch.apply(this, arguments);
        return responsePromise.then((async response => {
          const contentType = response.headers.get("content-type") ?? "";
          if (!/^application\/(?:json|[\w.+-]+\+json)(?:\s*;|\s*$)/i.test(contentType)) return;
          const data = await response.clone().json();
          data?.data?.paperSubjectList && (console.log("paperSubjectList:", data.data.paperSubjectList), 
          runtime.cachedPaperSubjectList = data.data.paperSubjectList);
        })).catch((() => {})), responsePromise;
      };
    }(), function({onLeaveChapterPage: onLeaveChapterPage, refreshAnswersForNewPage: refreshAnswersForNewPage}) {
      let routeCheckTimer = null, answerRefreshTimer = null;
      function handleRouteChange() {
        runtime.routeGuard.listenRoute && (runtime.isPlaying && "www.zjooc.cn" === window.location.hostname && (clearTimeout(routeCheckTimer), 
        routeCheckTimer = setTimeout((() => {
          runtime.isPlaying && (isOnChapterPage() ? debugLog("[ZE自动播放] 页面跳转后仍在章节页，继续播放", window.location.href) : (onLeaveChapterPage(window.location.href), 
          displayErrorNotification("自动播放已停止", [ "页面已离开章节内容" ])));
        }), 800)), runtime.answerMode && (clearTimeout(answerRefreshTimer), answerRefreshTimer = setTimeout((() => {
          refreshAnswersForNewPage();
        }), 200)));
      }
      window.addEventListener("popstate", handleRouteChange);
      const originalPushState = history.pushState;
      history.pushState = function() {
        const result = originalPushState.apply(this, arguments);
        return handleRouteChange(), result;
      };
      const originalReplaceState = history.replaceState;
      history.replaceState = function() {
        const before = window.location.href, result = originalReplaceState.apply(this, arguments);
        return window.location.href !== before && handleRouteChange(), result;
      };
    }({
      onLeaveChapterPage(href) {
        runtime.autoPlayRunId++, runtime.isPlaying = !1, stopAllAutoPlay("页面已离开章节内容：" + href);
        const autoplayButton = document.getElementById("autoplay-button-id");
        autoplayButton && (autoplayButton.innerText = "自动播放"), refreshHomeActions();
      },
      refreshAnswersForNewPage: refreshAnswersForNewPage
    }));
  }();
})();