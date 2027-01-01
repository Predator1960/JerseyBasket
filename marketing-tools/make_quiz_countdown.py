"""Two countdown graphics (1080x1350) for the January Quiz, in the style of the launch graphic. Renders with Chrome."""
import subprocess, pathlib, sys
OUT = pathlib.Path(sys.argv[1]); CH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
T = """<!doctype html><meta charset=utf-8><style>*{box-sizing:border-box;margin:0}
body{width:1080px;height:1350px;position:relative;overflow:hidden;color:#fff;text-align:center;font-family:'Segoe UI';font-weight:700;background:radial-gradient(ellipse 800px 620px at 540px 520px,#1c7a40,#14532d 55%,#082a16)}
div{position:absolute;left:0;width:1080px}.g{background:linear-gradient(180deg,#fff3b8,#e9c45f 45%,#b8862b 60%,#f0cf73);-webkit-background-clip:text;color:transparent;font-family:'Segoe UI Black';font-weight:900;filter:drop-shadow(0 3px 0 #9a6a1c) drop-shadow(0 4px 0 #7a5214) drop-shadow(0 10px 10px rgba(0,0,0,.55))}
.s{position:absolute;color:#f3dc92;text-shadow:0 0 14px #ffe9a0}
.t{top:900px;width:480px;height:190px;border-radius:30px;border:4px solid #f0d489;padding-top:20px;box-shadow:0 12px 24px rgba(0,0,0,.45),inset 0 3px 8px rgba(255,255,255,.5)}
.t b{display:block;font:900 78px/84px 'Segoe UI Black'}.t span{font-size:31px}
.p{left:150px;width:780px;top:1136px;height:100px;line-height:90px;border-radius:50px;border:4px solid #e3bd62;background:linear-gradient(180deg,#fff,#dfe9e3);color:#0f3d20;font:900 46px/90px 'Segoe UI Black';box-shadow:0 10px 20px rgba(0,0,0,.45)}</style>
<span class=s style="left:90px;top:60px;font-size:54px">✦</span><span class=s style="left:930px;top:90px;font-size:44px">✦</span><span class=s style="left:60px;top:430px;font-size:36px">✦</span><span class=s style="left:975px;top:300px;font-size:50px">✦</span><span class=s style="left:50px;top:735px;font-size:40px">✦</span>
<div style="top:44px;font:700 52px Georgia;color:#f0e0b0">JerseyBasket</div>
<div class=g style="top:118px;font-size:112px;line-height:130px">JANUARY QUIZ</div>
@BIG@
<div style="top:792px;font-size:52px">@WHEN@</div>
<div class=t style="left:45px;background:linear-gradient(180deg,#ffe58a,#e5a52e);color:#14532d"><b>£25</b><span>top score, main quiz</span></div>
<div class=t style="left:555px;background:linear-gradient(180deg,#9a4fe0,#4a1480)"><b>£10</b><span>top score, easier quiz</span></div>
<div class=p>jerseybasket.je</div>
<div style="top:1254px;font-size:27px;line-height:36px;font-weight:600;color:#e6f2ea">Shopping vouchers. Free to enter. Jersey residents aged 18+.<br>Enter one quiz or the other. Full rules in the app.</div>"""
for name, big, when in [
    ("January Quiz 2 days to go", '<div class=g style="top:230px;font-size:400px;line-height:430px">2</div><div class=g style="top:640px;font-size:120px;line-height:130px">DAYS TO GO</div>', "Starts Monday 4 January"),
    ("January Quiz starts tomorrow", '<div class=g style="top:330px;font-size:172px;line-height:190px">STARTS</div><div class=g style="top:530px;font-size:150px;line-height:190px">TOMORROW</div>', "Monday 4 January. Are you ready?")]:
    h = OUT / "count.html"; h.write_text(T.replace("@BIG@", big).replace("@WHEN@", when), encoding="utf-8")
    subprocess.run([CH, "--headless=new", "--disable-gpu", f"--user-data-dir={OUT/'chp'}", "--hide-scrollbars", "--window-size=1080,1350", f"--screenshot={OUT/(name+'.png')}", h.as_uri()], capture_output=True)
