"""Smoke-test public Maths Pages with a clean Apple Safari WebDriver session."""
import json, os, sys, time
from urllib import request, error

platform = sys.argv[1]
url = 'https://davidkamfu-star.github.io/ch6/math-bank/?lang=zh'
base = 'http://127.0.0.1:4444'

def api(path, body=None, method=None):
    req = request.Request(base + path, data=None if body is None else json.dumps(body).encode(),
                          headers={'Content-Type':'application/json'}, method=method)
    try:
        with request.urlopen(req,timeout=90) as res:
            return json.load(res)['value']
    except error.HTTPError as exc:
        raise RuntimeError(exc.read().decode()[:1000]) from exc

for i in range(20):
    try:
        api('/status')
        break
    except error.URLError:
        time.sleep(.5)

caps = {'browserName':'Safari','platformName':platform}
if platform == 'iOS':
    caps.update({'safari:useSimulator':True,'safari:deviceType':'iPhone'})
session = api('/session',{'capabilities':{'alwaysMatch':caps}})
base += '/session/'+session['sessionId']
print('Safari session', session['capabilities'])

def js(code,*args):
    return api('/execute/sync',{'script':code,'args':args})

def check(label,expr,timeout=8):
    end=time.monotonic()+timeout
    while not js('return !!('+expr+')'):
        if time.monotonic()>end:
            print('Page',js('return document.body.innerText.slice(0,550)'))
            raise AssertionError(label)
        time.sleep(.25)
    print('PASS',label)

def layout(label):
    dims=js('return [innerWidth,document.documentElement.scrollWidth,innerHeight]')
    print(label, dims)
    assert dims[1]<=dims[0]+1,label

def click(action,value=None):
    sel='[data-a="'+action+'"]'+('' if value is None else '[data-v="'+value+'"]')
    js('const b=Array.from(document.querySelectorAll(arguments[0])).find(b=>b.getClientRects().length&&!b.disabled);if(!b)throw Error(arguments[0]);b.click()',sel)

def fill(name,value):
    js('const e=document.getElementById(arguments[0]);e.value=arguments[1];e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))',name,value)

try:
    api('/url',{'url':url})
    print('Browser',js('return navigator.userAgent'))
    if platform=='iOS':
        check('iPhone Safari','/iPhone/.test(navigator.userAgent)')
    check('Live bank and Study button','document.body.innerText.includes("262")&&document.querySelector("[data-a=study]")',30)
    layout('Bank')
    click('study')
    check('Practice settings','document.getElementById("learnTopic")')
    fill('learnTopic','A1-6')
    fill('learnCount','1')
    click('studyLimit','5')
    layout('Practice')
    click('beginStudy')
    check('Question rendered','document.querySelector("#sheet canvas")?.height>10',40)
    check('Timer active','/^0[45]:/.test(document.getElementById("learnTimer").innerText)')
    layout('Question')
    click('studyZoom','25')
    check('Zoomed','document.querySelector("#sheet canvas")?.style.width==="125%"')
    click('pauseStudy')
    click('resumeStudy')
    check('Resumed','document.querySelector("#sheet canvas")?.height>10')
    click('revealStudy')
    check('Marking rendered','document.querySelector("#sheet canvas")?.height>10&&document.getElementById("learnScore")',40)
    layout('Marking')
    fill('learnScore','1')
    fill('learnReason','1')
    click('gradeStudy')
    click('studyPage','mistakes')
    check('Calculation error and retest','document.querySelector(".mistake")?.innerText.includes("計算失誤")')
    layout('Mistakes')
    api('/url',{'url':url+'&study=plan'})
    check('Persistent score and recommendations','document.querySelector("[data-a=weakPaper]")',30)
    layout('Plan')
    fill('studentAlias','QA')
    # Check generated files in memory. Native save/open dialogs require a manual check.
    js("""
    window.qaFiles={};
    HTMLAnchorElement.prototype.click=async function(){
        const b=await (await fetch(this.href)).blob();
        if(this.download.endsWith('.pdf'))qaFiles.pdf=[b.size,await b.slice(0,5).text()];
        if(this.download.endsWith('.json'))qaFiles.json=await b.text();
    }""")
    click('exportStudy')
    check('JSON record','window.qaFiles.json&&JSON.parse(window.qaFiles.json).attempts[0].score===1')
    click('printStudy')
    check('PDF data','window.qaFiles.pdf?.[0]>5000&&window.qaFiles.pdf[1]==="%PDF-"',40)
    print('Report bytes',js('return window.qaFiles.pdf[0]'))
    js("""
    const dt=new DataTransfer();
    dt.items.add(new File([qaFiles.json],"test.json",{type:"application/json"}));
    const input=document.getElementById("studyFile");input.files=dt.files;
    input.dispatchEvent(new Event("change",{bubbles:true}));""")
    check('Import separate record','document.querySelector("#learnerChoice").selectedOptions[0].textContent==="QA"')
    click('lang')
    check('English control','document.body.innerText.includes("Targeted worksheet")')
    layout('English planner')
    click('lang')
    click('weakPaper')
    check('Five selected questions','document.querySelectorAll("#summary .item").length===5')
    layout('Builder')
finally:
    api('',method='DELETE')
