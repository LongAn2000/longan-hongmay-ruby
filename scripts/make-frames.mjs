// Vẽ bộ khung ren hai màu (SVG) vào public/art. Chạy: node scripts/make-frames.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const out = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'public/art');
const WINE = '#56222d';
const CREAM = '#e3dbd0';
const n = (v) => +v.toFixed(1);
const pt = (p) => `${n(p[0])} ${n(p[1])}`;

/** Dải cong đậm nhạt: mỗi điểm [x, y, bề dày]. */
function ribbon(points, { ball = 0, step = 9 } = {}) {
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  const line = [];
  for (let i = 0; i < points.length - 1; i++) {
    for (let k = 0; k < step; k++) {
      const t = k / step;
      line.push([0, 1, 2].map((d) => {
        const [a, b, c, e] = [at(i - 1)[d], at(i)[d], at(i + 1)[d], at(i + 2)[d]];
        return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t ** 3);
      }));
    }
  }
  line.push(points.at(-1));
  const left = [];
  const right = [];
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(line.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const w = Math.max(0.6, p[2]) / 2;
    left.push([p[0] + nx * w, p[1] + ny * w]);
    right.unshift([p[0] - nx * w, p[1] - ny * w]);
  });
  let d = `M${[...left, ...right].map(pt).join('L')}Z`;
  if (ball) d += circle(...points.at(-1).slice(0, 2), ball);
  return d;
}
const circle = (x, y, r) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
/** Dải xoắn ốc kết thúc bằng một hạt tròn. */
function curl(cx, cy, r, from, turns, w = 13, ball = 9) {
  const steps = Math.ceil(Math.abs(turns) * 10);
  return ribbon(Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const a = ((from + turns * 360 * t) * Math.PI) / 180;
    const rr = r * (1 - 0.72 * t);
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, w * (1 - 0.45 * t)];
  }), { ball, step: 4 });
}
/** Lá nhọn cong từ gốc tới ngọn; bend > 0 là cong sang phải. */
function leaf(x1, y1, x2, y2, fat, bend = 0) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l = Math.hypot(dx, dy);
  const nx = -dy / l;
  const ny = dx / l;
  const p = (t, off) => [x1 + dx * t + nx * (off + bend * Math.sin(Math.PI * t)), y1 + dy * t + ny * (off + bend * Math.sin(Math.PI * t))];
  return `M${pt([x1, y1])}C${pt(p(0.18, fat * 0.95))} ${pt(p(0.62, fat * 0.8))} ${pt([x2, y2])}C${pt(p(0.66, -fat * 0.5))} ${pt(p(0.22, -fat * 0.85))} ${pt([x1, y1])}Z`;
}
/** Bông hoa giấy: cánh tròn, nhụy là vòng rỗng. */
function flower(x, y, r, petals = 6, turn = 0) {
  let d = '';
  for (let i = 0; i < petals; i++) {
    const a = turn + (i / petals) * Math.PI * 2;
    d += circle(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, n(r * 0.4));
  }
  return d + circle(x, y, n(r * 0.6));
}
/** Điểm cách đều trên elip, kèm pháp tuyến hướng ra ngoài. */
function around(cx, cy, rx, ry, count, shift = 0) {
  const N = 2400;
  const len = [0];
  const P = (i) => { const a = (i / N) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, a]; };
  for (let i = 1; i <= N; i++) { const a = P(i - 1); const b = P(i); len.push(len[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  let j = 0;
  return Array.from({ length: count }, (_, k) => {
    const target = ((k + shift) / count) * len[N];
    while (len[j] < target) j++;
    const [x, y, a] = P(j);
    let nx = Math.cos(a) / rx; let ny = Math.sin(a) / ry;
    const l = Math.hypot(nx, ny);
    nx /= l; ny /= l;
    return { x, y, nx, ny, gap: len[N] / count };
  });
}
const move = (p, out, side) => [p.x + p.nx * out - p.ny * side, p.y + p.ny * out + p.nx * side];
/** Hàng cánh nhọn chạy quanh oval, như viền ren trong ảnh mẫu. */
const arches = (cx, cy, rx, ry, count, h) => around(cx, cy, rx, ry, count, 0.5).map((p) => {
  const w = p.gap / 2;
  return `M${pt(move(p, 0, -w))}C${pt(move(p, h * 0.55, -w * 0.95))} ${pt(move(p, h * 0.8, -w * 0.5))} ${pt(move(p, h, 0))}C${pt(move(p, h * 0.8, w * 0.5))} ${pt(move(p, h * 0.55, w * 0.95))} ${pt(move(p, 0, w))}`;
}).join('');
const teeth = (cx, cy, rx, ry, count, h, k = 0.42) => around(cx, cy, rx, ry, count, 0.5).map((p) => {
  const w = (p.gap / 2) * k;
  return `M${pt(move(p, -1, -w))}Q${pt(move(p, h * 0.5, -w))} ${pt(move(p, h, 0))}Q${pt(move(p, h * 0.5, w))} ${pt(move(p, -1, w))}Z`;
}).join('');
const net = (id, colour, w = 2.6) => `<pattern id="${id}" width="24" height="14" patternUnits="userSpaceOnUse"><path d="M0 7L6 1h12l6 6-6 6H6Z" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linejoin="round"/></pattern>`;
/** Mỗi nét một path, để các nét chồng nhau không khoét lẫn nhau. */
const solid = (d, fill) => `<g fill="${fill}">${d.split(/(?<=Z)(?=M)/).map((x) => `<path d="${x}"/>`).join('')}</g>`;
const save = (name, w, h, body) => fs.writeFileSync(path.join(out, name), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>\n`);

// Phần tư trên bên trái của khung lớn, 1000 x 1440
const lobe = [[276, 158, 7], [262, 112, 17], [218, 84, 23], [166, 92, 17], [118, 66, 22], [62, 50, 27], [20, 84, 27], [15, 142, 27], [46, 192, 20], [32, 248, 21], [46, 298, 18], [92, 318, 7]];
const net1 = 'M270 150C250 90 190 84 166 92C130 76 70 40 34 74C4 100 14 170 46 192C30 230 34 300 92 312C118 290 104 250 150 222C196 200 224 176 270 150Z';
const quarter = [
  ribbon(lobe),
  // gân cuộn trong thùy ren
  ribbon([[52, 88, 7], [90, 104, 10], [112, 132, 9], [100, 158, 7]], { ball: 9 }),
  ribbon([[250, 146, 6], [224, 128, 9], [200, 136, 8]], { ball: 8 }),
  ribbon([[72, 296, 6], [62, 262, 9], [76, 240, 8]], { ball: 8 }),
  // lá quanh bông hoa
  leaf(176, 176, 214, 122, 17, -8), leaf(108, 252, 66, 300, 0.1, 0), leaf(196, 206, 246, 182, 12, 6), leaf(134, 270, 112, 330, 14, 8), leaf(112, 196, 66, 176, 14, -8), leaf(136, 178, 126, 120, 13, 7),
  // đỉnh khung: lá đôi chụm thành mũi nhọn
  'M500 0C492 40 452 50 408 60C360 71 326 92 304 132C340 122 372 122 412 108C456 94 488 82 500 62Z',
  curl(286, 118, 30, 25, 1.15, 14, 9),
  ribbon([[304, 132, 12], [276, 156, 11], [240, 168, 8], [206, 190, 5]]),
  leaf(336, 104, 322, 52, 13, -9), leaf(384, 74, 398, 34, 10, 7),
  // dây lá chạy dọc cạnh
  ribbon([[118, 296, 5], [98, 340, 13], [66, 372, 19], [34, 408, 22], [18, 456, 20], [26, 506, 19], [40, 546, 17], [32, 592, 18], [16, 634, 19], [15, 680, 17], [26, 720, 13]]),
  curl(84, 430, 25, 200, 1.1, 11, 8),
  leaf(92, 346, 34, 338, 15, -10), leaf(58, 380, 10, 372, 14, 7), leaf(100, 336, 140, 340, 9, -4),
  leaf(20, 470, 58, 492, 12, 7), leaf(26, 500, 6, 550, 11, 6), leaf(36, 556, 62, 598, 10, -6), leaf(16, 630, 46, 664, 11, 8), leaf(30, 590, 2, 584, 9, 5),
  leaf(16, 676, 8, 720, 8, 2),
].join('');
const quarterHoles = ['M470 34C440 58 392 70 348 96C392 88 440 78 470 34Z', circle(151, 222, 13)].join('');
const links = 'M296 150C268 190 236 206 214 236M96 322C122 330 132 344 128 372M60 372C82 396 92 402 104 404';
const mirror = (inner) => `${inner}<g transform="matrix(-1 0 0 1 1000 0)">${inner}</g><g transform="matrix(1 0 0 -1 0 1440)">${inner}</g><g transform="matrix(-1 0 0 -1 1000 1440)">${inner}</g>`;
const frame = (c, id) => {
  const part = `<g><path d="${net1}" fill="url(#net${id})"/><g mask="url(#cut${id})">${solid(quarter + flower(151, 222, 62, 6, 0.26), c)}</g><path d="${links}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/></g>`;
  return `<defs>${net(`net${id}`, c)}<mask id="cut${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="1040" height="800"><path d="M-20-20H1020V780H-20Z" fill="#fff"/><path d="${quarterHoles}" fill="#000"/></mask></defs>
${mirror(part)}
<ellipse cx="500" cy="720" rx="454" ry="639" fill="none" stroke="${c}" stroke-width="10"/>
<path d="${arches(500, 720, 417, 602, 92, 30)}" fill="none" stroke="${c}" stroke-width="4.6" stroke-linejoin="round"/>
<path d="${teeth(500, 720, 415, 600, 92, 17)}" fill="${c}"/>
<ellipse cx="500" cy="720" rx="416" ry="601" fill="${c}"/>`;
};
save('frame-solid.svg', 1000, 1440, frame(WINE, 'a'));
save('frame-solid-cream.svg', 1000, 1440, frame(CREAM, 'b'));

// Khung ảnh nhỏ ở trang đầu: vành ren oval, lòng rỗng rx 385 ry 325
{
  const scallop = around(500, 440, 446, 386, 36, 0).map((p) => circle(...move(p, 0, 0), 45)).join('');
  const holes = around(500, 440, 452, 392, 36, 0).map((p) => circle(...move(p, 0, 0), 15)).join('');
  const dots = around(500, 440, 446, 386, 36, 0.5).map((p) => circle(...move(p, 4, 0), 5)).join('');
  save('cameo.svg', 1000, 880, `<defs><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="880"><path d="M0 0H1000V880H0Z" fill="#fff"/><ellipse cx="500" cy="440" rx="385" ry="325"/></mask></defs>
<g mask="url(#m)"><path d="${scallop}M54 440a446 386 0 1 0 892 0a446 386 0 1 0-892 0Z" fill="${WINE}"/><path d="${holes}${dots}" fill="${CREAM}"/>
<path d="${arches(500, 440, 392, 332, 72, 28)}" fill="none" stroke="${CREAM}" stroke-width="4.5"/><ellipse cx="500" cy="440" rx="391" ry="331" fill="none" stroke="${CREAM}" stroke-width="7"/></g>`);
}

// Hoa góc trang, 600 x 600, góc trên bên trái
{
  const vine = [
    ribbon([[56, 56, 30], [84, 58, 28], [130, 58, 22], [200, 78, 24], [262, 124, 20], [330, 132, 18], [396, 100, 16], [456, 92, 12], [512, 112, 9]], { ball: 13 }),
    circle(56, 56, 22), ribbon([[56, 56, 30], [58, 84, 28], [58, 130, 22], [78, 200, 24], [124, 262, 20], [132, 330, 18], [100, 396, 16], [92, 456, 12], [112, 512, 9]], { ball: 13 }),
    curl(300, 72, 40, 95, 1.2, 15, 11), curl(72, 300, 40, -5, -1.2, 15, 11),
    curl(438, 146, 32, 250, -1.1, 12, 9), curl(146, 438, 32, 200, 1.1, 12, 9),
    leaf(190, 76, 236, 14, 20, 12), leaf(76, 190, 14, 236, 20, -12), leaf(392, 102, 420, 38, 17, 10), leaf(102, 392, 38, 420, 17, -10),
    leaf(330, 130, 372, 190, 17, 10), leaf(130, 330, 190, 372, 17, -10), leaf(500, 104, 566, 74, 15, -9), leaf(104, 500, 74, 566, 15, 9),
    leaf(206, 206, 292, 230, 24, -14), leaf(206, 206, 230, 292, 24, 14), leaf(206, 206, 300, 300, 26, 0),
    ribbon([[262, 124, 9], [250, 160, 8], [214, 186, 7]]), ribbon([[124, 262, 9], [160, 250, 8], [186, 214, 7]]),
  ].join('');
  const mesh = 'M52 52C110 50 190 60 262 124C250 160 230 170 206 206C170 230 160 250 124 262C60 190 50 110 52 52Z';
  save('corner.svg', 600, 600, `<defs>${net('n', WINE)}<mask id="c" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600"><path d="M0 0H600V600H0Z" fill="#fff"/>
<g fill="none" stroke="#000" stroke-width="6" stroke-linecap="round"><path d="M224 224L272 272M222 210L266 220M210 222L220 266"/></g><circle cx="166" cy="166" r="17"/></mask></defs>
<path d="${mesh}" fill="url(#n)"/><g mask="url(#c)">${solid(vine + flower(166, 166, 76, 6, 0.26), WINE)}</g>`);
}

// Tấm ren vuông cho hai lựa chọn tham dự, 440 x 420
{
  const [w, h, m] = [440, 420, 34];
  const edge = [];
  const put = (count, f) => { for (let i = 0; i < count; i++) edge.push(f((i + 0.5) / count)); };
  put(8, (t) => [m + t * (w - 2 * m), m, 0, -1]); put(8, (t) => [m + t * (w - 2 * m), h - m, 0, 1]);
  put(8, (t) => [m, m + t * (h - 2 * m), -1, 0]); put(8, (t) => [w - m, m + t * (h - 2 * m), 1, 0]);
  const corners = [[m, m], [w - m, m], [m, h - m], [w - m, h - m]];
  const petal = (x, y, dx, dy) => leaf(x - dx * 16, y - dy * 16, x + dx * 15, y + dy * 15, 9);
  const rosette = corners.map(([x, y]) => [0, 1, 2, 3].map((k) => { const a = Math.PI / 4 + (k * Math.PI) / 2; return leaf(x, y, x + Math.cos(a) * 25, y + Math.sin(a) * 25, 8); }).join('')).join('');
  save('doily.svg', w, h, `${solid(`M${m - 6} ${m - 6}H${w - m + 6}V${h - m + 6}H${m - 6}Z${edge.map(([x, y]) => circle(x, y, 25)).join('')}${corners.map(([x, y]) => circle(x, y, 31)).join('')}`, WINE)}
${solid(edge.map(([x, y, dx, dy]) => petal(x, y, dx, dy) + circle(x + dx * 19 + dy * 11, y + dy * 19 + dx * 11, 2.6) + circle(x + dx * 19 - dy * 11, y + dy * 19 - dx * 11, 2.6)).join('') + rosette, CREAM)}
<rect x="63" y="63" width="${w - 126}" height="${h - 126}" rx="3" fill="none" stroke="${CREAM}" stroke-width="2"/><rect x="69" y="69" width="${w - 138}" height="${h - 138}" rx="2" fill="none" stroke="${CREAM}" stroke-width="3.4" stroke-dasharray="0 9" stroke-linecap="round"/>`);
}

// Thẻ ngày có dây và tua, 400 x 520
{
  const [cx, cy] = [200, 200];
  const scallop = around(cx, cy, 168, 172, 26, 0).map((p) => circle(p.x, p.y, 23)).join('');
  const holes = around(cx, cy, 171, 175, 26, 0).map((p) => circle(p.x, p.y, 7)).join('');
  const threads = Array.from({ length: 11 }, (_, i) => { const t = i / 10 - 0.5; return `M${n(200 + t * 22)} 438C${n(200 + t * 44)} 462 ${n(200 + t * 52)} 490 ${n(200 + t * 56)} ${n(516 - Math.abs(t) * 10)}`; }).join('');
  save('tag.svg', 400, 520, `<path d="${scallop}M32 200a168 172 0 1 0 336 0a168 172 0 1 0-336 0Z" fill="${WINE}"/><path d="${holes}" fill="${CREAM}"/>
<ellipse cx="200" cy="200" rx="147" ry="151" fill="none" stroke="${CREAM}" stroke-width="2.4"/><path d="${teeth(cx, cy, 146, 150, 60, -9, 0.6)}" fill="${CREAM}"/>
<circle cx="200" cy="378" r="5" fill="${CREAM}"/><path d="M200 384C192 396 208 402 200 412" fill="none" stroke="${WINE}" stroke-width="5"/><path d="M188 412h24l5 27h-34Z" fill="${WINE}"/><path d="M185 428h30" stroke="${CREAM}" stroke-width="2.4"/><path d="${threads}" fill="none" stroke="${WINE}" stroke-width="4.4" stroke-linecap="round"/>`);
}

// Nét chia nhỏ
{
  const half = ribbon([[288, 30, 5], [250, 22, 7], [206, 34, 8], [150, 30, 5], [70, 30, 3], [4, 30, 1]]) + curl(232, 40, 12, 250, -1, 5, 4) + leaf(208, 33, 176, 14, 7, 4) + leaf(196, 33, 168, 48, 7, -4) + circle(138, 30, 4);
  save('divider.svg', 600, 60, `${solid(half + flower(300, 30, 17, 6, 0.26), WINE)}<g transform="matrix(-1 0 0 1 600 0)">${solid(half, WINE)}</g><circle cx="300" cy="30" r="4.5" fill="${CREAM}"/>`);
}
save('mesh.svg', 24, 14, `<path d="M0 7L6 1h12l6 6-6 6H6Z" fill="none" stroke="${WINE}" stroke-width="1.5" stroke-linejoin="round"/>`);

// Đĩa ren nhìn từ trên xuống, 1000 x 1000, đặt trên nền đỏ rượu
{
  const c = 500;
  const rim = around(c, c, 455, 455, 48, 0).map((p) => circle(p.x, p.y, 38)).join('');
  const holes = around(c, c, 462, 462, 48, 0).map((p) => circle(p.x, p.y, 11)).join('');
  const sprig = (a) => `<g transform="rotate(${a} 500 500)">${solid(leaf(500, 116, 440, 98, 13, 8) + leaf(500, 116, 560, 98, 13, -8) + leaf(446, 112, 396, 126, 9, 6) + leaf(554, 112, 604, 126, 9, -6) + flower(500, 112, 24, 6, 0.26), WINE)}<circle cx="500" cy="112" r="6" fill="${CREAM}"/></g>`;
  save('plate.svg', 1000, 1000, `${solid(`${rim}M45 500a455 455 0 1 0 910 0a455 455 0 1 0-910 0Z`, CREAM)}${solid(holes, WINE)}
<circle cx="500" cy="500" r="428" fill="none" stroke="${WINE}" stroke-width="4"/><path d="${teeth(c, c, 426, 426, 120, -13, 0.62)}" fill="${WINE}"/>
${[0, 45, 90, 135, 180, 225, 270, 315].map(sprig).join('')}
<circle cx="500" cy="500" r="352" fill="none" stroke="${WINE}" stroke-width="3"/><circle cx="500" cy="500" r="343" fill="none" stroke="${WINE}" stroke-width="5" stroke-dasharray="0 14" stroke-linecap="round"/>`);
}
// Dao, nĩa: một màu, dùng làm mask
save('fork.svg', 120, 760, `<path d="M22 14c-4 70-6 130-4 176c2 52 22 74 32 92c4 60-8 250-10 380c0 60 40 60 40 0c-2-130-14-320-10-380c10-18 30-40 32-92c2-46 0-106-4-176c-1-8-11-8-11 0l1 150c0 12-13 12-13 0l-3-152c0-9-12-9-12 0l-3 152c0 12-13 12-13 0l1-150c0-8-10-8-11 0Z"/>`);
save('knife.svg', 120, 760, `<path d="M52 16c40 40 50 150 44 262c-2 40-10 80-22 104c4 80 10 200 10 288c0 58-42 58-42 0c0-140 4-420 2-640c0-12 2-18 8-14Z"/>`);
// Viền ren: mép phẳng ở trên (edge) hoặc bên trái (edge-v), lặp liền nhau
const lace = `<path fill-rule="evenodd" d="M0 0H60V22a30 34 0 0 1-60 0ZM30 24a9 9 0 1 0 .1 0ZM12 12a4 4 0 1 0 .1 0ZM48 12a4 4 0 1 0 .1 0Z"/>`;
save('edge.svg', 60, 58, lace);
save('edge-v.svg', 58, 60, `<g transform="matrix(0 1 1 0 0 0)">${lace}</g>`);
