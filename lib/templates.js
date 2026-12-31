// Hawk Horizon Apps app catalog (rule-based, no AI).
// 50 business categories → 12 design families (archetypes) → only the features that fit.
// Images live in /public/media/c/<category>-<n>.jpg : 1 = hero, 2-4 = items 0-2.

// ---------- Design families (each renders a different app layout) ----------
export const ARCHETYPES = {
  food:         { label: 'Food & drink',        dark: false, radius: 22, font: 'Poppins', accent: '#ef4723' },
  retail:       { label: 'Shopping',            dark: false, radius: 18, font: 'Poppins', accent: '#111111' },
  health:       { label: 'Health & medical',    dark: false, radius: 20, font: 'Poppins', accent: '#4f6fe8' },
  pets:         { label: 'Pets',                dark: false, radius: 26, font: 'Poppins', accent: '#f4891f' },
  beauty:       { label: 'Beauty & wellness',   dark: false, radius: 24, font: 'Georgia', accent: '#b0736a' },
  fitness:      { label: 'Fitness & sport',     dark: true,  radius: 22, font: 'Poppins', accent: '#c6f432' },
  education:    { label: 'Education',           dark: false, radius: 24, font: 'Poppins', accent: '#7c5cf6' },
  property:     { label: 'Property',            dark: false, radius: 18, font: 'Poppins', accent: '#ea7a3b' },
  finance:      { label: 'Finance',             dark: false, radius: 20, font: 'Poppins', accent: '#0b3b8c' },
  services:     { label: 'Home & trade services', dark: false, radius: 18, font: 'Poppins', accent: '#0b73b9' },
  travel:       { label: 'Travel & transport',  dark: false, radius: 24, font: 'Poppins', accent: '#0e9f9a' },
  professional: { label: 'Professional & creative', dark: false, radius: 16, font: 'Georgia', accent: '#1f2937' },
};

// ---------- Features ----------
// kind = which screen the generated app renders for it.
export const FEATURES = {
  menu:        { label: 'Menu & ordering',        hint: 'Browse the menu and order for pickup or delivery', tab: 'Menu',      icon: 'bag',         kind: 'order' },
  delivery:    { label: 'Delivery tracking',      hint: 'Live order status from kitchen to door',          tab: 'Track',     icon: 'pin',         kind: 'tracking' },
  reserve:     { label: 'Table reservations',     hint: 'Pick a date, time and party size',                tab: 'Reserve',   icon: 'calendar',    kind: 'reserve' },
  deals:       { label: 'Deals & offers',         hint: 'Promo codes and limited-time offers',             tab: 'Deals',     icon: 'sparkles',    kind: 'offers' },
  loyalty:     { label: 'Loyalty rewards',        hint: 'Points and stamps that bring people back',        tab: 'Rewards',   icon: 'star',        kind: 'loyalty' },
  reviews:     { label: 'Reviews & ratings',      hint: 'Show what customers say',                          tab: 'Reviews',   icon: 'chat',        kind: 'reviews' },
  catering:    { label: 'Catering & custom orders', hint: 'Parties, offices and special requests',         tab: 'Catering',  icon: 'layers',      kind: 'quote' },
  shop:        { label: 'Shop & checkout',        hint: 'Products, basket and secure checkout',            tab: 'Shop',      icon: 'cart',        kind: 'order' },
  tracking:    { label: 'Order tracking',         hint: 'Track orders and deliveries live',                tab: 'Orders',    icon: 'pin',         kind: 'tracking' },
  booking:     { label: 'Online booking',         hint: 'Pick a service, date and time',                   tab: 'Book',      icon: 'calendar',    kind: 'booking' },
  services:    { label: 'Services & prices',      hint: 'Everything you offer, with prices',               tab: 'Services',  icon: 'layers',      kind: 'services' },
  team:        { label: 'Meet the team',          hint: 'Profiles of your experts with ratings',           tab: 'Team',      icon: 'user',        kind: 'team' },
  doctors:     { label: 'Find a doctor',          hint: 'Specialists, availability and ratings',           tab: 'Doctors',   icon: 'stethoscope', kind: 'team' },
  consult:     { label: 'Video consultations',    hint: 'See a professional from home',                    tab: 'Consult',   icon: 'phone',       kind: 'consult' },
  records:     { label: 'Health records',         hint: 'Results, reports and visit history',              tab: 'Records',   icon: 'layers',      kind: 'records' },
  refill:      { label: 'Prescription refills',   hint: 'Request repeat prescriptions in seconds',         tab: 'Refills',   icon: 'plus',        kind: 'refill' },
  emergency:   { label: 'Emergency help',         hint: 'One-tap call and 24/7 support',                   tab: 'SOS',       icon: 'bell',        kind: 'emergency' },
  gallery:     { label: 'Portfolio gallery',      hint: 'Show off your best work',                          tab: 'Gallery',   icon: 'sparkles',    kind: 'gallery' },
  classes:     { label: 'Class timetable',        hint: 'See the schedule and reserve a spot',             tab: 'Classes',   icon: 'calendar',    kind: 'schedule' },
  plans:       { label: 'Memberships & plans',    hint: 'Compare plans and sign up',                        tab: 'Plans',     icon: 'card',        kind: 'plans' },
  workouts:    { label: 'Workout tracker',        hint: 'Guided workouts, sets and streaks',               tab: 'Workouts',  icon: 'chart',       kind: 'workouts' },
  progress:    { label: 'Progress tracking',      hint: 'Goals, stats and achievements',                   tab: 'Progress',  icon: 'chart',       kind: 'progress' },
  courses:     { label: 'Courses & lessons',      hint: 'Browse courses and continue learning',            tab: 'Courses',   icon: 'layers',      kind: 'courses' },
  timetable:   { label: 'Timetable',              hint: 'Daily lessons and lecture schedule',              tab: 'Timetable', icon: 'calendar',    kind: 'schedule' },
  admissions:  { label: 'Admissions',             hint: 'Apply or enquire in minutes',                     tab: 'Apply',     icon: 'user',        kind: 'quote' },
  notices:     { label: 'News & notices',         hint: 'Announcements parents and students see first',   tab: 'Notices',   icon: 'bell',        kind: 'articles' },
  fees:        { label: 'Fees & payments',        hint: 'Invoices and secure online payments',             tab: 'Fees',      icon: 'card',        kind: 'payments' },
  listings:    { label: 'Property listings',      hint: 'Browse homes with photos and prices',             tab: 'Homes',     icon: 'home',        kind: 'listings' },
  viewings:    { label: 'Book viewings',          hint: 'Schedule a property viewing',                     tab: 'Viewings',  icon: 'calendar',    kind: 'booking' },
  portfolio:   { label: 'Property dashboard',     hint: 'Occupancy, rent collected and units at a glance', tab: 'Overview',  icon: 'chart',       kind: 'dashboard' },
  tenants:     { label: 'Tenant portal',          hint: 'Leases, rent status and documents',               tab: 'Tenants',   icon: 'user',        kind: 'tenants' },
  maintenance: { label: 'Maintenance requests',   hint: 'Report issues and track repairs',                 tab: 'Repairs',   icon: 'refresh',     kind: 'request' },
  vendors:     { label: 'Vendor directory',       hint: 'Trusted contractors on call',                     tab: 'Vendors',   icon: 'layers',      kind: 'team' },
  rent:        { label: 'Rent collection',        hint: 'Rent due, paid and overdue in one place',         tab: 'Rent',      icon: 'card',        kind: 'payments' },
  accounts:    { label: 'Accounts & balance',     hint: 'Balances, cards and recent activity',             tab: 'Wallet',    icon: 'card',        kind: 'dashboard' },
  payments:    { label: 'Send & pay',             hint: 'Transfers and bill payments',                     tab: 'Pay',       icon: 'arrowRight',  kind: 'payments' },
  insights:    { label: 'Spending insights',      hint: 'Charts that explain where money goes',            tab: 'Insights',  icon: 'chart',       kind: 'insights' },
  loans:       { label: 'Loans & products',       hint: 'Compare products and apply',                      tab: 'Products',  icon: 'layers',      kind: 'services' },
  claims:      { label: 'Claims',                 hint: 'File a claim and track it',                       tab: 'Claims',    icon: 'shield',      kind: 'request' },
  quote:       { label: 'Quote requests',         hint: 'Customers describe the job and get a quote',      tab: 'Quote',     icon: 'chat',        kind: 'quote' },
  jobtrack:    { label: 'Job tracking',           hint: 'Know when the team is on the way',                tab: 'Jobs',      icon: 'pin',         kind: 'tracking' },
  rides:       { label: 'Book a ride',            hint: 'Pickup, drop-off and live driver tracking',       tab: 'Ride',      icon: 'pin',         kind: 'rides' },
  rentals:     { label: 'Car rental',             hint: 'Pick a car, dates and extras',                    tab: 'Cars',      icon: 'layers',      kind: 'listings' },
  trips:       { label: 'Trips & packages',       hint: 'Curated holidays with prices',                    tab: 'Trips',     icon: 'sparkles',    kind: 'listings' },
  rooms:       { label: 'Rooms & suites',         hint: 'Browse rooms and book your stay',                 tab: 'Rooms',     icon: 'bed',         kind: 'listings' },
  events:      { label: 'Events & tickets',       hint: 'Upcoming events with booking',                    tab: 'Events',    icon: 'ticket',      kind: 'events' },
  articles:    { label: 'News & insights',        hint: 'Articles, updates and stories',                   tab: 'News',      icon: 'layers',      kind: 'articles' },
  donate:      { label: 'Donations',              hint: 'Give once or monthly in a tap',                   tab: 'Donate',    icon: 'heart',       kind: 'donate' },
  volunteer:   { label: 'Volunteer sign-up',      hint: 'Join the team and pick a role',                   tab: 'Volunteer', icon: 'user',        kind: 'quote' },
  contact:     { label: 'Contact & directions',   hint: 'Call, message and find you',                      tab: 'Contact',   icon: 'pin',         kind: 'contact' },
};

// ---------- Categories ----------
// f = relevant features (first `rec` are pre-selected), items = {n name, p price, m meta, d description}
const it = (n, p, m, d) => ({ n, p, m, d });
const C = (o) => ({ rec: 4, labels: {}, ...o });

