from playwright.sync_api import sync_playwright
import sys, os
os.makedirs("proofs",exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 for w in (1440,390):
  p=b.new_page(viewport=dict(width=w,height=900 if w>900 else 844))
  p.on("pageerror",lambda x:print(x))
  for route in sys.argv[3:]:
   p.goto('http://127.0.0.1:'+sys.argv[2]+'/'+route,wait_until='networkidle')
   p.evaluate('document.fonts.ready')
   print(route,w,p.evaluate('document.body.scrollWidth'),p.locator("main").inner_text()[:170])
   p.screenshot(path=f"proofs/{sys.argv[1]}-{(route or 'index').replace(chr(47),'-')}-{w}.png",full_page=True)
