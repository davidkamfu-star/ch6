"""Exercise the public study desk with Apple's Safari WebDriver in a fresh session."""
import json, sys, time, urllib.request, urllib.error
from pathlib import Path
kind=sys.argv[1]
driver='http://127.0.0.1:4444'
def api(method,path,data=None):
    req=urllib.request.Request(driver+path,data=None if data is None else json.dumps(data).encode(),method=method,headers={'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(req,timeout=100) as r: return json.load(r)['value']
    except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode()[:2000]) from e
caps={'browserName':'Safari','platformName': 'iOS' if kind=='ios' else 'macOS'}
if kind=='ios':caps.update({'safari:useSimulator':True,'safari:deviceUDID':sys.argv[2]})
sess=api('POST','/session',{'capabilities':{'alwaysMatch':caps}})
sid='/session/'+sess['sessionId']
def run(js,*args):return api('POST',sid+'/execute/sync',{'script':js,'args':list(args)})
def until(js):
    for _ in range(80):
        val=run('return '+js)
        if val:return val
        time.sleep(.2)
    raise AssertionError(js)
def click(sel):
    el=api('POST',sid+'/element',{'using':'css selector','value':sel})
    api('POST',sid+'/element/'+el['element-6066-11e4-a52e-4f735466cecf']+'/click',{})
base='https://davidkamfu-star.github.io/ch6/'
try:
    api('POST',sid+'/url',{'url':base})
    until("document.querySelector('#startAction') && document.readyState==='complete'")
    info={'platform':kind,'caps':sess['capabilities'],'ua':run('return navigator.userAgent'),'viewport':run('return [innerWidth,innerHeight]')}
    print('DEVICE:',json.dumps(info),flush=True)
    assert run("return document.querySelector('#startAction').getBoundingClientRect().bottom<=innerHeight")
    click('#startAction')
    run("document.querySelector('[data-choice=\"0\"]').scrollIntoView({block:'center',behavior:'instant'})")
    time.sleep(.3)
    before=run('return scrollY');click('[data-choice="0"]')
    until("document.querySelector('#previewResult').textContent.includes('Correct answer: C')")
    time.sleep(.35);after=run('return scrollY')
    assert abs(after-before)<=1,('answer moved document',before,after)
    until("document.querySelector('#startDetail').textContent.includes('1 of 14 checked')")
    click('#continuePreview')
    until("location.pathname.endsWith('planet-earth.html') && location.search.includes('q=2') && document.querySelector('.study-reader-rail')")
    run("document.querySelector('#nextButton').scrollIntoView({block:'center',behavior:'instant'})")
    time.sleep(.4);before=run('return scrollY');click('#nextButton')
    until("location.search.includes('q=3')");time.sleep(.4);after=run('return scrollY')
    assert abs(after-before)<=1,('Next moved document',before,after)
    click('.study-reader-rail a')
    until("document.querySelector('#startDetail')?.textContent.includes('Next: question 3')")
    click('#startAction');until("location.pathname.endsWith('planet-earth.html') && location.search.includes('q=3')")
    api('POST',sid+'/url',{'url':base+'legacy-practice/?question=CE%2F94%2FI%2F6a'})
    until("document.querySelectorAll('#questionView .transcript-part').length>=2 && document.querySelector('#questionView svg')!==null")
    assert run("const b=document.querySelector('#readerBody');return b.scrollWidth<=b.clientWidth+1")
    print('PASS: answer, scroll stability, Next, saved return, long question and diagram',flush=True)
finally:api('DELETE',sid)
