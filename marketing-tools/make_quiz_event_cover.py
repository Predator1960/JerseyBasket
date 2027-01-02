"""Facebook event cover (1920x1005) for the January Quiz. Usage: python make_quiz_event_cover.py OUT_DIR"""
import subprocess, pathlib, sys
OUT = pathlib.Path(sys.argv[1]); CH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
H = """<!doctype html><meta charset=utf-8><style>*{box-sizing:border-box;margin:0}
body{width:1920px;height:1005px;position:relative;overflow:hidden;color:#fff;text-align:center;font-family:'Segoe UI';font-weight:700;background:radial-gradient(ellipse 1300px 700px at 960px 420px,#1c7a40,#14532d 55%,#082a16)}
div{position:absolute;left:0;width:1920px}.g{background:linear-gradient(180deg,#fff3b8,#e9c45f 45%,#b8862b 60%,#f0cf73);-webkit-background-clip:text;color:transparent;font-family:'Segoe UI Black';font-weight:900;filter:drop-shadow(0 3px 0 #9a6a1c) drop-shadow(0 4px 0 #7a5214) drop-shadow(0 10px 10px rgba(0,0,0,.55))}
.s{position:absolute;color:#f3dc92;text-shadow:0 0 14px #ffe9a0}
.t{top:545px;width:600px;height:200px;border-radius:30px;border:4px solid #f0d489;padding-top:16px;box-shadow:0 12px 24px rgba(0,0,0,.45),inset 0 3px 8px rgba(255,255,255,.5)}
.t b{display:block;font:900 92px/100px 'Segoe UI Black'}.t span{font-size:42px}</style>
<span class=s style="left:170px;top:110px;font-size:70px">✦</span><span class=s style="left:1680px;top:130px;font-size:64px">✦</span><span class=s style="left:120px;top:610px;font-size:52px">✦</span><span class=s style="left:1745px;top:640px;font-size:56px">✦</span>
<div style="top:60px;font:700 66px Georgia;color:#f0e0b0">JerseyBasket</div>
<div class=g style="top:150px;font-size:180px;line-height:210px">JANUARY QUIZ</div>
<div style="top:390px;font-size:62px">5 questions a week, 4 to 31 January</div>
<div class=t style="left:330px;background:linear-gradient(180deg,#ffe58a,#e5a52e);color:#14532d"><b>£25</b><span>top score, main quiz</span></div>
<div class=t style="left:990px;background:linear-gradient(180deg,#9a4fe0,#4a1480)"><b>£10</b><span>top score, easier quiz</span></div>
<div style="top:782px;font-size:38px;line-height:52px;font-weight:600;color:#e6f2ea">Shopping vouchers. Free to enter. Jersey residents aged 18+.<br>Enter one quiz or the other. Full rules in the app.</div>"""
h = OUT / "event.html"; h.write_text(H, encoding="utf-8")
subprocess.run([CH, "--headless=new", "--disable-gpu", f"--user-data-dir={OUT/'chp'}", "--hide-scrollbars", "--window-size=1920,1005", f"--screenshot={OUT/'January Quiz event cover.png'}", h.as_uri()], capture_output=True)
