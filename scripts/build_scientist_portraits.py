"""Generate real vector paths from explicitly selected Wikimedia portraits.
No generated faces, no embedded raster, no third-party image requests by site visitors.
"""
import json, io, re, time, html, subprocess, tempfile, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image, ImageOps, ImageFilter
import xml.etree.ElementTree as ET
ROOT=Path("scientists")
SOURCES={
  "newton": "GodfreyKneller-IsaacNewton-1689.jpg",
  "einstein": "Albert Einstein by Mishkin, 1921.png",
  "tesla": "Tesla circa 1890.jpeg",
  "faraday": "SS-faraday.jpg",
  "maxwell": "James Clerk Maxwell profile.jpg",
  "galileo": "Portrait of Galileo Galilei.jpg",
  "kepler": "JKepler.png",
  "archimedes": "Archimedes.jpg",
  "pascal": "Blaise Pascal 2.jpg",
  "bernoulli": "Daniel Bernoulli 001.jpg",
  "ohm": "Georg Simon Ohm (1789-1854).jpg",
  "volta": "Alessandro Volta 01.jpg",
  "ampere": "Andre-Marie Ampere.jpg",
  "rutherford": "Prof. Ernest Rutherford, portrait LCCN2014683386.jpg",
  "bohr": "Niels Bohr.jpg",
  "planck": "Max Planck (Nobel 1918).jpg",
  "curie": "Marie Curie c. 1920s.jpg",
  "heisenberg": "Werner Heisenberg Portrait (3x4 cropped).jpg",
  "schrodinger": "Erwin Schrödinger (1933).jpg",
  "hubble": "Hubble at 100-inch (19950424 cd3 07-CC).jpg",
  "copernicus": "Nikolaus Kopernikus.jpg"
}
HEADERS={"User-Agent":"PhysAtlasPhysics-portrait-builder/1.0 (https://physatlasphysics.com; educational illustration project)"}
def get(url):
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers=HEADERS),timeout=35) as resp:
                return resp.read(35_000_000)
        except Exception:
            if attempt==3: raise
            time.sleep(3*(attempt+1))
def plain(s):
    return html.unescape(re.sub(r"<[^>]*>","",s or "")).strip()
def info(filename):
    q=urllib.parse.urlencode({"action":"query","format":"json","titles":"File:"+filename,"prop":"imageinfo","iiprop":"url|extmetadata","iiurlwidth":440})
    d=json.loads(get("https://commons.wikimedia.org/w/api.php?"+q))
    p=next(iter(d["query"]["pages"].values()))
    i=p["imageinfo"][0]; m=i["extmetadata"]
    license=plain(m.get("LicenseShortName",{}).get("value",""))
    if not (license.lower().startswith(("public domain","cc0","cc by","pdm")) or license.lower()=="pd"):
        raise ValueError("Unsupported license: "+license)
    return i, {"file":filename,"url":i["descriptionurl"],"artist":plain(m.get("Artist",{}).get("value","")),"credit":plain(m.get("Credit",{}).get("value","")),"license":license,"licenseUrl":plain(m.get("LicenseUrl",{}).get("value","")),"changes":"Converted to grayscale vector paths, cropped and tonal simplification."}
def trace(image,threshold):
    with tempfile.TemporaryDirectory() as tmp:
        a=Path(tmp)/"input.pbm"; b=Path(tmp)/"out.svg"
        image.point(lambda x:0 if x<threshold else 255,mode="1").save(a)
        subprocess.run(["potrace","-s","-t","5","-O","0.35","-u","1","-o",str(b),str(a)],check=True)
        root=ET.parse(b).getroot()
        ns="{http://www.w3.org/2000/svg}"
        g=root.find(ns+"g")
        paths=[p.get("d") for p in g.findall(ns+"path") if p.get("d")]
        return g.get("transform",""),paths
def make_svg(raw,metadata):
    im=Image.open(io.BytesIO(raw)); im=ImageOps.exif_transpose(im).convert("RGB")
    # Preserve source composition: crop only to a portrait-shaped frame.
    im=ImageOps.fit(im,(192,236),method=Image.Resampling.LANCZOS,centering=(.5,.34))
    gray=ImageOps.autocontrast(ImageOps.grayscale(im),cutoff=1).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(.45))
    w,h=gray.size
    groups=[]
    for t,fill in [(216,"#d2d2d2"),(170,"#a2a2a2"),(123,"#707070"),(79,"#414141"),(37,"#151515")]:
        transform,paths=trace(gray,t)
        groups.append('<g fill="'+fill+'" transform="'+html.escape(transform,quote=True)+'">'+''.join('<path d="'+html.escape(p,quote=True)+'"/>' for p in paths)+'</g>')
    result='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+str(w)+' '+str(h)+'"><title>'+html.escape(metadata["file"])+'</title><desc>'+html.escape("Source: "+metadata["url"]+" | "+metadata["artist"]+" | "+metadata["license"]+" | "+metadata["changes"])+'</desc><rect width="100%" height="100%" fill="#f0f0f0"/>'+''.join(groups)+'</svg>'
    ET.fromstring(result)
    if len(result)>220000: raise ValueError("Portrait too large")
    return result
def main():
    target=ROOT/"portraits";target.mkdir(exist_ok=True)
    metadata={}
    for key,filename in SOURCES.items():
        i,credit=info(filename)
        try: raw=get(i.get("thumburl",i["url"]))
        except Exception: raw=get(i["url"])
        svg=make_svg(raw,credit)
        (target/(key+".svg")).write_text(svg,encoding="utf-8")
        metadata[key]=credit
        print(key,len(svg),credit["license"],flush=True)
        time.sleep(1.2)
    if len(metadata)!=21: raise RuntimeError("Incomplete portraits")
    (ROOT/"portrait-sources-v2.js").write_text("window.PA_PORTRAIT_SOURCES="+json.dumps(metadata,ensure_ascii=False)+";\n",encoding="utf-8")
    (ROOT/"portraits"/"sources.json").write_text(json.dumps(metadata,ensure_ascii=False,indent=2),encoding="utf-8")
    p=ROOT/"index.html";s=p.read_text(encoding="utf-8")
    if 'src="/scientists/app-v1.js"' not in s: raise RuntimeError("Unexpected page version")
    s=s.replace('src="/scientists/app-v1.js"','src="/scientists/app-v2.js"').replace('<script defer src="/scientists/app-v2.js">','<script defer src="/scientists/portrait-sources-v2.js"></script><script defer src="/scientists/app-v2.js">').replace('href="/scientists/style-v1.css"','href="/scientists/style-v2.css"')
    s=s.replace('data-release="atlas-scientists-2"','data-release="atlas-portraits-1"')
    p.write_text(s,encoding="utf-8")
    for page in ["index.html","assistant.html","daily/index.html","what-if/index.html"]:
        p=Path(page)
        source=p.read_text(encoding="utf-8")
        updated=re.sub(r'(src="/atlas-update-v2\.js" data-release=")[^"]+(")',r'\g<1>atlas-portraits-1\2',source)
        if updated!=source: p.write_text(updated,encoding="utf-8")
    Path("atlas-release.json").write_text('{"version":"atlas-portraits-1"}\n',encoding="utf-8")
if __name__=="__main__":main()
