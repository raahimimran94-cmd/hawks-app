// All editable homepage copy and business details live here.
export const brand = {
  name: 'Hawk Horizon',
  legal: 'Hawk Horizon Digital',
  domain: 'hawkhorizon.app',
  phoneLabel: 'Talk to an expert',
  phone: '000-0000-000', // TODO: replace with your real support number
  phoneHref: 'tel:+10000000000', // TODO
  email: 'hello@hawkhorizon.app', // TODO: replace with your real email
  city: 'Your City (Headquarters)', // TODO
  address: 'Street address, City, State ZIP, Country', // TODO
  socials: [['X (Twitter)', 'https://x.com'], ['LinkedIn', 'https://linkedin.com'], ['Instagram', 'https://instagram.com']],
};

export const nav = [['How it works', '#how'], ['Industries', '#industries'], ['Examples', '#examples'], ['FAQ', '#faq']];

// Hero prompt: chips fill the box, placeholders type themselves.
export const heroExamples = [
  ['🍔', 'Restaurant', 'I run a burger restaurant and want customers to order for pickup and book tables'],
  ['🦷', 'Dental clinic', 'I want an app for my dental clinic where patients book check-ups and get reminders'],
  ['💪', 'Gym', 'I own a gym and want members to book classes, buy memberships and track workouts'],
  ['🏢', 'Property', 'I manage apartments and want tenants to pay rent and report repairs'],
  ['💇', 'Salon', 'I want an app for my hair salon where clients book their favourite stylist'],
  ['🎓', 'College', 'I run a college and want students to see timetables, courses and grades'],
];
export const heroPlaceholders = [
  'I run a bakery and want customers to pre-order celebration cakes…',
  'I own a car wash and want people to book a slot and join a membership…',
  'I manage 40 rental units and want tenants to report repairs…',
  'I have a yoga studio and want members to reserve classes…',
];

// Industries the hero phone cycles through (keys from lib/templates.js).
export const heroCycle = ['restaurant', 'dental', 'gym', 'propertymgmt', 'salon', 'college'];

// How it works (the /build page is a split screen: chat left, app right).
export const howSteps = [
  ['Chat', 'Tell us about your business', 'Pick your industry or write one sentence. A few quick questions, no tech talk.'],
  ['Build', 'Watch your app build live', 'The screen splits: your chat on the left, your app assembling itself on the right.'],
  ['Install', 'Install it on your phone', 'Scan a QR code, add it to your home screen and share it with customers.'],
];

// Feature bento.
export const bento = {
  install: ['Installs like a real app', 'No app store, no review queue. One tap adds it to any home screen.'],
  industries: ['Designed for your industry', 'Fifty industries, twelve design families. A gym never looks like a bakery.'],
  booking: ['Bookings, orders & payments', 'Appointments, table reservations, baskets and checkout, ready to try.'],
  leads: ['Every lead in one dashboard', 'See who is building, where they drop off and how to reach them.'],
  brand: ['Your colours, your style', 'Pick a colour and a style and watch every screen update instantly.'],
  share: ['Share with a link or QR', 'Send it to customers, investors or your team in seconds.'],
};

// From prototype to production.
export const journey = [
  ['Free', 'Interactive app', 'Generated in minutes from your answers. Click every screen, share the link.'],
  ['Week 1', 'Product workshop', 'Our product and UI/UX team refines the flows around your real customers.'],
  ['Weeks 2-6', 'Engineering', 'Backend, admin panel, payments, notifications and integrations.'],
  ['Launch', 'App Store & Google Play', 'Store listings, review and release. Then support as you grow.'],
];
export const services = [
  ['UI/UX & product design', 'Flows and screens tested with your customers.'],
  ['Backend & databases', 'Accounts, bookings, orders, stock and APIs.'],
  ['Payments & integrations', 'Stripe, maps, CRMs, messaging and calendars.'],
  ['Security', 'Authentication, permissions and data protection.'],
  ['Cloud & DevOps', 'Scalable hosting, monitoring and backups.'],
  ['Store launch & support', 'App Store, Google Play and ongoing updates.'],
];