export const INDUSTRIES = {
  // FOOD
  restaurant: C({ label: 'Restaurant', emoji: '🍽️', arch: 'food', noun: 'restaurant', name: 'The Corner Table', color: '#ef4723', tagline: 'Seasonal plates, made fresh daily', cta: 'Order now',
    f: ['menu', 'reserve', 'delivery', 'deals', 'loyalty', 'reviews', 'catering', 'contact'],
    items: [it('Truffle Smash Burger', 14, 'Burgers', 'Double patty, truffle mayo, brioche'), it('Margherita Pizza', 12, 'Pizza', 'San Marzano, fior di latte, basil'), it('Grilled Salmon Bowl', 16, 'Bowls', 'Quinoa, greens, citrus dressing'), it('Chocolate Lava Cake', 7, 'Desserts', 'Molten centre, vanilla ice cream')] }),
  coffee: C({ label: 'Coffee Shop', emoji: '☕', arch: 'food', noun: 'coffee shop', name: 'Daybreak Coffee', color: '#6b4226', tagline: 'Order ahead, skip the queue', cta: 'Order ahead',
    f: ['menu', 'loyalty', 'deals', 'delivery', 'reviews', 'contact'],
    items: [it('Flat White', 3.4, 'Coffee', 'Double ristretto, silky milk'), it('Iced Oat Latte', 3.9, 'Cold drinks', 'Oat milk over ice'), it('Almond Croissant', 3.2, 'Bakery', 'Baked every morning'), it('House Beans 250g', 12, 'Beans', 'Colombia, notes of cocoa and cherry')] }),
  bakery: C({ label: 'Bakery', emoji: '🧁', arch: 'food', noun: 'bakery', name: 'Rise & Crumb', color: '#d9772b', tagline: 'Fresh from the oven every morning', cta: 'Pre-order',
    f: ['menu', 'catering', 'loyalty', 'deals', 'delivery', 'contact'], labels: { catering: 'Custom cake orders' },
    items: [it('Sourdough Loaf', 4.5, 'Bread', '48-hour ferment, crackly crust'), it('Cinnamon Bun', 3, 'Sweet', 'Cardamom sugar glaze'), it('Celebration Cake', 38, 'Cakes', 'Serves 12, order 48h ahead'), it('Butter Croissant', 2.8, 'Pastry', 'French butter, 27 layers')] }),
  grocery: C({ label: 'Grocery Store', emoji: '🛒', arch: 'food', noun: 'grocery store', name: 'Fresh Basket', color: '#16a34a', tagline: 'Groceries at your door in an hour', cta: 'Shop now',
    f: ['shop', 'tracking', 'deals', 'loyalty', 'contact'], labels: { shop: 'Online groceries' },
    items: [it('Organic Avocados', 3.5, 'Fruit & veg', 'Pack of 3, ripe and ready'), it('Fresh Whole Milk', 1.9, 'Dairy', '2 litres, local farm'), it('Free-range Eggs', 3.2, 'Dairy', 'Dozen, large'), it('Weekly Veg Box', 19, 'Boxes', 'Seasonal vegetables for 2')] }),

  // RETAIL
  ecommerce: C({ label: 'E-commerce', emoji: '🛍️', arch: 'retail', noun: 'online store', name: 'Nova Goods', color: '#111111', tagline: 'Everyday essentials, beautifully made', cta: 'Shop new in',
    f: ['shop', 'tracking', 'deals', 'loyalty', 'reviews', 'contact'],
    items: [it('Everyday Tote', 39, 'Bags', 'Organic canvas, inner pocket'), it('Ceramic Mug Set', 28, 'Home', 'Hand-glazed, set of 2'), it('Wireless Earbuds', 79, 'Tech', '30h battery, noise cancelling'), it('Scented Candle', 24, 'Home', '40-hour soy wax burn')] }),
  fashion: C({ label: 'Clothing & Fashion', emoji: '👗', arch: 'retail', noun: 'fashion brand', name: 'Maison Nord', color: '#1a1a1a', tagline: 'Discover your best clothes', cta: 'Shop the drop',
    f: ['shop', 'deals', 'tracking', 'loyalty', 'reviews', 'booking', 'contact'], labels: { booking: 'Personal styling' },
    items: [it('Knit Sweater', 69, 'Knitwear', 'Merino blend, relaxed fit'), it('Gradient Hoodie', 55, 'Hoodies', 'Heavyweight cotton'), it('Tailored Trousers', 79, 'Trousers', 'Wool blend, straight leg'), it('Leather Sneakers', 120, 'Shoes', 'Handmade in Portugal')] }),
  jewelry: C({ label: 'Jewelry Store', emoji: '💍', arch: 'retail', noun: 'jewelry store', name: 'Aurelia Jewels', color: '#8a6d3b', tagline: 'Timeless pieces, made to last', cta: 'Explore collection',
    f: ['shop', 'booking', 'deals', 'tracking', 'reviews', 'contact'], labels: { booking: 'Book a consultation' },
    items: [it('Solitaire Ring', 1450, 'Rings', '18k gold, 0.5ct diamond'), it('Pearl Drop Earrings', 220, 'Earrings', 'Freshwater pearls'), it('Gold Chain Necklace', 390, 'Necklaces', '14k gold, 45cm'), it('Tennis Bracelet', 980, 'Bracelets', 'Lab-grown diamonds')] }),
  furniture: C({ label: 'Furniture Store', emoji: '🛋️', arch: 'retail', noun: 'furniture store', name: 'Oak & Linen', color: '#7a5c3e', tagline: 'Furniture for slow living', cta: 'Shop rooms',
    f: ['shop', 'gallery', 'tracking', 'booking', 'deals', 'contact'], labels: { gallery: 'Room inspiration', booking: 'Design consultation' },
    items: [it('Linen Sofa', 1290, 'Living', '3-seater, washable covers'), it('Oak Dining Table', 890, 'Dining', 'Solid oak, seats 6'), it('Accent Armchair', 450, 'Living', 'Boucle, walnut legs'), it('Ceramic Table Lamp', 129, 'Lighting', 'Linen shade')] }),
  electronics: C({ label: 'Electronics Store', emoji: '💻', arch: 'retail', noun: 'electronics store', name: 'Voltix', color: '#2563eb', tagline: 'The latest tech, delivered tomorrow', cta: 'Shop deals',
    f: ['shop', 'tracking', 'deals', 'services', 'reviews', 'contact'], labels: { services: 'Repairs & support' },
    items: [it('Laptop Pro 14"', 1299, 'Laptops', 'M-series chip, 16GB'), it('Noise-cancelling Headphones', 249, 'Audio', '40h battery'), it('Smartwatch S2', 299, 'Wearables', 'Health tracking, GPS'), it('4K Action Camera', 349, 'Cameras', 'Waterproof to 10m')] }),

  // HEALTH
  healthcare: C({ label: 'Healthcare', emoji: '🩺', arch: 'health', noun: 'healthcare practice', name: 'CarePoint Health', color: '#4f6fe8', tagline: 'Your health, one tap away', cta: 'Book a check-up',
    f: ['booking', 'doctors', 'consult', 'records', 'refill', 'emergency', 'contact'],
    items: [it('General Check-up', 60, '30 min', 'Full health assessment'), it('Blood Test Panel', 45, '15 min', 'Results in 24 hours'), it('Video GP Consultation', 35, '15 min', 'See a doctor from home'), it('Vaccinations', 25, '10 min', 'Travel and seasonal')] }),
  dental: C({ label: 'Dental Clinic', emoji: '🦷', arch: 'health', noun: 'dental clinic', name: 'Bright Smile Dental', color: '#0ea5b7', tagline: 'Healthy smiles for the whole family', cta: 'Book a check-up',
    f: ['booking', 'services', 'doctors', 'reviews', 'emergency', 'contact'], labels: { doctors: 'Our dentists', emergency: 'Emergency dental' },
    items: [it('Check-up & Clean', 65, '45 min', 'Exam, scale and polish'), it('Teeth Whitening', 249, '60 min', 'In-chair professional whitening'), it('Invisalign Consultation', 0, '30 min', 'Free 3D scan and plan'), it('Emergency Appointment', 95, '30 min', 'Same-day pain relief')] }),
  pharmacy: C({ label: 'Pharmacy', emoji: '💊', arch: 'health', noun: 'pharmacy', name: 'GreenCross Pharmacy', color: '#10b981', tagline: 'Refills and advice, without the queue', cta: 'Request a refill',
    f: ['refill', 'shop', 'consult', 'tracking', 'deals', 'contact'], labels: { consult: 'Ask a pharmacist', shop: 'Health shop' },
    items: [it('Vitamin D3 1000IU', 8, 'Vitamins', '90 tablets'), it('Allergy Relief', 6.5, 'Allergy', 'Non-drowsy, 30 tablets'), it('Digital Thermometer', 14, 'Devices', 'Reads in 10 seconds'), it('Skin Repair Cream', 11, 'Skincare', 'Fragrance-free')] }),
  hospital: C({ label: 'Hospital', emoji: '🏥', arch: 'health', noun: 'hospital', name: 'Riverside General', color: '#2563eb', tagline: 'Expert care, close to home', cta: 'Book an appointment',
    f: ['booking', 'doctors', 'emergency', 'records', 'consult', 'services', 'contact'], labels: { services: 'Departments' },
    items: [it('Cardiology', 120, 'Department', 'Heart and vascular care'), it('Paediatrics', 90, 'Department', 'Care for children'), it('Orthopaedics', 110, 'Department', 'Bones, joints and sports injuries'), it('Diagnostic Imaging', 150, 'Department', 'MRI, CT and X-ray')] }),

  // PETS
  vet: C({ label: 'Veterinary Clinic', emoji: '🐕', arch: 'pets', noun: 'veterinary clinic', name: 'Paws & Claws Vets', color: '#f4891f', tagline: 'Gentle care for every pet', cta: 'Book a visit',
    f: ['booking', 'services', 'team', 'records', 'emergency', 'shop', 'contact'], labels: { team: 'Our vets', records: 'Pet health records', emergency: 'Emergency vet' },
    items: [it('Annual Check-up', 55, '30 min', 'Nose-to-tail health check'), it('Vaccinations', 40, '15 min', 'Core and booster jabs'), it('Dental Cleaning', 180, '2 hrs', 'Under light sedation'), it('Microchipping', 25, '10 min', 'Quick and painless')] }),
  petshop: C({ label: 'Pet Shop', emoji: '🐾', arch: 'pets', noun: 'pet shop', name: 'Wagly Pet Co.', color: '#f4891f', tagline: 'Better food, happier tails', cta: 'Shop now',
    f: ['shop', 'booking', 'services', 'loyalty', 'tracking', 'contact'], labels: { booking: 'Grooming appointments' },
    items: [it('Chicken & Rice Dog Food', 34.99, 'Food', '2.5kg, grain-free'), it('Cat Scratch Tower', 59, 'Toys', '4 levels, sisal posts'), it('Calming Pet Bed', 45, 'Beds', 'Washable plush'), it('Full Groom', 45, 'Grooming', 'Bath, cut and nails')] }),

  // BEAUTY
  salon: C({ label: 'Beauty Salon', emoji: '💇', arch: 'beauty', noun: 'beauty salon', name: 'Studio Luxe', color: '#b0736a', tagline: 'Look good, feel better', cta: 'Book an appointment',
    f: ['booking', 'services', 'team', 'gallery', 'loyalty', 'shop', 'contact'], labels: { team: 'Our stylists', gallery: 'Lookbook', shop: 'Shop products' },
    items: [it('Cut & Blow-dry', 45, '60 min', 'Wash, cut and style'), it('Balayage', 140, '3 hrs', 'Hand-painted highlights'), it('Gel Manicure', 30, '45 min', 'Long-lasting shine'), it('Lash Lift', 55, '50 min', 'Lift and tint')] }),
  spa: C({ label: 'Spa & Wellness', emoji: '💆', arch: 'beauty', noun: 'spa', name: 'Serenity Spa', color: '#5e8c7a', tagline: 'Time for you', cta: 'Book a treatment',
    f: ['booking', 'services', 'plans', 'loyalty', 'deals', 'gallery', 'contact'], labels: { plans: 'Spa memberships' },
    items: [it('Swedish Massage', 75, '60 min', 'Relaxing full body'), it('Signature Facial', 70, '60 min', 'Glow-boosting treatment'), it('Hot Stone Therapy', 90, '75 min', 'Deep muscle relief'), it('Couples Retreat', 199, '2 hrs', 'Massage, sauna and tea')] }),

  // FITNESS
  gym: C({ label: 'Gym & Fitness', emoji: '💪', arch: 'fitness', noun: 'gym', name: 'Iron & Oak Fitness', color: '#c6f432', tagline: 'Meet your coach, start your journey', cta: 'Book a class',
    f: ['classes', 'booking', 'plans', 'workouts', 'progress', 'team', 'shop', 'contact'], labels: { booking: 'Book a session', team: 'Our coaches', shop: 'Supplements' },
    items: [it('HIIT Blast', 0, '45 min', 'Mon & Wed · 7:00 AM'), it('Strength Club', 0, '60 min', 'Tue & Thu · 6:30 PM'), it('Spin Class', 0, '45 min', 'Fri · 12:15 PM'), it('Monthly Membership', 49, 'per month', 'Unlimited gym and classes')] }),
  sports: C({ label: 'Sports Academy', emoji: '🏅', arch: 'fitness', noun: 'sports academy', name: 'ProStrike Academy', color: '#22d3ee', tagline: 'Train like a pro', cta: 'Book training',
    f: ['booking', 'classes', 'plans', 'team', 'events', 'workouts', 'progress', 'contact'], labels: { booking: 'Book a session', classes: 'Training sessions', team: 'Our coaches', events: 'Matches & tournaments' },
    items: [it('Junior Football', 0, '90 min', 'Sat · 10:00 AM · Ages 8-12'), it('Elite Skills', 0, '60 min', 'Wed · 6:00 PM'), it('Goalkeeper Clinic', 0, '60 min', 'Sun · 9:00 AM'), it('Season Pass', 120, 'per term', 'Weekly sessions + kit')] }),

  // EDUCATION
  school: C({ label: 'School', emoji: '🏫', arch: 'education', noun: 'school', name: 'Brookfield Academy', color: '#7c5cf6', tagline: 'Everything parents need, in one app', cta: 'See today',
    f: ['notices', 'timetable', 'progress', 'fees', 'events', 'admissions', 'contact'], labels: { progress: 'Grades & reports' },
    items: [it('Mathematics', 0, 'Year 8', 'Mr. Adams · Room 12'), it('Science Lab', 0, 'Year 8', 'Ms. Patel · Lab 2'), it('English Literature', 0, 'Year 8', 'Mrs. Clarke · Room 5'), it('Term Fees', 1450, 'Spring term', 'Due 15 Jan')] }),
  college: C({ label: 'College & University', emoji: '🎓', arch: 'education', noun: 'college', name: 'Northgate University', color: '#5b6cf0', tagline: 'Your campus in your pocket', cta: 'Explore courses',
    f: ['courses', 'timetable', 'progress', 'admissions', 'events', 'notices', 'fees', 'contact'], labels: { events: 'Campus events' },
    items: [it('UX/UI Design', 0, '12 weeks', 'Design thinking and prototyping'), it('Data Analytics', 0, '10 weeks', 'Python, SQL and dashboards'), it('Business Management', 0, '1 year', 'Strategy, finance and leadership'), it('Computer Science BSc', 9250, 'per year', '3-year degree')] }),
  onlinelearning: C({ label: 'Online Learning', emoji: '💻', arch: 'education', noun: 'online learning platform', name: 'SkillPath', color: '#f59e0b', tagline: 'Learn anything, anywhere', cta: 'Start learning',
    f: ['courses', 'progress', 'plans', 'events', 'reviews', 'contact'], labels: { events: 'Live classes' },
    items: [it('Design Management from Scratch', 49, '24 lessons', 'Beginner · 6h 30m'), it('Video Editing Masterclass', 39, '18 lessons', 'Intermediate · 4h'), it('Intro to Python', 29, '30 lessons', 'Beginner · 8h'), it('Pro Plan', 15, 'per month', 'Unlimited courses')] }),
  coaching: C({ label: 'Coaching & Consulting', emoji: '🧭', arch: 'education', noun: 'coaching business', name: 'Clarity Coaching', color: '#0f766e', tagline: 'Clear goals, real progress', cta: 'Book a session',
    f: ['booking', 'services', 'courses', 'articles', 'reviews', 'contact'], labels: { courses: 'Programs', articles: 'Resources' },
    items: [it('Discovery Call', 0, '30 min', 'Free introductory session'), it('1:1 Coaching Session', 120, '60 min', 'Focused, goal-based coaching'), it('12-Week Program', 1200, '12 weeks', 'Weekly sessions + workbook'), it('Team Workshop', 900, 'half day', 'For leadership teams')] }),

  // PROPERTY
  realestate: C({ label: 'Real Estate', emoji: '🏠', arch: 'property', noun: 'estate agency', name: 'Keystone Homes', color: '#ea7a3b', tagline: 'Find a place that feels like home', cta: 'Browse homes',
    f: ['listings', 'viewings', 'quote', 'team', 'articles', 'contact'], labels: { quote: 'Free valuation', team: 'Our agents', articles: 'Market insights' },
    items: [it('Sunset Villa', 685000, '4 bed · 3 bath', '12 Green Lane, Hillside'), it('Willow House', 485000, '3 bed · 2 bath', '8 Willow Lane, Riverside'), it('Cedar Apartment', 320000, '2 bed · 1 bath', 'Cedar Court, City Centre'), it('Oak Terrace', 615000, '4 bed · 3 bath', '27 Oak Terrace, Northgate')] }),
  propertymgmt: C({ label: 'Property Management', emoji: '🏢', arch: 'property', noun: 'property management company', name: 'Keystone Property Co.', color: '#ea7a3b', tagline: 'Simplify property management in one app', cta: 'View overview',
    f: ['portfolio', 'tenants', 'maintenance', 'rent', 'vendors', 'listings', 'contact'], rec: 5, labels: { listings: 'Available units' },
    items: [it('123 Maple Avenue', 4200, '12 units', '11 occupied · 1 vacant'), it('Harbor Lofts', 6800, '20 units', '19 occupied · 1 vacant'), it('Unit A-2', 1450, '2 bed · Vacant', 'Available from 1 Feb'), it('Greenway Court', 3100, '8 units', 'Fully occupied')] }),

  // FINANCE
  finance: C({ label: 'Financial Services', emoji: '💳', arch: 'finance', noun: 'financial services firm', name: 'Northstar Finance', color: '#0b3b8c', tagline: 'Modern tools for modern finance', cta: 'Open account',
    f: ['accounts', 'payments', 'insights', 'loans', 'team', 'contact'], labels: { team: 'Your advisors' },
    items: [it('Personal Loan', 0, 'from 6.9% APR', 'Up to $25,000'), it('Savings Account', 0, '4.1% AER', 'Easy access, no fees'), it('Credit Card', 0, '0% for 12 months', 'Cashback on every purchase'), it('Investment ISA', 0, 'from $25/mo', 'Managed portfolios')] }),
  insurance: C({ label: 'Insurance', emoji: '🛡️', arch: 'finance', noun: 'insurance agency', name: 'Shieldline Insurance', color: '#1e40af', tagline: 'Cover that has your back', cta: 'Get a quote',
    f: ['quote', 'claims', 'services', 'payments', 'team', 'contact'], labels: { services: 'Policies', payments: 'Pay premium', team: 'Your agents' },
    items: [it('Car Insurance', 39, 'per month', 'Comprehensive cover'), it('Home Insurance', 18, 'per month', 'Buildings and contents'), it('Life Insurance', 22, 'per month', 'Protect your family'), it('Travel Insurance', 9, 'per trip', 'Worldwide cover')] }),

  // TRAVEL & TRANSPORT
  travel: C({ label: 'Travel Agency', emoji: '✈️', arch: 'travel', noun: 'travel agency', name: 'Wanderly Travel', color: '#0e9f9a', tagline: 'Holidays you will talk about for years', cta: 'Find a trip',
    f: ['trips', 'booking', 'deals', 'reviews', 'loyalty', 'contact'], labels: { booking: 'Plan with an expert' },
    items: [it('Bali Escape', 1290, '7 nights', 'Villas, temples and beaches'), it('Santorini Sunsets', 1590, '5 nights', 'Cliffside hotel, sailing trip'), it('Swiss Alps Rail', 1890, '6 nights', 'Scenic trains and lakes'), it('Dubai City Break', 890, '4 nights', 'Desert safari included')] }),
  hotel: C({ label: 'Hotel & Resort', emoji: '🏨', arch: 'travel', noun: 'hotel', name: 'Azure Bay Resort', color: '#0e7490', tagline: 'Slow mornings by the sea', cta: 'Book your stay',
    f: ['rooms', 'booking', 'services', 'deals', 'loyalty', 'reviews', 'contact'], labels: { services: 'Spa & dining', booking: 'Book a table or treatment' },
    items: [it('Ocean View Suite', 320, 'per night', 'King bed, balcony, 2 guests'), it('Garden Villa', 450, 'per night', 'Private pool, 4 guests'), it('Deluxe Room', 210, 'per night', 'Queen bed, city view'), it('Family Room', 280, 'per night', '2 bedrooms, 5 guests')] }),
  carrental: C({ label: 'Car Rental', emoji: '🚗', arch: 'travel', noun: 'car rental company', name: 'DriveEasy Rentals', color: '#f97316', tagline: 'The right car, ready when you land', cta: 'Find a car',
    f: ['rentals', 'booking', 'deals', 'reviews', 'contact'], labels: { booking: 'Airport pickup' },
    items: [it('Compact Hatchback', 39, 'per day', '5 seats · Automatic'), it('SUV Explorer', 69, 'per day', '7 seats · 4x4'), it('Tesla Model 3', 89, 'per day', 'Electric · 500km range'), it('Convertible', 99, 'per day', '4 seats · Soft top')] }),
  taxi: C({ label: 'Taxi & Transportation', emoji: '🚕', arch: 'travel', noun: 'taxi company', name: 'CityRide Cabs', color: '#facc15', tagline: 'Your ride, minutes away', cta: 'Book a ride',
    f: ['rides', 'tracking', 'deals', 'loyalty', 'contact'], labels: { tracking: 'Track my driver' },
    items: [it('Standard', 12, '4 seats', 'Everyday rides'), it('Executive', 22, '4 seats', 'Premium sedans'), it('XL Van', 18, '7 seats', 'Groups and luggage'), it('Airport Transfer', 45, 'fixed fare', 'Meet & greet')] }),
  logistics: C({ label: 'Logistics & Courier', emoji: '📦', arch: 'travel', noun: 'courier company', name: 'SwiftShip Logistics', color: '#4f46e5', tagline: 'Send it today, track it live', cta: 'Get a quote',
    f: ['quote', 'tracking', 'services', 'booking', 'contact'], labels: { tracking: 'Track a parcel', booking: 'Schedule a pickup' },
    items: [it('Same-day Courier', 25, 'within city', 'Delivered in 4 hours'), it('Next-day Parcel', 9, 'nationwide', 'Up to 20kg'), it('International Express', 49, '2-4 days', 'Customs handled'), it('Freight Pallet', 120, 'per pallet', 'Business shipments')] }),

  // SERVICES & TRADES
  automotive: C({ label: 'Automotive', emoji: '🔩', arch: 'services', noun: 'auto repair shop', name: 'Precision Auto Care', color: '#dc2626', tagline: 'Honest repairs, done right', cta: 'Book a service',
    f: ['booking', 'services', 'quote', 'jobtrack', 'shop', 'contact'], labels: { jobtrack: 'Repair status', shop: 'Parts & accessories' },
    items: [it('Full Service', 189, '3 hrs', 'Oil, filters and 50-point check'), it('MOT Test', 55, '1 hr', 'While-you-wait'), it('Brake Replacement', 220, '2 hrs', 'Pads and discs'), it('Tyre Fitting', 25, '30 min', 'Per tyre, balancing included')] }),
  carwash: C({ label: 'Car Wash', emoji: '🚿', arch: 'services', noun: 'car wash', name: 'SparkleGo Car Wash', color: '#0ea5e9', tagline: 'We come to you', cta: 'Book a wash',
    f: ['booking', 'services', 'plans', 'loyalty', 'jobtrack', 'contact'], labels: { plans: 'Wash memberships' },
    items: [it('Express Wash', 15, '30 min', 'Exterior wash and dry'), it('Full Valet', 45, '90 min', 'Inside and out'), it('Ceramic Coating', 199, '4 hrs', '12-month protection'), it('Interior Detail', 60, '2 hrs', 'Deep clean and shampoo')] }),
  cleaning: C({ label: 'Cleaning Services', emoji: '🧽', arch: 'services', noun: 'cleaning company', name: 'Fresh Start Cleaning', color: '#14b8a6', tagline: 'Spotless homes, happy weekends', cta: 'Book a clean',
    f: ['booking', 'services', 'quote', 'plans', 'jobtrack', 'reviews', 'contact'], labels: { plans: 'Regular cleaning plans' },
    items: [it('Regular Clean', 22, 'per hour', 'Weekly or fortnightly'), it('Deep Clean', 180, '1 day', 'Top to bottom'), it('End of Tenancy', 240, '1 day', 'Deposit-back guarantee'), it('Office Cleaning', 0, 'Quote', 'Daily or weekly')] }),
  plumbing: C({ label: 'Plumbing Services', emoji: '🔧', arch: 'services', noun: 'plumbing business', name: 'FlowRight Plumbing', color: '#0b73b9', tagline: 'Fast, fixed-price plumbing', cta: 'Get a quote',
    f: ['quote', 'booking', 'emergency', 'services', 'jobtrack', 'reviews', 'contact'], labels: { emergency: '24/7 emergency call-out' },
    items: [it('Leak Repair', 89, '1 hr', 'Find and fix leaks fast'), it('Boiler Service', 79, '1 hr', 'Annual safety check'), it('Blocked Drain', 99, '1 hr', 'Jetting and clearance'), it('Bathroom Fitting', 0, 'Quote', 'Full design and install')] }),
  electrical: C({ label: 'Electrical Services', emoji: '⚡', arch: 'services', noun: 'electrical contractor', name: 'BrightSpark Electrical', color: '#eab308', tagline: 'Safe, certified electricians', cta: 'Book an electrician',
    f: ['quote', 'booking', 'emergency', 'services', 'jobtrack', 'reviews', 'contact'], labels: { emergency: 'Emergency electrician' },
    items: [it('Fault Finding', 85, '1 hr', 'Trace and fix faults'), it('EV Charger Install', 699, '1 day', 'Fully certified'), it('Rewiring', 0, 'Quote', 'Full or partial'), it('Safety Inspection', 120, '2 hrs', 'Certificate included')] }),
  hvac: C({ label: 'HVAC Services', emoji: '❄️', arch: 'services', noun: 'HVAC company', name: 'AirFlow HVAC', color: '#0891b2', tagline: 'Comfort all year round', cta: 'Book a service',
    f: ['booking', 'services', 'plans', 'emergency', 'quote', 'jobtrack', 'contact'], labels: { plans: 'Maintenance plans' },
    items: [it('AC Service', 99, '1 hr', 'Clean, test and re-gas'), it('Furnace Tune-up', 89, '1 hr', 'Before winter hits'), it('New AC Install', 0, 'Quote', 'Free home survey'), it('Duct Cleaning', 249, '3 hrs', 'Breathe cleaner air')] }),
  landscaping: C({ label: 'Landscaping', emoji: '🌿', arch: 'services', noun: 'landscaping company', name: 'GreenScape Gardens', color: '#16a34a', tagline: 'Gardens you will love coming home to', cta: 'Get a quote',
    f: ['quote', 'services', 'gallery', 'plans', 'booking', 'contact'], labels: { plans: 'Garden care plans', gallery: 'Our gardens' },
    items: [it('Lawn Care', 45, 'per visit', 'Mow, edge and feed'), it('Garden Design', 0, 'Quote', '3D plans and planting'), it('Patio Installation', 0, 'Quote', 'Stone and porcelain'), it('Hedge Trimming', 60, '2 hrs', 'Shape and tidy')] }),
  roofing: C({ label: 'Roofing Services', emoji: '🏚️', arch: 'services', noun: 'roofing company', name: 'Ridge & Rafter Roofing', color: '#b45309', tagline: 'Built to weather anything', cta: 'Get a free quote',
    f: ['quote', 'services', 'gallery', 'emergency', 'jobtrack', 'contact'], labels: { gallery: 'Completed roofs', emergency: 'Storm damage repair' },
    items: [it('Roof Repair', 0, 'Quote', 'Slipped tiles, leaks, flashing'), it('Full Replacement', 0, 'Quote', 'Pitched and flat roofs'), it('Gutter Cleaning', 75, '2 hrs', 'Clear and check'), it('Roof Inspection', 99, '1 hr', 'Photo report included')] }),
  construction: C({ label: 'Construction', emoji: '🏗️', arch: 'services', noun: 'construction company', name: 'Summit Build Co.', color: '#f59e0b', tagline: 'From plans to keys', cta: 'Start a project',
    f: ['quote', 'gallery', 'services', 'jobtrack', 'team', 'contact'], labels: { gallery: 'Projects', jobtrack: 'Project progress' },
    items: [it('House Extension', 0, 'Quote', 'Design and build'), it('Loft Conversion', 0, 'Quote', 'Add a bedroom and bath'), it('New Build Homes', 0, 'Quote', 'Turnkey projects'), it('Commercial Fit-out', 0, 'Quote', 'Offices and retail')] }),

  // PROFESSIONAL & CREATIVE
  law: C({ label: 'Law Firm', emoji: '⚖️', arch: 'professional', noun: 'law firm', name: 'Hartwell & Co. Solicitors', color: '#1f2937', tagline: 'Clear legal advice you can trust', cta: 'Book a consultation',
    f: ['booking', 'services', 'team', 'quote', 'articles', 'contact'], labels: { services: 'Practice areas', team: 'Our lawyers', quote: 'Case enquiry', articles: 'Legal guides' },
    items: [it('Family Law', 0, 'Practice area', 'Divorce, custody and mediation'), it('Property Law', 0, 'Practice area', 'Conveyancing and leases'), it('Business Law', 0, 'Practice area', 'Contracts and disputes'), it('Initial Consultation', 150, '45 min', 'In person or video')] }),
  interior: C({ label: 'Interior Design', emoji: '🛋️', arch: 'professional', noun: 'interior design studio', name: 'Atelier Maison', color: '#8b6f47', tagline: 'Spaces that feel like you', cta: 'Book a design call',
    f: ['gallery', 'booking', 'services', 'quote', 'team', 'contact'], labels: { gallery: 'Our projects', booking: 'Design consultation' },
    items: [it('Full Home Design', 0, 'Quote', 'Concept to installation'), it('Single Room Makeover', 1200, 'per room', 'Moodboard, plan and sourcing'), it('Colour Consultation', 150, '90 min', 'Palette for your home'), it('Commercial Interiors', 0, 'Quote', 'Offices, cafés and retail')] }),
  photography: C({ label: 'Photography', emoji: '📸', arch: 'professional', noun: 'photography studio', name: 'Golden Hour Studio', color: '#111827', tagline: 'Your moments, beautifully told', cta: 'Check my date',
    f: ['gallery', 'booking', 'services', 'quote', 'reviews', 'contact'], labels: { services: 'Packages' },
    items: [it('Portrait Session', 180, '1 hr', '20 edited images'), it('Wedding Classic', 1650, '8 hrs', 'Prep to first dance'), it('Brand Shoot', 450, 'half day', 'Product and lifestyle'), it('Family Session', 220, '90 min', 'Outdoor or studio')] }),
  events: C({ label: 'Event Management', emoji: '🎉', arch: 'professional', noun: 'event company', name: 'Spotlight Events', color: '#7c3aed', tagline: 'Events people remember', cta: 'Plan my event',
    f: ['events', 'quote', 'gallery', 'services', 'booking', 'contact'], labels: { events: 'Upcoming events', booking: 'Planning call' },
    items: [it('Summer Lights Festival', 35, 'Sat 12 Jul', 'Riverside Park · 4 PM'), it('Corporate Gala', 0, 'Quote', 'Venues, catering and AV'), it('Product Launch', 0, 'Quote', 'Staging and production'), it('Rooftop Comedy Night', 18, 'Fri 18 Jul', 'The Loft · 8 PM')] }),
  wedding: C({ label: 'Wedding Planning', emoji: '💐', arch: 'professional', noun: 'wedding planning business', name: 'Ever After Weddings', color: '#be6f86', tagline: 'Your day, perfectly planned', cta: 'Check availability',
    f: ['services', 'gallery', 'quote', 'booking', 'team', 'reviews', 'contact'], labels: { services: 'Packages', gallery: 'Real weddings', team: 'Your planners' },
    items: [it('Full Planning', 4500, 'package', 'From engagement to I do'), it('Day-of Coordination', 1200, 'package', 'We run the day'), it('Destination Wedding', 0, 'Quote', 'Venues worldwide'), it('Styling & Florals', 0, 'Quote', 'Design your look')] }),
  entertainment: C({ label: 'Entertainment', emoji: '🎬', arch: 'professional', noun: 'entertainment venue', name: 'Neon Nights', color: '#db2777', tagline: 'Tonight is sorted', cta: 'Get tickets',
    f: ['events', 'gallery', 'plans', 'deals', 'articles', 'contact'], labels: { plans: 'VIP memberships', articles: "What's on" },
    items: [it('Live Jazz Night', 25, 'Fri 8 PM', 'Main stage'), it('Movie Marathon', 15, 'Sat 6 PM', 'Classic double bill'), it('Stand-up Showcase', 20, 'Thu 9 PM', '5 rising comedians'), it('VIP Pass', 49, 'per month', 'Free entry + lounge')] }),
  news: C({ label: 'News & Media', emoji: '📰', arch: 'professional', noun: 'media company', name: 'The Daily Current', color: '#b91c1c', tagline: 'News that matters, in minutes', cta: 'Read today',
    f: ['articles', 'plans', 'events', 'gallery', 'contact'], labels: { plans: 'Subscriptions', gallery: 'Videos', events: 'Live events' },
    items: [it('City council approves new transit plan', 0, 'Local · 4 min read', 'What changes for commuters'), it('Markets rally as inflation cools', 0, 'Business · 3 min read', 'Analysts react'), it('Inside the new wave of local startups', 0, 'Tech · 6 min read', 'Founders share their stories'), it('Digital Subscription', 5, 'per month', 'Unlimited articles')] }),
  nonprofit: C({ label: 'Nonprofit & Charity', emoji: '🤝', arch: 'professional', noun: 'charity', name: 'Hope Bridge Foundation', color: '#e11d48', tagline: 'Small gifts, big change', cta: 'Donate now',
    f: ['donate', 'events', 'volunteer', 'articles', 'gallery', 'contact'], labels: { articles: 'Impact stories', events: 'Fundraisers' },
    items: [it('Feed a Family', 25, 'one-off', 'A week of meals'), it('Clean Water Well', 500, 'one-off', 'Water for a village'), it('Monthly Hero', 10, 'per month', 'Ongoing support'), it('Charity Fun Run', 15, 'Sun 20 Jul', 'City Park · 9 AM')] }),
  marketing: C({ label: 'Digital Marketing Agency', emoji: '📈', arch: 'professional', noun: 'marketing agency', name: 'Pulse Digital', color: '#2563eb', tagline: 'Growth you can measure', cta: 'Book a strategy call',
    f: ['services', 'gallery', 'quote', 'booking', 'team', 'articles', 'contact'], labels: { gallery: 'Case studies', booking: 'Strategy call', articles: 'Insights' },
    items: [it('SEO & Content', 1200, 'per month', 'Rank and convert'), it('Paid Social', 900, 'per month', 'Meta and TikTok ads'), it('Brand Identity', 3500, 'project', 'Logo, voice and guidelines'), it('Website Design', 0, 'Quote', 'Fast, beautiful sites')] }),

  // FALLBACK
  other: C({ label: 'Something else', emoji: '💡', arch: 'professional', noun: 'business', name: '', color: '#0b73b9', tagline: 'Everything you need, in one app', cta: 'Get started', hidden: true,
    f: ['services', 'booking', 'gallery', 'quote', 'reviews', 'contact'],
    items: [it('Consultation', 0, '30 min', 'Tell us what you need'), it('Standard Service', 60, '60 min', 'Our most popular option'), it('Premium Service', 120, '90 min', 'The full experience'), it('Custom Project', 0, 'Quote', 'Built around you')] }),
};

