'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Lang } from './types';

// =============================================================================
// Translation dictionaries (ported from i18n.js)
// =============================================================================
const translations: Record<Lang, Record<string, string>> = {
  en: {
    // Navigation
    app_name: 'TaxCalc Nepal',
    dashboard: 'Dashboard',
    calculator: 'Calculator',
    logout: 'Logout',
    login: 'Login',
    signup: 'Sign Up',
    login_signup: 'Login / Sign Up',

    // Auth
    welcome_back: 'Welcome Back',
    create_account: 'Create an Account',
    email_label: 'Email Address',
    password_label: 'Password',
    name_label: 'Full Name',
    dont_have_account: "Don't have an account?",
    already_have_account: 'Already have an account?',

    // Dashboard
    your_dashboard: 'Your Dashboard',
    welcome_user: 'Welcome, ',
    recent_calculations: 'Recent Calculations',
    new_calculation: 'New Calculation',
    no_calculations: "You haven't saved any calculations yet.",
    view: 'View',
    delete: 'Delete',
    date: 'Date',
    income: 'Total Income',
    tax: 'Tax Liability',
    action: 'Action',

    // Calculator — Personal Details
    personal_details: 'Personal Details',
    employment_sector: 'Employment Sector',
    sector_gov: 'Government',
    sector_semi: 'Semi-Government',
    sector_private: 'Private Sector',
    pan_no: 'PAN No.',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    marital_status: 'Marital Status',
    single: 'Single',
    couple: 'Couple',
    disability: 'Disability',
    yes: 'Yes',
    no: 'No',
    remote_area: 'Remote Area Allowance (Category)',
    none: 'None',
    area_a: 'A',
    area_b: 'B',
    area_c: 'C',
    area_d: 'D',
    area_e: 'E',
    resident_status: 'Resident Status',
    resident: 'Resident',
    non_resident: 'Non-Resident',
    designation: 'Designation',
    level: 'Level / Class',
    service: 'Service',
    group: 'Group',
    festival_month: 'Festival Month (Dashain)',

    // Calculator — Income Details
    income_details: 'Income Details',
    monthly_salary: 'Monthly Basic Salary (रु.)',
    grade_details: 'Grade Details',
    total_grades: 'Total Number of Grades',
    grade_change_month: 'Grade Change Month (0 = no change)',
    grade_amount_before: 'Grade Amount Before Increase (रु.)',
    same_grade_amount: 'Grade amount is same before and after',
    grade_amount_after: 'Grade Amount After Increase (रु.)',
    technical_grade: 'Technical Grade Monthly (रु.)',
    gov_insurance_income: 'Gov. Insurance Contribution Monthly (रु.)',
    festival_expense: 'Festival Expense (auto-calculated)',
    other_allowance: 'Other Allowances Yearly (रु.)',
    dearness_allowance: 'Dearness Allowance Monthly (रु.)',
    uniform_allowance: 'Uniform Allowance Yearly (रु.)',
    pf_deduction: 'Provident Fund',
    pension_fund: 'Pension Fund',
    private_pf: 'Provident Fund Yearly (रु.)',

    // Calculator — Deductions
    deductions: 'Deductions & Exemptions',
    cit_deduction: 'Citizen Investment Trust / CIT (Yearly रु.)',
    life_insurance: 'Life Insurance Premium (Yearly रु.)',
    health_insurance: 'Health Insurance Premium (Yearly रु.)',
    building_insurance: 'Building Insurance (Yearly रु.)',
    gov_insurance_exemption: 'Government Insurance Exemption (Yearly रु.)',
    foreign_allowance_exemption: 'Foreign Allowance Exemption (Yearly रु.)',
    other_exemptions: 'Other Legal Exemptions (Yearly रु.)',

    // Results
    tax_summary: 'Tax Summary',
    assessable_income: 'Total Assessable Income',
    total_deductions: 'Total Allowable Deductions',
    taxable_income: 'Net Taxable Income',
    total_tax: 'Total Tax Liability',
    monthly_tax: 'Monthly Tax Deduction (est.)',
    calculate_btn: 'Calculate Tax',
    save_btn: 'Save Calculation',
    export_pdf: 'Export PDF',
    export_excel: 'Export Excel',
    tax_breakdown: 'Tax Slab Breakdown',
    slab: 'Slab',
    rate: 'Rate',
    taxable_amount: 'Taxable Amount',
    tax_amount: 'Tax Amount',
    no_tax: 'No tax liability',
    autofilled: 'Auto-filled',
    expand_breakdown: 'Show Tax Breakdown',
    hide_breakdown: 'Hide Tax Breakdown',
  },
  np: {
    // Navigation
    app_name: 'कर गणना नेपाल',
    dashboard: 'ड्यासबोर्ड',
    calculator: 'क्याल्कुलेटर',
    logout: 'लगआउट',
    login: 'लगइन',
    signup: 'साइन अप',
    login_signup: 'लगइन / साइन अप',

    // Auth
    welcome_back: 'स्वागत छ',
    create_account: 'खाता खोल्नुहोस्',
    email_label: 'इमेल ठेगाना',
    password_label: 'पासवर्ड',
    name_label: 'पूरा नाम',
    dont_have_account: 'खाता छैन?',
    already_have_account: 'पहिले नै खाता छ?',

    // Dashboard
    your_dashboard: 'तपाईको ड्यासबोर्ड',
    welcome_user: 'स्वागत छ, ',
    recent_calculations: 'भर्खरका कर गणनाहरू',
    new_calculation: 'नयाँ गणना',
    no_calculations: 'तपाईंले अहिलेसम्म कुनै गणना सेभ गर्नुभएको छैन।',
    view: 'हेर्नुहोस्',
    delete: 'मेटाउनुहोस्',
    date: 'मिति',
    income: 'कुल आय',
    tax: 'कर दायित्व',
    action: 'कार्य',

    // Calculator — Personal Details
    personal_details: 'व्यक्तिगत विवरण',
    employment_sector: 'रोजगारी क्षेत्र',
    sector_gov: 'सरकारी',
    sector_semi: 'अर्ध-सरकारी',
    sector_private: 'निजी क्षेत्र',
    pan_no: 'पान नं.',
    gender: 'लिङ्ग',
    male: 'पुरुष',
    female: 'महिला',
    marital_status: 'पारिवारिक अवस्था',
    single: 'एकल',
    couple: 'दम्पत्ति',
    disability: 'अपाङ्गता',
    yes: 'हो',
    no: 'होइन',
    remote_area: 'दुर्गम क्षेत्र भत्ता (वर्ग)',
    none: 'कुनै पनि होइन',
    area_a: 'क',
    area_b: 'ख',
    area_c: 'ग',
    area_d: 'घ',
    area_e: 'ङ',
    resident_status: 'बासिन्दा/गैरबासिन्दा',
    resident: 'बासिन्दा',
    non_resident: 'गैर-बासिन्दा',
    designation: 'पद',
    level: 'श्रेणी/तह',
    service: 'सेवा',
    group: 'समूह',
    festival_month: 'चाडपर्व मान्ने महिना',

    // Calculator — Income Details
    income_details: 'आय विवरण',
    monthly_salary: 'मासिक आधारभूत तलब (रु.)',
    grade_details: 'ग्रेड विवरण',
    total_grades: 'कुल ग्रेड संख्या',
    grade_change_month: 'ग्रेड वृद्धि हुने महिना (0 = छैन)',
    grade_amount_before: 'ग्रेड रकम (वृद्धि हुनु अघि) (रु.)',
    same_grade_amount: 'वृद्धि अघि र पछि ग्रेड रकम समान छ',
    grade_amount_after: 'ग्रेड रकम (वृद्धि भएपछि) (रु.)',
    technical_grade: 'प्राविधिक ग्रेड मासिक (रु.)',
    gov_insurance_income: 'सरकारी बीमा योगदान मासिक (रु.)',
    festival_expense: 'चाडपर्व खर्च (स्वत: गणना)',
    other_allowance: 'अन्य भत्ताहरू वार्षिक (रु.)',
    dearness_allowance: 'महंगी भत्ता मासिक (रु.)',
    uniform_allowance: 'पोसाक भत्ता वार्षिक (रु.)',
    pf_deduction: 'सञ्चय कोष',
    pension_fund: 'निवृत्तिभरण कोष',
    private_pf: 'सञ्चय कोष वार्षिक (रु.)',

    // Calculator — Deductions
    deductions: 'छुट तथा सुविधाहरू',
    cit_deduction: 'नागरिक लगानी कोष / CIT (वार्षिक रु.)',
    life_insurance: 'जीवन बीमा प्रिमियम (वार्षिक रु.)',
    health_insurance: 'स्वास्थ्य बीमा प्रिमियम (वार्षिक रु.)',
    building_insurance: 'भवन बीमा (वार्षिक रु.)',
    gov_insurance_exemption: 'सरकारी बीमा छुट (वार्षिक रु.)',
    foreign_allowance_exemption: 'वैदेशिक भत्ता छुट (वार्षिक रु.)',
    other_exemptions: 'अन्य कानुनी छुट (वार्षिक रु.)',

    // Results
    tax_summary: 'कर सारांश',
    assessable_income: 'कुल निर्धारणयोग्य आय',
    total_deductions: 'कुल कट्टी (छुट)',
    taxable_income: 'करयोग्य आय',
    total_tax: 'कुल कर दायित्व',
    monthly_tax: 'मासिक कर (अनुमानित)',
    calculate_btn: 'कर गणना गर्नुहोस्',
    save_btn: 'सेभ गर्नुहोस्',
    export_pdf: 'PDF निर्यात',
    export_excel: 'Excel निर्यात',
    tax_breakdown: 'कर स्ल्याब विस्तृत विवरण',
    slab: 'स्ल्याब',
    rate: 'दर',
    taxable_amount: 'करयोग्य रकम',
    tax_amount: 'कर रकम',
    no_tax: 'कर दायित्व छैन',
    autofilled: 'स्वत: भरिएको',
    expand_breakdown: 'कर विस्तृत विवरण हेर्नुहोस्',
    hide_breakdown: 'कर विस्तृत विवरण लुकाउनुहोस्',
  },
};

// =============================================================================
// Context
// =============================================================================
interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'en',
  setLang: () => {},
  t: (key) => key,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');

  useEffect(() => {
    const stored = localStorage.getItem('app_lang') as Lang | null;
    if (stored && (stored === 'en' || stored === 'np')) {
      setLangState(stored);
    }
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem('app_lang', l);
  }, []);

  const t = useCallback(
    (key: string): string =>
      translations[lang][key] ?? translations['en'][key] ?? key,
    [lang]
  );

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
