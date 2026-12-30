// Isolated roofing campaign catalog. Compact answers use the existing verified app pipeline.
// US material vocabulary: https://www.gaf.com/en-us/blog/your-home/types-of-roof-shingles-for-houses-9cc0e9b0-c933-4e17-b816-04cb657d143c
const entries = rows => rows.map(([id,label,description])=>({id,label,description}));
export const ROOF_SERVICES=entries([
 ['replace','Roof replacement','Tear-off, decking review, new roof system and cleanup'],['repair','Roof leak repair','Leak investigation, localized repairs and follow-up'],
 ['install','New construction roofing','Plan review, takeoffs and new roof installation'],['inspect','Roof inspections','Condition assessments, photos and written findings'],
 ['storm','Storm damage assessment','Hail, wind and hurricane damage documentation'],['tarp','Emergency tarping','Temporary weather protection requests'],
 ['care','Preventive maintenance','Recurring roof checks and repair planning'],['restore','Roof restoration','Evaluate existing systems for restoration'],
 ['coat','Roof coatings','Acrylic, silicone and elastomeric coating options'],['flash','Flashing & penetrations','Chimneys, walls, valleys, pipe boots and transitions'],
 ['gutter','Gutter installation','Seamless gutters, downspouts and drainage layout'],['guards','Gutter guards & cleaning','Debris removal, guards and drainage checks'],
 ['vent','Attic ventilation','Intake, exhaust and ridge vent assessment'],['insul','Roof insulation','Commercial insulation and tapered drainage systems'],
 ['sky','Skylights & roof windows','Installation, replacement and leak investigation'],['soffit','Soffit & fascia','Roofline trim, deterioration and ventilation openings'],
 ['ice','Ice dam prevention','Seasonal assessment and water-entry investigation'],['snow','Roof snow management','Professional snow and ice service requests'],
 ['drain','Commercial roof drainage','Internal drains, scuppers and ponding-water checks'],['seam','Membrane seam repairs','Seams, patches, flashings and penetrations'],
 ['metal','Metal roof retrofits','Panels, fasteners, transitions and retrofit planning'],['tile','Tile & slate restoration','Specialist repairs and material matching'],
 ['hist','Historic roof preservation','Preservation planning and traditional materials'],['solar','Solar-ready roof coordination','Coordinate roof work with a solar installer'],
 ['green','Vegetated roof services','Specialist green roof inspection and maintenance'],['water','Waterproofing','Roof-adjacent waterproofing assessments'],
 ['report','Real estate roof reports','Buyer, seller and property-manager condition reports'],['warrant','Warranty service requests','Workmanship concerns and documentation review'],
]);
export const ROOF_MATERIALS=entries([
 ['asphalt','Architectural asphalt shingles'],['three','Three-tab asphalt shingles'],['impact','Impact-rated shingles'],['design','Designer asphalt shingles'],
 ['stand','Standing seam metal'],['exposed','Exposed-fastener metal'],['steel','Steel shingles'],['alum','Aluminum roofing'],['copper','Copper roofing'],
 ['clay','Clay tile'],['concr','Concrete tile'],['slate','Natural slate'],['synth','Synthetic slate / shake'],['cedar','Cedar shakes / shingles'],
 ['tpo','TPO membrane'],['pvc','PVC membrane'],['epdm','EPDM rubber'],['modbit','Modified bitumen'],['bur','Built-up roofing'],['spf','Spray polyurethane foam'],
 ['silicone','Silicone coatings'],['acrylic','Acrylic coatings'],['solar','Solar shingles / BIPV'],['green','Vegetated roof systems'],
]);
export const ROOF_PROPERTIES=entries([
 ['home','Single-family homes'],['multi','Apartments & multifamily'],['hoa','HOAs & townhomes'],['office','Offices & retail'],['indust','Warehouses & industrial'],
 ['health','Healthcare facilities'],['school','Schools & public buildings'],['church','Churches & community buildings'],['farm','Barns & agricultural buildings'],
 ['hist','Historic properties'],['manufact','Manufactured homes'],['builder','New residential developments'],
]);
export const ROOF_OPERATIONS=entries([
 ['photos','Property photos','Let customers attach photos to a roof request'],['inspect','Inspection requests','Capture preferred dates and inspection needs'],
 ['estimate','Estimate requests','Collect project scope before preparing a quote'],['updates','Project milestones','Inspection, proposal, scheduling and completion'],
 ['storm','Storm documentation','Record event dates and customer-reported damage'],['plans','Maintenance enrollment','Let property managers request recurring roof care'],
 ['portfolio','Project portfolio','Show sample projects by roof system'],['finance','Financing inquiries','Capture interest for your team to follow up'],
]);
export const ROOF_GOALS=entries([
 ['leads','More qualified roofing leads','Inspections, property details and estimates'],['projects','A customer project portal','Job milestones and customer updates'],
 ['emergency','Faster storm-response intake','Damage details, urgency and temporary protection'],['maintenance','More recurring roof care','Maintenance inquiries and property portfolios'],
 ['showcase','Win premium roofing projects','Materials, roof styles and project inspiration'],
]);
const spec=(id,label,group,name,color,layout,work,materials,properties,tagline)=>({id,label,group,name,color,layout,work,materials,properties,tagline});
export const ROOF_SPECIALTIES=[
 spec('residential','Residential roofing','Residential','Summit Home Roofing','#b45309','residential',['replace','repair','inspect','vent'],['asphalt','impact','design'],['home','hoa'],'A better roof starts with a clear plan.'),
 spec('replacement','Roof replacement','Residential','RidgeLine Replacement Co.','#174a6b','residential',['replace','inspect','flash','vent'],['asphalt','stand','synth'],['home','multi'],'Explore your next roof. Request a personal estimate.'),
 spec('newbuild','New construction','Residential','Blueprint Roofing Co.','#374151','project',['install','flash','vent','gutter'],['asphalt','stand','tpo'],['builder','home'],'From the first takeoff to the final walkthrough.'),
 spec('metal','Metal roofing','Specialty systems','IronPeak Metal Roofing','#334155','showcase',['metal','replace','repair','inspect'],['stand','exposed','steel','alum','copper'],['home','farm','office'],'Strong lines. Distinctive finishes. Your metal roof.'),
 spec('tile','Tile roofing','Specialty systems','Terracotta Roof Studio','#b7472a','showcase',['tile','replace','repair','flash'],['clay','concr','synth'],['home','hoa'],'Roofing with character, built around your property.'),
 spec('slate','Slate & historic roofs','Specialty systems','Heritage Slate Works','#4d5a49','showcase',['hist','tile','repair','flash'],['slate','copper','synth'],['hist','church','home'],'Preserve the details that make your roof unique.'),
 spec('cedar','Cedar & synthetic shake','Specialty systems','Cedarline Roof Craft','#78553a','showcase',['replace','repair','care','hist'],['cedar','synth','design'],['home','hist'],'Natural character. Thoughtful roof care.'),
 spec('solar','Solar-ready roofing','Specialty systems','SunRidge Roofing','#ba6414','showcase',['solar','replace','inspect','flash'],['solar','stand','asphalt'],['home','office'],'Plan the roof and coordinate your solar project.'),
 spec('commercial','Commercial roofing','Commercial & flat','Atlas Commercial Roofing','#174b6b','commercial',['inspect','replace','care','drain'],['tpo','pvc','epdm','modbit','bur'],['office','indust','multi'],'Roof assets, inspections and projects in one place.'),
 spec('flat','Flat & low-slope roofing','Commercial & flat','LevelTop Roof Systems','#0d7377','commercial',['seam','drain','replace','inspect'],['tpo','pvc','epdm','modbit'],['office','indust','multi'],'A clearer view of your low-slope roof.'),
 spec('tpo','TPO & PVC systems','Commercial & flat','Membrane Pro Roofing','#2563a6','commercial',['install','seam','inspect','care'],['tpo','pvc'],['indust','office','school'],'Plan membrane projects and track every milestone.'),
 spec('epdm','EPDM & modified bitumen','Commercial & flat','Blacktop Roof Specialists','#343f4b','commercial',['seam','replace','flash','inspect'],['epdm','modbit','bur'],['office','multi','indust'],'Specialist care for your existing roof system.'),
 spec('coatings','Roof coatings & restoration','Commercial & flat','Renew Roof Coatings','#197764','commercial',['coat','restore','inspect','care'],['silicone','acrylic','spf'],['indust','office'],'Assess. Restore. Maintain. Start with your roof condition.'),
 spec('green','Green & specialty roofs','Commercial & flat','Living Roof Partners','#31734d','maintenance',['green','water','drain','care'],['green','tpo','pvc'],['office','school','multi'],'Care for the roof system above your growing space.'),
 spec('storm','Storm damage restoration','Repair & storm','StormShield Roofing','#b93535','storm',['storm','tarp','inspect','repair','replace'],['impact','asphalt','stand'],['home','multi'],'Document the damage. Request the next step.'),
 spec('leaks','Leak detection & repair','Repair & storm','LeakWise Roofing','#176998','storm',['repair','flash','seam','inspect'],['asphalt','tpo','epdm','stand'],['home','office'],'Tell us where the water is coming in.'),
 spec('emergency','Emergency roof services','Repair & storm','Rapid Roof Response','#ae302c','storm',['tarp','storm','repair','inspect'],['asphalt','stand','tpo'],['home','office'],'Start an urgent roof-service request.'),
 spec('gutters','Gutters & roofline','Roof care & exterior','FlowLine Gutters','#246880','exterior',['gutter','guards','soffit','drain'],['alum','copper','steel'],['home','hoa'],'Better drainage starts at your roofline.'),
 spec('maintenance','Roof maintenance','Roof care & exterior','RoofCare Property Services','#376544','maintenance',['care','inspect','drain','warrant'],['asphalt','tpo','epdm','stand'],['multi','hoa','office'],'Keep every property on a roof-care schedule.'),
 spec('inspection','Inspections & real estate','Roof care & exterior','ClearView Roof Inspections','#5d4c87','maintenance',['inspect','report','storm','warrant'],['asphalt','clay','stand','tpo'],['home','multi','office'],'Know your roof condition before the next decision.'),
 spec('ventilation','Ventilation, skylights & insulation','Roof care & exterior','Roofline Comfort Co.','#775420','exterior',['vent','sky','insul','ice'],['asphalt','stand','tpo'],['home','multi'],'Bring roof details, light and ventilation together.'),
];
export const ROOF_GROUPS=[...new Set(ROOF_SPECIALTIES.map(x=>x.group))].map(g=>[g,ROOF_SPECIALTIES.filter(x=>x.group===g).map(x=>x.id)]);
export const roofSpecialty=id=>ROOF_SPECIALTIES.find(x=>x.id===id)||ROOF_SPECIALTIES[0];
export const roofLabels=(catalog,ids=[])=>ids.map(id=>catalog.find(x=>x.id===id)?.label).filter(Boolean);
export function inferRoofSpecialty(text=''){
 const patterns=[['storm',/hail|hurricane|storm/],['emergency',/emergency|tarp/],['gutters',/gutter|soffit|fascia/],['tpo',/\btpo\b|\bpvc\b/],['epdm',/epdm|bitumen/],['green',/vegetated|green roof/],['flat',/flat|low.slope/],['commercial',/commercial|industrial|warehouse/],['slate',/slate|historic/],['tile',/tile|terracotta/],['cedar',/cedar|shake/],['solar',/solar/],['metal',/metal|standing seam/],['coatings',/coat|foam|roof restor/],['maintenance',/maintenance|roof care/],['inspection',/inspection|real estate/],['newbuild',/new construction|new build/],['ventilation',/ventilation|skylight|insulation/],['leaks',/leak|repair/]];
 return patterns.find(([,p])=>p.test(text.toLowerCase()))?.[0]||'residential';
}
export function roofDetails(a={}){
 const t=roofSpecialty(a.specialty),pack=(key,values)=>key+':'+values.slice(0,6).join(',');
 return ['Roofing campaign v1','Type:'+t.id,pack('Work',a.work?.length?a.work:t.work),pack('Materials',a.materials?.length?a.materials:t.materials),pack('Properties',a.properties?.length?a.properties:t.properties),'Area:'+(a.area||'Your local service area').slice(0,45),pack('Ops',a.operations?.length?a.operations:['inspect','estimate','updates']),'Size:'+(a.size||'small'),'Urgency:'+(a.urgency||'scheduled')];
}
const ids=(value,catalog,fallback)=>{const selected=(value||'').split(',').filter(id=>catalog.some(x=>x.id===id));return selected.length?selected:fallback;};
export function roofingProfile(cfg){
 if(cfg?.i!=='roofing'||!cfg.detail?.includes('Roofing campaign v1'))return null;
 const fields=Object.fromEntries(cfg.detail.filter(x=>x.includes(':')).map(x=>[x.slice(0,x.indexOf(':')),x.slice(x.indexOf(':')+1)]));
 const t=roofSpecialty(fields.Type),work=ids(fields.Work,ROOF_SERVICES,t.work),materials=ids(fields.Materials,ROOF_MATERIALS,t.materials),properties=ids(fields.Properties,ROOF_PROPERTIES,t.properties);
 const goal=ROOF_GOALS.find(x=>x.id===cfg.o)?.id||'leads';
 const layout=goal==='emergency'?'storm':goal==='projects'?'project':goal==='maintenance'?'maintenance':goal==='showcase'?'showcase':t.layout;
 return {...t,layout,work,materials,properties,operations:ids(fields.Ops,ROOF_OPERATIONS,['inspect','estimate','updates']),area:fields.Area||'Your local service area',size:fields.Size||'small',urgency:fields.Urgency||'scheduled',goal,items:work.map(id=>ROOF_SERVICES.find(x=>x.id===id)),materialLabels:roofLabels(ROOF_MATERIALS,materials),propertyLabels:roofLabels(ROOF_PROPERTIES,properties)};
}
export function roofFeatures(a={}){
 const t=roofSpecialty(a.specialty);
 if(a.intent==='emergency'||t.layout==='storm')return ['emergency','quote','jobtrack','services','contact'];
 if(a.intent==='showcase'||t.layout==='showcase')return ['gallery','services','quote','jobtrack','contact'];
 if(['projects','maintenance'].includes(a.intent)||['commercial','maintenance','project'].includes(t.layout))return ['jobtrack','quote','services','gallery','contact'];
 return ['quote','services','gallery','jobtrack','contact'];
}
export function roofingConfig(a={}){
 const t=roofSpecialty(a.specialty);
 return {i:'roofing',n:a.business||t.name,c:a.color||t.color,s:a.style||(t.layout==='showcase'?'elegant':'modern'),f:a.features?.length?a.features:roofFeatures(a),o:a.intent||'leads',d:a.idea||t.tagline,detail:roofDetails(a),first:a.first||''};
}
export const ROOF_FEATURE_LABELS={quote:'Inspections & estimates',services:'Roofing services & systems',gallery:'Roof project portfolio',emergency:'Urgent roof-service intake',jobtrack:'Customer project milestones',contact:'Service area & contact'};
export const ROOF_FEATURE_HINTS={quote:'Property, roof system, scope and inspection request',services:'Your selected roofing work and material options',gallery:'Sample projects organized around your specialty',emergency:'Damage date, urgency and temporary protection needs',jobtrack:'Inspection, proposal, scheduling and completion',contact:'Your roofing business and coverage area'};
export const roofingFaqs=[
 ['Is this specifically for US roofing businesses?','Yes. Start with one of 21 roofing specialties, choose the roof systems and services you offer, and add your US service area. The questions cover residential, commercial, storm, specialty roofing and roof care.'],
 ['Will every roofing app look the same?','Residential estimate apps, commercial roof portals, storm intake, premium material portfolios, roof-care apps and gutter businesses start with different home layouts. Your goal, services, materials, screens, colors and style refine the result.'],
 ['Can I include shingles, metal, tile, slate, TPO, PVC and EPDM?','Yes. Choose up to six roof systems for your first app. Coatings, cedar, synthetic products, solar-ready coordination and vegetated roof services are also included.'],
 ['Is the first app free?','The interactive prototype is free to build, open, share and install. Production development, integrations and ongoing services are scoped separately with our team.'],
 ['Do requests and updates go to my roofing crew?','The first app is an interactive prototype with sample projects and local demo requests. Live lead delivery, secure uploads, CRM connections, scheduling and crew updates require production integration.'],
 ['Does the phone number step stay?','Yes. Enter your US mobile number and email near the end. Where SMS verification is configured, verify the code before opening your app.'],
 ['Can I include insurance and financing inquiries?','Yes. Capture storm documentation and financing interest. Claim decisions, policy coverage and financing approvals stay with the insurer or provider.'],
 ['Can you connect our roofing CRM?','Our engineering team can scope production connections to your CRM, scheduling, document storage, notifications and payment providers after you review the prototype.'],
];