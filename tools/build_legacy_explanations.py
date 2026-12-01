"""Build the worked-answer reader from versioned local packs; no network or OCR.

Run with PyMuPDF and Pillow. Hand-edited teaching notes and corrected keys are
pinned to both the archive entry id and the exam reference, not a paper number alone.
"""
import json, re, hashlib
from collections import Counter
from functools import lru_cache
from pathlib import Path
import fitz
from build_legacy_transcripts import root, load, Sheet, is_answer

# Each cue supplies a way into the specific kind of working shown under it.
CUES = [
 (r'arrhenius|rate constant.{0,100}temperature', 'Use kelvin for temperature. Compare the rate constants at the two temperatures; the pre-exponential factor cancels when their ratio is taken.'),
 (r'half.life', 'Compare the time for successive halvings, not equal drops in concentration. A constant half-life is evidence for first-order behaviour.'),
 (r'rate (?:law|expression|equation)|order (?:of|with respect to)|initial rate', 'Compare experiments in which only one concentration changes. Its factor of change, raised to the reaction order, must give the measured rate factor.'),
 (r'hess|enthalpy (?:of (?:formation|combustion)|cycle)|heat of (?:formation|combustion)', 'Write the target equation first. Reverse or scale the supplied equations to cancel intermediates; reverse the sign or scale the enthalpy by exactly the same factor.'),
 (r'equilibrium constant|equilibrium concentration|value of k[cₚp]', 'Use equilibrium amounts, not starting amounts, in the equilibrium expression. Coefficients become powers; convert amounts to concentrations or partial pressures as required.'),
 (r'position of equilibrium|equilibrium yield|equilibrium position', 'Identify the disturbance, then the direction that opposes it. For a pressure change count gaseous moles only; for heating treat heat as a reactant or product.'),
 (r'volumetric flask|dilut(?:ed|ion).*?(?:cm3|dm3|volume)', 'Track the aliquot separately from the whole flask. Dilution changes concentration while conserving the amount of solute transferred; only the titrated portion enters the reaction ratio.'),
 (r'titrat|titre|methyl orange|phenolphthalein', 'Identify what the burette delivers and what is already in the flask. At equivalence use the balanced mole ratio, which need not be one to one; the indicator signals the endpoint.'),
 (r'water of crystallization|water of crystallisation|hydrated.*(?:heated|constant mass)', 'Separate the mass of dry salt from the water lost. Convert each to moles before taking their ratio; the subscript counts water molecules per formula unit, not grams.'),
 (r'empirical formula|composition by mass|mole ratio of .* oxygen', 'Turn each element’s mass into moles and divide by the smallest amount. Keep fractional ratios until you can multiply them all to whole numbers.'),
 (r'relative (?:atomic mass|abundanc).*isotope|isotop.*(?:abundance|relative atomic mass)', 'Use each isotope’s abundance as a weight. The contributions must add to the measured mean, and the abundance fractions must add to one.'),
 (r'isotope', 'Atomic number fixes the proton count. Compare neutron counts separately using mass number minus atomic number; electron arrangement governs ordinary chemical behaviour.'),
 (r'percentage by mass|mass percentage|percentage of .* (?:in|by mass)', 'Use the mass of the specified component as the numerator and the mass of the whole sample as the denominator. The formula subscripts tell you how many atoms to count.'),
 (r'partial pressure|ideal gas|gas constant', 'Match the pressure and volume units to the gas constant and convert temperatures to kelvin before substituting. Distinguish total gas from the component asked for.'),
 (r'molar volume|same temperature and pressure|room temperature and pressure.*cm3', 'At the specified temperature and pressure, gas volume is proportional to moles. Use consistent units and apply the balanced equation before converting back to volume.'),
 (r'number of (?:molecules|atoms)|avogadro', 'Identify the particle the question asks for. Moles times the Avogadro constant counts particles; multiply again by atoms per particle only when the question asks for atoms.'),
 (r'(?:mass|moles) of .*?(?:obtained|produced|required)|(?:(?:reacting|reacts) completely|excess oxygen)', 'Convert the given mass to moles before applying the coefficients. Convert the product moles back to the unit asked for only after using that ratio.'),
 (r'ionic equation|half.equation|half.reaction', 'Write only the changing species. Balance atoms and then charge; electrons must cancel on combining half-equations, and spectator ions should not appear.'),
 (r'oxidation (?:number|state)', 'Assign known oxidation numbers first. Their sum equals the species charge. Track the same element before and after: a rise is oxidation and a fall is reduction.'),
 (r'oxidizing agent|oxidising agent|reducing agent|redox', 'Identify which species actually gains or loses electrons. The electron donor is the reducing agent and is itself oxidised; changes of colour are evidence, not the definition.'),
 (r'electroplat|electrolysis|electrolysed|electrolyzed', 'List the ions in the electrolyte and identify the electrode material. Reduction occurs at the cathode; oxidation occurs at the anode. An active electrode can itself react.'),
 (r'chemical cell|galvanic cell|salt bridge|flow of electrons', 'Trace two paths separately: electrons through the external wire and ions through the electrolyte. Oxidation supplies electrons at the anode; reduction consumes them at the cathode.'),
 (r'rusting|corro(?:sion|de)|sacrificial', 'Check for water and oxygen, then for electrical contact with another metal. A barrier excludes reactants; sacrificial protection instead changes which metal loses electrons.'),
 (r'activation|rate of reaction|reaction rate|catalyst', 'Separate rate from final amount. Use the measured change per unit time for rate; changes in concentration, temperature or catalyst can alter the path or frequency of successful collisions.'),
 (r'polym(?:er|erisation)|repeating unit', 'Trace the main polymer chain separately from its side groups. For addition, restore the monomer double bond; for condensation, locate the functional groups joined in the backbone.'),
 (r'cis.trans|enantiomer|chiral|stereoisomer|isomeri', 'Keep the molecular formula fixed. Compare connectivity first, then spatial arrangement; rotating a drawing does not create a new isomer.'),
 (r'systematic name|iupac name', 'Locate the principal functional group and choose its parent chain. Assign locants before naming branches; the apparent orientation of a drawing has no significance.'),
 (r'ester(?:ification|s?\b)|alkanoate', 'Locate the –C(=O)–O– linkage. The carbonyl carbon belongs to the acid-derived part; the group attached through the single-bond oxygen comes from the alcohol.'),
 (r'bond (?:angle|pair)|molecular (?:shape|geometry)|three.dimensional|lone pair', 'Count electron domains around the central atom; a multiple bond counts as one direction. Name the molecular shape using atom positions, while allowing for repulsion from lone pairs.'),
 (r'melting point|boiling point|intermolecular|hydrogen bond', 'Identify the particles being separated. Melting a molecular solid overcomes attractions between molecules; it does not break the covalent bonds inside each molecule.'),
 (r'electronic (?:arrangement|configuration|structure)|outermost shell', 'Begin with the electron count of the neutral atom. Adjust for ionic charge, then distinguish occupied shells from electrons in the outermost shell.'),
 (r'ph (?:of|value)|hydrogen ion concentration|hydroxide ion concentration', 'pH depends on hydrogen-ion concentration, not simply on the formula or concentration of acid added. Account for ionisation, dilution or neutralisation before comparing pH.'),
 (r'chromatograph', 'Compare spots from the same solvent run using their distance from the starting line. A match supports an identity; an unmatched spot is not identified by its colour alone.'),
 (r'precipitate|qualitative test|distinguish between|distinguishing', 'Use the complete observation: colour, physical state and behaviour in excess reagent where specified. A single white solid or colour change need not identify one substance uniquely.'),
 (r'detergent|soapless|grease|saponification', 'Identify the water-attracting head and non-polar tail. Use their different interactions to explain wetting, emulsification or the effect of ions in the water.'),
 (r'cracking|fractional distillation|petroleum fraction', 'Distinguish the processes by what happens to individual molecules. Fractionation separates molecules already present; cracking changes the carbon skeleton.'),
]
def cue(q):
 return next((s for p,s in CUES if re.search(p,q,re.I)),None)
