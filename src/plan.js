// German wording and order follow the original PLAN. The English half follows its translation table.
export const plans = {
  de: [
    {d:'Montag',t:'Brust und Schulter',g:[['Brust','oben, mitte, unten'],['Schulter','vorne, seitlich'],['Trizeps','langer Kopf']]},
    {d:'Dienstag',t:'Rücken und Bizeps',g:[['Rücken','oberer, breiter'],['Bizeps','langer Kopf'],['Schulter','hinten'],['Unterarm','']]},
    {d:'Mittwoch',t:'Beine',g:[['Oberschenkel','vorne, hinten'],['Po',''],['Waden','']]},
    {d:'Donnerstag',t:'Schulter und Brust',g:[['Schulter','vorne, seitlich, hinten'],['Brust','oben, mitte'],['Rücken','oberer'],['Bizeps','kurzer Kopf'],['Trizeps','kurzer und seitlicher Kopf']]},
    {d:'Freitag',t:'Beine und Bauch',g:[['Oberschenkel','hinten, vorne'],['Po',''],['Waden',''],['Bauch','gerade, seitlich'],['Unterarm','']]},
    {d:'Samstag',t:'Regeneration',g:[]}, {d:'Sonntag',t:'Regeneration',g:[]}
  ],
  en: [
    {d:'Monday',t:'Chest & Shoulders',g:[['Chest','upper, middle, lower'],['Shoulders','front, side'],['Triceps','long head']]},
    {d:'Tuesday',t:'Back & Biceps',g:[['Back','upper back, lats'],['Biceps','long head'],['Shoulders','rear'],['Forearms','']]},
    {d:'Wednesday',t:'Legs',g:[['Thighs','front, rear'],['Glutes',''],['Calves','']]},
    {d:'Thursday',t:'Shoulders & Chest',g:[['Shoulders','front, side, rear'],['Chest','upper, middle'],['Back','upper'],['Biceps','short head'],['Triceps','short and lateral heads']]},
    {d:'Friday',t:'Legs & Abs',g:[['Thighs','rear, front'],['Glutes',''],['Calves',''],['Abs','straight, obliques'],['Forearms','']]},
    {d:'Saturday',t:'Recovery',g:[]}, {d:'Sunday',t:'Recovery',g:[]}
  ]
};

// Highlight broad, visible regions when a head or a layer is indistinguishable in this projection.
export const regions = [
  ['pec','lowerPec','frontDelt','triceps'],
  ['upperBack','lat','biceps','rearDelt','forearm'],
  ['quad','ham','glute','calf'],
  ['frontDelt','rearDelt','pec','upperBack','biceps','triceps'],
  ['quad','ham','glute','calf','abs','forearm'],
  [], []
];
