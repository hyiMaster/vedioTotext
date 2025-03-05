const express = require('express');
const multer = require('multer');
const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const cors = require('cors');
const fileTrans = require('./audioConvert');
const app = express();
require('dotenv').config();
app.use(cors());
/***托管静态文件 */
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
// 1. multer中间件配置（网页1）
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'tmp/uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// 2. 百度翻译API配置（网页12/13）
const BAIDU_APPID = rocess.env.BAIDU_APPID; // 替换为百度翻译API的APPID
const BAIDU_KEY = rocess.env.BAIDU_KEY;     // 替换为百度翻译API的密钥

// 3. 路由定义
app.post('/upload', upload.single('video'), async (req, res) => {
  try {
    // 步骤1: 接收视频文件（网页2）
    if (!req.file) return res.status(400).send('No file uploaded');
    const videoPath = req.file.path;
    // 获取 fromLang 参数
    const fromLang = req.body.fromLang || 'TMR'; // 默认为自动检测
    // 步骤2: 提取音频（网页6/7/8）
    const audioPath = await extractAudio(videoPath);
    // 步骤3: 语音转文本（网页9/10/11）
    const text = await fileTrans(`http://cowdesign.cn:3000/download/${path.basename(audioPath)}`, fromLang);
    // 步骤4: 翻译文本（网页12/13）
    let finalText = '';
    if(text && text.Sentences) {
      text.Sentences.forEach(el => {
        if(el.Text) {
          finalText += el.Text;
        }
      })
    }
    const translatedText = await translateText(finalText);

    res.json(translatedText);

    // 清理临时文件
    [videoPath, audioPath].forEach(p => fs.unlinkSync(p));
  } catch (err) {
    console.error(err);
    res.status(500).send('Processing failed');
  }
});

// 音频提取函数（FFmpeg）
const extractAudio = (videoPath) => {
  return new Promise((resolve, reject) => {
    const outputPath = `tmp/audio/${Date.now()}.wav`;
    ffmpeg(videoPath)
      .output(outputPath)
      .audioCodec('pcm_s16le')
      .audioFrequency(16000)
      .audioChannels(1) 
      .on('end', () => resolve(outputPath))
      .on('error', reject)
      .run();
  });
};

// 语音转文本（需本地安装Whisper）
const transcribeAudio = async (audioPath) => {
  // 方法1: 使用whisper-node（需Python环境）
  const { execSync } = require('child_process');
  try {
    const output = execSync(`whisper ${audioPath} --model tiny`, { encoding: 'utf-8' });
    return output.split('\n').slice(2).join(' ');
  } catch (err) {
    throw new Error('Whisper transcription failed');
  }

  // 方法2: 调用Whisper API（需部署API服务）
  // const data = fs.readFileSync(audioPath);
  // const response = await axios.post('http://localhost:9000/asr', data);
  // return response.data.text;
};

// 文本翻译（百度API）
const translateText = async (text) => {
  if(!text) return "翻译失败";
  const salt = Date.now();
  const sign = require('crypto')
    .createHash('md5')
    .update(BAIDU_APPID + text + salt + BAIDU_KEY)
    .digest('hex');

  const params = new URLSearchParams({
    q: text,
    from: 'auto',
    to: 'zh',
    appid: BAIDU_APPID,
    salt,
    sign
  });

  const { data } = await axios.get('https://fanyi-api.baidu.com/api/trans/vip/translate?' + params);
  return data;
};

// 文件下载路由
app.get('/download/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname,  'tmp', 'audio', filename);
  // 检查文件是否存在
  fs.access(filePath, fs.constants.F_OK, (err) => {
    if (err) {
      return res.status(404).send('File not found');
    }

    // 发送文件给客户端
    res.download(filePath, filename, (err) => {
      if (err) {
        console.error('Error sending file:', err);
        res.status(500).send('Error sending file');
      }
    });
  });
});

// 新增: 接收音频链接并调用百度语音识别API
app.post('/transcribe', async (req, res) => {
  try {
    const { audioUrl, fromLang } = req.body;
    console.log("audioUrl", fromLang)
    if (!audioUrl) return res.status(400).send('没有提供可用的地址');
    try {
      new URL(audioUrl);
    } catch (err) {
      return res.status(400).send('非法的识别地址！');
    }
    const text = await fileTrans(audioUrl, fromLang);
    // 步骤4: 翻译文本（网页12/13）
    let finalText = '';
    if(text && text.Sentences) {
      text.Sentences.forEach(el => {
        if(el.Text) {
          finalText += el.Text;
        }
      })
    }
    const translatedText = await translateText(finalText);

    res.json(translatedText);

  } catch (err) {
    console.error(err);
    res.status(500).send('Processing failed');
  }
});

// 启动服务
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));