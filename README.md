# 视频转文字与翻译

基于 Node.js、FFmpeg 和阿里云智能语音服务的视频语音识别与中文翻译项目。提供网页界面，可上传视频或提交音频链接，识别语音并调用百度翻译生成中文译文。

## 环境要求

- Node.js
- pnpm
- 阿里云智能语音识别凭据及对应语言的 AppKey
- 百度翻译 API 的 App ID 和密钥

## 安装与配置

```bash
pnpm install
mkdir -p tmp/uploads tmp/audio
```

在项目根目录创建 `.env`，填入服务凭据：

```dotenv
ALIYUN_AK_ID=your_aliyun_access_key_id
ALIYUN_AK_SECRET=your_aliyun_access_key_secret
NLS_APP_KEY_TMR=your_app_key
NLS_APP_KEY_YD=your_app_key
NLS_APP_KEY_KND=your_app_key
NLS_APP_KEY_DNY=your_app_key
NLS_APP_KEY_TLG=your_app_key
NLS_APP_KEY_MLD=your_app_key
NLS_APP_KEY_WRD=your_app_key
NLS_APP_KEY_EN=your_app_key
BAIDU_APPID=your_baidu_app_id
BAIDU_KEY=your_baidu_secret_key
```

只需为要使用的语言配置对应的 AppKey。请勿将 `.env` 或真实密钥提交到仓库。

## 运行

```bash
pnpm start
```

服务默认监听 `http://localhost:3000`，网页界面由服务直接提供。上传视频会调用语音识别和百度翻译服务；提交音频链接使用页面中的音频地址输入框。使用这些功能需要有效的服务凭据。部署时请确认识别服务可以访问待处理的音频文件。

## 许可证

本项目以 [MIT License](LICENSE) 开源。
