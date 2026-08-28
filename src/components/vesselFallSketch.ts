// 破罐子Po摔 —— p5 instance-mode 版本
// 行为与原 global-mode sketch 完全一致，仅将 p5 全局调用改为实例 p.*
// （本文件不 import p5，避免把 p5 拖进主包；p 由调用方 new p5(sketch) 注入）
export const vesselFallSketch = (p: any): void => {
  let vessels: any[] = [];
  let particles: any[] = [];
  let debris: any[] = [];
  let groundY: number;

  const morandiColors: number[][] = [
    [140, 130, 120], // 深灰陶
    [110, 125, 120], // 暗黛绿/鼠尾草灰
    [135, 110, 105], // 暗粉灰/冷棕红
    [95, 110, 125],  // 哑光雾蓝
    [155, 145, 130], // 沉砂灰
    [115, 100, 115], // 灰紫灰
    [85, 92, 100],   // 深石墨灰
    [140, 115, 90],  // 瓦泥灰棕
    [100, 112, 105], // 深苔灰
    [120, 100, 92]   // 枯陶灰
  ];

  const colWidth = 3;
  const terrainHeights: number[] = [];
  const recentTypes: number[] = [];

  let currentVessel: any = null;
  let startX = 0;
  let startY = 0;

  const getTerrainHeight = (x: number): number => {
    const index = p.constrain(p.floor(x / colWidth), 0, terrainHeights.length - 1);
    return terrainHeights[index];
  };

  const updateTerrain = (x: number, amount: number): void => {
    const centerIndex = p.constrain(p.floor(x / colWidth), 0, terrainHeights.length - 1);
    const radius = 6;
    for (let i = centerIndex - radius; i <= centerIndex + radius; i++) {
      if (i >= 0 && i < terrainHeights.length) {
        const distanceFactor = p.map(p.abs(i - centerIndex), 0, radius, 1, 0.1);
        terrainHeights[i] -= amount * distanceFactor;
      }
    }
  };

  p.setup = () => {
    p.createCanvas(450, 600);
    groundY = p.height - 40;

    for (let x = 0; x <= p.width; x += colWidth) {
      terrainHeights.push(groundY);
    }
  };

  p.draw = () => {
    p.background(255);

    // 1. 先绘制地形沙丘作为背景底色
    p.noStroke();
    p.fill(245, 243, 240);
    p.beginShape();
    p.vertex(0, p.height);
    for (let i = 0; i < terrainHeights.length; i++) {
      const x = i * colWidth;
      const h = p.min(groundY, terrainHeights[i]);
      p.vertex(x, h);
    }
    p.vertex(p.width, p.height);
    p.endShape(p.CLOSE);

    // 2. 后绘制堆积的碎片（地面上）
    for (const d of debris) {
      d.display();
    }

    // 3. 拖拽预览中的容器
    if (currentVessel) {
      currentVessel.x = p.mouseX;
      currentVessel.y = p.mouseY;
      currentVessel.display();
    }

    // 4. 更新与绘制所有下落的容器
    for (let i = vessels.length - 1; i >= 0; i--) {
      const v = vessels[i];
      v.update();
      v.display();

      const currentFloorY = v.getTerrainHeightAt(v.x);

      if (!v.broken && v.vy >= 0 && v.y + v.h / 2 >= currentFloorY) {
        v.breakApart(currentFloorY);
        vessels.splice(i, 1);
      }
    }

    // 5. 更新与绘制下落粒子
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.update();
      pt.display();

      const targetY = getTerrainHeight(pt.x);
      if (pt.y >= targetY) {
        for (let k = 0; k < 2; k++) {
          const offsetX = p.random(-3, 3);
          const finalX = p.constrain(pt.x + offsetX, 0, p.width);
          const actualTargetY = getTerrainHeight(finalX);
          debris.push(new Debris(finalX, actualTargetY, pt.col, pt.type));
        }

        updateTerrain(pt.x, 0.8);
        particles.splice(i, 1);
      }
    }
  };

  p.mousePressed = () => {
    if (p.mouseY > groundY) return;
    startX = p.mouseX;
    startY = p.mouseY;
    currentVessel = new Vessel(p.mouseX, p.mouseY);
  };

  p.mouseReleased = () => {
    if (currentVessel) {
      const dx = p.mouseX - startX;
      const dy = p.mouseY - startY;

      currentVessel.vx = dx * 0.05;
      currentVessel.vy = p.max(1, dy * 0.08);
      currentVessel.vRot = currentVessel.vx * 0.01;
      currentVessel.dropStartY = currentVessel.y;

      vessels.push(currentVessel);
      currentVessel = null;
    }
  };

  // 容器类
  class Vessel {
    x: number;
    y: number;
    dropStartY: number;
    w: number;
    h: number;
    vx: number;
    vy: number;
    vRot: number;
    rotation: number;
    gravity: number;
    type: number;
    col: any;
    broken: boolean;

    constructor(x: number, y: number) {
      this.x = x;
      this.y = y;
      this.dropStartY = y;
      this.w = p.random(45, 85);
      this.h = p.random(55, 95);
      this.vx = 0;
      this.vy = 0;
      this.vRot = 0;
      this.rotation = p.random(-0.08, 0.08);
      this.gravity = 0.18;

      // 避免连续生成与前两次重复的造型
      let selectedType;
      do {
        selectedType = p.floor(p.random(6));
      } while (recentTypes.includes(selectedType));

      this.type = selectedType;

      recentTypes.push(this.type);
      if (recentTypes.length > 2) {
        recentTypes.shift();
      }

      const baseCol = p.random(morandiColors);
      this.col = p.color(baseCol[0], baseCol[1], baseCol[2]);
      this.broken = false;
    }

    // 计算不同高度 (py) 处容器的半宽
    getHalfWidthAt(py: number): number {
      const normY = p.map(py, -this.h / 2, this.h / 2, 0, 1);
      if (normY < 0 || normY > 1) return 0;

      const halfW = this.w / 2;

      if (this.type === 0) { // 曲线花瓶
        if (normY < 0.2) {
          return p.map(normY, 0, 0.2, halfW * 0.6, halfW * 0.4);
        } else if (normY < 0.6) {
          return p.map(p.sin(p.map(normY, 0.2, 0.6, -p.HALF_PI, p.HALF_PI)), -1, 1, halfW * 0.4, halfW * 0.95);
        } else {
          return p.map(normY, 0.6, 1, halfW * 0.95, halfW * 0.5);
        }
      } else if (this.type === 1) { // 细颈瓶
        if (normY < 0.45) {
          return halfW * 0.28;
        } else {
          const angle = p.map(normY, 0.45, 1, 0, p.PI);
          return halfW * 0.28 + p.sin(angle) * (halfW * 0.65);
        }
      } else if (this.type === 2) { // 椭圆碗/浅盘
        const angle = p.map(normY, 0, 1, 0, p.PI);
        return p.sin(angle) * halfW * 1.1;
      } else if (this.type === 3) { // 经典双弧罐
        if (normY < 0.15) {
          return halfW * 0.75;
        } else {
          const angle = p.map(normY, 0.15, 1, 0, p.PI);
          return halfW * 0.4 + p.sin(angle) * (halfW * 0.55);
        }
      } else if (this.type === 4) { // 弧面茶杯
        return p.map(p.pow(normY, 0.8), 0, 1, halfW * 0.85, halfW * 0.4);
      } else { // 葫芦/高足瓶
        if (normY < 0.4) {
          return halfW * 0.35 + p.sin(p.map(normY, 0, 0.4, 0, p.PI)) * (halfW * 0.25);
        } else {
          return halfW * 0.35 + p.sin(p.map(normY, 0.4, 1, 0, p.PI)) * (halfW * 0.6);
        }
      }
    }

    getTerrainHeightAt(xPos: number): number {
      let minH = p.height;
      for (let px = xPos - this.w / 3; px <= xPos + this.w / 3; px += colWidth) {
        const hVal = getTerrainHeight(px);
        if (hVal < minH) {
          minH = hVal;
        }
      }
      return minH;
    }

    update() {
      this.vy += this.gravity;
      this.vy = p.constrain(this.vy, -5, 8);

      this.x += this.vx;
      this.y += this.vy;
      this.rotation += this.vRot;
      this.vx *= 0.98;
    }

    // 用点阵噪点绘制弧形把手
    drawGrainArc(cx: number, cy: number, rx: number, ry: number, startAngle: number, endAngle: number, thickness: number) {
      const step = 3;
      for (let a = startAngle; a <= endAngle; a += 0.08) {
        const baseX = cx + p.cos(a) * rx;
        const baseY = cy + p.sin(a) * ry;

        for (let t = -thickness / 2; t <= thickness / 2; t += step) {
          const px = baseX + p.cos(a) * t;
          const py = baseY + p.sin(a) * t;

          const nR = p.red(this.col) + p.randomGaussian() * 18;
          const nG = p.green(this.col) + p.randomGaussian() * 18;
          const nB = p.blue(this.col) + p.randomGaussian() * 18;
          p.fill(nR, nG, nB, p.random(180, 240));
          p.rect(px, py, step, step);
        }
      }
    }

    display() {
      p.push();
      p.translate(this.x, this.y);
      p.rotate(this.rotation);
      p.noStroke();

      // === 瓶身动态点阵噪点填充 ===
      const step = 4;
      for (let py = -this.h / 2; py <= this.h / 2; py += step) {
        const hw = this.getHalfWidthAt(py);
        if (hw <= 0) continue;

        for (let px = -hw; px <= hw; px += step) {
          const nR = p.red(this.col) + p.randomGaussian() * 18;
          const nG = p.green(this.col) + p.randomGaussian() * 18;
          const nB = p.blue(this.col) + p.randomGaussian() * 18;
          p.fill(nR, nG, nB, p.random(180, 240));
          p.rect(px, py, step, step);
        }
      }

      // === 把手与细节点阵化绘制 ===
      if (this.type === 1) { // 细颈瓶把手
        this.drawGrainArc(this.w * 0.15, -this.h * 0.1, this.w * 0.22, this.h * 0.2, -p.HALF_PI, p.HALF_PI, 4);
      } else if (this.type === 4) { // 茶杯把手
        this.drawGrainArc(this.w * 0.38, 0, this.w * 0.2, this.h * 0.25, -p.HALF_PI, p.HALF_PI, 5);
      } else if (this.type === 0 || this.type === 3) { // 瓶腹高光
        p.fill(255, 255, 255, 35);
        p.ellipse(-this.w * 0.15, -this.h * 0.05, this.w * 0.2, this.h * 0.35);
      }

      p.pop();
    }

    breakApart(currentFloorY: number) {
      const dropHeight = currentFloorY - this.dropStartY;
      const heightFactor = p.constrain(dropHeight / 250, 0.5, 1.3);
      const sizeFactor = p.constrain((this.w * this.h) / 3500, 0.7, 1.3);
      const energyFactor = heightFactor * sizeFactor;

      const numParticles = 35;
      for (let i = 0; i < numParticles; i++) {
        particles.push(new Particle(this.x, this.y, energyFactor));
      }
    }
  }

  // 粒子类（高饱和度生命力色彩）
  class Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    gravity: number;
    size: number;
    col: any;
    type: string;
    rotation: number;
    vRot: number;

    constructor(x: number, y: number, energyFactor: number) {
      this.x = x;
      this.y = y;
      const angle = p.random(-p.PI, 0);

      const speed = p.random(1.5, 6.5) * energyFactor;
      this.vx = p.cos(angle) * speed;
      this.vy = p.sin(angle) * speed;
      this.gravity = 0.28;

      this.size = p.random(8, 16) * p.constrain(energyFactor, 0.8, 1.1);

      const colorType = p.floor(p.random(5));
      if (colorType === 0) {
        this.col = p.color(p.random(230, 255), p.random(30, 90), p.random(70, 130));   // 鲜艳朱红/玫红
      } else if (colorType === 1) {
        this.col = p.color(p.random(30, 100), p.random(190, 255), p.random(220, 255)); // 璀璨天蓝
      } else if (colorType === 2) {
        this.col = p.color(p.random(240, 255), p.random(210, 255), p.random(20, 90));  // 亮丽柠檬黄
      } else if (colorType === 3) {
        this.col = p.color(p.random(160, 240), p.random(40, 120), p.random(220, 255)); // 梦幻紫罗兰
      } else {
        this.col = p.color(p.random(40, 120), p.random(200, 255), p.random(130, 200)); // 活力翡翠绿
      }

      this.type = p.random(['flower', 'sparkle', 'shard']);
      this.rotation = p.random(p.TWO_PI);
      this.vRot = p.random(-0.1, 0.1);
    }

    update() {
      this.vy += this.gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.rotation += this.vRot;

      const currentTerrainY = getTerrainHeight(this.x);
      if (this.y >= currentTerrainY) {
        this.y = currentTerrainY;
      }
    }

    display() {
      p.push();
      p.translate(this.x, this.y);
      p.rotate(this.rotation);
      p.noStroke();

      if (this.type === 'flower') {
        p.fill(this.col);
        for (let i = 0; i < 5; i++) {
          p.ellipse(0, -this.size / 2, this.size / 2, this.size);
          p.rotate(p.TWO_PI / 5);
        }
        p.fill(255, 235, 100);
        p.ellipse(0, 0, this.size / 3);
      } else if (this.type === 'sparkle') {
        p.fill(255, p.random(220, 255), 120);
        p.ellipse(0, 0, this.size * 0.8);
      } else {
        p.fill(this.col);
        p.rect(-this.size / 2, -this.size / 4, this.size, this.size / 2, 2);
      }
      p.pop();
    }
  }

  // 地面堆积物类
  class Debris {
    x: number;
    y: number;
    size: number;
    col: any;
    type: string;
    rotation: number;

    constructor(x: number, y: number, col: any, type: string) {
      this.x = x;
      this.y = y;
      this.size = p.random(7, 13);
      this.col = col;
      this.type = type;
      this.rotation = p.random(p.TWO_PI);
    }

    display() {
      p.push();
      p.translate(this.x, this.y);
      p.rotate(this.rotation);
      p.noStroke();
      p.fill(this.col);

      if (this.type === 'flower') {
        p.ellipse(0, 0, this.size, this.size * 0.65);
        p.fill(255, 235, 120, 230);
        p.ellipse(0, 0, this.size * 0.35);
      } else {
        p.rect(-this.size / 2, -2.5, this.size, 5, 1.5);
      }
      p.pop();
    }
  }
};