// Groups for the picker in /build (order matters).
export const GROUPS = [
  ['Food & drink', ['restaurant', 'coffee', 'bakery', 'grocery']],
  ['Shopping', ['ecommerce', 'fashion', 'jewelry', 'furniture', 'electronics']],
  ['Health', ['healthcare', 'dental', 'pharmacy', 'hospital']],
  ['Pets', ['vet', 'petshop']],
  ['Beauty & wellness', ['salon', 'spa']],
  ['Fitness & sport', ['gym', 'sports']],
  ['Education', ['school', 'college', 'onlinelearning', 'coaching']],
  ['Property', ['realestate', 'propertymgmt']],
  ['Finance', ['finance', 'insurance']],
  ['Travel & transport', ['travel', 'hotel', 'carrental', 'taxi', 'logistics']],
  ['Home & trade services', ['cleaning', 'plumbing', 'electrical', 'hvac', 'landscaping', 'roofing', 'construction', 'automotive', 'carwash']],
  ['Professional & creative', ['law', 'marketing', 'interior', 'photography', 'events', 'wedding', 'entertainment', 'news', 'nonprofit']],
];
export const POPULAR = ['restaurant', 'salon', 'gym', 'sports', 'dental', 'realestate', 'ecommerce', 'cleaning', 'college'];

