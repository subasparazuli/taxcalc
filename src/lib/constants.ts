// =============================================================================
// Nepal Civil Service: Service → Group mapping
// Based on: Civil Service Act 2049, Civil Service Rules 2050 (Schedule 3),
//           Nepal Health Service Act 2053
// =============================================================================
export const NEPAL_CIVIL_SERVICE_GROUPS: Record<string, { value: string; label: string }[]> = {
  'नेपाल प्रशासन सेवा': [
    { value: 'सामान्य प्रशासन', label: 'सामान्य प्रशासन (General Administration)' },
    { value: 'लेखा', label: 'लेखा (Accounts)' },
    { value: 'राजस्व', label: 'राजस्व (Revenue)' },
  ],
  'नेपाल इन्जिनियरिङ सेवा': [
    { value: 'सिभिल', label: 'सिभिल (Civil)' },
    { value: 'इलेक्ट्रिकल', label: 'इलेक्ट्रिकल (Electrical)' },
    { value: 'मेकानिकल', label: 'मेकानिकल (Mechanical)' },
    { value: 'केमिकल', label: 'केमिकल (Chemical)' },
    { value: 'इलेक्ट्रोनिक्स', label: 'इलेक्ट्रोनिक्स तथा टेलिकम्युनिकेसन (Electronics & Telecom)' },
    { value: 'कम्प्युटर', label: 'कम्प्युटर (Computer / IT)' },
    { value: 'सर्भे', label: 'सर्भे (Survey)' },
    { value: 'माइनिङ', label: 'माइनिङ तथा जियोलोजी (Mining & Geology)' },
    { value: 'मेटालर्जिकल', label: 'मेटालर्जिकल (Metallurgical)' },
    { value: 'आर्किटेक्चर', label: 'आर्किटेक्चर (Architecture)' },
  ],
  'नेपाल कृषि सेवा': [
    { value: 'कृषि प्रसार', label: 'कृषि प्रसार (Agri Extension)' },
    { value: 'बागवानी', label: 'बागवानी (Horticulture)' },
    { value: 'मत्स्य', label: 'मत्स्य (Fisheries)' },
    { value: 'पशुसेवा तथा पोल्ट्री', label: 'पशुसेवा तथा पोल्ट्री (Livestock & Poultry)' },
    { value: 'एग्रोनोमी', label: 'एग्रोनोमी (Agronomy)' },
    { value: 'वनस्पति रोग विज्ञान', label: 'वनस्पति रोग विज्ञान (Plant Pathology)' },
    { value: 'किटनाशक विज्ञान', label: 'किटनाशक विज्ञान (Entomology)' },
    { value: 'कृषि अर्थशास्त्र तथा विपणन', label: 'कृषि अर्थशास्त्र तथा विपणन (Agri Economics & Marketing)' },
    { value: 'माटो विज्ञान', label: 'माटो विज्ञान (Soil Science)' },
    { value: 'भेटेरिनरी', label: 'भेटेरिनरी (Veterinary)' },
    { value: 'कृषि इन्जिनियरिङ', label: 'कृषि इन्जिनियरिङ (Agricultural Engineering)' },
    { value: 'खाद्य प्रविधि तथा पोषण', label: 'खाद्य प्रविधि तथा पोषण (Food Technology & Nutrition)' },
  ],
  'नेपाल वन सेवा': [
    { value: 'जनरल फरेष्ट्री', label: 'जनरल फरेष्ट्री (General Forestry)' },
    { value: 'इकोलोजी', label: 'इकोलोजी (Ecology / Environment)' },
    { value: 'भू-संरक्षण', label: 'भू-संरक्षण (Soil Conservation)' },
    { value: 'वन्यजन्तु', label: 'वन्यजन्तु (Wildlife)' },
    { value: 'काठ प्रविधि', label: 'काठ प्रविधि (Wood Technology / Survey)' },
  ],
  'नेपाल स्वास्थ्य सेवा': [
    { value: 'एलोप्याथी — मेडिकल', label: 'एलोप्याथी — मेडिकल (Allopathy – Medical)' },
    { value: 'एलोप्याथी — जनस्वास्थ्य', label: 'एलोप्याथी — जनस्वास्थ्य (Allopathy – Public Health)' },
    { value: 'एलोप्याथी — नर्सिङ', label: 'एलोप्याथी — नर्सिङ (Allopathy – Nursing)' },
    { value: 'एलोप्याथी — फार्मेसी', label: 'एलोप्याथी — फार्मेसी (Allopathy – Pharmacy)' },
    { value: 'एलोप्याथी — प्रयोगशाला', label: 'एलोप्याथी — प्रयोगशाला (Allopathy – Laboratory)' },
    { value: 'एलोप्याथी — रेडियोलोजी', label: 'एलोप्याथी — रेडियोलोजी (Allopathy – Radiology)' },
    { value: 'एलोप्याथी — दन्त चिकित्सा', label: 'एलोप्याथी — दन्त चिकित्सा (Allopathy – Dentistry)' },
    { value: 'एलोप्याथी — फिजियोथेरापी', label: 'एलोप्याथी — फिजियोथेरापी (Allopathy – Physiotherapy)' },
    { value: 'एलोप्याथी — अप्थल्मोलोजी', label: 'एलोप्याथी — अप्थल्मोलोजी (Allopathy – Ophthalmology)' },
    { value: 'एलोप्याथी — इएनटी', label: 'एलोप्याथी — इएनटी (Allopathy – ENT)' },
    { value: 'आयुर्वेद', label: 'आयुर्वेद (Ayurveda)' },
    { value: 'होमियोप्याथी', label: 'होमियोप्याथी (Homeopathy)' },
    { value: 'युनानी', label: 'युनानी (Unani)' },
  ],
  'नेपाल शिक्षा सेवा': [
    { value: 'शिक्षण', label: 'शिक्षण (Teaching)' },
    { value: 'शिक्षा प्रशासन', label: 'शिक्षा प्रशासन (Education Administration)' },
    { value: 'निरीक्षण', label: 'निरीक्षण (Inspection)' },
  ],
  'नेपाल न्याय सेवा': [
    { value: 'न्याय', label: 'न्याय (Law / Justice)' },
  ],
  'नेपाल परराष्ट्र सेवा': [
    { value: 'परराष्ट्र', label: 'परराष्ट्र (Foreign Affairs) — समूहरहित' },
  ],
  'नेपाल आर्थिक योजना तथा तथ्याङ्क सेवा': [
    { value: 'आर्थिक योजना', label: 'आर्थिक योजना (Economic Planning)' },
    { value: 'तथ्याङ्क', label: 'तथ्याङ्क (Statistics)' },
  ],
  'नेपाल लेखापरीक्षण सेवा': [
    { value: 'लेखापरीक्षण', label: 'लेखापरीक्षण (Audit) — समूहरहित' },
  ],
  'नेपाल संसद सेवा': [
    { value: 'प्रशासन', label: 'प्रशासन (Administration)' },
    { value: 'संसदीय अनुसन्धान', label: 'संसदीय अनुसन्धान (Parliamentary Research)' },
    { value: 'लेखा', label: 'लेखा (Accounts)' },
  ],
  'नेपाल विविध सेवा': [
    { value: 'विविध', label: 'विविध (Miscellaneous) — समूहरहित' },
  ],
};

