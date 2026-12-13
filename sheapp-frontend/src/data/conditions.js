// Prototype knowledge base. Have a clinician review before release.
export const SYMPTOMS = [['fever','Fever'],['chills','Chills'],['headache','Headache'],['cough','Cough'],['sore','Sore throat'],['runny','Runny nose'],['sneeze','Sneezing'],['aches','Body aches'],['vomit','Vomiting'],['diarr','Diarrhoea'],['abd','Stomach pain'],['burn','Burning when urinating'],['freq','Urinating often'],['tired','Tiredness'],['appetite','No appetite'],['breath','Short of breath'],['chest','Chest pain'],['rash','Rash'],['itch','Itching'],['neck','Stiff neck']]
export const RED_FLAGS = ['breath', 'chest', 'neck']
export const CONDITIONS = [
  { name:'Malaria', w:{fever:3,chills:3,headache:2,aches:2,vomit:1,tired:1,appetite:1}, why:'A parasite spread by mosquito bites. Common in Uganda.', tx:'Get a malaria test the same day. It is treated with prescribed antimalarial medicine. Drink fluids and rest. Do not guess the medicine.' },
  { name:'Typhoid fever', w:{fever:2,abd:2,headache:1,appetite:2,diarr:1,tired:1}, why:'A bacterial infection from contaminated food or water.', tx:'Needs a test and prescribed antibiotics. Drink safe water, eat light food, and see a clinic soon.' },
  { name:'Common cold', w:{runny:3,sore:2,cough:2,sneeze:2,headache:1}, why:'A mild viral infection of the nose and throat.', tx:'Rest, warm fluids, honey or warm salty water for the throat. It usually clears in about a week.' },
  { name:'Influenza (flu)', w:{fever:2,cough:2,aches:3,tired:2,headache:1,sore:1}, why:'A viral infection that hits harder than a cold.', tx:'Rest, fluids, and paracetamol for fever or aches as the label says. See a clinic if breathing is hard.' },
  { name:'Stomach infection', w:{vomit:3,diarr:3,abd:2,fever:1}, why:'Usually from contaminated food or water.', tx:'Sip oral rehydration solution (ORS) often. Watch for dehydration. Seek care if it lasts over 2 days or there is blood.' },
  { name:'Urinary tract infection', w:{burn:3,freq:3,abd:1,fever:1}, why:'Bacteria in the bladder or urinary tract.', tx:'Drink water and see a clinic for a urine test. It usually needs prescribed antibiotics.' },
  { name:'Allergy', w:{sneeze:3,runny:2,itch:2,rash:1}, why:'The body reacting to dust, pollen, food or similar triggers.', tx:'Avoid the trigger. A pharmacist can advise on antihistamines.' },
  { name:'Headache or migraine', w:{headache:3,vomit:1,tired:1}, why:'Often from stress, dehydration, poor sleep or migraine.', tx:'Drink water, rest in a quiet dark room, eat regularly. Repeated bad headaches need a clinic visit.' },
  { name:'Chest infection', w:{cough:2,fever:2,breath:3,chest:2,tired:1}, why:'An infection of the lungs.', tx:'Needs a clinician. Do not delay if breathing is hard.' },
  { name:'Skin condition', w:{rash:3,itch:2}, why:'Could be eczema, a fungal infection, scabies or an allergic reaction.', tx:'Keep skin clean and dry, avoid scratching, and have a clinician look at it.' },
]
export function rank(selected) {
  return CONDITIONS.map(c => {
    const total = Object.values(c.w).reduce((a, b) => a + b, 0)
    const m = selected.reduce((a, k) => a + (c.w[k] || 0), 0)
    return { ...c, m, pct: Math.round((m / total) * 100) }
  }).filter(x => x.m > 0).sort((a, b) => b.m - a.m || b.pct - a.pct).slice(0, 3)
}