// Old keys from earlier app links → new keys (keeps old links working).
const ALIASES = { estate: 'realestate', driving: 'coaching', store: 'ecommerce', fitness: 'gym', yoga: 'gym', pilates: 'gym', barre: 'gym', tutoring: 'onlinelearning', pets: 'petshop' };
export const resolveIndustry = key => Object.hasOwn(INDUSTRIES, key) ? key : ALIASES[key] || 'other';

export const featureLabel = (industry, key) => INDUSTRIES[industry]?.labels?.[key] || FEATURES[key]?.label || key;
export const recommended = industry => INDUSTRIES[industry].f.slice(0, INDUSTRIES[industry].rec);
export const img = (industry, n) => `/media/c/${industry}-${n}.jpg`;
export const itemImg = (industry, i) => img(industry, i < 3 ? i + 2 : 1);

function singleSportProfile(cfg) {
  if (cfg.i !== 'sports') return null;
  const detail = (cfg.detail || []).join(' ').toLowerCase();
  const padel = /padel|paddle tennis|\bpaddle\b|\bpedal\b/.test(detail);
  const pickleball = /pickleball/.test(detail);
  const squash = /\bsquash\b/.test(detail);
  const badminton = /badminton/.test(detail);
  const kickboxing = /kickboxing/.test(detail);
  const boxing = /\bbox(ing)?\b/.test(detail) || kickboxing;
  const martialArts = /martial arts|karate|taekwondo|judo|\bmma\b/.test(detail);
  const basketball = /basketball/.test(detail);
  const tennis = /tennis/.test(detail);
  const cricket = /cricket/.test(detail);
  const swimming = /swimming|swim lessons?/.test(detail);
  const volleyball = /volleyball/.test(detail);
  const rugby = /\brugby\b/.test(detail);
  const baseball = /baseball/.test(detail);
  const golf = /\bgolf\b/.test(detail);
  const athletics = /athletics|track and field/.test(detail);
  if (!padel && !pickleball && !squash && !badminton && !boxing && !martialArts && !basketball && !tennis && !cricket && !swimming && !volleyball && !rugby && !baseball && !golf && !athletics) return null;

  const combat = boxing || martialArts;
  const courtBooking = padel || pickleball || squash || badminton || tennis;
  const label = padel ? 'Padel' : pickleball ? 'Pickleball' : squash ? 'Squash' : badminton ? 'Badminton'
    : combat ? kickboxing && martialArts ? 'Kickboxing & Martial Arts' : kickboxing ? 'Kickboxing' : boxing && martialArts ? 'Boxing & Martial Arts' : boxing ? 'Boxing' : 'Martial Arts'
      : basketball ? 'Basketball' : tennis ? 'Tennis' : cricket ? 'Cricket' : swimming ? 'Swimming'
        : volleyball ? 'Volleyball' : rugby ? 'Rugby' : baseball ? 'Baseball' : golf ? 'Golf' : 'Athletics';
  const items = padel
    ? [it('Padel Court 1 · 60 min', 36, '60 min', 'Book for up to 4 players · panoramic court'), it('Padel Court 2 · 60 min', 36, '60 min', 'Book for up to 4 players · covered court'), it('Padel Court 1 · 90 min', 48, '90 min', 'Extended court session for up to 4 players'), it('Beginner Padel Coaching', 25, '60 min', 'Small-group coaching with a club coach'), it('Padel Open Play', 12, '90 min', 'Join a friendly club-hosted game')]
    : pickleball
      ? [it('Pickleball Court 1 · 60 min', 24, '60 min', 'Court booking · paddles available'), it('Pickleball Court 2 · 60 min', 24, '60 min', 'Court booking · paddles available'), it('Beginner Pickleball', 18, '60 min', 'Rules, serving and rally skills'), it('Open Play Session', 12, '90 min', 'Join a friendly round-robin')]
      : squash
        ? [it('Squash Court 1 · 45 min', 22, '45 min', 'Court booking · bring your racket'), it('Squash Court 2 · 45 min', 22, '45 min', 'Court booking · bring your racket'), it('Squash Coaching', 25, '60 min', 'Individual or small-group lesson'), it('Club Ladder Night', 12, '90 min', 'Competitive games for all levels')]
        : badminton
          ? [it('Badminton Court 1 · 60 min', 20, '60 min', 'Court booking · up to 4 players'), it('Badminton Court 2 · 60 min', 20, '60 min', 'Court booking · up to 4 players'), it('Badminton Coaching', 22, '60 min', 'Footwork, serves and rally technique'), it('Club Doubles Night', 12, '90 min', 'Rotating doubles games')]
          : combat
            ? [
      it(kickboxing ? 'Kickboxing Fundamentals' : boxing ? 'Boxing Fundamentals' : 'Martial Arts Basics', 0, '60 min', 'Technique, footwork and controlled drills'),
      it(kickboxing ? 'Kickboxing Conditioning' : boxing ? 'Footwork & Conditioning' : 'Striking & Defence', 0, '45 min', 'Build balance, speed and control'),
      it('Youth Skills Class', 0, '60 min', 'Small groups · coached session'),
      it('Monthly Training Pass', 89, 'per month', 'Weekly classes and progress reviews'),
    ]
            : tennis
              ? [it('Tennis Court 1 · 60 min', 28, '60 min', 'Court booking · hard court'), it('Tennis Court 2 · 60 min', 28, '60 min', 'Court booking · all-weather court'), it('Serve & Rally Coaching', 25, '60 min', 'Technique and consistent rallies'), it('Junior Tennis', 18, '60 min', 'Court skills · ages 8-14')]
              : basketball
                ? [it('Ball Handling & Shooting', 0, '60 min', 'Dribbling, passing and shot mechanics'), it('Junior Basketball', 0, '60 min', 'Skills and team play · ages 8-14'), it('Game Day Clinic', 0, '90 min', 'Small-sided games with coach feedback'), it('Season Pass', 120, 'per term', 'Weekly training sessions')]
                : cricket
                  ? [it('Batting & Bowling', 0, '75 min', 'Net practice with coach feedback'), it('Junior Cricket', 0, '60 min', 'Fielding and fundamentals · ages 8-14'), it('Match Preparation', 0, '90 min', 'Skills, fitness and team tactics'), it('Season Pass', 120, 'per term', 'Weekly training sessions')]
                  : swimming
                    ? [it('Learn to Swim', 0, '45 min', 'Water confidence and safe technique'), it('Stroke Development', 0, '45 min', 'Build endurance and improve form'), it('Junior Swim Club', 0, '60 min', 'Small groups · coached session'), it('Monthly Swim Pass', 89, 'per month', 'Weekly lessons and progress reviews')]
                    : volleyball
                      ? [it('Volleyball Skills', 0, '60 min', 'Serving, passing and court movement'), it('Junior Volleyball', 0, '60 min', 'Team fundamentals · ages 8-14'), it('Open Court Session', 0, '90 min', 'Small-sided games and coached play'), it('Season Pass', 120, 'per term', 'Weekly training sessions')]
                      : rugby
                        ? [it('Rugby Skills & Fitness', 0, '75 min', 'Passing, movement and conditioning'), it('Junior Rugby', 0, '60 min', 'Safe fundamentals · ages 8-14'), it('Team Training', 0, '90 min', 'Tactics and match preparation'), it('Season Pass', 120, 'per term', 'Weekly training sessions')]
                        : baseball
                          ? [it('Batting & Fielding', 0, '60 min', 'Batting practice and glove work'), it('Junior Baseball', 0, '60 min', 'Throwing, catching and base running'), it('Pitching Clinic', 0, '75 min', 'Mechanics and controlled practice'), it('Season Pass', 120, 'per term', 'Weekly training sessions')]
                          : golf
                            ? [it('Driving Range Session', 18, '60 min', 'Practice bay booking · clubs available'), it('Nine-hole Tee Time', 32, '2 hrs', 'Reserve a tee time for your group'), it('Beginner Golf Lesson', 35, '45 min', 'Private coaching with a club pro'), it('Monthly Golf Pass', 89, 'per month', 'Range access and member booking')]
                            : athletics
                              ? [it('Track & Field Training', 0, '60 min', 'Running form, starts and drills'), it('Sprint Technique', 0, '45 min', 'Acceleration and speed development'), it('Junior Athletics', 0, '60 min', 'Multi-event skills · ages 8-14'), it('Season Pass', 120, 'per term', 'Weekly coached sessions')]
                              : [];
  const image = courtBooking ? '/media/c/racquet-court.svg' : '/media/c/gym-4.jpg';
  const workouts = combat
    ? [['Boxing Fundamentals', '5 drills · 60 min', 'Stance,Guard,Footwork,Jab,Cross'], ['Speed & Conditioning', '5 drills · 45 min', 'Skipping,Shadowboxing,Bag work,Intervals,Recovery'], ['Defence & Movement', '4 drills · 50 min', 'Guard,Slips,Blocks,Pivots']]
    : padel || pickleball || squash || badminton || tennis
      ? [['Court Warm-up', '5 drills · 30 min', 'Mobility,Footwork,Split step,Reaction,Recovery'], ['Racquet Skills', '5 drills · 45 min', 'Grip,Serve,Volley,Rally,Placement'], ['Match Play', '4 drills · 60 min', 'Warm-up,Serve,Return,Rally']]
      : golf
        ? [['Driving Range', '5 drills · 45 min', 'Warm-up,Grip,Alignment,Short game,Putting'], ['Course Practice', '5 drills · 60 min', 'Tee shot,Approach,Chip,Putt,Recovery'], ['Mobility & Balance', '4 drills · 30 min', 'Rotation,Shoulders,Hips,Recovery']]
        : athletics
          ? [['Sprint Mechanics', '5 drills · 45 min', 'Warm-up,Starts,Acceleration,Stride,Cool-down'], ['Track Conditioning', '5 drills · 50 min', 'Jog,Intervals,Tempo,Recovery,Cool-down'], ['Strength & Mobility', '4 drills · 35 min', 'Core,Hips,Legs,Recovery']]
          : [['Skills & Movement', '5 drills · 60 min', 'Warm-up,Footwork,Technique,Reaction,Recovery'], ['Speed & Conditioning', '5 drills · 45 min', 'Warm-up,Agility,Sprints,Intervals,Cool-down'], ['Game Readiness', '4 drills · 50 min', 'Warm-up,Skills,Team play,Recovery']];
  return {
    sportLabel: label,
    courtBooking,
    facilityBooking: courtBooking || golf,
    bookingMode: courtBooking ? 'court' : golf ? 'tee time' : 'session',
    tagline: courtBooking ? `${label} courts, coaching and club play` : golf ? 'Book tee times, lessons and range sessions' : combat ? 'Build skill, confidence and conditioning' : `Train, improve and enjoy ${label.toLowerCase()}`,
    cta: courtBooking ? 'Book a court' : golf ? 'Book a tee time' : 'Book training',
    items,
    labels: {
      booking: padel || pickleball || squash || badminton || tennis ? 'Book a court' : golf ? 'Book a tee time' : 'Book training',
      classes: courtBooking ? 'Coaching & open play' : golf ? 'Tee times & lessons' : 'Training sessions',
      events: courtBooking ? 'Leagues & tournaments' : 'Matches & tournaments',
      plans: 'Memberships',
    },
    heroImage: image,
    itemImages: courtBooking ? [image, image, image, image] : [image, '/media/c/gym-1.jpg', '/media/c/gym-2.jpg', '/media/c/gym-3.jpg'],
    workouts,
  };
}

