import React, { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    dashboard: 'Dashboard',
    schemes: 'Schemes Overview',
    districts: 'District Comparison',
    analytics: 'Performance Analytics',
    reports: 'Reports',
    admin: 'Admin Panel',
    filters: 'Filters',
    clearAll: 'Clear All',
    state: 'State',
    district: 'District',
    scheme: 'Scheme',
    startDate: 'Start Date',
    endDate: 'End Date',
    searchPlaceholder: 'Search...',
    totalFundUtilization: 'Total Fund Utilization',
    activeSchemes: 'Active Schemes',
    dataPoints: 'Data Points',
    monthlyTrends: 'Monthly Trends',
    fundUtilizationByScheme: 'Fund Utilization by Scheme',
    generateReports: 'Generate Reports',
    reportConfiguration: 'Report Configuration',
    format: 'Format',
    language: 'Language',
    generateReportButton: 'Generate Report',
    recentReports: 'Recent Reports',
    totalBeneficiaries: 'Total Beneficiaries',
    fundsAllocated: 'Funds Allocated',
    fundsUtilized: 'Funds Utilized',
    avgCompletionRate: 'Avg Completion Rate',
    schemePerformanceMetrics: 'Scheme Performance Metrics',
  },
  hi: {
    dashboard: 'डैशबोर्ड',
    schemes: 'योजनाओं का अवलोकन',
    districts: 'जिला तुलना',
    analytics: 'प्रदर्शन विश्लेषण',
    reports: 'रिपोर्टें',
    admin: 'प्रशासन पैनल',
    filters: 'फ़िल्टर',
    clearAll: 'सभी साफ़ करें',
    state: 'राज्य',
    district: 'ज़िला',
    scheme: 'योजना',
    startDate: 'प्रारंभ दिनांक',
    endDate: 'समाप्ति तिथि',
    searchPlaceholder: 'खोज...',
    totalFundUtilization: 'कुल फ़ंड उपयोग',
    activeSchemes: 'सक्रिय योजनाएँ',
    dataPoints: 'डेटा बिंदु',
    monthlyTrends: 'मासिक रुझान',
    fundUtilizationByScheme: 'योजना द्वारा निधि उपयोग',
    generateReports: 'रिपोर्ट जेनरेट करें',
    reportConfiguration: 'रिपोर्ट विन्यास',
    format: 'फ़ॉर्मेट',
    language: 'भाषा',
    generateReportButton: 'रिपोर्ट बनाएं',
    recentReports: 'हाल की रिपोर्टें',
    totalBeneficiaries: 'कुल लाभार्थी',
    fundsAllocated: 'आवंटित धन',
    fundsUtilized: 'उपयोग किया गया धन',
    avgCompletionRate: 'औसत पूर्णता दर',
    schemePerformanceMetrics: 'योजना प्रदर्शन मीट्रिक्स',
  },
};

export const LangContext = createContext();

export const LangProvider = ({ children }) => {
  const [lang, setLang] = useState('en');
  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
};

export const useT = () => {
  const { lang } = useContext(LangContext);
  return (key) => translations[lang][key] || key;
};
