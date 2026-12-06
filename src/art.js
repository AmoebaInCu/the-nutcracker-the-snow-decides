"use strict";
const images = {},
  landscapes = [];
function loadPic(name) {
  return new Promise((resolve) => {
    const im = new Image();
    im.onload = () => {
      images[name] = im;
      resolve();
    };
    im.onerror = () => resolve();
    im.src = "art/" + name + ".webp";
  });
}
async function prepareArt() {
  await Promise.all(
    ["village","palace","citadel","figures","emerald","frost","mouse-king","winter","earth","glacier","crystal","rampart","workshop","throne","battle-art","ending-a","ending-b","arrow","spear","ice","sword","ice-sword","ice-trap","target","trail-five-lakes"].map(loadPic),
  );
  for (let chapter = 0; chapter < 3; chapter++) {
    const bg = document.createElement("canvas");
    const im=images[chapterArt[chapter]];
    bg.width=chapter?1350:800;bg.height=450;
    const b=bg.getContext("2d");
    if(im){
      const scale=Math.max(bg.width/im.width,450/im.height);
      b.drawImage(im,(bg.width-im.width*scale)/2,(450-im.height*scale)*.55,im.width*scale,im.height*scale);
    }
    landscapes.push(bg);
  }
}
function rect(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function poly(points, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fill();
}
function disc(x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
function star(x, y, r, color) {
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      s = i % 2 ? r * 0.27 : r;
    pts.push(x + Math.cos(a) * s, y + Math.sin(a) * s);
  }
  poly(pts, color);
}
function figure(i, x, y, h, dir = 1) {
  const battleIndex = { 3: 1, 4: 0, 6: 2 }[i];
  if (battleIndex !== undefined && images['battle-art'] && !images.figures) {
    const im = images['battle-art'];
    const sw = im.width / 3, sh = im.height / 2;
    c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(dir, 1);
    const scale = i === 3 ? 1.25 : 1;
    c.drawImage(im, battleIndex * sw, 0, sw, sh, -h * .7 * scale, -h * scale, h * 1.4 * scale, h * scale);
    c.restore(); return;
  }
  if (i === 7 && images["mouse-king"]) {
    const im = images["mouse-king"],
      w = (im.width * h) / im.height;
    c.save();
    c.translate(x, y);
    c.scale(dir, 1);
    c.drawImage(im, -w / 2, -h, w, h);
    c.restore();
    return;
  }
  if (!images.figures) {
    rect(x - 8, y - h / 2, 16, h / 2, "#bf6454");
    return;
  }
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(dir, 1);
  c.drawImage(
    i<3 && images[profile.skin] ? images[profile.skin] : images.figures,
    (i % 4) * 176,
    Math.floor(i / 4) * 160,
    176,
    160,
    -h * 0.55,
    -h,
    h * 1.1,
    h,
  );
  c.restore();
}
function prop(id, x, y, h) {
  const im = images.winter;
  if (im)
    c.drawImage(
      im,
      (id % 4) * 160,
      Math.floor(id / 4) * 144,
      160,
      144,
      Math.round(x - (h * 5) / 9),
      Math.round(y - h),
      (h * 10) / 9,
      h,
    );
}
function lamp(x, y, lit) {
  if (images.winter && lit) {
    prop(6, x, y, 71);
    return;
  }
  rect(x - 2, y - 45, 4, 45, "#33314e");
  rect(x - 7, y - 48, 14, 4, "#343348");
  rect(x - 6, y - 60, 12, 12, lit ? "#ffda89" : "#62849b");
  poly([x - 10, y - 60, x, y - 69, x + 10, y - 60], "#343248");
  if (lit) {
    disc(x, y - 54, 17, "#ffd98b24");
    star(x, y - 54, 5, "#fff5c6");
  }
}
function tree(x, y, h) {
  if (images.winter) {
    prop(4, x, y, h);
    return;
  }
  rect(x - 3, y - 12, 6, 13, "#433e51");
  for (let j = 0; j < 3; j++) {
    const w = h * (0.29 - j * 0.055),
      base = y - 8 - j * h * 0.22;
    poly([x - w, base, x, base - h * 0.53, x + w, base], "#1b4351");
    poly(
      [
        x - w * 0.73,
        base - h * 0.13,
        x,
        base - h * 0.53,
        x + w * 0.65,
        base - h * 0.15,
        x + w * 0.14,
        base - h * 0.22,
        x - w * 0.2,
        base - h * 0.15,
      ],
      "#d0e1f0",
    );
  }
}
function terrain(x, y, w, type, depth) {
  rect(x, y, w, depth, type === "stone" ? "#364569" : "#527ea1");
  for (let i = 0; i < w; i += 32) {
    const edge = Math.min(32, w - i);
    rect(x + i, y + 7, edge - 1, 9, "#b1bfdd");
    poly(
      [
        x + i,
        y + 9,
        x + i + edge,
        y + 9,
        x + i + edge * 0.64,
        y + (type === "stone" ? 17 : 28),
      ],
      "#a1bee1",
    );
    if (depth > 45) {
      rect(x + i + 3, y + 27, edge - 5, 7, "#4d5b7f");
      rect(x + i + 7, y + 48, edge - 8, 12, "#404d70");
    }
  }
  rect(x, y - 1, w, 7, "#eff5ff");
  rect(x, y + 4, w, 3, "#d3e4f7");
  if (images.winter) {
    if (depth > 45) {
      for (let i = 0; i < w; i += 96)
        c.drawImage(
          images.winter,
          type === "stone" ? 12 : 172,
          81,
          137,
          63,
          x + i,
          y,
          96,
          94,
        );
    } else {
      const tile = type === "move" ? 2 : type === "crumble" ? 3 : 0;
      c.drawImage(
        images.winter,
        tile * 160,
        54,
        160,
        90,
        x,
        y - 2,
        w,
        depth + 10,
      );
    }
  }
}
function scenery() {
  const ch = chapter,
    scroll = cam;
  const scene = ch===2&&room===1&&images.throne ? images.throne : landscapes[ch];
  const wide=scene.width,shift=scroll%wide,idx=Math.floor(scroll/wide);
  for(let i=0;i<2;i++){
    c.save();c.translate(i*wide-shift,0);if((idx+i)%2){c.translate(wide,0);c.scale(-1,1)}
    c.drawImage(scene,0,0,wide,450);c.restore()
  }
  if(ch===0)for(let i=Math.floor(cam*.56/310);i<Math.floor(cam*.56/310)+4;i++)
    tree(i*310-cam*.56,360,80+i%3*15);
  const ground=images['trail-five-lakes'];
  if(ground && area)c.drawImage(ground,-cam,FLOOR-3,area.len,104);
  else terrain(-cam%32,FLOOR,848,ch===1?'ice':'stone',100);
  for (let i = Math.floor(cam / 390); i < Math.floor(cam / 390) + 4; i++) {
    let x = i * 390 + 62 - cam;
    if (i % 5 === 2 && ch===0) prop(5, x, 360, 57);
    else if (i % 5 === 4) prop(7, x, 360, 48);
    else if (i % 3 === 0) lamp(x, 360, true);
    else {
      rect(x, 347, 36, 3, "#886659");
      rect(x + 3, 341, 4, 19, "#806259");
      rect(x + 29, 341, 4, 19, "#806259");
    }
  }
  if (ch === 1) {
    for (let i = Math.floor(cam / 410); i < Math.floor(cam / 410) + 4; i++)
      if (i % 5 === 3)
        for (let j = 0; j < 9; j++)
          poly(
            [
              i * 410 - cam + j * 48,
              FLOOR,
              i * 410 - cam + j * 48 + 24,
              FLOOR - 7,
              i * 410 - cam + j * 48 + 48,
              FLOOR,
            ],
            "#dce8f5",
          );
  }
}
// Palette and stepped contour keep the snow readable against both pale ice and dark stone.
function snowball(x,y,dir,age){
  const beat=Math.floor(age*18)%4;
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir*1.6,1.6);
  for(let i=0;i<6;i++){
    const k=(i+beat)%6,sy=[-4,2,5,-1,3,-6][i];
    rect(-11-k*3,sy,3+(5-k)*2,2+(i%2),i%2?'#b4d6ff':'#e8f5ff');
  }
  poly([-9,-4,-6,-8,-2,-10,4,-9,8,-6,11,0,9,5,5,9,-2,10,-7,7,-10,2],'#799ad4');
  poly([-8,-4,-5,-8,2,-9,7,-6,9,-1,6,4,2,7,-5,6,-8,2],'#cbdefa');
  poly([-6,-4,-3,-7,3,-7,7,-3,4,1,1,2,-1,4,-6,2],'#fffffc');
  c.restore()
}
function snowChunk(f){
  const x=f.x-cam,r=f.r*Math.max(.35,Math.min(1,f.t*5)),y=f.y;
  poly([x-r,y-1,x-r*.6,y-r,x+r*.55,y-r,x+r,y,x+r*.3,y+r,x-r*.6,y+r*.7],'#abc5eb');
  rect(x-r*.6,y-r*.6,r*1.15,r,'#f8fdff');
}
function wallSprite(w){
  const im=images.rampart,x=w.x-cam;
  if(x< -50||x>850)return;
  if(w.broken){poly([x-31,w.y,x-15,w.y-17,x+9,w.y-11,x+34,w.y],"#e5f3fc");return}
  if(!im)return;
  const h=86,width=h*im.width/im.height;
  c.drawImage(im,x-width/2,w.y-h+2,width,h)
}
function render() {
  if(mode==='ending'&&endingSlide>0&&images['ending-'+(endingSlide===1?'a':'b')]){
    c.drawImage(images['ending-'+(endingSlide===1?'a':'b')],0,0,800,450);return;
  }
  if(mode==="shop"&&images.workshop){c.drawImage(images.workshop,0,0,800,450);return}
  if (!area || ["title","story","confirm","episodes","settings"].includes(mode)) {
    c.drawImage(landscapes[1], 0, 0, landscapes[1].width, 450, 0, 0, 800, 450);
    figure(0, 590, 399, 125);
    return;
  }
  scenery();
  for (const p of area.platforms)
    if (!p.down && p.x - cam < 810 && p.x + p.w > cam) {
      terrain(p.x - cam, p.y, p.w, p.type, p.time > 0 ? 12 : 19);
      if (p.time > 0) rect(p.x - cam + 40, p.y, 2, 11, "#4c6180");
    }
  for(const w of area.walls)wallSprite(w);
  for(const gem of area.crystals){
    const pl=area.platforms[gem.platform],x=pl.x+55-cam,y=pl.y-20+Math.sin(clock*3+pl.base)*2;
    if(profile.found[gem.id]||x< -18||x>818)continue;
    if(images.crystal)c.drawImage(images.crystal,x-12,y-14,24,28);
    star(x+10,y-9,2+Math.sin(clock*5), '#ffffff')
  }
  for (const l of area.lights)
    if (Math.abs(l.x - cam - 400) < 480) {
      lamp(l.x - cam, l.p.y, l.lit);
      if (!l.lit)
        star(l.x - cam, l.p.y - 55, 9 + Math.sin(clock * 4) * 2, "#ffe69e");
    }
  if (training()) {
    const x = trainingX() - cam,
      k = area.lessonStep;
    if (k === 2) {
      if(images.target)c.drawImage(images.target,x-35,FLOOR-100,70,100);
    }
  }
  if (area.len - cam < 930) {
    let x = area.len - 69 - cam;
    rect(x - 4, FLOOR - 89, 8, 89, "#89624e");
    poly(
      [x, FLOOR - 86, x + 42, FLOOR - 81, x + 31, FLOOR - 65, x, FLOOR - 69],
      "#ad485c",
    );
    star(x + 14, FLOOR - 77, 5, "#ffe09a");
  }
  for (const e of targets())
    if (e.hp > 0 && Math.abs(e.x - cam - 400) < 475) {
      const id = {
          runner: 4,
          practice: 4,
          archer: 3,
          captain: 5,
          golem: 6,
          king: 7,
        }[e.kind],
        h = e.kind === "king" || e.kind === "golem" ? 220 : 128;
      c.globalAlpha = e.flash > 0 ? 0.65 : 1;
      figure(
        id,
        e.x - cam,
        e.y - Math.abs(Math.sin(clock * 6 + e.home)) * (e.stun > 0 ? 0 : 1.8),
        h,
        e.dir,
      );
      c.globalAlpha = 1;
      if ((e.kind==='runner'||e.kind==='practice') && images.spear && e.wind>0) {
        c.save();c.translate(e.x-cam,e.y-55);c.scale(e.dir,1);
        c.drawImage(images.spear,0,-12,100,24);c.restore();
      }
      if(e.kind==='king'&&e.move==='sword'&&e.wind>0&&images.sword){
        c.save();c.translate(e.x-cam,e.y-90);c.scale(e.dir,1);c.rotate(-.5);
        c.drawImage(images.sword,0,-24,150,53);c.restore();
      }
      if(e.kind==='golem'&&e.move==='smash'&&e.wind>0&&images['ice-sword']){
        c.save();c.translate(e.x-cam,e.y-70);c.scale(e.dir,1);c.rotate(-.45);
        c.drawImage(images['ice-sword'],0,-25,120,50);c.restore();
      }
      if((e.kind==='runner'||e.kind==='practice')&&!images['battle-art']){
        c.strokeStyle='#c5ad84';c.lineWidth=3;
        c.beginPath();c.moveTo(e.x-cam-5,e.y-27);c.lineTo(e.x-cam+e.dir*39,e.y-29);c.stroke();
        poly([e.x-cam+e.dir*39,e.y-35,e.x-cam+e.dir*49,e.y-29,e.x-cam+e.dir*39,e.y-23],'#e8e8ed')
      }
      if (e.wind > 0) star(e.x - cam, e.y - h - 4, 7, "#ffb575");
      if (e.stun > 0) star(e.x - cam + 10, e.y - h, 4, "#a6fbff");
    }
  const p = player,
    x = p.x - cam;
  if (p.inv <= 0 || Math.floor(clock * 10) % 2 === 0) c.globalAlpha = 1;
  else c.globalAlpha = 0.65;
  figure(
    p.slash > 0
      ? 2
      : Math.abs(p.vx) > 12 && Math.floor(clock * 8) % 3 !== 0
        ? 1
        : 0,
    x,
    p.y,
    154,
    p.face,
  );
  c.globalAlpha = 1;
  if(p.shield>0){
    c.save();c.translate(x,p.y-30);
    for(let ring=0;ring<3;ring++){
      c.strokeStyle=['#dffaffbb','#a7dfffaa','#ffffff99'][ring];c.lineWidth=2+ring;
      c.beginPath();c.ellipse(0,0,43+ring*9,24+ring*6,clock*(ring%2?-.8:.65),clock*3+ring,clock*3+ring+4.6);c.stroke();
    }
    for(let i=0;i<16;i++){const a=clock*4+i*Math.PI/8,r=37+(i%3)*9;star(Math.cos(a)*r,Math.sin(a)*r*.65,2+i%3,'#eafaff')}
    c.restore();
  }
  for (const o of objects) {
    const x = o.x - cam;
    if (o.kind === "drift") {
      poly(
        [x - 35, o.y, x - 15, o.y - 12, x + 7, o.y - 17, x + 34, o.y],
        "#e7f4ff",
      );
    } else if (o.kind === "ball") {
      snowball(x,o.y,Math.sign(o.vx),1.6-o.t);
    } else if (o.kind === "trap") {
      if(images['ice-trap']) {c.drawImage(images['ice-trap'],x-48,o.y-30,96,34);continue;}
      c.save();c.translate(x,o.y);
      c.fillStyle='#8cdafc77';c.beginPath();c.ellipse(0,-2,27,8,0,0,Math.PI*2);c.fill();
      for(let i=0;i<7;i++){
        const px=-23+i*7,h=13+(i%3)*7;
        poly([px-4,0,px-3,-h*.55,px,-h,px+4,-h*.45,px+4,0],'#78bde2');
        poly([px,-h,px+3,-h*.45,px,0],'#e7fbff');
      }
      star(0,-13,4+Math.sin(clock*5),'#ffffff');c.restore();
    }else if(o.kind==='bolt'){
      if((o.shot==='arrow'||o.shot==='ice')&&images[o.shot]){
        const w=o.shot==='arrow'?38:42, h=o.shot==='arrow'?12:28;
        c.save();c.translate(x,o.y);c.scale(Math.sign(o.vx)||1,1);
        c.drawImage(images[o.shot],-w/2,-h/2,w,h);c.restore();continue;
      }
      if(images['battle-art']&&(o.shot==='ice'||o.shot==='lightning')){
        const im=images['battle-art'], sw=im.width/3,sh=im.height/2,ix=o.shot==='ice'?2:1;
        const size=o.shot==='ice'?44:38;
        c.drawImage(im,ix*sw,sh,sw,sh,x-size/2,o.y-size/2,size,size);
        continue;
      }
      const colors={arrow:'#cfb891',ice:'#b8f1ff',lightning:'#b99cff',magic:'#fa9bbc'};
      c.strokeStyle=colors[o.shot]||'#cfd9f4';c.lineWidth=o.shot==='ice'?10:3;
      c.beginPath();c.moveTo(x-9*Math.sign(o.vx),o.y);c.lineTo(x+9*Math.sign(o.vx),o.y);c.stroke();
      if(o.shot!=='arrow')star(x,o.y,o.shot==='ice'?12:8,'#f8ffff');
    } else {
      disc(
        x,
        o.y,
        o.kind === "bolt" ? 5 : 6,
        o.kind === "bolt" ? "#d5555d" : "#accde4",
      );
      disc(x - 1, o.y - 1, 3, o.kind === "bolt" ? "#ffca72" : "#ffffff");
    }
  }
  for (const f of fx) {if(f.snow)snowChunk(f);else rect(f.x-cam,f.y,3,3,f.color)}
  for (let i = 0; i < 36; i++)
    rect(
      (i * 149 + 8000 - ((clock * 8) % 800) - ((cam * 0.08) % 800)) % 800,
      (i * 73 + clock * (14 + (i % 9))) % 450,
      1 + (i % 2),
      1 + (i % 2),
      "#edf5ffb0",
    );
  if (area.guard) {
    const e = area.guard;
    rect(260, 81, 280, 6, "#27324a");
    rect(260, 81, (280 * e.hp) / e.max, 6, "#c95f68");
    c.textAlign = "center";
    c.fillStyle = "#fff2d6";
    c.font = "bold 10px system-ui";
    c.fillText(
      tr(["Мышиный капитан", "Снежный голем", "Семиглавый Мышиный король"][chapter]) +
        " · " +
        ["I", "II", "III"][e.phase - 1],
      400,
      78,
    );
  }
}