function singleGymProfile(cfg) {
  if (cfg.i !== 'gym') return null;
  const detail = (cfg.detail || []).join(' ').toLowerCase();
  const yoga = /yoga|pilates|mobility|recovery|barre/.test(detail);
  const cycling = /spin|indoor cycling|cycle studio/.test(detail);
  const combat = /boxing|martial arts|kickboxing/.test(detail);
  const functional = /crossfit|functional fitness|hiit|hyrox|circuit training/.test(detail);
  const personal = /personal training|one.on.one|1:1/.test(detail);
  const strength = /strength training|gym floor|weights/.test(detail);
  const group = /group classes|group fitness|dance fitness|zumba/.test(detail);
  const online = /online programs|online training/.test(detail);
  const nutrition = /nutrition coaching|nutrition/.test(detail);
  if (!yoga && !cycling && !combat && !functional && !personal && !strength && !group && !online && !nutrition) return null;

  const profile = yoga
    ? { label: 'Yoga & Pilates', tagline: 'Move well, feel balanced', items: [it('Vinyasa Flow', 18, '60 min', 'Breath-led movement · all levels'), it('Mat Pilates', 18, '50 min', 'Core strength and controlled movement'), it('Mobility & Stretch', 14, '45 min', 'A restorative full-body session'), it('Monthly Studio Pass', 79, 'per month', 'Unlimited weekly classes')], workouts: [['Vinyasa Flow', '5 sequences · 45 min', 'Breathing,Sun salutations,Standing flow,Balance,Cool-down'], ['Core Pilates', '5 sequences · 40 min', 'Breathing,Core,Bridge,Side series,Stretch'], ['Recovery & Mobility', '4 sequences · 30 min', 'Neck,Shoulders,Hips,Relaxation']] }
    : cycling
      ? { label: 'Indoor Cycling', tagline: 'Ride strong, feel unstoppable', items: [it('Power Ride', 16, '45 min', 'Intervals and climbs · all levels'), it('Endurance Ride', 16, '50 min', 'Steady pace and coached form'), it('Beginner Spin', 14, '40 min', 'Learn the bike and ride at your pace'), it('Monthly Ride Pass', 69, 'per month', 'Unlimited weekly cycling classes')], workouts: [['Power Ride', '5 blocks · 45 min', 'Warm-up,Climbs,Intervals,Power,Recovery'], ['Endurance Ride', '5 blocks · 50 min', 'Warm-up,Tempo,Steady ride,Tempo,Cool-down'], ['Ride & Recover', '4 blocks · 35 min', 'Warm-up,Cadence,Easy ride,Stretch']] }
      : combat
        ? { label: 'Boxing & Martial Arts', tagline: 'Build discipline, skill and confidence', items: [it('Boxing Fundamentals', 18, '60 min', 'Stance, footwork and controlled bag work'), it('Kickboxing Conditioning', 18, '45 min', 'Technique-led conditioning session'), it('Youth Martial Arts', 16, '60 min', 'Small groups · coached session'), it('Monthly Combat Pass', 79, 'per month', 'Weekly classes and progress reviews')], workouts: [['Boxing Fundamentals', '5 drills · 45 min', 'Stance,Guard,Footwork,Jab,Cross'], ['Speed & Conditioning', '5 drills · 40 min', 'Skipping,Shadowboxing,Bag work,Intervals,Recovery'], ['Defence & Movement', '4 drills · 40 min', 'Guard,Slips,Blocks,Pivots']] }
        : functional
          ? { label: 'HIIT & Functional Fitness', tagline: 'Train with purpose, get stronger every day', items: [it('HIIT Circuit', 16, '45 min', 'Coach-led intervals · all levels'), it('Strength & Conditioning', 18, '60 min', 'Functional lifts and movement'), it('CrossFit Foundations', 18, '60 min', 'Technique-first coached workout'), it('Monthly Training Pass', 69, 'per month', 'Unlimited classes and open gym')], workouts: [['HIIT Circuit', '5 blocks · 40 min', 'Warm-up,Squats,Push-ups,Intervals,Cool-down'], ['Strength & Conditioning', '5 blocks · 50 min', 'Warm-up,Hinge,Push,Pull,Carry'], ['Functional Skills', '4 blocks · 45 min', 'Mobility,Technique,Conditioning,Recovery']] }
          : personal
            ? { label: 'Personal Training', tagline: 'Coaching built around your goals', items: [it('Personal Training · 1:1', 55, '60 min', 'A focused session with your coach'), it('Strength Assessment', 35, '45 min', 'Movement screen and goal review'), it('Small Group Coaching', 28, '60 min', 'Personal attention in a small group'), it('Monthly Coaching Plan', 199, 'per month', 'Weekly sessions and progress check-ins')], workouts: [['Full Body Strength', '5 blocks · 45 min', 'Warm-up,Squat,Push,Pull,Cool-down'], ['Conditioning Session', '5 blocks · 40 min', 'Warm-up,Intervals,Core,Carry,Recovery'], ['Mobility Reset', '4 blocks · 30 min', 'Hips,Shoulders,Back,Recovery']] }
            : online
              ? { label: 'Online Training', tagline: 'Expert coaching wherever you train', items: [it('4-Week Strength Plan', 39, '4 weeks', 'Progressive workouts in the app'), it('At-home HIIT Plan', 29, '4 weeks', 'No-equipment sessions for busy days'), it('Coach Check-in', 25, '30 min', 'Review your progress by video'), it('Online Coaching', 79, 'per month', 'Fresh plans and monthly check-ins')], workouts: [['At-home Strength', '5 exercises · 35 min', 'Warm-up,Squats,Push-ups,Rows,Cool-down'], ['Quick HIIT', '5 blocks · 25 min', 'Warm-up,Intervals,Core,Intervals,Recovery'], ['Mobility Reset', '4 blocks · 20 min', 'Hips,Shoulders,Back,Recovery']] }
              : nutrition
                ? { label: 'Nutrition Coaching', tagline: 'Build healthy habits that last', items: [it('Nutrition Assessment', 45, '45 min', 'Goals, routines and a practical plan'), it('Meal Planning Session', 35, '30 min', 'Simple meals shaped around your week'), it('Progress Check-in', 25, '20 min', 'Review habits and adjust your plan'), it('Monthly Nutrition Coaching', 89, 'per month', 'Ongoing support and monthly reviews')], workouts: [['Habit Builder', '4 steps · 20 min', 'Set a goal,Plan meals,Hydration,Review'], ['Meal Prep Guide', '4 steps · 30 min', 'Plan,Shop,Prepare,Store'], ['Weekly Check-in', '3 steps · 15 min', 'Wins,Challenges,Next steps']] }
                : group
                  ? { label: 'Group Fitness', tagline: 'Good energy, stronger together', items: [it('HIIT Group Circuit', 16, '45 min', 'Coach-led intervals · all levels'), it('Strength & Tone', 16, '50 min', 'Full-body training in a small group'), it('Mobility Flow', 14, '40 min', 'Move better and recover well'), it('Monthly Class Pass', 69, 'per month', 'Unlimited group classes')], workouts: [['Group HIIT Circuit', '5 blocks · 40 min', 'Warm-up,Squats,Push-ups,Intervals,Cool-down'], ['Strength & Tone', '5 blocks · 45 min', 'Warm-up,Lower body,Upper body,Core,Stretch'], ['Mobility Flow', '4 blocks · 30 min', 'Hips,Shoulders,Spine,Relaxation']] }
                  : { label: 'Strength Training', tagline: 'Build strength, one session at a time', items: [it('Strength Club', 16, '60 min', 'Coach-led compound lifts'), it('Open Gym Session', 12, '90 min', 'Train independently on the gym floor'), it('Technique Coaching', 35, '45 min', 'Get confident with your main lifts'), it('Monthly Gym Membership', 49, 'per month', 'Unlimited gym floor and class access')], workouts: [['Upper Body Strength', '5 exercises · 45 min', 'Bench press,Rows,Shoulder press,Pull-ups,Cool-down'], ['Lower Body Strength', '5 exercises · 50 min', 'Squats,Deadlifts,Lunges,Leg press,Stretch'], ['Core & Stability', '4 exercises · 30 min', 'Plank,Dead bug,Side plank,Recovery']] };
  return {
    gymLabel: profile.label,
    tagline: profile.tagline,
    cta: 'Book a class',
    items: profile.items,
    workouts: profile.workouts,
    bookingMode: 'session',
    labels: { booking: 'Book a session', classes: 'Class timetable', workouts: 'Training plans', plans: 'Memberships' },
    heroImage: '/media/c/gym-4.jpg',
    itemImages: ['/media/c/gym-4.jpg', '/media/c/gym-1.jpg', '/media/c/gym-2.jpg', '/media/c/gym-3.jpg'],
  };
}

