// ============================================================
// 16-bit 定制像素精灵绘制库
// 依据真实照片特征手绘：
//   - 小冯：黑发微卷束发、细框眼镜、橘色冲锋衣 + 白色内领
//   - 老张：蓬松卷发、茶色方圆金属桥眼镜、浅灰连帽卫衣 + 黑背带
//   - 金太阳鹦鹉：金黄羽毛、橘红脸颊、黑弯喙、黄绿翼尖
//   - 雪夜远山、大圣诞树（未亮/点亮动画）、雪人、路灯、小录音机、礼盒
// ============================================================

(function () {
  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // ------------------------------------------------------------
  // 1. 小冯像素角色（主角，支持 4 方向 + 走路帧）
  // ------------------------------------------------------------
  function drawXiaofeng(ctx, cx, cy, dir = "down", walkFrame = 0) {
    const x = Math.round(cx - 8);
    const bob = walkFrame % 2 === 1 ? -1 : 0;
    const y = Math.round(cy - 20 + bob);

    // 脚下阴影
    px(ctx, cx - 6, cy - 2, 12, 3, "rgba(15, 25, 48, 0.38)");

    // 腿与雪地靴（走路交替）
    const leftLegY = walkFrame === 1 ? y + 17 : y + 18;
    const rightLegY = walkFrame === 3 ? y + 17 : y + 18;
    px(ctx, x + 4, leftLegY, 3, 3, "#2b2f3d");
    px(ctx, x + 9, rightLegY, 3, 3, "#2b2f3d");
    px(ctx, x + 4, leftLegY + 2, 3, 2, "#4a332b");
    px(ctx, x + 9, rightLegY + 2, 3, 2, "#4a332b");

    // 橘色冲锋衣外套（特征色：亮橘红 #e85a2a + 暗橘 #bf3f18 + 亮边 #ff7d4d）
    px(ctx, x + 3, y + 11, 10, 7, "#e85a2a");
    px(ctx, x + 2, y + 12, 12, 5, "#e85a2a");
    px(ctx, x + 2, y + 15, 12, 3, "#c4421a");
    // 冲锋衣高光 & 白色内领 / 浅色拉链
    px(ctx, x + 3, y + 11, 2, 5, "#ff7d4d");
    if (dir !== "up") {
      px(ctx, x + 6, y + 11, 4, 2, "#f8f5ef"); // 白色内领
      px(ctx, x + 7, y + 13, 2, 5, "#e3d6ca"); // 冲锋衣前襟
    } else {
      // 背面冲锋衣连帽
      px(ctx, x + 4, y + 10, 8, 4, "#d44b20");
      px(ctx, x + 5, y + 11, 6, 2, "#c2b7b0"); // 浅灰帽子内衬细节
    }

    // 小手摆动
    const armSwing = walkFrame === 1 ? 1 : walkFrame === 3 ? -1 : 0;
    px(ctx, x + 1, y + 13 + armSwing, 2, 4, "#d94e22");
    px(ctx, x + 13, y + 13 - armSwing, 2, 4, "#d94e22");
    px(ctx, x + 1, y + 16 + armSwing, 2, 1, "#f4cab0");
    px(ctx, x + 13, y + 16 - armSwing, 2, 1, "#f4cab0");

    // 头部与黑发轮廓
    px(ctx, x + 3, y + 2, 10, 9, "#1c1d26");
    px(ctx, x + 4, y + 1, 8, 2, "#242633");
    // 顶部发丝高光 & 微微束起的小揪揪
    px(ctx, x + 5, y + 2, 4, 1, "#3d4257");
    if (dir === "left") {
      px(ctx, x + 13, y + 4, 2, 3, "#1c1d26"); // 脑后小揪揪
    } else if (dir === "right") {
      px(ctx, x + 1, y + 4, 2, 3, "#1c1d26");
    } else if (dir === "up") {
      px(ctx, x + 6, y + 4, 4, 3, "#2a2d3d"); // 脑后丸子头
    }

    // 脸部 & 细框眼镜
    if (dir === "up") {
      // 背面全黑发
      px(ctx, x + 3, y + 3, 10, 7, "#1c1d26");
      px(ctx, x + 4, y + 9, 8, 2, "#2b2e3d");
    } else {
      const faceX = dir === "left" ? x + 3 : dir === "right" ? x + 5 : x + 4;
      const faceW = dir === "down" ? 8 : 7;
      px(ctx, faceX, y + 5, faceW, 6, "#f5cbb1");
      // 碎刘海
      px(ctx, faceX, y + 4, 2, 2, "#1c1d26");
      px(ctx, faceX + faceW - 2, y + 4, 2, 2, "#1c1d26");
      px(ctx, faceX + 3, y + 4, 2, 1, "#1c1d26");
      // 两侧微散的黑发丝
      px(ctx, x + 2, y + 6, 1, 4, "#1c1d26");
      px(ctx, x + 13, y + 6, 1, 4, "#1c1d26");

      // 细框方圆眼镜 + 眼睛
      if (dir === "down") {
        // 细金属镜框
        px(ctx, x + 4, y + 6, 3, 3, "#5a6375");
        px(ctx, x + 9, y + 6, 3, 3, "#5a6375");
        px(ctx, x + 7, y + 7, 2, 1, "#5a6375");
        // 镜片与眼睛
        px(ctx, x + 5, y + 7, 1, 1, "#221e24");
        px(ctx, x + 10, y + 7, 1, 1, "#221e24");
        px(ctx, x + 4, y + 6, 1, 1, "#d9f0ff"); // 镜片微反光
        px(ctx, x + 9, y + 6, 1, 1, "#d9f0ff");
        // 红润脸颊
        px(ctx, x + 4, y + 9, 1, 1, "#f29489");
        px(ctx, x + 11, y + 9, 1, 1, "#f29489");
      } else if (dir === "left") {
        px(ctx, x + 3, y + 6, 3, 3, "#5a6375");
        px(ctx, x + 4, y + 7, 1, 1, "#221e24");
        px(ctx, x + 3, y + 6, 1, 1, "#d9f0ff");
        px(ctx, x + 4, y + 9, 1, 1, "#f29489");
      } else {
        px(ctx, x + 10, y + 6, 3, 3, "#5a6375");
        px(ctx, x + 11, y + 7, 1, 1, "#221e24");
        px(ctx, x + 10, y + 6, 1, 1, "#d9f0ff");
        px(ctx, x + 11, y + 9, 1, 1, "#f29489");
      }
    }
  }

  // ------------------------------------------------------------
  // 2. 老张像素角色（树下等待的 NPC，卷发 + 茶色眼镜 + 浅灰连帽卫衣）
  // ------------------------------------------------------------
  function drawLaozhang(ctx, cx, cy, time = 0, excited = false) {
    const x = Math.round(cx - 8);
    const bounce = excited ? -Math.abs(Math.round(Math.sin(time * 9) * 3)) : (Math.sin(time * 2.4) > 0.7 ? -1 : 0);
    const y = Math.round(cy - 21 + bounce);

    // 脚下阴影
    px(ctx, cx - 6, cy - 2, 12, 3, "rgba(15, 25, 48, 0.4)");

    // 腿与鞋
    px(ctx, x + 4, y + 18, 3, 3, "#2a3140");
    px(ctx, x + 9, y + 18, 3, 3, "#2a3140");
    px(ctx, x + 4, y + 20, 3, 2, "#1c1f26");
    px(ctx, x + 9, y + 20, 3, 2, "#1c1f26");

    // 浅灰连帽卫衣（特征：浅灰 #bfc6cf + 阴影 #959da8 + 亮灰 #dde2e9）
    px(ctx, x + 2, y + 11, 12, 8, "#bfc6cf");
    px(ctx, x + 2, y + 16, 12, 3, "#959da8");
    px(ctx, x + 3, y + 11, 10, 2, "#dce2ea"); // 卫衣连帽领口堆积感
    // 黑色双肩包带子（照片特征！）
    px(ctx, x + 3, y + 11, 2, 7, "#272930");
    px(ctx, x + 11, y + 11, 2, 7, "#272930");
    // 卫衣抽绳 & 一抹暖红圣诞围巾点缀
    px(ctx, x + 6, y + 12, 4, 2, "#c83733");
    px(ctx, x + 9, y + 14, 2, 2, "#a32420");

    // 双手（兴奋时挥手）
    if (excited) {
      px(ctx, x + 1, y + 9, 2, 4, "#aeb6c0");
      px(ctx, x + 1, y + 8, 2, 1, "#f2c3a4");
      px(ctx, x + 13, y + 9, 2, 4, "#aeb6c0");
      px(ctx, x + 13, y + 8, 2, 1, "#f2c3a4");
    } else {
      px(ctx, x + 1, y + 13, 2, 4, "#aeb6c0");
      px(ctx, x + 13, y + 13, 2, 4, "#aeb6c0");
      px(ctx, x + 1, y + 16, 2, 1, "#f2c3a4");
      px(ctx, x + 13, y + 16, 2, 1, "#f2c3a4");
    }

    // 标志性蓬松小卷毛（不规则圆润卷曲像素轮廓！）
    px(ctx, x + 2, y + 1, 12, 5, "#231f20");
    px(ctx, x + 3, y + 0, 3, 2, "#2f2a2c");
    px(ctx, x + 7, y + 0, 4, 2, "#231f20");
    px(ctx, x + 1, y + 3, 2, 4, "#231f20");
    px(ctx, x + 13, y + 3, 2, 4, "#231f20");
    // 卷发质感高光点
    px(ctx, x + 4, y + 1, 2, 1, "#453d3f");
    px(ctx, x + 9, y + 2, 2, 1, "#453d3f");
    px(ctx, x + 6, y + 3, 2, 1, "#3b3436");

    // 脸部
    px(ctx, x + 3, y + 5, 10, 6, "#f2c4a6");
    // 额前卷刘海
    px(ctx, x + 3, y + 4, 3, 2, "#231f20");
    px(ctx, x + 7, y + 4, 2, 2, "#231f20");
    px(ctx, x + 10, y + 4, 3, 2, "#231f20");

    // 标志性茶色方圆眼镜 + 金属鼻桥
    px(ctx, x + 3, y + 6, 4, 3, "#4d4340");
    px(ctx, x + 9, y + 6, 4, 3, "#4d4340");
    px(ctx, x + 7, y + 7, 2, 1, "#a8a29e"); // 金属鼻桥
    // 茶色镜片 + 眼神 + 高光
    px(ctx, x + 4, y + 7, 2, 1, "#6b5448");
    px(ctx, x + 10, y + 7, 2, 1, "#6b5448");
    px(ctx, x + 4, y + 6, 1, 1, "#c7b2a4");
    px(ctx, x + 10, y + 6, 1, 1, "#c7b2a4");

    // 温柔微笑
    px(ctx, x + 7, y + 10, 2, 1, "#b86b58");
  }

  // ------------------------------------------------------------
  // 3. 金太阳鹦鹉（太阳锥尾鹦鹉，依据真实照片配色！）
  // ------------------------------------------------------------
  function drawParrot(ctx, cx, cy, time = 0, happy = false) {
    const hop = happy ? -Math.abs(Math.round(Math.sin(time * 12) * 3)) : (Math.sin(time * 3.5) > 0.85 ? -1 : 0);
    const wingFlap = happy || Math.sin(time * 4.2) > 0.78;
    const x = Math.round(cx - 7);
    const y = Math.round(cy - 14 + hop);

    // 小木桩底座（站在雪地小木桩上，清晰可爱不陷雪）
    px(ctx, cx - 5, cy - 3, 10, 4, "#6e472c");
    px(ctx, cx - 4, cy - 4, 8, 2, "#94643f");
    px(ctx, cx - 5, cy - 4, 3, 1, "#e8f4ff"); // 木桩积雪

    // 小爪子
    px(ctx, x + 5, y + 10, 2, 2, "#594e4c");
    px(ctx, x + 8, y + 10, 2, 2, "#594e4c");

    // 蓬松金黄色身体 & 小脑袋
    px(ctx, x + 4, y + 1, 7, 5, "#ffe01a"); // 金黄头顶
    px(ctx, x + 5, y + 0, 5, 2, "#fff066"); // 头顶亮黄绒毛
    px(ctx, x + 4, y + 5, 7, 6, "#ffd014"); // 金黄胸腹

    // 标志性橘红色脸颊渐变！
    px(ctx, x + 3, y + 2, 5, 4, "#ff6b1a");
    px(ctx, x + 4, y + 3, 4, 3, "#e84512");
    px(ctx, x + 5, y + 6, 2, 2, "#ff8c1a");

    // 标志性黑眼睛 + 浅灰白眼圈
    px(ctx, x + 5, y + 3, 2, 2, "#dce3eb");
    px(ctx, x + 5, y + 3, 1, 1, "#111014");

    // 标志性黑色弯喙（朝左）
    px(ctx, x + 1, y + 3, 2, 3, "#1d1a1a");
    px(ctx, x + 1, y + 5, 1, 2, "#110f0f");
    px(ctx, x + 2, y + 3, 1, 1, "#4a4444");

    // 黄色翅膀 + 橄榄绿/森林绿翼尖与尾羽（高度还原照片！）
    const wingY = wingFlap ? y + 4 : y + 5;
    px(ctx, x + 8, wingY, 4, 4, "#ffe226");
    px(ctx, x + 10, wingY + 2, 3, 3, "#4d7023"); // 橄榄绿翼尖
    px(ctx, x + 9, wingY + 3, 2, 2, "#2f4a16");
    px(ctx, x + 11, y + 9, 3, 2, "#3a5c1d"); // 尾羽

    // 偶尔冒出小音符
    if (happy || Math.sin(time * 2.1) > 0.88) {
      px(ctx, x + 11, y - 4, 2, 1, "#ffe082");
      px(ctx, x + 11, y - 3, 1, 3, "#ffe082");
      px(ctx, x + 10, y - 1, 2, 1, "#ffe082");
    }
  }

  // ------------------------------------------------------------
  // 4. 16-bit 大雪夜圣诞树（支持未点亮 -> 逐层点亮动画）
  // ------------------------------------------------------------
  function drawChristmasTree(ctx, cx, cy, lightProgress = 0, time = 0) {
    // 脚下雪地阴影与暖光晕
    if (lightProgress > 0.05) {
      const glowRadius = 34 + lightProgress * 28 + Math.sin(time * 3) * 2;
      const grad = ctx.createRadialGradient(cx, cy - 22, 6, cx, cy - 10, glowRadius);
      grad.addColorStop(0, `rgba(255, 212, 102, ${0.36 * lightProgress})`);
      grad.addColorStop(0.55, `rgba(255, 170, 72, ${0.16 * lightProgress})`);
      grad.addColorStop(1, "rgba(255, 160, 60, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy - 14, glowRadius, 0, Math.PI * 2);
      ctx.fill();
    } else {
      px(ctx, cx - 22, cy - 2, 44, 6, "rgba(10, 18, 36, 0.45)");
    }

    // 树干
    px(ctx, cx - 5, cy - 11, 10, 12, "#5c3621");
    px(ctx, cx - 3, cy - 11, 3, 11, "#7a4a2e");
    // 树下红色圣诞树裙边
    px(ctx, cx - 12, cy - 2, 24, 3, "#9e2422");
    px(ctx, cx - 10, cy - 1, 20, 1, "#e8c468");

    // 5 层浓密松枝（自下而上）
    const tiers = [
      { y: cy - 10, halfW: 25, h: 14 },
      { y: cy - 22, halfW: 21, h: 13 },
      { y: cy - 33, halfW: 17, h: 12 },
      { y: cy - 43, halfW: 12, h: 11 },
      { y: cy - 52, halfW: 7, h: 10 }
    ];

    tiers.forEach((t, idx) => {
      for (let row = 0; row < t.h; row++) {
        const ratio = row / t.h;
        const w = Math.max(2, Math.round(t.halfW * (1 - ratio * 0.72)));
        const py = t.y - row;
        const baseColor = row < 3 ? "#123828" : row < 7 ? "#1b543a" : "#277049";
        px(ctx, cx - w, py, w * 2, 1, baseColor);
      }
      // 每一层枝头覆雪
      px(ctx, cx - t.halfW + 1, t.y - 1, 5, 2, "#dff0ff");
      px(ctx, cx + t.halfW - 6, t.y - 1, 5, 2, "#dff0ff");
      px(ctx, cx - Math.round(t.halfW * 0.35), t.y - 3, 6, 2, "#cde4fa");

      // 装饰彩球与灯串
      const tierThreshold = (idx + 0.6) / 6;
      const isTierLit = lightProgress >= tierThreshold;
      const ornaments = [
        { dx: -Math.round(t.halfW * 0.58), dy: -3, c: "#ff4d4d" },
        { dx: Math.round(t.halfW * 0.52), dy: -4, c: "#ffd84d" },
        { dx: Math.round(t.halfW * 0.08 * (idx % 2 === 0 ? 1 : -1)), dy: -5, c: "#66e0ff" }
      ];
      ornaments.forEach((o, oi) => {
        if (idx === 4 && oi === 2) return;
        const ox = cx + o.dx;
        const oy = t.y + o.dy;
        if (isTierLit) {
          const twinkle = Math.sin(time * 5.2 + idx * 1.7 + oi * 2.3) > -0.2;
          px(ctx, ox - 1, oy - 1, 4, 4, twinkle ? "rgba(255, 232, 145, 0.45)" : "rgba(255, 200, 100, 0.2)");
          px(ctx, ox, oy, 2, 2, twinkle ? o.c : "#fff3c4");
        } else {
          // 未点亮时的暗色小挂球
          px(ctx, ox, oy, 2, 2, "#354b5e");
        }
      });

      // 暖黄小灯串
      if (isTierLit) {
        const step = Math.max(4, Math.floor((t.halfW * 1.4) / 3));
        for (let lx = -t.halfW + 4; lx <= t.halfW - 5; lx += step) {
          const blink = Math.sin(time * 4 + lx + idx) > 0;
          px(ctx, cx + lx, t.y - 2 - (Math.abs(lx) % 3), 2, 2, blink ? "#fff4b8" : "#f5b83d");
        }
      }
    });

    // 树顶大星星
    const starY = cy - 64;
    const starLit = lightProgress >= 0.92;
    if (starLit) {
      const pulse = 9 + Math.sin(time * 6) * 2.5;
      const sg = ctx.createRadialGradient(cx, starY, 1, cx, starY, pulse);
      sg.addColorStop(0, "rgba(255, 248, 185, 0.9)");
      sg.addColorStop(1, "rgba(255, 205, 80, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(cx, starY, pulse, 0, Math.PI * 2);
      ctx.fill();

      px(ctx, cx - 1, starY - 5, 2, 10, "#ffe46b");
      px(ctx, cx - 5, starY - 1, 10, 2, "#ffe46b");
      px(ctx, cx - 3, starY - 3, 6, 6, "#ffbe2e");
      px(ctx, cx - 1, starY - 1, 2, 2, "#ffffff");
    } else {
      px(ctx, cx - 1, starY - 4, 2, 8, "#6f7d99");
      px(ctx, cx - 4, starY - 1, 8, 2, "#6f7d99");
      px(ctx, cx - 2, starY - 2, 4, 4, "#92a3c2");
    }
  }

  // ------------------------------------------------------------
  // 5. 地图互动道具（礼盒、雪人、暖光路灯、小录音机、木告示牌）
  // ------------------------------------------------------------
  function drawGiftBox(ctx, cx, cy, color = "red", opened = false, time = 0) {
    const palettes = {
      red: { box: "#d63834", dark: "#991e1b", ribbon: "#ffd55c" },
      mint: { box: "#3ba87c", dark: "#237353", ribbon: "#ff5a52" },
      gold: { box: "#e89f38", dark: "#b36e1c", ribbon: "#fff3d6" }
    };
    const p = palettes[color] || palettes.red;
    const x = Math.round(cx - 7);
    const y = Math.round(cy - 12);

    px(ctx, cx - 7, cy - 1, 14, 3, "rgba(10, 18, 36, 0.35)");
    px(ctx, x, y + 3, 14, 9, p.box);
    px(ctx, x, y + 9, 14, 3, p.dark);
    px(ctx, x + 6, y + 3, 2, 9, p.ribbon);

    if (opened) {
      // 打开状态：盖子斜靠在一旁
      px(ctx, x - 2, y + 1, 12, 3, p.box);
      px(ctx, x + 3, y + 1, 2, 3, p.ribbon);
      px(ctx, x + 2, y + 3, 10, 2, "#2a1d19");
    } else {
      // 未打开状态：盖子 + 蝴蝶结 + 闪烁小星光
      px(ctx, x - 1, y + 1, 16, 3, p.box);
      px(ctx, x + 6, y + 1, 2, 3, p.ribbon);
      px(ctx, x + 4, y - 1, 2, 2, p.ribbon);
      px(ctx, x + 8, y - 1, 2, 2, p.ribbon);
      if (Math.sin(time * 5 + cx) > 0.3) {
        px(ctx, cx + 8, y - 3, 2, 2, "#fff7c2");
      }
    }
  }

  function drawSnowman(ctx, cx, cy, time = 0) {
    const x = Math.round(cx - 8);
    const y = Math.round(cy - 20);
    px(ctx, cx - 7, cy - 2, 14, 3, "rgba(12, 22, 42, 0.35)");
    // 下圆球
    px(ctx, x + 2, y + 10, 12, 9, "#e6f2ff");
    px(ctx, x + 3, y + 17, 10, 2, "#bfd5ee");
    // 煤球纽扣
    px(ctx, x + 7, y + 13, 2, 2, "#242833");
    px(ctx, x + 7, y + 16, 2, 2, "#242833");
    // 树枝小手
    px(ctx, x - 1, y + 11, 3, 1, "#6b4226");
    px(ctx, x + 14, y + 11, 3, 1, "#6b4226");
    // 红围巾
    px(ctx, x + 3, y + 9, 10, 2, "#d13430");
    px(ctx, x + 10, y + 11, 2, 3, "#a8201d");
    // 脑袋
    px(ctx, x + 4, y + 3, 8, 6, "#f4f9ff");
    // 眼睛 & 胡萝卜鼻子
    px(ctx, x + 5, y + 5, 1, 1, "#1e222b");
    px(ctx, x + 9, y + 5, 1, 1, "#1e222b");
    px(ctx, x + 7, y + 6, 3, 1, "#f2741f");
    // 圣诞小毛线帽
    px(ctx, x + 4, y + 1, 8, 2, "#c8322e");
    px(ctx, x + 5, y - 1, 5, 2, "#c8322e");
    const pomShift = Math.sin(time * 2.5) > 0 ? 1 : 0;
    px(ctx, x + 10, y + pomShift, 2, 2, "#ffffff");
  }

  function drawStreetLamp(ctx, cx, cy, time = 0) {
    const glow = 24 + Math.sin(time * 4.5) * 2;
    const grad = ctx.createRadialGradient(cx, cy - 27, 2, cx, cy - 24, glow);
    grad.addColorStop(0, "rgba(255, 224, 130, 0.55)");
    grad.addColorStop(0.5, "rgba(255, 186, 82, 0.18)");
    grad.addColorStop(1, "rgba(255, 186, 82, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy - 25, glow, 0, Math.PI * 2);
    ctx.fill();

    // 地面暖光雪斑
    ctx.fillStyle = "rgba(255, 215, 125, 0.18)";
    ctx.beginPath();
    ctx.ellipse(cx, cy - 1, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 铁艺灯柱
    px(ctx, cx - 4, cy - 3, 8, 3, "#2b3140");
    px(ctx, cx - 2, cy - 26, 4, 24, "#3b4357");
    px(ctx, cx - 1, cy - 26, 1, 23, "#58647d");
    // 灯笼
    px(ctx, cx - 5, cy - 32, 10, 6, "#2b3140");
    px(ctx, cx - 3, cy - 31, 6, 4, "#ffe28a");
    px(ctx, cx - 1, cy - 30, 2, 2, "#ffffff");
    // 尖顶与积雪
    px(ctx, cx - 6, cy - 34, 12, 2, "#252a38");
    px(ctx, cx - 4, cy - 35, 8, 2, "#e8f4ff");
  }

  function drawTapePlayer(ctx, cx, cy, time = 0) {
    const x = Math.round(cx - 8);
    const y = Math.round(cy - 14);
    // 木桩底座
    px(ctx, cx - 7, cy - 4, 14, 5, "#6b442a");
    px(ctx, cx - 6, cy - 5, 12, 2, "#966540");

    // 复古红色双卡小录音机
    px(ctx, x, y + 1, 16, 9, "#c43531");
    px(ctx, x + 1, y + 2, 14, 7, "#df4a44");
    px(ctx, x + 3, y - 1, 10, 2, "#3b3230"); // 提手
    // 左右喇叭 + 中间磁带窗
    px(ctx, x + 2, y + 4, 3, 3, "#2b2422");
    px(ctx, x + 11, y + 4, 3, 3, "#2b2422");
    px(ctx, x + 6, y + 4, 4, 3, "#f5ebd6");
    px(ctx, x + 7, y + 5, 2, 1, "#2b2422");

    // 漂浮的金色小音符 ♪ 提醒这是语音彩蛋！
    const ny = Math.round(y - 7 + Math.sin(time * 4.5) * 2);
    px(ctx, cx - 1, ny, 3, 1, "#ffe082");
    px(ctx, cx - 1, ny + 1, 1, 4, "#ffe082");
    px(ctx, cx - 3, ny + 4, 3, 2, "#ffe082");
  }

  function drawSignpost(ctx, cx, cy) {
    px(ctx, cx - 4, cy - 1, 8, 2, "rgba(10, 18, 36, 0.35)");
    px(ctx, cx - 1, cy - 10, 3, 10, "#6e4629");
    px(ctx, cx - 8, cy - 16, 16, 8, "#8f5e38");
    px(ctx, cx - 7, cy - 15, 14, 6, "#ab7548");
    // 牌面文字横条
    px(ctx, cx - 5, cy - 14, 10, 1, "#57341d");
    px(ctx, cx - 5, cy - 12, 8, 1, "#57341d");
    // 牌顶积雪
    px(ctx, cx - 8, cy - 17, 15, 2, "#eaf5ff");
  }

  function drawBgPine(ctx, cx, cy, scale = 1) {
    const s = scale;
    px(ctx, cx - 2 * s, cy - 4 * s, 4 * s, 5 * s, "#422a1d");
    px(ctx, cx - 9 * s, cy - 10 * s, 18 * s, 7 * s, "#133029");
    px(ctx, cx - 7 * s, cy - 16 * s, 14 * s, 7 * s, "#194035");
    px(ctx, cx - 4 * s, cy - 21 * s, 8 * s, 6 * s, "#215243");
    // 雪顶
    px(ctx, cx - 3 * s, cy - 21 * s, 6 * s, 2 * s, "#cce3f7");
    px(ctx, cx - 6 * s, cy - 14 * s, 4 * s, 2 * s, "#b8d4ee");
    px(ctx, cx + 2 * s, cy - 14 * s, 4 * s, 2 * s, "#b8d4ee");
  }

  // ------------------------------------------------------------
  // 6. 对话框 40x40 专属像素头像绘制
  // ------------------------------------------------------------
  function drawPortrait(canvas, speakerKey) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 40, 40);

    // 暖夜背景
    px(ctx, 0, 0, 40, 40, "#1c2d4d");
    px(ctx, 2, 2, 36, 36, "#273e66");

    if (speakerKey === "laozhang") {
      // 老张近景头像：蓬松卷发 + 茶色眼镜 + 浅灰连帽卫衣 + 黑背带
      px(ctx, 6, 28, 28, 12, "#bfc6cf");
      px(ctx, 8, 28, 4, 12, "#262830");
      px(ctx, 28, 28, 4, 12, "#262830");
      px(ctx, 14, 29, 12, 5, "#c83733");
      // 卷发轮廓
      px(ctx, 7, 5, 26, 13, "#231f20");
      px(ctx, 10, 3, 8, 4, "#2d2829");
      px(ctx, 21, 3, 9, 4, "#231f20");
      px(ctx, 5, 9, 4, 11, "#231f20");
      px(ctx, 31, 9, 4, 11, "#231f20");
      px(ctx, 11, 6, 4, 2, "#473f42");
      px(ctx, 23, 7, 5, 2, "#473f42");
      // 脸
      px(ctx, 10, 14, 20, 14, "#f2c4a6");
      px(ctx, 10, 12, 6, 3, "#231f20");
      px(ctx, 18, 12, 5, 3, "#231f20");
      px(ctx, 25, 12, 5, 3, "#231f20");
      // 茶色方圆眼镜 + 金属鼻桥
      px(ctx, 10, 17, 9, 6, "#473e3b");
      px(ctx, 21, 17, 9, 6, "#473e3b");
      px(ctx, 19, 19, 2, 1, "#b5aea8");
      px(ctx, 11, 18, 7, 4, "#6e584b");
      px(ctx, 22, 18, 7, 4, "#6e584b");
      px(ctx, 14, 19, 2, 2, "#1c1718");
      px(ctx, 24, 19, 2, 2, "#1c1718");
      px(ctx, 12, 18, 2, 1, "#c7b5a8");
      px(ctx, 23, 18, 2, 1, "#c7b5a8");
      // 温暖微笑
      px(ctx, 17, 25, 6, 1, "#b86855");
      px(ctx, 16, 24, 1, 1, "#b86855");
      px(ctx, 23, 24, 1, 1, "#b86855");
    } else if (speakerKey === "xiaofeng") {
      // 小冯近景头像：黑发 + 细框眼镜 + 橘色冲锋衣 + 白色内领
      px(ctx, 6, 28, 28, 12, "#e85a2a");
      px(ctx, 15, 28, 10, 5, "#f8f5ef");
      px(ctx, 8, 6, 24, 21, "#1c1d26");
      px(ctx, 12, 5, 16, 4, "#262836");
      px(ctx, 11, 14, 18, 14, "#f5cbb1");
      px(ctx, 11, 12, 4, 3, "#1c1d26");
      px(ctx, 25, 12, 4, 3, "#1c1d26");
      px(ctx, 17, 13, 4, 2, "#1c1d26");
      // 细框眼镜
      px(ctx, 11, 17, 8, 6, "#5a6375");
      px(ctx, 21, 17, 8, 6, "#5a6375");
      px(ctx, 19, 19, 2, 1, "#5a6375");
      px(ctx, 12, 18, 6, 4, "#f5cbb1");
      px(ctx, 22, 18, 6, 4, "#f5cbb1");
      px(ctx, 14, 19, 2, 2, "#1e1d24");
      px(ctx, 24, 19, 2, 2, "#1e1d24");
      px(ctx, 12, 18, 1, 1, "#ffffff");
      px(ctx, 22, 18, 1, 1, "#ffffff");
      px(ctx, 11, 24, 3, 2, "#f29489");
      px(ctx, 26, 24, 3, 2, "#f29489");
      px(ctx, 18, 25, 4, 1, "#c46b5c");
    } else if (speakerKey === "parrot") {
      // 金太阳鹦鹉近景超萌头像
      px(ctx, 10, 8, 20, 22, "#ffdb1a");
      px(ctx, 13, 6, 14, 4, "#fff066");
      px(ctx, 12, 28, 16, 10, "#ffca14");
      px(ctx, 24, 24, 8, 12, "#4c6e22"); // 绿翼尖
      // 橘红脸颊
      px(ctx, 10, 12, 14, 12, "#ff681a");
      px(ctx, 12, 14, 10, 8, "#e34210");
      // 眼圈与圆眼睛
      px(ctx, 15, 15, 5, 5, "#dfe6ef");
      px(ctx, 16, 16, 3, 3, "#141216");
      px(ctx, 16, 16, 1, 1, "#ffffff");
      // 黑弯喙
      px(ctx, 5, 16, 6, 7, "#1e1b1a");
      px(ctx, 5, 22, 3, 4, "#121010");
      px(ctx, 7, 17, 2, 2, "#4a4444");
    } else if (speakerKey === "snowman") {
      px(ctx, 10, 26, 20, 12, "#e6f2ff");
      px(ctx, 12, 24, 16, 4, "#d13430");
      px(ctx, 12, 11, 16, 13, "#f4f9ff");
      px(ctx, 15, 16, 2, 2, "#1c2029");
      px(ctx, 23, 16, 2, 2, "#1c2029");
      px(ctx, 19, 18, 6, 2, "#f2741f");
      px(ctx, 12, 6, 16, 5, "#c8322e");
      px(ctx, 26, 7, 4, 4, "#ffffff");
    } else {
      // 默认圣诞树/灯/告示牌图标
      drawChristmasTree(ctx, 20, 38, 1, 0);
    }
  }

  window.PixelSprites = {
    px,
    drawXiaofeng,
    drawLaozhang,
    drawParrot,
    drawChristmasTree,
    drawGiftBox,
    drawSnowman,
    drawStreetLamp,
    drawTapePlayer,
    drawSignpost,
    drawBgPine,
    drawPortrait
  };
})();
