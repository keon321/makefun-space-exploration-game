from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import json

root = Path(__file__).resolve().parents[1]
screens = root / "screenshots"
screens.mkdir(exist_ok=True)
errors, external = [], []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe", headless=True)
    page = browser.new_page(viewport={"width":1280,"height":800}, device_scale_factor=1)
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("request", lambda req: external.append(req.url) if req.url.startswith(("http:", "https:")) else None)
    page.clock.install()
    page.goto((root / "game/index.html").as_uri())
    page.clock.run_for(200)
    def advance(ms):
        page.clock.run_for(ms)
    def click_site(site):
        pos=page.evaluate("(id)=>{const p=Umbra.SITES.find(s=>s.id===id),r=document.querySelector('canvas').getBoundingClientRect(),k=Math.min(r.width/1000,r.height/690);return {x:r.x+(r.width-1000*k)/2+p.x*k,y:r.y+(r.height-690*k)/2+p.y*k}}",site)
        page.mouse.click(pos["x"],pos["y"])
    def survey(site, ms=7000):
        click_site(site)
        advance(ms)
        assert page.locator("#scan").is_enabled(), site
        page.keyboard.press("Space")
        advance(180)
        assert site.capitalize().lower() in page.locator("#log").inner_text().lower() or site=="frost", site
    def shot(name):
        path=screens/name
        page.screenshot(path=str(path), type="jpeg", quality=83, animations="disabled", timeout=10000)
        with Image.open(path) as img:
            assert img.size==(1280,800)
        assert path.stat().st_size<=256*1024, path
        print(name, path.stat().st_size)
    survey("frost")
    advance(1600)
    survey("silt")
    advance(1800)
    assert page.locator("#field").is_enabled(), "field lab not available"
    page.keyboard.press("f")
    advance(150)
    assert page.locator("#fieldPanel").is_visible()
    assert page.locator("#fieldName").inner_text()=="Silt Archive"
    prior_science=int(page.locator("#science").inner_text())
    page.locator("#deepSample").click()
    advance(1900)
    assert "RECOVER SPECIMEN" in page.locator("#fieldState").inner_text()
    shot("01-charted-route.jpg")
    advance(3800)
    assert page.locator("#fieldPanel").is_hidden()
    assert int(page.locator("#science").inner_text())==prior_science+28
    assert "FIELD SAMPLE" in page.locator("#log").inner_text()
    assert page.locator("#relay").is_enabled()
    before_fuel=int(page.locator("#fuel").inner_text().rstrip("%"))
    page.keyboard.press("r")
    advance(300)
    assert page.locator("#targetName").inner_text()=="Opal Drift"
    assert int(page.locator("#fuel").inner_text().rstrip("%"))==before_fuel-6
    assert page.locator("#scan").is_enabled()
    page.keyboard.press("Space")
    advance(250)
    shot("02-relay-discovery.jpg")
    advance(1800)
    click_site("heart")
    advance(9400)
    assert page.locator("#scan").is_enabled(), "heart not reached"
    page.keyboard.press("Space")
    advance(250)
    assert "Heart of Helios" in page.locator("#log").inner_text()
    shot("03-deep-expedition.jpg")
    advance(1550)
    click_site("haven")
    advance(13500)
    shot("04-extraction.jpg")
    assert page.locator("#evac").is_enabled(), "evac unavailable"
    page.keyboard.press("e")
    advance(200)
    assert page.locator("#ending").is_visible()
    assert "EXPEDITION" in page.locator("#endTitle").inner_text()
    assert "LOST" not in page.locator("#endTitle").inner_text()
    page.locator("#again").click()
    advance(100)
    assert page.locator("#charted").inner_text()=="0/9"
    assert not errors, errors
    assert not external, external
    print("PASS real Chrome: mouse navigation, keyboard scans, field lab, relay upgrade, deep exploration, evacuation, restart; no JS errors or external requests")
    browser.close()
