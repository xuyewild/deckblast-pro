(function (root) {
  "use strict";
  const themes = [
    { id: "apple-obsidian", name: "Obsidian", label: "黑金液态光影", preset: "launch", accent: "#ffd293", display: "01" },
    { id: "cyber-hud", name: "Cyber HUD", label: "赛博数据大屏", preset: "fundraising", accent: "#59ffea", display: "02" },
    { id: "cinema-bp", name: "Cinema BP", label: "电影宽银幕路演", preset: "fundraising", accent: "#ffd188", display: "03" },
    { id: "swiss-kinetic", name: "Swiss Kinetic", label: "瑞士动感排版", preset: "agency", accent: "#ff4a34", display: "04" },
    { id: "gala-2026", name: "Gala 2026", label: "年终盛典鎏金", preset: "annual", accent: "#ffcc79", display: "05" }
  ];

  const css = `
:root{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:#0a0a0c;color:#f7f6f4;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft Yahei",sans-serif}
button{font:inherit;cursor:pointer}
button:focus-visible{outline:2px solid #ffc273;outline-offset:4px}
[hidden]{display:none!important}
.screen{height:100vh;height:100dvh;display:grid;place-items:center;overflow:hidden;touch-action:pan-y;background:#070708}
.mount{width:1440px;height:810px;position:relative}
.artboard{width:1440px;height:810px;overflow:hidden;position:relative;isolation:isolate;color:var(--text);background:var(--base);transform-origin:top left}
.apple-obsidian{--base:#08090b;--text:#fcf6e9;--sub:#c5b6a3;--accent:#ffce91;--line:#ffffff29;--panel:#17161c;--glass:#f6d4ab0c;--sheen:linear-gradient(175deg,#fff9ed 16%,#f7deb9 51%,#e49b54 100%);--track:#795434}
.cyber-hud{--base:#07091a;--text:#ecfdff;--sub:#a8b5e1;--accent:#62ffe8;--line:#76edff46;--panel:#101930;--glass:#132741a8;--sheen:linear-gradient(110deg,#efffff 24%,#92fff4 63%,#8798ff);--track:#5848a0}
.cinema-bp{--base:#1d140f;--text:#fff0d9;--sub:#debc96;--accent:#ffc376;--line:#fbd5a752;--panel:#38241b;--glass:#2c1c18b0;--sheen:linear-gradient(100deg,#ffecd0,#ffe3ad);--track:#8c4c24}
.swiss-kinetic{--base:#f2efe7;--text:#122cb2;--sub:#303e5d;--accent:#c82e1e;--line:#122cb24a;--panel:#e5e4de;--glass:#ffffff65;--sheen:linear-gradient(#142fbd,#142fbd);--track:#a0abe0}
.gala-2026{--base:#22040b;--text:#fff0cf;--sub:#e5bdad;--accent:#ffcd73;--line:#ffbd6744;--panel:#3b101a;--glass:#b426331c;--sheen:linear-gradient(172deg,#fff2c6 15%,#ffe1a1 55%,#d88735 100%);--track:#983847}
.artboard canvas,.still{position:absolute;inset:0;width:100%;height:100%;z-index:-2}
.still{background:radial-gradient(ellipse at 81% 33%,var(--track),transparent 72%),var(--base)}
.swiss-kinetic .still{background:var(--base)}
.mast,.foot{position:absolute;left:70px;right:70px;display:flex;justify-content:space-between;align-items:center;z-index:4;gap:30px;font:600 14px/1.2 ui-monospace,monospace;letter-spacing:.12em;color:var(--sub)}
.mast{top:39px;padding-bottom:18px;border-bottom:1px solid var(--line)}
.mast>span:first-child{display:flex;align-items:center;gap:13px;white-space:nowrap;min-width:0;overflow:hidden;text-overflow:ellipsis}
.mast i{display:inline-block;width:13px;height:13px;flex:none;background:var(--accent);clip-path:polygon(0 0,100% 0,100% 34%,34% 100%,0 100%)}
.foot{bottom:32px;padding-top:14px;border-top:1px solid var(--line)}
.foot span:nth-child(2){opacity:.84}
.page{position:absolute;inset:0;padding:116px 70px 83px;perspective:1100px;overflow:hidden}
.cover{display:flex;align-items:center}
.content{width:100%;min-width:0}
.cover .content{width:780px;position:relative;z-index:2}
.cover h1,.cta h1{margin:20px 0 24px;font-size:119px;line-height:.99;letter-spacing:-.083em;font-weight:900;white-space:pre-line;overflow-wrap:anywhere;text-wrap:balance}
.cover h1,.metric strong,.cta h1{color:var(--text);background:var(--sheen);background-clip:text;-webkit-text-fill-color:transparent}
.cover h1{text-wrap:initial}
.cover p{margin:0;color:var(--sub);font-size:24px;line-height:1.55;max-width:640px;overflow-wrap:anywhere}
.signal{display:inline-flex;align-items:center;gap:11px;font:700 14px/1.2 ui-monospace,monospace;letter-spacing:.16em;color:var(--accent);overflow-wrap:anywhere}
.signal::before{content:"";width:38px;height:1px;background:var(--accent);flex:none}
.begin{margin-top:43px;border:1px solid var(--line);border-radius:99px;padding:11px 17px;color:var(--text);background:var(--glass);font-size:15px}
.begin b{color:var(--accent);margin-left:12px}
.cover-image{width:55%;height:74%;object-fit:cover;position:absolute;right:58px;top:13%;opacity:.78;mask-image:linear-gradient(90deg,transparent,#000 24%)}
.stamp{position:absolute;right:79px;bottom:112px;font:600 13px/1.5 ui-monospace,monospace;color:var(--accent);letter-spacing:.13em;writing-mode:vertical-rl}
.page-head{margin:0 0 28px;min-width:0}
.page-head h1{font-weight:900;font-size:65px;margin:0 0 11px;line-height:1.09;letter-spacing:-.06em;overflow-wrap:anywhere}
.page-head p{font-size:22px;line-height:1.35;color:var(--sub);margin:0;overflow-wrap:anywhere}
.panel{min-width:0;background:var(--glass);border:1px solid var(--line);border-radius:19px}
.metrics{display:grid;grid-template-columns:1.2fr 1fr;gap:15px}
.metric{padding:21px 29px 18px;min-height:169px;overflow:hidden}
.metric h2{font-size:19px;margin:0 0 5px;font-weight:650}
.metric strong{font-size:64px;line-height:1;letter-spacing:-.055em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.metric small{font-size:.43em;letter-spacing:0}
.metric p{font-size:16px;color:var(--sub);margin:9px 0 0}
.metrics.many{grid-template-columns:repeat(3,1fr)}
.metrics.many .metric{min-height:140px;padding:13px 22px}
.metrics.many strong{font-size:52px}
.chart-layout{display:grid;grid-template-columns:minmax(0,2.45fr) minmax(0,1fr);gap:18px}
.chart-box{padding:12px 16px;height:368px}
.chart-box svg{width:100%;height:100%;overflow:visible;color:var(--sub);font:15px ui-monospace,monospace}
.chart-box text{fill:currentColor;font-weight:600}
.chart-grid{stroke:var(--line);stroke-width:1}
.chart-bar{fill:var(--accent);transform-box:fill-box;animation:grow .76s cubic-bezier(.2,.7,.2,1) both;animation-delay:var(--wait)}
.chart-line{fill:none;stroke:var(--accent);stroke-width:5;stroke-linejoin:round;stroke-linecap:round;stroke-dasharray:1;animation:draw 1.05s ease-out both}
.chart-dot{fill:var(--accent);animation:appear .35s both;animation-delay:var(--wait)}
.chart-value{animation:appear .45s both;animation-delay:var(--wait)}
.insight{display:flex;flex-direction:column;justify-content:flex-end;padding:30px}
.insight small{font-size:16px;color:var(--sub)}
.insight h2{font-size:56px;line-height:1.01;color:var(--accent);margin:12px 0;overflow-wrap:anywhere}
.insight p{font-size:19px;line-height:1.52;margin:0;overflow-wrap:anywhere}
.comparison{display:grid;grid-template-columns:1fr 1fr;gap:12px 16px}
.comparison h2{font-size:24px;margin:0;padding:17px 24px;border-bottom:1px solid var(--line)}
.comparison h2:nth-child(2){color:var(--accent)}
.comparison p{font-size:21px;line-height:1.44;margin:0;min-height:68px;padding:17px 24px;display:flex;align-items:center;gap:16px;overflow-wrap:anywhere}
.comparison p b{color:var(--accent);flex:none;font-family:monospace}
.comparison.compact{gap:7px 16px}
.comparison.compact p{min-height:52px;padding:11px 20px;font-size:18px}
.timeline-grid{position:relative;display:grid;grid-template-columns:repeat(var(--items),minmax(0,1fr));gap:15px;margin-top:42px;padding-top:30px}
.timeline-grid::before{content:"";position:absolute;top:7px;inset-inline:10px;height:1px;background:var(--line)}
.milestone{position:relative;padding:21px;min-height:183px;overflow-wrap:anywhere}
.milestone::before{position:absolute;content:"";width:11px;height:11px;left:19px;top:-29px;background:var(--accent);transform:rotate(45deg)}
.milestone time{font:700 22px ui-monospace,monospace;color:var(--accent)}
.milestone h2{font-size:26px;margin:16px 0 8px}
.milestone p{font-size:18px;line-height:1.5;color:var(--sub);margin:0}
.showcase .page-head{margin-bottom:20px}
.visual{position:relative;margin:0;height:386px;overflow:hidden;border:1px solid var(--line);border-radius:17px;background:var(--panel)}
.visual img,.visual svg{width:100%;height:100%;display:block;object-fit:contain}
.tags{display:flex;gap:12px;flex-wrap:wrap;margin-top:16px}
.tags span{padding:8px 13px;border:1px solid var(--line);color:var(--accent);font-size:16px;font-weight:600;line-height:1.15;background:var(--glass)}
.cta{display:flex;align-items:center}
.cta .content{display:grid;grid-template-columns:minmax(0,1fr) 225px;gap:42px;align-items:end}
.cta h1{font-size:86px;margin-top:0;text-wrap:balance}
.cta .subtitle{font-size:26px;color:var(--sub);margin:0 0 24px;overflow-wrap:anywhere}
.copy{border:1px solid var(--line);border-radius:6px;background:var(--glass);color:var(--text);padding:12px 16px;font-size:18px;max-width:100%;overflow-wrap:anywhere;text-align:left}
.copy small{color:var(--accent);margin-left:14px}
.qr{text-align:center;padding:14px;overflow-wrap:anywhere}
.qr img,.qr-placeholder{display:grid;place-items:center;width:100%;aspect-ratio:1;object-fit:contain;background:var(--base);border:1px solid var(--line);color:var(--sub);font:700 23px ui-monospace,monospace}
.qr p{font-size:16px;margin:11px 0 0}
.wipe{position:absolute;inset:0;pointer-events:none;z-index:6;display:none}
.stamp-year{display:none}
.apple-obsidian .metric:first-child{background:linear-gradient(140deg,#3d271b8a,#211d2ea0);backdrop-filter:blur(12px)}
.apple-obsidian .metrics .metric:nth-child(4){background:linear-gradient(155deg,#fae1bc19,#46386637);backdrop-filter:blur(12px)}
.cyber-hud .panel,.cyber-hud .visual{border-radius:0}
.cyber-hud .page::after{content:"";pointer-events:none;position:absolute;inset:99px 50px 77px;border:1px solid var(--line);clip-path:polygon(0 0,6% 0,6% 4%,94% 4%,94% 0,100% 0,100% 11%,99% 11%,99% 89%,100% 89%,100% 100%,94% 100%,94% 98%,6% 98%,6% 100%,0 100%);opacity:.76}
.cyber-hud .cover h1{font-size:113px;filter:drop-shadow(0 0 19px #547dea82)}
.cyber-hud .metric{box-shadow:inset 3px 0 0 var(--accent)}
.cyber-hud .chart-bar,.cyber-hud .chart-line{filter:drop-shadow(0 0 7px #5effe87d)}
.cinema-bp::before,.cinema-bp::after{content:"";position:absolute;left:0;right:0;height:104px;background:#100c0b;z-index:-1}
.cinema-bp::before{top:0;border-bottom:1px solid #daa66b5c}
.cinema-bp::after{bottom:0;border-top:1px solid #daa66b5c}
.cinema-bp .page{padding:123px 85px 109px}
.cinema-bp .cover h1{font-family:"Songti SC","Noto Serif CJK SC","SimSun",Georgia,serif;font-size:112px;letter-spacing:-.055em}
.cinema-bp .panel,.cinema-bp .visual{border-radius:1px}
.cinema-bp .page-head{margin-bottom:22px}
.cinema-bp .page-head h1{font-family:"Songti SC","SimSun",Georgia,serif;font-size:62px}
.cinema-bp .mast,.cinema-bp .foot{border-color:#fff0}
.cinema-bp .comparison p:nth-of-type(odd){background:#0e0908ae;color:#e1bfa7}
.cinema-bp .comparison p:nth-of-type(even){background:#73513168}
.swiss-kinetic .page::before{content:"";position:absolute;inset:89px 70px 76px;z-index:-1;border-inline:1px solid var(--line);background:repeating-linear-gradient(90deg,transparent 0,transparent calc(25% - 1px),var(--line) calc(25% - 1px),var(--line) 25%);opacity:.42}
.swiss-kinetic .cover h1{font-size:130px;font-weight:950;letter-spacing:-.095em}
.swiss-kinetic .panel,.swiss-kinetic .visual,.swiss-kinetic .begin,.swiss-kinetic .copy{border-radius:0}
.swiss-kinetic .metric:nth-child(2){background:#1933be;color:white;--sheen:linear-gradient(white,white);--sub:#ecedff}
.swiss-kinetic .metric:nth-child(3){background:#e43823;color:white;--sheen:linear-gradient(white,white);--sub:#fff3eb}
.swiss-kinetic .foot{color:#162a9f}
.swiss-kinetic .cover-image{opacity:1;mask-image:none;right:70px;width:44%;height:72%;top:14%;border:1px solid var(--line)}
.gala-2026 .cover .content{width:830px}
.gala-2026 .cover h1{font-size:128px}
.gala-2026 .stamp-year{display:grid;gap:18px;position:absolute;right:158px;top:189px;font:700 228px/.70 Georgia,serif;letter-spacing:-.09em;color:#e98144;opacity:.61;pointer-events:none;text-shadow:0 0 65px #ed762c72}
.gala-2026 .stamp-year span:last-child{transform:translateX(39px)}
.gala-2026 .cover:has(.cover-image) .stamp-year{display:none}
.gala-2026 .panel{border-radius:1px;background:linear-gradient(139deg,#a92c3d44,#250916b5)}
.gala-2026 .milestone:nth-child(even){margin-top:40px}
.gala-2026 .milestone:nth-child(even)::before{top:-69px}
.live .content{animation:obsidian .74s cubic-bezier(.18,.82,.22,1) both}
.cyber-hud.live .content{animation:scan-in .63s cubic-bezier(.2,.8,.23,1) both}
.cinema-bp.live .content{animation:iris .83s cubic-bezier(.22,.65,.21,1) both}
.swiss-kinetic.live .content{animation:swiss-in .72s cubic-bezier(.18,.78,.17,1) both}
.gala-2026.live .content{animation:lift .76s cubic-bezier(.14,.76,.22,1) both}
.live .entrance{animation:lift .68s both;animation-delay:calc(80ms + var(--order,0)*70ms)}
.live .kpis .metric{animation-name:bento-in;animation-timing-function:cubic-bezier(.2,.75,.21,1)}
.live .compare .entrance{animation-name:compare-in;--shift:-38px}
.live .compare .entrance:nth-of-type(even){--shift:38px}
.live .timeline-grid::before{transform-origin:left;animation:axis-in .72s .16s both}
.live .showcase .visual{animation-name:picture-in}
.live .cta .qr{animation:picture-in .66s .21s both}
.live .wipe{display:block;animation:shutter .63s both;background:linear-gradient(90deg,transparent,#f4d09f5c,transparent)}
.cyber-hud.live .wipe{background:linear-gradient(90deg,transparent,#78afff50,#62ffe8b8,transparent);animation-duration:.5s}
.swiss-kinetic.live .wipe{width:34%;background:#1b37cc;clip-path:polygon(0 0,100% 0,68% 100%,0 100%);animation:flat-wipe .59s both}
.gala-2026.live .wipe{background:linear-gradient(110deg,transparent,#fbb56668,#f34c3a66,transparent);animation-duration:.74s}
@keyframes obsidian{from{opacity:0;transform:translateZ(-260px) translateY(58px) rotateX(17deg);filter:blur(12px)}to{opacity:1;transform:none;filter:none}}
@keyframes scan-in{from{opacity:0;clip-path:inset(0 48% 0 48%);transform:translateZ(-140px) rotateY(-16deg)}to{opacity:1;clip-path:inset(0);transform:none}}
@keyframes iris{from{opacity:.22;clip-path:inset(23% 0);transform:scale(1.1);filter:blur(8px)}to{opacity:1;clip-path:inset(0);transform:none;filter:none}}
@keyframes swiss-in{from{transform:translateX(34%);clip-path:inset(0 70% 0 0)}to{transform:none;clip-path:inset(0)}}
@keyframes lift{from{opacity:0;transform:translateY(35px)}to{opacity:1;transform:none}}
@keyframes bento-in{from{opacity:0;transform:translateY(26px) scale(.93)}to{opacity:1;transform:none}}
@keyframes compare-in{from{opacity:0;transform:translateX(var(--shift))}to{opacity:1;transform:none}}
@keyframes axis-in{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes picture-in{from{opacity:0;clip-path:inset(0 0 92% 0);transform:scale(.97)}to{opacity:1;clip-path:inset(0);transform:none}}
@keyframes shutter{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
@keyframes flat-wipe{from{transform:translateX(-100%)}to{transform:translateX(465%)}}
@keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes appear{from{opacity:0}to{opacity:1}}
.control{position:fixed;z-index:10;color:#f9f8f6;background:#161619e8;border:1px solid #ffffff36;border-radius:8px;padding:8px 11px;font-size:13px;white-space:nowrap}
.side{top:50%;transform:translateY(-50%);font-size:25px;min-width:39px;padding:3px 8px;opacity:.83}
.side:disabled{opacity:.26;cursor:default}
.prev{left:10px}.next{right:10px}
.rail{position:fixed;z-index:10;bottom:7px;left:50%;transform:translateX(-50%);display:flex;gap:4px;align-items:center;background:#141417e6;border:1px solid #ffffff2e;border-radius:99px;padding:3px 7px;max-width:60%;overflow:auto;scrollbar-width:none}
.dot{border:0;width:22px;height:24px;padding:0;background:none;color:#fff;flex:none}
.dot::before{content:"";display:block;width:7px;height:7px;margin:auto;background:#ffffff65;border-radius:99px}
.dot[aria-current=true]::before{width:17px;background:#ffc479}
.tools{position:fixed;z-index:10;right:9px;bottom:7px;display:flex;gap:5px}
.tools .control{position:static}
.notes{position:fixed;right:10px;bottom:48px;z-index:11;width:min(320px,calc(100vw - 20px));padding:17px;border-radius:10px;background:#18181ef5;color:#fff;border:1px solid #ffffff38;box-shadow:0 15px 55px #0008}
.notes header{display:flex;justify-content:space-between;font-size:14px;color:#ffd3a4}
.notes p{margin:11px 0;white-space:pre-wrap;max-height:38vh;overflow:auto;overflow-wrap:anywhere;font-size:14px;line-height:1.55}
.notes button{background:none;color:#f2efea;border:1px solid #ffffff45;border-radius:5px;padding:4px 8px}
.toast{position:fixed;z-index:15;bottom:65px;left:50%;transform:translateX(-50%);padding:11px 16px;border-radius:7px;background:#252528;color:white;font-size:14px;white-space:normal;text-align:center;max-width:90vw}
.watermark{position:absolute;bottom:67px;right:70px;z-index:5;background:#17151a9e;color:#f4e4d3;padding:7px 11px;border:1px solid #fff4;border-radius:5px;font:600 14px ui-monospace,monospace;text-decoration:none}
.print-deck{display:none}
@media(max-width:650px){.rail{left:8px;transform:none;max-width:55%}.dot{width:20px}.tools .control{font-size:12px}.side{top:calc(50% + 116px);min-width:42px}.notes{bottom:43px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
@page{size:15in 8.4375in;margin:0}
@media print{
 html,body{width:1440px;height:auto;overflow:visible;background:#fff}
 *{-webkit-print-color-adjust:exact;print-color-adjust:exact;animation:none!important}
 .screen,.control,.tools,.rail,.notes,.toast{display:none!important}
 .print-deck{display:block!important}
 .artboard{display:block;width:1440px;height:810px;break-inside:avoid;break-after:page;page-break-after:always}
 .artboard:last-child{break-after:auto;page-break-after:auto}
 .begin,.copy small{display:none}
 .print-deck .cover h1,.print-deck .metric strong,.print-deck .cta h1{background:none;color:var(--text);-webkit-text-fill-color:currentColor;filter:none}
 .print-visual{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
 .cinema-bp .print-visual{clip-path:inset(104px 0)}
}
`;

  function paintBackground(ctx, theme, t, cover) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.setTransform(w / 1440, 0, 0, h / 810, 0, 0);
    ctx.clearRect(0, 0, 1440, 810);
    const dim = cover ? 1 : 0.42;
    ctx.save();
    ctx.globalAlpha = dim;
    function glow(x, y, rx, ry, inner, outer) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(rx, ry);
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      gradient.addColorStop(0, inner);
      gradient.addColorStop(1, outer);
      ctx.fillStyle = gradient;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    const spin = t * 0.33;
    if (theme === "apple-obsidian") {
      glow(1026, 385, 560, 375, "#80432a8c", "#08090b00");
      glow(1194, 311, 290, 320, "#6554de64", "#08090b00");
      glow(951, 700, 385, 94, "#e5743a44", "#08090b00");
      const ink = ctx.createLinearGradient(640, 190, 1300, 660);
      ink.addColorStop(0, "#971dea55");
      ink.addColorStop(.40, "#ffbd7be8");
      ink.addColorStop(.51, "#fff0ffc8");
      ink.addColorStop(.66, "#c37cff8a");
      ink.addColorStop(1, "#ff833ed6");
      ctx.strokeStyle = ink;
      for (let band = 0; band < 83; band += 1) {
        const v = band / 82 * Math.PI * 2;
        ctx.beginPath();
        for (let i = 0; i <= 138; i += 1) {
          const u = i / 138 * Math.PI * 2;
          const r = 241 + 85 * Math.cos(v + 2 * u + spin) + 22 * Math.sin(u * 3 - spin);
          const x = r * Math.cos(u);
          const y = (r * Math.sin(u)) * .80 + 70 * Math.sin(v + u * 2 + spin);
          const px = 1016 + x * .94 - y * .34;
          const py = 410 + x * .33 + y * .94;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.lineWidth = band % 7 === 0 ? 2.2 : .8;
        ctx.stroke();
      }
      glow(1020, 393, 355, 240, "#cc9bff1b", "#08090b00");
    } else if (theme === "cyber-hud") {
      glow(1030, 357, 530, 430, "#453fc8aa", "#07091a00");
      glow(750, 550, 590, 170, "#6b31e577", "#07091a00");
      ctx.lineWidth = 1;
      ctx.strokeStyle = "#536deb92";
      for (let i = -14; i <= 14; i += 1) {
        ctx.beginPath();
        ctx.moveTo(820 + i * 21, 430);
        ctx.lineTo(820 + i * 170, 810);
        ctx.stroke();
      }
      for (let i = 1; i < 23; i += 1) {
        const z = ((i + t * 2) % 23) / 23;
        const y = 430 + z * z * z * 380;
        ctx.strokeStyle = "rgba(88,150,255," + (.18 + z * .5) + ")";
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fillRect(0, y, 1440, 1);
      }
      for (let i = 0; i < 200; i += 1) {
        const x = 580 + (i * 151.37 % 837);
        const y = 116 + (i * 67.19 % 472) + Math.sin(i + spin) * 18;
        ctx.fillStyle = i % 4 ? "#84a1fc80" : "#83ffeece";
        ctx.fillRect(x, y, i % 8 === 0 ? 3 : 1.6, i % 8 === 0 ? 3 : 1.6);
      }
      ctx.save();
      ctx.translate(1050, 350);
      for (let i = 0; i < 12; i += 1) {
        ctx.beginPath();
        ctx.ellipse(0, 0, 208, 39 + i * 11, spin * .25 + i * Math.PI / 12, 0, Math.PI * 2);
        ctx.strokeStyle = i % 3 ? "#5d8aea66" : "#9affeaa6";
        ctx.stroke();
      }
      ctx.restore();
    } else if (theme === "cinema-bp") {
      const sky = ctx.createLinearGradient(0, 90, 0, 699);
      sky.addColorStop(0, "#282125");
      sky.addColorStop(.58, "#ab623b");
      sky.addColorStop(1, "#1f1213");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 103, 1440, 604);
      glow(1060, 427, 365, 276, "#ffbb68ba", "#fd8b5b00");
      ctx.beginPath();
      ctx.arc(1070, 437, 160, 0, Math.PI * 2);
      const sun = ctx.createLinearGradient(0, 276, 0, 572);
      sun.addColorStop(0, "#ffe5aa");
      sun.addColorStop(1, "#fd863a");
      ctx.fillStyle = sun;
      ctx.fill();
      for (let layer = 0; layer < 6; layer += 1) {
        ctx.beginPath();
        ctx.moveTo(0, 707);
        for (let x = 0; x <= 1440; x += 8) {
          const y = 526 + layer * 25 + Math.sin(x / 135 + layer * 1.4 + spin * .17) * (30 + layer * 4) +
            Math.cos(x / 42 + layer) * 9 + Math.sin(x / 14 + layer * 2) * 3;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(1440, 707);
        ctx.fillStyle = ["#a35033", "#87442f", "#683429", "#542a24", "#3a2020", "#231719"][layer];
        ctx.fill();
      }
      const shade = ctx.createLinearGradient(0, 0, 1180, 0);
      shade.addColorStop(0, "#120a0bf4");
      shade.addColorStop(.53, "#201310b0");
      shade.addColorStop(1, "#140a1000");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 104, 1440, 604);
      for (let i = 0; i < 330; i += 1) {
        const y = 109 + (i * 73.41 + t * 4) % 585;
        ctx.fillStyle = i % 3 ? "#ffdeb14a" : "#180b1280";
        ctx.fillRect(i * 152.93 % 1440, y, i % 27 === 0 ? 3 : 1, 1);
      }
    } else if (theme === "swiss-kinetic" && cover) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(760, 95, 610, 629);
      ctx.clip();
      ctx.translate(1073, 400);
      ctx.rotate(-.55 + Math.sin(spin * .24) * .13);
      ctx.fillStyle = "#1733bf";
      ctx.fillRect(-239, -235, 478, 465);
      ctx.strokeStyle = "#f7f4e6";
      for (let i = 0; i < 25; i += 1) {
        ctx.lineWidth = i % 4 === 0 ? 2.5 : 1;
        ctx.strokeRect(-237 + i * 9.5, -233 + i * 9.3, 474 - i * 19, 461 - i * 18.6);
      }
      ctx.rotate(.67);
      ctx.beginPath();
      ctx.arc(54, -16, 172, 0, Math.PI * 2);
      ctx.fillStyle = "#ef3d28";
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = "#f7f4e6";
      for (let i = -28; i < 32; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * 11, -220);
        ctx.lineTo(i * 11 - 105, 235);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
    } else if (theme === "gala-2026") {
      glow(1020, 389, 526, 440, "#be263aaf", "#22040b00");
      glow(1058, 633, 611, 165, "#a8342680", "#22040b00");
      for (let i = 0; i < 13; i += 1) {
        ctx.beginPath();
        ctx.moveTo(1107 + i * 7, 56);
        ctx.lineTo(650 + i * 75, 802);
        ctx.lineTo(672 + i * 80, 802);
        ctx.closePath();
        ctx.fillStyle = i % 3 === 0 ? "#fa733d11" : "#f63c4d11";
        ctx.fill();
      }
      for (let i = 0; i < 210; i += 1) {
        const x = (i * 123.41 % 1420) + Math.sin(spin + i) * 23;
        const y = (i * 57.73 + t * (14 + i % 20)) % 810;
        const size = i % 7 === 0 ? 3 : 1 + i % 3 * .42;
        ctx.fillStyle = ["#ffd270d4", "#fca65c8a", "#ffedb094", "#ea4e4ba5"][i % 4];
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(i + spin);
        ctx.fillRect(0, 0, size, size * (i % 3 + 1));
        ctx.restore();
      }
    }
    ctx.restore();
  }
  const api = { themes, css, paintBackground };
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.DECKBLAST_THEMES = api;
})(typeof window === "undefined" ? null : window);
