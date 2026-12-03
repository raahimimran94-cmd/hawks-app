// Site-wide icon set: Font Awesome 6 Free (regular outline style where available, otherwise solid).
// Every page uses <Icon name="…" size={…}/>; the names below are the only place to change an icon.
import { faArrowLeft, faArrowRight, faArrowTrendUp, faArrowsRotate, faBagShopping, faBars, faBath, faBed, faBolt, faBook, faBox, faCamera, faCar, faCartShopping, faChartSimple, faCheck, faChevronDown, faChevronRight, faCircle, faCloud, faDownload, faDroplet, faDumbbell, faFire, faGift, faGlobe, faGraduationCap, faHeadset, faHeartPulse, faHouse, faLayerGroup, faLeaf, faLocationDot, faLock, faMagnifyingGlass, faMicrophone, faMobileScreen, faPalette, faPaw, faPlane, faPlay, faPlus, faScissors, faServer, faShieldHalved, faSliders, faSpa, faStethoscope, faTag, faTicket, faTruck, faUsers, faVideo, faWallet, faWandMagicSparkles, faWrench, faXmark } from '@fortawesome/free-solid-svg-icons';
import { faBell as rBell, faBuilding as rBuilding, faCalendar as rCalendar, faClock as rClock, faComments as rComments, faCreditCard as rCreditCard, faFile as rFile, faHeart as rHeart, faMoon as rMoon, faPaperPlane as rPaperPlane, faStar as rStar, faSun as rSun, faUser as rUser } from '@fortawesome/free-regular-svg-icons';

const MAP = {
  arrowRight: faArrowRight, arrowLeft: faArrowLeft, check: faCheck, chevronDown: faChevronDown, chevronRight: faChevronRight,
  chart: faChartSimple, headset: faHeadset, menu: faBars, x: faXmark, layers: faLayerGroup, server: faServer,
  card: rCreditCard, shield: faShieldHalved, cloud: faCloud, phone: faMobileScreen, home: faHouse,
  search: faMagnifyingGlass, heart: rHeart, user: rUser, sparkles: faWandMagicSparkles, chat: rComments,
  download: faDownload, bag: faBagShopping, bell: rBell, pin: faLocationDot, plus: faPlus, ticket: faTicket,
  sliders: faSliders, calendar: rCalendar, cart: faCartShopping, palette: faPalette, star: rStar,
  scissors: faScissors, stethoscope: faStethoscope, paw: faPaw, bed: faBed, bath: faBath, refresh: faArrowsRotate,
  clock: rClock, video: faVideo, mic: faMicrophone, gift: faGift, tag: faTag, truck: faTruck,
  dumbbell: faDumbbell, flame: faFire, activity: faHeartPulse, book: faBook, grad: faGraduationCap,
  wallet: faWallet, send: rPaperPlane, play: faPlay, droplet: faDroplet, plane: faPlane, car: faCar,
  package: faBox, wrench: faWrench, zap: faBolt, camera: faCamera, file: rFile, moon: rMoon,
  globe: faGlobe, leaf: faLeaf, users: faUsers, building: rBuilding, trend: faArrowTrendUp, lock: faLock,
  sun: rSun, spa: faSpa,
};

// `stroke` is accepted for backwards compatibility (old line icons) and ignored.
export default function Icon({ name, size = 24, stroke, className, style }) {
  const def = MAP[name] || faCircle;
  const [w, h, , , d] = def.icon;
  const box = Math.round(size * 0.82);
  return <svg xmlns="http://www.w3.org/2000/svg" width={box} height={box} viewBox={`0 0 ${w} ${h}`} fill="currentColor" className={'fa-i' + (className ? ' ' + className : '')} style={{ flex: 'none', ...style }} aria-hidden="true" focusable="false">
    {(Array.isArray(d) ? d : [d]).map((p, i) => <path key={i} d={p}/>)}
  </svg>;
}