// Keep every selected discipline in the generated content, rather than choosing one winner.
const uniqueBy = (values, key) => [...new Map(values.map(value => [key(value), value])).values()];
const isPass = item => /per month|per term|per year/.test(item.m);

export function sportsProfile(cfg) {
  if (cfg.i !== 'sports') return null;
  const selected = cfg.detail || [];
  if (!selected.length) return singleSportProfile(cfg);
  const profiles = selected.map(selection => {
    if (/^(football|soccer)$/i.test(selection.trim())) return {
      sportLabel: 'Football', facilityBooking: false, courtBooking: false, bookingMode: 'session',
      tagline: 'Build your skills, enjoy the game', cta: 'Book training', items: INDUSTRIES.sports.items,
      labels: { booking: 'Book training', classes: 'Training sessions', plans: 'Memberships', events: 'Matches & tournaments' },
      heroImage: '/media/c/sports-1.jpg', itemImages: [1,2,3,4].map(n => img('sports',n)),
      workouts: [['Football Skills', '5 drills / 45 min', 'Warm-up,Ball control,Passing,Finishing,Cool-down'], ['Match Preparation', '4 drills / 60 min', 'Movement,Team shape,Small-sided game,Recovery']],
    };
    const profile = singleSportProfile({ ...cfg, detail: [selection] });
    if (profile && /karate|taekwondo|judo|mma|martial arts/i.test(selection) && !/boxing/i.test(selection)) {
      profile.workouts = [['Technique Foundations', '4 drills / 45 min', 'Warm-up,Stance,Balance,Controlled technique'], ['Movement & Control', '4 drills / 40 min', 'Footwork,Coordination,Partner drills,Cool-down']];
      profile.items = profile.items.map(item => /Striking/.test(item.n) ? { ...item, n: 'Technique & Movement', d: 'Coached discipline-specific practice' } : item);
    }
    return profile;
  }).filter(Boolean);
  if (!profiles.length) return null;
  if (profiles.length === 1) return profiles[0];
  const allCourts = profiles.every(profile => profile.courtBooking);
  return { ...profiles[0], sportLabel: 'Multi-sport', disciplines: selected,
    facilityBooking: allCourts, courtBooking: allCourts, bookingMode: allCourts ? 'court' : 'session',
    cta: allCourts ? 'Book a court' : 'Book a session', tagline: 'Your sports, your sessions, one club',
    items: uniqueBy(profiles.flatMap(profile => profile.items.filter(item => !isPass(item))), item => item.n),
    workouts: uniqueBy(profiles.flatMap(profile => profile.workouts), workout => workout[0]),
    labels: { booking: allCourts ? 'Book a court' : 'Book a session', classes: 'Sessions & coaching', workouts: 'Training plans', plans: 'Memberships', events: 'Club events' },
  };
}

