import { readSetting, writeSetting } from './storage.js';

class Settings {
    static STORAGE_KEY_TOKEN = 'floating_window_token';
    static STORAGE_KEY_POSITION = 'floating_window_position';
    static STORAGE_KEY_MUTE = 'video_mute';
    static STORAGE_KEY_SPEED = 'video_speed';
    static STORAGE_KEY_USERNAME = 'username';
    static STORAGE_KEY_USER_ID = 'user_id';
    static STORAGE_KEY_CREATE_TIME = 'create_time';
    static STORAGE_KEY_DO_VIDEO = 'do_video';
    static STORAGE_KEY_AUTO_ANSWER_INTERVAL = 'auto_answer_interval_seconds';

    static get autoAnswerInterval() {
      const stored = readSetting(this.STORAGE_KEY_AUTO_ANSWER_INTERVAL);
      const seconds = Number(stored);
      return stored?.trim() && Number.isFinite(seconds) && seconds >= 0 ? Math.round(seconds) : 3;
    }

    static set autoAnswerInterval(seconds) {
      if (Number.isFinite(seconds) && seconds >= 0) {
        writeSetting(this.STORAGE_KEY_AUTO_ANSWER_INTERVAL, String(Math.round(seconds)));
      }
    }
    
    static get createTime() {
      return readSetting(this.STORAGE_KEY_CREATE_TIME);
    }
    static set createTime(value) {
      writeSetting(this.STORAGE_KEY_CREATE_TIME, value);
    }

    static get speedRun() {
      return readSetting(this.STORAGE_KEY_DO_VIDEO) === 'true';
    }
    static set speedRun(value) {
      writeSetting(this.STORAGE_KEY_DO_VIDEO, value.toString());
    }

    // 直接访问用户名
    static get username() {
      return readSetting(this.STORAGE_KEY_USERNAME);
    }
    static set username(value) {
      writeSetting(this.STORAGE_KEY_USERNAME, value);
    }

    static get userId() {
      return readSetting(this.STORAGE_KEY_USER_ID);
    }
    static set userId(value) {
      if (value == null || value === '') {
        writeSetting(this.STORAGE_KEY_USER_ID, null);
        return;
      }
      writeSetting(this.STORAGE_KEY_USER_ID, String(value));
    }
  
    // 直接访问 token
    static get token() {
      return readSetting(this.STORAGE_KEY_TOKEN);
    }
  
    static set token(value) {
      writeSetting(this.STORAGE_KEY_TOKEN, value);
    }
  
    // 直接访问浮动窗口位置
    static get position() {
      const saved = readSetting(this.STORAGE_KEY_POSITION);
      if (saved) {
        try {
          const position = JSON.parse(saved);
          if (Number.isFinite(position?.left) && Number.isFinite(position?.top)) return position;
        } catch {
          // 旧版坐标损坏时仍需允许用户打开并重新拖动面板。
        }
      }
      return { left: 0, top: 0 };
    }
  
    static set position(value) {
      writeSetting(this.STORAGE_KEY_POSITION, JSON.stringify(value));
    }
  
    // 直接访问视频倍速
    static get speed() {
      return readSetting(this.STORAGE_KEY_SPEED) || "1"; // 默认倍速为1.0
    }
  
    static set speed(value) {
      writeSetting(this.STORAGE_KEY_SPEED,  String(value));
    }
  
    // 直接访问是否静音
    static get mute() {
      return readSetting(this.STORAGE_KEY_MUTE) === 'true';
    }
  
    static set mute(value) {
      writeSetting(this.STORAGE_KEY_MUTE, value.toString());
    }
  }
  export default Settings;
