# 《给小冯的圣诞惊喜》16-bit 雪夜复古掌机贺卡

一份零构建、纯静态的 16-bit 复古掌机圣诞 RPG 网页贺卡（由老张送给小冯）。

## 文件结构

- `index.html`：复古圣诞红 + 奶油白限定版掌机主页面
- `style.css`：手机竖屏掌机外观、像素弹窗与响应式样式
- `config.js`：**专属内容配置文件**（标题、暗号 `0502`、老张台词、情书文案、礼盒配文、彩蛋随机语录等，改文字只需编辑这里）
- `sprites.js`：依据真实照片特征手绘的 16-bit 像素精灵（橘色冲锋衣+细框眼镜的小冯、卷发+茶色眼镜+浅灰卫衣的老张、金太阳鹦鹉、圣诞树、雪人、路灯、小录音机等）
- `audio.js`：纯 Web Audio API 合成的 16-bit 圣诞八音盒 BGM + 复古交互音效 + 自动避让语音播放器
- `game.js`：RPG 移动、点击寻路、点亮圣诞树仪式、像素烟花与弹窗交互引擎
- `assets/`：照片与语音素材目录
  - `final-memory.png`：最终圣诞情书里的合照
  - `voice.m4a`：老张的专属圣诞语音彩蛋
  - `photo-xiaofeng.jpg` / `photo-parrot.jpg` / `photo-laozhang.jpg`：3 个地图礼物盒里的回忆照片

## 本地预览

直接双击打开 `index.html` 即可游玩与测试（推荐用 Chrome / Edge 或开启手机设备模拟预览）。

## 免费部署生成微信可打开的链接

因为是零构建纯静态网页，把整个项目文件夹上传到任意免费静态托管即可获得 HTTPS 链接，直接发微信打开：

1. **EdgeOne Pages / 阿里云 ESA / Cloudflare Pages**（国内微信打开速度快）：新建静态站点项目，直接拖拽整个 `heka` 文件夹上传即可生成访问链接。
2. **Netlify Drop**：打开 https://app.netlify.com/drop ，直接把整个 `heka` 文件夹拖进去，几秒即可生成链接。
3. **Vercel / GitHub Pages**：上传到 GitHub 仓库后开启 Pages 或导入 Vercel 即可。

> 小提示：如果你以后想更换照片或语音，直接替换 `assets/` 里对应的文件（保持文件名不变），或在 `config.js` 中修改路径和文案即可！