export function gymProfile(cfg) {
  if (cfg.i !== 'gym') return null;
  const selected = cfg.detail || [];
  if (!selected.length) return singleGymProfile(cfg);
  const profiles = selected.map(selection => {
    const single = singleGymProfile({ ...cfg, detail: [selection] });
    if (!single) return null;
    if (/barre/i.test(selection) && !/yoga|pilates/i.test(selection)) return { ...single, gymLabel: 'Barre',
      items: [it('Barre Foundations',18,'45 min','Posture, balance and controlled movement'),it('Barre & Tone',18,'50 min','Low-impact strength and coordination'),it('Barre Stretch',14,'30 min','Mobility and gentle stretching')],
      workouts: [['Barre Foundations','4 sequences / 40 min','Warm-up,Posture,Controlled pulses,Stretch']], practiceMode: 'mindbody' };
    if (/recovery|mobility/i.test(selection) && !/yoga|pilates/i.test(selection)) return { ...single, gymLabel: 'Recovery & Mobility',
      items: [it('Mobility Reset',14,'40 min','Guided joint mobility and comfortable movement'),it('Stretch & Recover',14,'30 min','Gentle full-body recovery'),it('Movement Foundations',18,'45 min','Balance, control and range of movement')],
      workouts: [['Mobility Reset','4 sequences / 30 min','Breathing,Shoulders,Hips,Relaxation']], practiceMode: 'mindbody' };
    if (/dance|zumba/i.test(selection)) return { ...single, gymLabel: 'Dance Fitness',
      items: [it('Dance Fitness',16,'45 min','Music-led movement for all levels'),it('Zumba Session',16,'50 min','Coached dance fitness and coordination'),it('Low-impact Dance',14,'40 min','Move at your own pace')],
      workouts: [['Dance Fitness','4 blocks / 40 min','Warm-up,Rhythm,Movement combinations,Cool-down']], practiceMode: 'movement' };
    const mode = /yoga|pilates/i.test(selection) ? 'mindbody' : /nutrition/i.test(selection) ? 'nutrition' : /spin|cycling/i.test(selection) ? 'cycling' : /boxing|martial/i.test(selection) ? 'combat' : 'strength';
    return { ...single, practiceMode: mode };
  }).filter(Boolean);
  if (!profiles.length) return singleGymProfile(cfg);
  const modes = [...new Set(profiles.map(profile => profile.practiceMode))];
  const mode = modes.length === 1 ? modes[0] : 'mixed';
  const first = profiles[0];
  const single = profiles.length === 1;
  return { ...first, gymLabel: single ? first.gymLabel : 'Fitness & Wellbeing', disciplines: selected,
    practiceMode: mode, tagline: single ? first.tagline : 'Make time for every way you like to move',
    cta: 'Book a session',
    items: uniqueBy(profiles.flatMap(profile => profile.items.filter(item => !isPass(item))), item => item.n)
      .concat(single && first.items.find(isPass) || it(single ? first.gymLabel + ' Pass' : 'All-access Fitness Pass',69,'per month','Access to your selected sessions and programs')),
    workouts: uniqueBy(profiles.flatMap(profile => profile.workouts), workout => workout[0]),
    navLabels: { booking: 'Book', classes: 'Sessions', workouts: mode === 'mindbody' ? 'Practice' : mode === 'nutrition' ? 'Habits' : 'Training', plans: 'Plans', progress: 'Progress', team: mode === 'mindbody' ? 'Instructors' : 'Coaches' },
    labels: { booking: mode === 'nutrition' ? 'Book a consultation' : 'Book a session', classes: mode === 'nutrition' ? 'Coaching sessions' : 'Session timetable',
      workouts: mode === 'mindbody' ? 'Guided practice' : mode === 'nutrition' ? 'Habits & planning' : 'Training plans', plans: 'Memberships',
      progress: mode === 'mindbody' ? 'Practice progress' : mode === 'nutrition' ? 'Habit progress' : 'Progress tracking' },
  };
}

export function featureLabelForConfig(cfg, key) {
  const profile = sportsProfile(cfg) || gymProfile(cfg);
  return profile?.labels?.[key] || featureLabel(cfg.i, key);
}

// Keywords match at the start of a word, so 'tutoring' doesn't hit 'ring' and 'browse' doesn't hit 'brow'.
// Short words that are also parts of longer words carry an explicit end (\b or a plural).
const kw = (key, src) => [key, new RegExp('\\b(?:' + src + ')', 'i')];
const keywords = [
  kw('sports', 'sports? (?:academy|club|cent(?:er|re))|football academy|tennis club|swimming school'),
  kw('gym', 'gyms?\\b|fitness studio|fitness cent(?:er|re)|personal training studio|crossfit'),
  kw('gym', '(?:yoga|pilates|barre|zumba)(?: studio| classes| sessions)?|meditation studio|dance fitness'),
  kw('dental', 'dent|teeth|tooth|orthodont'), kw('pharmacy', 'pharma|chemist|drugstore|prescription'), kw('hospital', 'hospital|medical cent'),
  kw('vet', 'vets?\\b|veterin|animal hospital'), kw('healthcare', 'clinic|doctor|health|medical|physio|therap'),
  kw('coffee', 'coffee|caf[eé]|espresso|tea ?house|tea ?room'), kw('bakery', 'bakery|bakes?\\b|baker|cakes?\\b|cupcake|patisserie|donut|doughnut'), kw('grocery', 'grocer|supermarket|mini ?mart|mart\\b|convenience store'),
  kw('restaurant', 'restaurant|bistro|diner\\b|takeaway|take-away|pizza|burger|grill|kitchen|food|sushi|bbq|cater'),
  kw('sports', 'sports? academy|sports? club|football|soccer|tennis|cricket|basketball|swim|padel|paddle|pedal|pickleball|squash|badminton|volleyball|rugby|baseball|golf|athletics|martial arts|boxing academy|racquet|racket|court booking'),
  kw('jewelry', 'jewel|rings?\\b|diamond|gold\\b|goldsmith'), kw('gym', 'gyms?\\b|fitness|personal train|crossfit|boxing|workout'),
  kw('fashion', 'cloth|fashion|apparel|wear\\b|streetwear|shoes?\\b|sneaker'), kw('furniture', 'furniture|sofas?\\b|home decor'),
  kw('electronics', 'electronic|phone shop|phone repair|gadget|computer|laptop'), kw('ecommerce', 'shop\\b|shops\\b|online shop|webshop|stores?\\b|ecommerce|e-commerce|retail|sell online'),
  kw('salon', 'salon|barber|hair|nails?\\b|lash|brows?\\b|eyebrow|makeup|make-up'), kw('spa', 'spa\\b|spas\\b|massage|wellness|yoga|pilates|meditat'),
  kw('college', 'college|university|campus'), kw('school', 'school|nursery|kindergarten|preschool'), kw('onlinelearning', 'courses?\\b|online learn|e-?learning|tutor|lessons?\\b'), kw('coaching', 'coach|consult|mentor'),
  kw('propertymgmt', 'property manag|landlord|tenant|letting'), kw('realestate', 'real estate|estate agen|realtor|propert|homes? for'),
  kw('insurance', 'insur'), kw('finance', 'financ|bank\\b|banking|loans?\\b|accountant|accounting|bookkeep|invest|wealth|fintech'),
  kw('hotel', 'hotel|resort|b&b|guest ?house|hostel'), kw('travel', 'travel|tours?\\b|tour operator|holiday|trips?\\b'), kw('carrental', 'car rental|rent a car|car hire'),
  kw('taxi', 'taxi|cabs?\\b|rides?\\b|ride-hail|chauffeur|transport'), kw('logistics', 'logistic|courier|parcel|shipping|freight'),
  kw('carwash', 'car ?wash|valet|detailing'), kw('automotive', 'garage|mechanic|autos?\\b|automotive|car repair|mot\\b|tyre|tire shop'),
  kw('cleaning', 'clean|maid|janitor'), kw('plumbing', 'plumb|boiler|pipes?\\b|drain'), kw('electrical', 'electrician|electrical|wiring'), kw('hvac', 'hvac|air ?con|heating|cooling|furnace'),
  kw('landscaping', 'landscap|garden|lawn'), kw('roofing', 'roof|gutter'), kw('construction', 'construct|builders?\\b|renovat|contractor'),
  kw('law', 'law\\b|law firm|legal|solicitor|attorney|lawyer'), kw('interior', 'interior'), kw('photography', 'photo|videos?\\b|videograph'), kw('wedding', 'wedding|bridal'),
  kw('events', 'events?\\b|event plan|party|parties|festival|conference'), kw('entertainment', 'cinema|nightclub|clubs?\\b|entertain|music|comedy|theat'), kw('news', 'news|magazine|blog|podcast'),
  kw('nonprofit', 'charity|charities|nonprofit|non-profit|ngo\\b|donation'), kw('marketing', 'marketing|agency|seo\\b|advertis|branding'),
  kw('petshop', 'pets?\\b|dogs?\\b|cats?\\b|puppy|puppies|groom'),
];
export function inferIndustry(text) {
  for (const [key, re] of keywords) if (re.test(text || '')) return key;
  return 'other';
}

export const COLORS = [
  ['#0b73b9', 'Horizon blue'], ['#111827', 'Midnight'], ['#0f766e', 'Teal'], ['#7c3aed', 'Violet'],
  ['#db2777', 'Berry'], ['#ea580c', 'Sunset'], ['#16a34a', 'Fresh green'], ['#b45309', 'Amber'],
  ['#ef4723', 'Tomato'], ['#4f6fe8', 'Periwinkle'], ['#c6f432', 'Electric lime'], ['#b0736a', 'Rose clay'],
];
export const STYLES = [['modern', 'Modern & clean'], ['bold', 'Bold & vibrant'], ['elegant', 'Elegant & premium'], ['dark', 'Dark & sleek']];

export const INTENTS = [
  ['real', '💰 I want help building the real thing', "Love that. I'll design it like a production app so our team can take it all the way when you're ready."],
  ['business', "🚀 It's for my business", "Perfect. I'll keep it aimed at your customers rather than at a demo."],
  ['explore', '💡 Just exploring an idea', "Great. Let's see what your idea looks like as a real app, no commitment."],
];

