import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { INDUSTRIES, FEATURES, ARCHETYPES, INDUSTRY_META, STYLES, normalizeApp, encodeApp, decodeApp, gymProfile, sportsProfile, featureLabelForConfig, inferIndustry, resolveIndustry } from '../lib/templates.js';

for (const [industry, template] of Object.entries(INDUSTRIES)) {
 test(industry + ': valid questions, feature screens and shareable app in every style', () => {
   assert.ok(ARCHETYPES[template.arch]);
   assert.ok(INDUSTRY_META[industry]?.ask.q.endsWith('?'));
   assert.ok(INDUSTRY_META[industry].ask.options.length);
   const screens=fs.readFileSync(new URL('../app/app/screens.js',import.meta.url),'utf8');
   for(const key of template.f){assert.ok(FEATURES[key],key);assert.match(screens,new RegExp('\\b'+FEATURES[key].kind+':'));}
   for(const [style] of STYLES){
     const config=normalizeApp({i:industry,n:template.name,f:template.f,s:style,detail:INDUSTRY_META[industry].ask.options.slice(0,12)});
     assert.deepEqual(decodeApp(encodeApp(config)),config);
     for(const key of config.f)assert.ok(featureLabelForConfig(config,key));
   }
   for(let image=1;image<=4;image++)assert.ok(fs.existsSync(new URL('../public/media/c/'+industry+'-'+image+'.jpg',import.meta.url)),'Missing image '+image);
 });
}
for(const industry of ['gym','sports']) {
 for(const detail of INDUSTRY_META[industry].ask.options){
   test(industry+' selection: '+detail,()=>{
     const config=normalizeApp({i:industry,detail:[detail]});
     const profile=(industry==='gym'?gymProfile:sportsProfile)(config);
     assert.ok(profile?.items.length,detail);assert.ok(profile.workouts.length,detail);
     for(const item of profile.items){assert.ok(item.n);assert.ok(Number.isFinite(item.p));}
     assert.equal(new Set(profile.items.map(item=>item.n)).size,profile.items.length);
     for(const workout of profile.workouts)assert.equal(workout.length,3);
   });
 }
}
test('fitness descriptions stay out of healthcare and yoga stays out of spa',()=>{
 for(const text of ['Yoga studio','Pilates studio','Barre classes','Gym with health fitness and muscle building','Boutique Gym'])assert.equal(inferIndustry(text),'gym',text);
 assert.equal(inferIndustry('Sports club for health and fitness'),'sports');
 assert.equal(inferIndustry('A spa with massage treatments'),'spa');
 assert.equal(inferIndustry('Dental clinic with patient appointments'),'dental');
 assert.equal(resolveIndustry('yoga'),'gym');
});
test('mixed fitness retains yoga, cycling and strength instead of replacing them',()=>{
 const profile=gymProfile({i:'gym',detail:['Yoga & Pilates','Spin & indoor cycling','Strength training']});
 const names=profile.items.map(item=>item.n).join(' ');
 assert.match(names,/Vinyasa/);assert.match(names,/Power Ride/);assert.match(names,/Strength Club/);
 assert.equal(profile.practiceMode,'mixed');
});
test('recovery, barre and dance do not turn into yoga classes',()=>{
 for(const detail of ['Recovery & mobility','Barre','Dance fitness & Zumba']){
   const profile=gymProfile({i:'gym',detail:[detail]});
   assert.doesNotMatch(profile.items.map(item=>item.n).join(' '),/Vinyasa|Mat Pilates|Bench press/);
 }
 assert.equal(gymProfile({i:'gym',detail:['Yoga & Pilates']}).navLabels.workouts,'Practice');
});
test('mixed sports preserve football and court sessions with a neutral booking label',()=>{
 const profile=sportsProfile({i:'sports',detail:['Football','Tennis','Swimming']});
 const names=profile.items.map(item=>item.n).join(' ');
 assert.match(names,/Football/);assert.match(names,/Tennis/);assert.match(names,/Swim/);
 assert.equal(profile.facilityBooking,false);assert.equal(profile.labels.booking,'Book a session');
});
test('martial arts plans do not show boxing jabs and crosses',()=>{
 const profile=sportsProfile({i:'sports',detail:['Judo']});
 assert.doesNotMatch(profile.workouts.flat().join(' '),/Boxing|Jab|Cross/);
});