packs=load('packs.json')['answers']
@lru_cache(4)
def doc(p):return fitz.open(root/p)
@lru_cache(4)
def sheet(n):
 f=next(x for x in packs if x['start']<=n<=x['end'])
 return Sheet(doc(f['path'])[n-f['start']],annotated=True)

def build():
 cat=load('catalog.json')['units'];maps=load('player-map.json');notes=load('teaching-notes.json')
 dest=root/'explanations';dest.mkdir(exist_ok=True)
 index={};seen=set();stats=Counter(); issues=[]
 for u in cat:
  uid=u['unit']; batch={}; manifest=[]
  def emit():
   if not batch:return
   payload=json.dumps(batch,ensure_ascii=False,separators=(',',':'))+'\n'
   name='u'+re.search(r'\d+',uid)[0]+'-'+hashlib.sha256(payload.encode()).hexdigest()[:12]+'.json'
   (dest/name).write_text(payload);manifest.append([min(map(int,batch)),name]);seen.add(name);batch.clear()
  size=0
  for i,(entry,mapping) in enumerate(zip(u['entries'],maps[uid],strict=True)):
   ref,_,_,first,anum,_=entry; id=f'{uid}:{i}';note=notes.get(id,{})
   assert not note or ref==note['ref'],id
   _,parts,fmt,_=mapping;why=note.get('why');work=[];prompt=[]
   for n,a,b in parts:
    sh=sheet(n);h=sh.page.rect.height
    heads=sorted(sh.heads,key=lambda t:t[1].y0)
    if n==first:
     matches=[r for num,r in heads if num==anum and a*h-12<=r.y0<b*h]
     if matches:a=(matches[0].y1-.3)/h
     else:
      # These units set the printed number and reference in different lines.
      reftext=re.sub(r'\s+','',entry[5] or ref)
      alt=[r for r,ss in sh.lines if a*h-12<=r.y0<b*h and
           re.sub(r'\s+','',''.join(s['text'] for s in ss)).startswith(reftext)]
      if len(alt)!=1:raise ValueError(('unmatched or ambiguous header',id,n))
      a=(alt[0].y1-.3)/h
    nextheads=[r.y0 for _,r in heads if r.y0>a*h+.5]
    if nextheads:b=min(b,(min(nextheads)-1)/h)
    rows=[(r,ss) for r,ss in sh.lines if a*h <= (r.y0+r.y1)/2 < b*h]
    line=lambda ss:''.join(s['text'] for s in ss).strip()
    dirs=[r.y0 for r,ss in rows if re.match(r'^Directions?\s*:',line(ss),re.I) and r.y0>a*h+12]
    if dirs:b=min(b,min(dirs)/h)
    rows=[(r,ss) for r,ss in rows if r.y0<b*h]
    prompt.extend(line(ss) for r,ss in rows if not any(is_answer(s) for s in ss))
    if why and (fmt=='mc' or note.get('standalone')):continue
    if fmt=='mc':
     endopts=[r.y1 for r,ss in rows if re.match(r'^D[.．]',line(ss))]
     # Extract only a clear post-option explanation; otherwise retain the whole
     # original layout, so no reasoning is silently lost from a table or diagram.
     if endopts:
      after=[r.y0 for r,ss in rows if r.y0>=max(endopts)-.3 and any(is_answer(s) for s in ss)]
      if after:a=max(a,(min(after)-1)/h)
    if b>a:
     markup=sh.excerpt(a,b)
     if markup:work.append(markup)
   if not why and not work:raise ValueError(('empty',id))
   row={'ref':ref}
   if why:row['why']=why
   elif intro:=note.get('lead') or cue(' '.join(prompt)):row['guide']=intro
   if not row.get('why') and not row.get('guide'):raise ValueError(('missing teaching note',id))
   if work:row['work']=work
   if note.get('standalone'):row['standalone']=True
   if 'key' in note:row['key']=note['key']
   cost=len(json.dumps(row,ensure_ascii=False).encode())
   if batch and size+cost>180000:emit();size=0
   batch[str(i)]=row;size+=cost
   stats['questions']+=1;stats['worked pages' if work else 'written note']+=1
  emit();index[uid]=manifest
 (dest/'index.json').write_text(json.dumps(index,ensure_ascii=False,separators=(',',':'))+'\n')
 for p in dest.glob('u*.json'):
  if p.name not in seen:p.unlink()
 assert set(notes)<=set(f"{u['unit']}:{i}" for u in cat for i in range(len(u['entries'])))
 print(stats,'packs',len(seen),'header exceptions',issues)
if __name__=='__main__':build()