// Compact, URL-safe app code so a generated app works without a database.
export function encodeApp(config) {
  const json = JSON.stringify(config);
  const b64 = typeof Buffer !== 'undefined' ? Buffer.from(json, 'utf8').toString('base64') : btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function decodeApp(code) {
  try {
    if (typeof code !== 'string' || code.length > 4000) return null;
    const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
    const json = typeof Buffer !== 'undefined' ? Buffer.from(b64, 'base64').toString('utf8') : decodeURIComponent(escape(atob(b64)));
    return normalizeApp(JSON.parse(json));
  } catch { return null; }
}
// i industry, n name, f features, c colour, s style, d idea/description, o intent
export function normalizeApp(raw) {
  const s = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
  const industry = resolveIndustry(raw?.i);
  const t = INDUSTRIES[industry];
  const name = s(raw?.n, 60) || t.name || 'My Business';
  const allowed = new Set([...t.f, 'contact']);
  const features = Array.isArray(raw?.f) ? [...new Set(raw.f.filter(k => Object.hasOwn(FEATURES, k) && allowed.has(k)))].slice(0, 7) : [];
  const color = /^#[0-9a-f]{6}$/i.test(raw?.c || '') ? raw.c : t.color;
  const style = STYLES.some(([k]) => k === raw?.s) ? raw.s : (ARCHETYPES[t.arch].dark ? 'dark' : 'modern');
  const detail = Array.isArray(raw?.detail) ? [...new Set(raw.detail.map(value => s(value, 60)).filter(Boolean))].slice(0, 12) : [];
  const first = s(raw?.first, 40);
  return { i: industry, n: name, f: features.length ? features : recommended(industry), c: color, s: style, d: s(raw?.d, 200), o: s(raw?.o, 40), ...(detail.length && { detail }), ...(first && { first }) };
}

// ---------- Chat content per industry ----------
// icon: Icon name · pitch: "We're building …" summary · ask: the business-specific question (multi-select).
const M = (icon, pitch, q, options) => ({ icon, pitch, ask: { q, options } });
export const INDUSTRY_META = {
  restaurant: M('utensils', 'an ordering and reservations app for your restaurant, where guests order food and book tables', 'What kind of food do you serve?', ['Burgers & grill', 'Pizza & Italian', 'Chinese', 'Indian', 'Japanese', 'Korean', 'Thai', 'Asian', 'Mexican', 'Middle Eastern', 'Mediterranean', 'Seafood', 'BBQ', 'Healthy & bowls', 'Fine dining', 'Desserts']),
  coffee: M('mug', 'an order-ahead app for your coffee shop, where regulars skip the queue and collect rewards', 'What do you serve besides coffee?', ['Pastries & bakes', 'Breakfast', 'Lunch', 'Smoothies & juices', 'Coffee beans to take home']),
  bakery: M('bread', 'a pre-order app for your bakery, where customers order bread, cakes and custom bakes', 'What do customers order most?', ['Bread', 'Pastries', 'Celebration cakes', 'Cupcakes & cookies', 'Wholesale orders']),
  grocery: M('basket', 'a grocery delivery app for your store, where customers fill a basket and get it delivered', 'How do customers get their groceries?', ['Home delivery', 'Click & collect', 'Same-day delivery', 'Scheduled slots']),
  ecommerce: M('bag', 'a shopping app for your online store, where customers browse products and check out in seconds', 'What do you sell?', ['Fashion', 'Home & living', 'Beauty', 'Electronics', 'Gifts', 'Handmade']),
  fashion: M('shirt', 'a shopping app for your fashion brand, where customers discover new drops and buy their size', 'Who do you design for?', ['Women', 'Men', 'Kids', 'Unisex', 'Accessories']),
  jewelry: M('gem', 'a showroom app for your jewelry store, where customers explore collections and book consultations', 'What do you specialise in?', ['Engagement rings', 'Wedding bands', 'Fine jewellery', 'Watches', 'Custom designs']),
  furniture: M('couch', 'a shopping app for your furniture store, where customers browse rooms and order pieces', 'Which rooms do you furnish?', ['Living room', 'Bedroom', 'Dining', 'Office', 'Outdoor']),
  electronics: M('laptop', 'a shopping app for your electronics store, where customers compare devices and book repairs', 'What do you sell or fix?', ['Phones', 'Laptops', 'Audio', 'Gaming', 'Smart home', 'Repairs']),
  healthcare: M('activity', 'a patient app for your practice, where patients book visits, see results and consult online', 'Which services do you offer?', ['General practice', 'Specialists', 'Lab tests', 'Video consultations', 'Vaccinations']),
  dental: M('tooth', 'an appointment-booking app for your dental clinic, where patients schedule their visits online', 'What type of patients do you serve?', ['Adults', 'Children', 'Seniors', 'All ages']),
  pharmacy: M('pills', 'a pharmacy app where customers request refills, order health products and ask a pharmacist', 'What should customers be able to do?', ['Repeat prescriptions', 'Health products', 'Pharmacist advice', 'Home delivery']),
  hospital: M('hospital', 'a patient app for your hospital, where patients book appointments, find doctors and get emergency help', 'Which departments matter most?', ['Emergency', 'Cardiology', 'Paediatrics', 'Orthopaedics', 'Maternity', 'Diagnostics']),
  vet: M('paw', 'an appointment app for your vet clinic, where pet owners book visits and keep pet records', 'Which animals do you treat?', ['Dogs', 'Cats', 'Small pets', 'Birds', 'Exotics', 'Horses']),
  petshop: M('dog', 'a shopping and grooming app for your pet shop, where owners buy supplies and book grooming', 'What do you offer?', ['Pet food', 'Toys & accessories', 'Grooming', 'Pet sitting', 'Training']),
  salon: M('scissors', 'a booking app for your salon, where clients choose a stylist and book their appointment', 'Which services do you offer?', ['Haircuts & styling', 'Colour', 'Nails', 'Lashes & brows', 'Makeup', 'Barbering']),
  spa: M('spa', 'a booking app for your spa, where guests book treatments and buy memberships', 'Which treatments do you offer?', ['Massage', 'Facials', 'Body treatments', 'Couples packages', 'Sauna & wellness']),
  gym: M('dumbbell', 'a membership app for your gym, where members book classes and track their workouts', 'What do you offer members?', ['Gym floor', 'Strength training', 'HIIT & functional fitness', 'CrossFit', 'HYROX & conditioning', 'Personal training', 'Group classes', 'Dance fitness & Zumba', 'Spin & indoor cycling', 'Yoga & Pilates', 'Barre', 'Boxing & martial arts', 'Online programs', 'Nutrition coaching', 'Recovery & mobility']),
  sports: M('activity', 'a sports club app where players book courts or coaching, join sessions and follow progress', 'Which sports and facilities do you offer?', ['Football', 'Basketball', 'Tennis', 'Cricket', 'Swimming', 'Padel', 'Pickleball', 'Squash', 'Badminton', 'Volleyball', 'Rugby', 'Baseball', 'Golf', 'Athletics', 'Martial arts', 'Boxing', 'Kickboxing', 'Karate', 'Taekwondo', 'Judo', 'MMA']),
  school: M('school', 'a parent app for your school, where families see notices, timetables, grades and pay fees', 'Which age groups do you teach?', ['Preschool', 'Elementary', 'Middle school', 'High school']),
  college: M('grad', 'a campus app for your college, where students explore courses, timetables and campus events', 'What do you offer?', ['Undergraduate', 'Postgraduate', 'Diplomas', 'Short courses', 'Online learning']),
  onlinelearning: M('laptopCode', 'a learning app where students take courses, track progress and join live classes', 'What subjects do you teach?', ['Tech & coding', 'Design', 'Business', 'Languages', 'Exam prep', 'Personal growth']),
  coaching: M('compass', 'a booking app for your coaching business, where clients book sessions and follow their program', 'Who do you coach?', ['Individuals', 'Executives', 'Teams', 'Small businesses', 'Students']),
  realestate: M('home', 'an inquiry app for your estate agency, where buyers browse listings and book viewings', 'What type of properties do you focus on?', ['Residential', 'Commercial', 'Land', 'Rentals', 'Luxury']),
  propertymgmt: M('building', 'a property management app where you track units, rent and repairs, and tenants report issues', 'What do you manage?', ['Apartments', 'Houses', 'Commercial units', 'Student housing', 'Holiday lets']),
  finance: M('chartLine', 'a client app for your financial services, where customers see accounts, pay and talk to an advisor', 'What do you offer clients?', ['Loans', 'Savings', 'Investments', 'Tax & accounting', 'Financial advice']),
  insurance: M('shield', 'an insurance app where customers get quotes, manage policies and file claims', 'Which insurance do you sell?', ['Car', 'Home', 'Life', 'Health', 'Travel', 'Business']),
  travel: M('plane', 'a travel app where customers discover trips, book packages and plan with an expert', 'What kind of trips do you sell?', ['Beach holidays', 'City breaks', 'Adventure', 'Honeymoons', 'Group tours', 'Pilgrimage']),
  hotel: M('hotel', 'a booking app for your hotel, where guests book rooms, spa and dining', 'What do guests come for?', ['Business stays', 'Leisure', 'Weddings & events', 'Spa & wellness', 'Long stays']),
  carrental: M('car', 'a car rental app where customers pick a car, choose dates and book a pickup', 'What do you rent out?', ['Economy cars', 'SUVs', 'Luxury cars', 'Vans', 'Electric cars']),
  taxi: M('taxi', 'a ride-booking app where customers book a ride and track their driver live', 'Which rides do you offer?', ['City rides', 'Airport transfers', 'Executive cars', 'Group vans', 'Scheduled rides']),
  logistics: M('truckFast', 'a courier app where customers book pickups, get quotes and track parcels', 'What do you deliver?', ['Same-day local', 'Nationwide parcels', 'International', 'Freight', 'Business contracts']),
  automotive: M('wrench', 'a service app for your garage, where drivers book services and follow repair status', 'Which services do you offer?', ['Servicing', 'MOT / inspections', 'Repairs', 'Tyres', 'Bodywork', 'Parts']),
  carwash: M('soap', 'a booking app for your car wash, where customers book a wash and join a membership', 'How do you wash cars?', ['At our location', 'Mobile (we come to you)', 'Detailing', 'Fleet washing']),
  cleaning: M('broom', 'a booking app for your cleaning company, where customers book cleans and get quotes', 'Which cleans do you offer?', ['Homes', 'Offices', 'Deep cleans', 'End of tenancy', 'Carpets & windows']),
  plumbing: M('faucet', 'a quote and booking app for your plumbing business, where customers request jobs and track the plumber', 'What jobs do you take on?', ['Emergency repairs', 'Boilers & heating', 'Bathrooms', 'Drains', 'New installs']),
  electrical: M('zap', 'a quote and booking app for your electrical business, where customers request jobs and get certified work', 'What jobs do you take on?', ['Repairs & faults', 'Rewiring', 'EV chargers', 'Lighting', 'Safety inspections']),
  hvac: M('fan', 'a service app for your HVAC company, where customers book maintenance and request installs', 'Which systems do you work on?', ['Air conditioning', 'Heating', 'Ventilation', 'Heat pumps', 'Maintenance plans']),
  landscaping: M('seedling', 'a quote app for your landscaping business, where customers request garden work and see your projects', 'What work do you do?', ['Lawn care', 'Garden design', 'Patios & paving', 'Tree work', 'Maintenance plans']),
  roofing: M('roof', 'a quote app for your roofing company, where homeowners request inspections and repairs', 'What roofing work do you do?', ['Repairs', 'Replacements', 'Flat roofs', 'Gutters', 'Storm damage']),
  construction: M('helmet', 'a project app for your construction company, where clients request quotes and follow progress', 'Which projects do you take on?', ['Extensions', 'New builds', 'Renovations', 'Commercial', 'Loft conversions']),
  law: M('scale', 'a client app for your law firm, where clients book consultations and send case enquiries', 'Which practice areas do you cover?', ['Family', 'Property', 'Business', 'Immigration', 'Employment', 'Criminal']),
  interior: M('roller', 'a portfolio app for your interior design studio, where clients explore projects and book a design call', 'Which spaces do you design?', ['Homes', 'Offices', 'Restaurants & cafés', 'Retail', 'Hotels']),
  photography: M('camera', 'a booking app for your photography studio, where clients check dates and choose packages', 'What do you shoot?', ['Weddings', 'Portraits', 'Events', 'Products', 'Real estate', 'Family']),
  events: M('glasses', 'an events app where guests buy tickets and clients plan their event with you', 'What kind of events do you run?', ['Corporate', 'Weddings', 'Concerts & festivals', 'Private parties', 'Conferences']),
  wedding: M('ring', 'a planning app for your wedding business, where couples check availability and choose packages', 'How do you help couples?', ['Full planning', 'Day-of coordination', 'Destination weddings', 'Styling & florals', 'Venue sourcing']),
  entertainment: M('masks', 'an entertainment app where guests see what’s on, buy tickets and join VIP', 'What do you host?', ['Live music', 'Comedy', 'Cinema', 'Clubbing', 'Gaming', 'Theatre']),
  news: M('news', 'a news app where readers follow stories, subscribe and watch videos', 'What do you cover?', ['Local news', 'Business', 'Tech', 'Sports', 'Lifestyle', 'Politics']),
  nonprofit: M('handHeart', 'a giving app for your charity, where supporters donate, volunteer and follow your impact', 'What causes do you support?', ['Hunger', 'Education', 'Health', 'Environment', 'Animals', 'Emergency relief']),
  marketing: M('bullhorn', 'a client app for your agency, where businesses see your work and book a strategy call', 'Which services do you sell?', ['SEO', 'Paid ads', 'Social media', 'Branding', 'Websites', 'Content']),
  other: M('bulb', 'an app built around your business, where customers book, buy or get in touch', 'What should customers do most?', ['Book appointments', 'Buy products', 'Request quotes', 'Get in touch', 'Join a membership']),
};
export const DISCOVERY = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['play', 'TikTok'], ['search', 'Google Search'], ['pin', 'Google Maps'], ['users', 'Referrals / word of mouth'], ['globe', 'Website'], ['bullhorn', 'Paid advertising'], ['rocket', 'We’re just getting started']];
export const meta = key => INDUSTRY_META[resolveIndustry(key)] || INDUSTRY_META.other;
