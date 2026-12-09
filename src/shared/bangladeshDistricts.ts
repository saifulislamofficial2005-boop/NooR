/**
 * Complete 64 Districts of Bangladesh (grouped across all 8 Divisions)
 * with verified central latitude/longitude coordinates and UTC+6 timezone.
 * Enables district-accurate 5-waqt prayer times, Nafl/Makruh windows, and
 * 30-day Ramadan Sehri/Iftar timetables completely offline.
 */

export type BangladeshDivisionId =
  | 'dhaka'
  | 'chattogram'
  | 'rajshahi'
  | 'khulna'
  | 'barishal'
  | 'sylhet'
  | 'rangpur'
  | 'mymensingh';

export interface DivisionMeta {
  id: BangladeshDivisionId;
  nameBn: string;
  nameEn: string;
}

export interface BangladeshDistrict {
  id: string;
  division: BangladeshDivisionId;
  nameBn: string;
  nameEn: string;
  countryBn: string;
  countryEn: string;
  lat: number;
  lng: number;
  utcOffsetHours: number;
}

export const BANGLADESH_DIVISIONS: readonly DivisionMeta[] = [
  { id: 'dhaka', nameBn: 'ঢাকা বিভাগ', nameEn: 'Dhaka Division' },
  { id: 'chattogram', nameBn: 'চট্টগ্রাম বিভাগ', nameEn: 'Chattogram Division' },
  { id: 'rajshahi', nameBn: 'রাজশাহী বিভাগ', nameEn: 'Rajshahi Division' },
  { id: 'khulna', nameBn: 'খুলনা বিভাগ', nameEn: 'Khulna Division' },
  { id: 'barishal', nameBn: 'বরিশাল বিভাগ', nameEn: 'Barishal Division' },
  { id: 'sylhet', nameBn: 'সিলেট বিভাগ', nameEn: 'Sylhet Division' },
  { id: 'rangpur', nameBn: 'রংপুর বিভাগ', nameEn: 'Rangpur Division' },
  { id: 'mymensingh', nameBn: 'ময়মনসিংহ বিভাগ', nameEn: 'Mymensingh Division' },
];

const d = (
  id: string,
  division: BangladeshDivisionId,
  nameBn: string,
  nameEn: string,
  lat: number,
  lng: number
): BangladeshDistrict => ({
  id,
  division,
  nameBn,
  nameEn,
  countryBn: 'বাংলাদেশ',
  countryEn: 'Bangladesh',
  lat,
  lng,
  utcOffsetHours: 6,
});

