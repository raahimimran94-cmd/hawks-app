import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOF_SPECIALTIES, ROOF_SERVICES, ROOF_MATERIALS, ROOF_PROPERTIES, ROOF_OPERATIONS, ROOF_GOALS, roofDetails, roofingConfig, roofingProfile, inferRoofSpecialty } from '../lib/roofing.js';
import { INDUSTRIES, normalizeApp, encodeApp, decodeApp } from '../lib/templates.js';

test('all roofing specialties survive the existing API/share normalization with allowed screens',()=>{
 assert.equal(ROOF_SPECIALTIES.length,21);
 const layouts=new Set();
 for(const specialty of ROOF_SPECIALTIES){
  const raw=roofingConfig({specialty:specialty.id,area:'Dallas, TX'});
  assert.ok(raw.f.every(f=>INDUSTRIES.roofing.f.includes(f)),specialty.id);
  const restored=decodeApp(encodeApp(normalizeApp(raw))),profile=roofingProfile(restored);
  assert.equal(profile.id,specialty.id);
  assert.equal(profile.area,'Dallas, TX');
  assert.equal(profile.items.length,specialty.work.length);
  assert.deepEqual(profile.work,specialty.work);
  assert.deepEqual(profile.materials,specialty.materials);
  assert.deepEqual(profile.properties,specialty.properties);
  assert.ok(profile.items.every(Boolean),specialty.id);
  layouts.add(profile.layout);
 }
 assert.equal(layouts.size,7);
});

test('six longest selections in each question fit the existing 60-character/12-answer limits',()=>{
 const longest=catalog=>[...catalog].sort((a,b)=>b.id.length-a.id.length).slice(0,6).map(x=>x.id);
 const a={specialty:'commercial',work:longest(ROOF_SERVICES),materials:longest(ROOF_MATERIALS),properties:longest(ROOF_PROPERTIES),operations:longest(ROOF_OPERATIONS),area:'North Charleston, SC 29405',business:'A'.repeat(60),idea:'B'.repeat(200),first:'C'.repeat(40)};
 const detail=roofDetails(a);
 assert.ok(detail.length<=12);
 for(const field of detail)assert.ok(field.length<=60,field+' is '+field.length+' characters');
 const code=encodeApp(normalizeApp(roofingConfig(a)));
 assert.ok(code.length<4000);
 const restored=roofingProfile(decodeApp(code));
 for(const field of ['work','materials','properties','operations'])assert.deepEqual(restored[field],a[field]);
});

test('goal selections change the customer experience and preserve selected work',()=>{
 for(const [goal,layout] of [['emergency','storm'],['projects','project'],['maintenance','maintenance'],['showcase','showcase']]){
  const cfg=normalizeApp(roofingConfig({specialty:'residential',intent:goal,work:['gutter','flash'],materials:['copper']}));
  const profile=roofingProfile(cfg);
  assert.equal(profile.layout,layout);
  assert.deepEqual(profile.work,['gutter','flash']);
  assert.deepEqual(profile.materialLabels,['Copper roofing']);
 }
});

test('generic and legacy roofing apps do not enter the campaign renderer',()=>{
 for(const i of Object.keys(INDUSTRIES))assert.equal(roofingProfile(normalizeApp({i})),null);
 assert.equal(roofingProfile(normalizeApp({i:'roofing',detail:['Repairs','Gutters']})),null);
});

test('specialty inference stays within roofing and recognizes US roof systems',()=>{
 for(const [text,id] of [['TPO roofing in Dallas','tpo'],['Commercial roofing in Tampa','commercial'],['Slate roof restoration','slate'],['Metal roofs in Austin','metal'],['Hail damage repair','storm'],['Seamless gutters','gutters'],['Roofing in Denver','residential']])assert.equal(inferRoofSpecialty(text),id);
});

test('unknown saved selections fall back to valid roofing defaults',()=>{
 const cfg=normalizeApp({i:'roofing',detail:['Roofing campaign v1','Type:unknown','Work:missing','Materials:missing']});
 const p=roofingProfile(cfg);
 assert.equal(p.id,'residential');
 assert.ok(p.items.length>0);
 assert.equal(p.materials.length,3);
 assert.ok(ROOF_GOALS.length>=5);
});
