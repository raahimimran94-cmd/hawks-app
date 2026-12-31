import { normalizeApp, encodeApp } from './templates.js';

// The homepage previews use the same renderer and share links as a built app.
export const SHOWCASE_APPS = [
 { id:'noir', industry:'gym', name:'NOIR Performance', color:'#c6f432', style:'dark', detail:['Strength training','Personal training','HIIT & functional fitness'], features:['classes','booking','workouts','plans','progress','team'], story:'A performance studio for coaching, sessions and training plans.', tag:'Strength / Personal coaching', tour:['home','classes','workouts'] },
 { id:'luma', industry:'gym', name:'Luma Yoga', color:'#ac8cfa', style:'elegant', detail:['Yoga & Pilates','Barre','Recovery & mobility'], features:['classes','booking','workouts','plans','progress','team'], story:'A yoga studio where members find a class and build a daily practice.', tag:'Yoga / Pilates / Mindful movement', tour:['home','classes','workouts'] },
 { id:'rally', industry:'sports', name:'Rally Padel Club', color:'#eaa54c', style:'dark', detail:['Padel'], features:['booking','classes','plans','events','team'], story:'A padel club with court bookings, coaching and open play.', tag:'Court bookings / Club play', tour:['home','booking','classes'] },
 { id:'sora', industry:'restaurant', name:'Sora Kitchen', color:'#f47459', style:'modern', detail:['Japanese'], features:['menu','delivery','reserve','deals','loyalty'], story:'A Japanese kitchen where guests browse the menu and order their favourites.', tag:'Japanese kitchen / Order ahead', tour:['home','menu','deals'] },
 { id:'ember', industry:'coffee', name:'Ember Coffee', color:'#b5734d', style:'elegant', detail:['Pastries & bakes','Coffee beans to take home'], features:['menu','delivery','loyalty','deals'], story:'A neighbourhood coffee shop with quick orders and rewards for regulars.', tag:'Coffee / Pickup / Rewards', tour:['home','menu','loyalty'] },
 { id:'forma', industry:'realestate', name:'Forma Estates', color:'#3466a1', style:'modern', detail:['Residential','Luxury'], features:['listings','viewings','team','quote'], story:'An estate agency where buyers explore homes and arrange viewings.', tag:'Property discovery / Viewings', tour:['home','listings','viewings'] },
 { id:'muse', industry:'salon', name:'Muse Hair Studio', color:'#bd718e', style:'elegant', detail:['Haircuts & styling','Colour'], features:['booking','services','team','gallery','loyalty'], story:'A hair studio with stylist profiles, services and easy appointment requests.', tag:'Styling / Colour / Appointments', tour:['home','services','booking'] },
 { id:'pearl', industry:'dental', name:'Pearl Dental', color:'#269b9a', style:'modern', detail:['Adults','Children'], features:['booking','doctors','services','reviews'], story:'A dental clinic helping patients find services and book their next visit.', tag:'Patient appointments / Dental care', tour:['home','services','booking'] },
 { id:'paws', industry:'petshop', name:'Paws & Company', color:'#d98b50', style:'modern', detail:['Grooming','Pet food','Toys & accessories'], features:['shop','booking','services','loyalty'], story:'A pet shop bringing grooming, everyday essentials and rewards together.', tag:'Grooming / Pet essentials', tour:['home','shop','booking'] },
 { id:'cove', industry:'hotel', name:'Cove House', color:'#4b8d8d', style:'elegant', detail:['Leisure','Spa & wellness'], features:['rooms','booking','services','reviews'], story:'A boutique stay where guests explore rooms and plan a relaxing visit.', tag:'Boutique stays / Guest experience', tour:['home','rooms','booking'] },
];
export const HERO_SHOWCASE = SHOWCASE_APPS.slice(0,6);
export function showcaseConfig(demo) {
 return normalizeApp({i:demo.industry,n:demo.name,c:demo.color,s:demo.style,detail:demo.detail,f:demo.features});
}
export const showcaseUrl = demo => '/app/' + encodeApp(showcaseConfig(demo));