export const BANGLADESH_64_DISTRICTS: readonly BangladeshDistrict[] = [
  // Dhaka Division (13)
  d('dhaka', 'dhaka', 'ঢাকা', 'Dhaka', 23.8103, 90.4125),
  d('faridpur', 'dhaka', 'ফরিদপুর', 'Faridpur', 23.607, 89.8429),
  d('gazipur', 'dhaka', 'গাজীপুর', 'Gazipur', 23.9999, 90.4203),
  d('gopalganj', 'dhaka', 'গোপালগঞ্জ', 'Gopalganj', 23.0051, 89.8266),
  d('kishoreganj', 'dhaka', 'কিশোরগঞ্জ', 'Kishoreganj', 24.4449, 90.7766),
  d('madaripur', 'dhaka', 'মাদারীপুর', 'Madaripur', 23.1641, 90.1897),
  d('manikganj', 'dhaka', 'মানিকগঞ্জ', 'Manikganj', 23.8617, 90.0003),
  d('munshiganj', 'dhaka', 'মুন্সীগঞ্জ', 'Munshiganj', 23.5422, 90.5305),
  d('narayanganj', 'dhaka', 'নারায়ণগঞ্জ', 'Narayanganj', 23.6238, 90.5),
  d('narsingdi', 'dhaka', 'নরসিংদী', 'Narsingdi', 23.9229, 90.7177),
  d('rajbari', 'dhaka', 'রাজবাড়ী', 'Rajbari', 23.7574, 89.6445),
  d('shariatpur', 'dhaka', 'শরীয়তপুর', 'Shariatpur', 23.2423, 90.4348),
  d('tangail', 'dhaka', 'টাঙ্গাইল', 'Tangail', 24.2513, 89.9167),

  // Chattogram Division (11)
  d('chattogram', 'chattogram', 'চট্টগ্রাম', 'Chattogram', 22.3569, 91.7832),
  d('bandarban', 'chattogram', 'বান্দরবান', 'Bandarban', 22.1953, 92.2184),
  d('brahmanbaria', 'chattogram', 'ব্রাহ্মণবাড়িয়া', 'Brahmanbaria', 23.9571, 91.1119),
  d('chandpur', 'chattogram', 'চাঁদপুর', 'Chandpur', 23.2333, 90.6713),
  d('cumilla', 'chattogram', 'কুমিল্লা', 'Cumilla', 23.4607, 91.1809),
  d('coxsbazar', 'chattogram', 'কক্সবাজার', "Cox's Bazar", 21.4272, 92.0058),
  d('feni', 'chattogram', 'ফেনী', 'Feni', 23.0159, 91.3976),
  d('khagrachhari', 'chattogram', 'খাগড়াছড়ি', 'Khagrachhari', 23.1193, 91.9847),
  d('lakshmipur', 'chattogram', 'লক্ষ্মীপুর', 'Lakshmipur', 22.9425, 90.8412),
  d('noakhali', 'chattogram', 'নোয়াখালী', 'Noakhali', 22.8696, 91.0994),
  d('rangamati', 'chattogram', 'রাঙ্গামাটি', 'Rangamati', 22.6533, 92.1789),

  // Rajshahi Division (8)
  d('rajshahi', 'rajshahi', 'রাজশাহী', 'Rajshahi', 24.3745, 88.6042),
  d('bogura', 'rajshahi', 'বগুড়া', 'Bogura', 24.8465, 89.3773),
  d('chapainawabganj', 'rajshahi', 'চাঁপাইনবাবগঞ্জ', 'Chapainawabganj', 24.5965, 88.2775),
  d('joypurhat', 'rajshahi', 'জয়পুরহাট', 'Joypurhat', 25.0968, 89.0227),
  d('naogaon', 'rajshahi', 'নওগাঁ', 'Naogaon', 24.7936, 88.9318),
  d('natore', 'rajshahi', 'নাটোর', 'Natore', 24.4206, 89.0003),
  d('pabna', 'rajshahi', 'পাবনা', 'Pabna', 24.0064, 89.2372),
  d('sirajganj', 'rajshahi', 'সিরাজগঞ্জ', 'Sirajganj', 24.4534, 89.7007),

  // Khulna Division (10)
  d('khulna', 'khulna', 'খুলনা', 'Khulna', 22.8456, 89.5403),
  d('bagerhat', 'khulna', 'বাগেরহাট', 'Bagerhat', 22.6516, 89.7859),
  d('chuadanga', 'khulna', 'চুয়াডাঙ্গা', 'Chuadanga', 23.6402, 88.8418),
  d('jashore', 'khulna', 'যশোর', 'Jashore', 23.1664, 89.2081),
  d('jhenaidah', 'khulna', 'ঝিনাইদহ', 'Jhenaidah', 23.545, 89.1726),
  d('kushtia', 'khulna', 'কুষ্টিয়া', 'Kushtia', 23.9013, 89.1205),
  d('magura', 'khulna', 'মাগুরা', 'Magura', 23.4873, 89.4199),
  d('meherpur', 'khulna', 'মেহেরপুর', 'Meherpur', 23.7622, 88.6318),
  d('narail', 'khulna', 'নড়াইল', 'Narail', 23.1725, 89.5127),
  d('satkhira', 'khulna', 'সাতক্ষীরা', 'Satkhira', 22.7185, 89.0705),

  // Barishal Division (6)
  d('barishal', 'barishal', 'বরিশাল', 'Barishal', 22.701, 90.3535),
  d('barguna', 'barishal', 'বরগুনা', 'Barguna', 22.1592, 90.1256),
  d('bhola', 'barishal', 'ভোলা', 'Bhola', 22.6859, 90.6482),
  d('jhalokati', 'barishal', 'ঝালকাঠি', 'Jhalokati', 22.6406, 90.1987),
  d('patuakhali', 'barishal', 'পটুয়াখালী', 'Patuakhali', 22.3596, 90.3299),
  d('pirojpur', 'barishal', 'পিরোজপুর', 'Pirojpur', 22.5841, 89.972),

  // Sylhet Division (4)
  d('sylhet', 'sylhet', 'সিলেট', 'Sylhet', 24.8949, 91.8687),
  d('habiganj', 'sylhet', 'হবিগঞ্জ', 'Habiganj', 24.3749, 91.4155),
  d('moulvibazar', 'sylhet', 'মৌলভীবাজার', 'Moulvibazar', 24.4829, 91.7774),
  d('sunamganj', 'sylhet', 'সুনামগঞ্জ', 'Sunamganj', 25.0658, 91.395),

  // Rangpur Division (8)
  d('rangpur', 'rangpur', 'রংপুর', 'Rangpur', 25.7439, 89.2752),
  d('dinajpur', 'rangpur', 'দিনাজপুর', 'Dinajpur', 25.6217, 88.6355),
  d('gaibandha', 'rangpur', 'গাইবান্ধা', 'Gaibandha', 25.3288, 89.5281),
  d('kurigram', 'rangpur', 'কুড়িগ্রাম', 'Kurigram', 25.8054, 89.6362),
  d('lalmonirhat', 'rangpur', 'লালমনিরহাট', 'Lalmonirhat', 25.9165, 89.4532),
  d('nilphamari', 'rangpur', 'নীলফামারী', 'Nilphamari', 25.9318, 88.856),
  d('panchagarh', 'rangpur', 'পঞ্চগড়', 'Panchagarh', 26.3411, 88.5542),
  d('thakurgaon', 'rangpur', 'ঠাকুরগাঁও', 'Thakurgaon', 26.0337, 88.4617),

  // Mymensingh Division (4)
  d('mymensingh', 'mymensingh', 'ময়মনসিংহ', 'Mymensingh', 24.7471, 90.4203),
  d('jamalpur', 'mymensingh', 'জামালপুর', 'Jamalpur', 24.9375, 89.9378),
  d('netrokona', 'mymensingh', 'নেত্রকোণা', 'Netrokona', 24.871, 90.7279),
  d('sherpur', 'mymensingh', 'শেরপুর', 'Sherpur', 25.0205, 90.0153),
];