// Use cases (scenarios, not customer quotes).
export const useCases = [
  ['restaurant', 'A burger restaurant', 'Customers browse the menu, order for pickup, track their order and collect loyalty stamps.'],
  ['dental', 'A family dental clinic', 'Patients book check-ups, choose their dentist and get a one-tap emergency line.'],
  ['gym', 'A neighbourhood gym', 'Members reserve classes, buy a membership and follow guided workouts.'],
  ['propertymgmt', 'A property manager', 'Tenants pay rent and report repairs; the owner sees occupancy at a glance.'],
  ['college', 'A private college', 'Students check timetables, course progress, notices and fees in one place.'],
  ['salon', 'A beauty salon', 'Clients pick a stylist, book a time and browse the lookbook.'],
];

export const faqs = [
  ['Is Hawk Horizon\'s app builder really free?', 'Yes. You can use Hawk Horizon to generate your app concept and interactive front-end experience for free. If you later want our development team to complete the application and prepare it for commercial launch, development is a separate service based on what your app requires.'],
  ['Do I need to know how to code?', 'No. You describe your business in plain language and answer a few quick questions. Hawk Horizon works out the screens, layout and customer journey for you.'],
  ['How much information do I need to provide?', 'One sentence is enough to start. Hawk Horizon asks a few short follow-up questions about your customers and what they should be able to do, then builds around your answers.'],
  ['What does the free app generator create?', 'An interactive mobile app experience with connected screens, navigation, your branding and the key customer actions for your business, such as booking, ordering or enquiring.'],
  ['Is the generated app ready for the App Store or Google Play?', 'The generated app is an interactive front-end you can explore and install to your home screen. Publishing to the App Store or Google Play needs a production build, which our development team can prepare for you.'],
  ['Can Hawk Horizon develop the finished app for me?', 'Yes. Our product, UI/UX, engineering and DevOps team can take your generated app and build the complete production application, including backend, payments, integrations and store launch.'],
  ['Can I create an app without knowing exactly what features I need?', 'Yes. Tell Hawk Horizon what your business does and who your customers are. It suggests the features that matter most, and you can change them as you go.'],
];

export const footerColumns = [
  ['Product', [['How it works', '#how'], ['Industries', '#industries'], ['Examples', '#examples'], ['FAQ', '#faq'], ['Build my app', '/build']]],
  ['Popular with', [['Restaurants & cafés', '/build?category=restaurant'], ['Clinics & salons', '/build?category=dental'], ['Gyms & studios', '/build?category=gym'], ['Property managers', '/build?category=propertymgmt'], ['Trades & services', '/build?category=plumbing']]],
  ['Company', [['Talk to an expert', '#contact'], ['From prototype to production', '#production'], ['Admin login', '/login']]],
];

// Fallback photos (already in /public/media) while category photos load.
export const fallbackPhoto = {
  restaurant: 'i-restaurant', coffee: 'i-coffee', bakery: 'i-bakery', grocery: 'bowl1', dental: 'i-dental', healthcare: 'i-dental', hospital: 'i-dental', pharmacy: 'serum',
  gym: 'i-gym', sports: 'i-gym', salon: 'i-salon', spa: 'i-spa', cleaning: 'i-cleaning', plumbing: 'i-plumbing', roofing: 'i-roofing', carwash: 'i-carwash', automotive: 'i-driving',
  wedding: 'i-wedding', photography: 'i-wedding', events: 'concert', entertainment: 'comedy', school: 'i-tutoring', college: 'i-tutoring', onlinelearning: 'i-tutoring',
  realestate: 'house1', propertymgmt: 'house2', interior: 'house3', hotel: 'villa1', travel: 'sea', carrental: 'i-driving', taxi: 'i-driving', petshop: 'dog', vet: 'dog',
  ecommerce: 'shop', fashion: 'shop', jewelry: 'serum', furniture: 'house3', electronics: 'shop',
};
