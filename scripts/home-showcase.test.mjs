import test from 'node:test';
import assert from 'node:assert/strict';
import { SHOWCASE_APPS, HERO_SHOWCASE, showcaseConfig, showcaseUrl } from '../lib/showcase.js';
import { decodeApp, featureLabelForConfig } from '../lib/templates.js';

test('homepage shows ten distinct brands and six hero demos',()=>{
 assert.equal(SHOWCASE_APPS.length,10);assert.equal(new Set(SHOWCASE_APPS.map(d=>d.name)).size,10);assert.equal(HERO_SHOWCASE.length,6);
});
for(const demo of SHOWCASE_APPS)test(demo.name+': real features, matching tours and working share configuration',()=>{
 const config=showcaseConfig(demo);
 assert.equal(config.n,demo.name);assert.equal(config.c,demo.color);assert.equal(config.s,demo.style);
 assert.deepEqual(config.f,demo.features,'No unavailable feature may be silently dropped');
 assert.deepEqual(config.detail,demo.detail);
 for(const view of demo.tour)assert.ok(view==='home'||config.f.includes(view),view+' must be a selected feature');
 assert.deepEqual(decodeApp(showcaseUrl(demo).slice('/app/'.length)),config);
 for(const feature of config.f)assert.ok(featureLabelForConfig(config,feature));
});