// =============================================================================
// Nepal Government: Designation → Basic Salary mapping (FY 2083/84)
// Based on: Nepal Civil Service salary scale (revised ~10% increase)
// =============================================================================
export const DESIGNATION_SALARY_MAP: Record<string, number> = {
  'मुख्य सचिव': 84932,
  'सचिव': 80390,
  'सह-सचिव': 62466,
  'महाशाखा प्रमुख': 62466,
  'उप-सचिव': 53611,
  'शाखा प्रमुख': 53611,
  'लेखा अधिकृत': 48057.90,
  'शाखा अधिकृत': 48058,
  'अधिकृत': 48058,
  'सहायक': 48058,
  'नायब सुब्बा/लेखापाल': 38203,
  'प्राविधिक सहायक': 38203,
  'कम्प्युटर अपरेटर': 38203,
  'खरिदार': 36192,
  'सहायक_अनंकित': 36192,
  'बहिदार': 32120,
  'कार्यालय सहयोगी': 28690,
  'सवारी चालक': 28690,
  'पियन': 28690,
};

// Government fixed monthly/yearly values
export const GOV_FIXED_VALUES = {
  govInsuranceIncome: 400,    // Rs. 400 monthly
  dearnessAllowance: 5000,    // Rs. 5,000 monthly
  uniformAllowance: 10000,    // Rs. 10,000 yearly
  buildingInsuranceMax: 10000, // Rs. 10,000 yearly (updated from 5,000)
  childEducationFeeMax: 25000, // Rs. 25,000 yearly max
  childEducationFeeRate: 0.25, // 25% of actual payment
} as const;

// Tax slabs (FY 2083/84)
// Single: 1st slab 10,00,000 | Couple: 1st slab 12,00,000
export const TAX_SLABS = [
  { limit: 1000000, rate: 0.01 },   // Up to 10 lakh @ 1%
  { limit: 500000, rate: 0.10 },    // Next 5 lakh @ 10%
  { limit: 1000000, rate: 0.20 },   // Next 10 lakh @ 20%
  { limit: 1500000, rate: 0.27 },   // Next 15 lakh @ 27%
  // Remaining above 40L: 29%
] as const;

export const DESIGNATIONS = Object.keys(DESIGNATION_SALARY_MAP);
export const SERVICES = Object.keys(NEPAL_CIVIL_SERVICE_GROUPS);

// Nepal Civil Service Levels (तह) — new system + older श्रेणी ranks
export const LEVELS = [
  'तह ४ (चौथो)',
  'तह ५ (पाँचौ)',
  'तह ६ (छैठौ)',
  'तह ७ (सातौ)',
  'तह ८ (आठौ)',
  'तह ९ (नवौ)',
  'तह १० (दशौ)',
  'तह ११ (एघारौ)',
  'तह १२ (बाह्रौ)',
  // श्रेणी-based (older system, still referenced)
  'श्रेणीविहीन',
  'राजपत्र अनंकित द्वितीय',
  'राजपत्र अनंकित प्रथम',
  'राजपत्र तृतीय',
  'राजपत्र द्वितीय',
  'राजपत्र प्रथम',
  'विशिष्ट',
];

export const NEPALI_MONTHS = [
  { value: 1, en: 'Shrawan', np: 'श्रावण' },
  { value: 2, en: 'Bhadra', np: 'भाद्र' },
  { value: 3, en: 'Ashwin', np: 'आश्विन' },
  { value: 4, en: 'Kartik', np: 'कार्तिक' },
  { value: 5, en: 'Mangsir', np: 'मंसिर' },
  { value: 6, en: 'Poush', np: 'पौष' },
  { value: 7, en: 'Magh', np: 'माघ' },
  { value: 8, en: 'Falgun', np: 'फाल्गुन' },
  { value: 9, en: 'Chaitra', np: 'चैत्र' },
  { value: 10, en: 'Baishakh', np: 'बैशाख' },
  { value: 11, en: 'Jestha', np: 'जेठ' },
  { value: 12, en: 'Ashadh', np: 'आषाढ' },
] as const;
