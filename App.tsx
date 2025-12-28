
import React, { useState, useEffect, useRef } from 'react';
import { CVData } from './types';
import CVPreview from './components/CVPreview';
import CVForm from './components/CVForm';
import { FileText, FileDown, Languages, Loader2, RotateCcw } from 'lucide-react';
import { exportToDocx } from './lib/exportDocx';
import { isArabicText } from './lib/languageUtils';
import { GoogleGenAI } from "@google/genai";

const INITIAL_DATA: CVData = {
  name: "Mohamed Abdelkhalek Mansour",
  professionalTitle: "Furniture and Home Decor Designer",
  photo: "",
  showPhoto: true,
  governorate: "Menoufia",
  country: "Egypt",
  email: "mohamedmanour@gmail.com",
  mobile: "+201271561142",
  mobile2: "",
  linkedin: "linkedin.com/in/mohamed-abdelkhalek",
  frameConfig: {
    enabled: false,
    thickness: 1,
    offset: 5
  },
  styleConfig: {
    template: 'classic',
    primaryColor: "#e5e7eb",
    fontFamily: "Cairo",
    fontSize: 11,
    headerAlignment: "left",
    sectionStyle: "filled"
  },
  layoutOrder: ["edu", "exp", "int", "vol", "extra", "course", "skills", "personal_data"],
  sections: [
    {
      id: "edu",
      title: "Education",
      items: [
        { id: "e1", date: "2021-09-01 - 2025-06-01", title: "Bachelor Degree of Commerce", description: "Faculty of Commerce, Menoufia University.", bullets: [] },
        { id: "e2", date: "2017-09-01 - 2020-06-01", title: "Zawiyat Al-Naoura Secondary School", description: "El-shohada, Menoufia.", bullets: [] }
      ]
    },
    {
      id: "exp",
      title: "Experience",
      items: [
        { id: "exp1", date: "2023-01-01 - 2024-12-01", title: "Working for Al Nour Furniture Manufacturing Company", description: "Furniture and home decor designer.", bullets: [] }
      ]
    },
    {
      id: "int",
      title: "Internships",
      items: [
        { id: "i1", date: "2023-09-01 - 2023-12-01", title: "Arkan Medical Group (Alhelal Alahmar Hospital)", description: "", bullets: [] },
        { id: "i2", date: "2023-09-01 - 2023-10-01", title: "", description: "Trainee in the Department of Accounts at the hospital.", bullets: [] }
      ]
    },
    {
      id: "vol",
      title: "Volunteer",
      items: [
        { 
          id: "v1", 
          date: "2023-08-01 - Present", 
          title: "Volunteer, University Center for Career Development, Menoufia (UCCD).", 
          description: "", 
          bullets: [
            "Organizing more than 5 info sessions.",
            "Communication with business owners.",
            "Organizing courses for the American Chamber of Commerce",
            "Specialized in photographing the activities of the center",
            "Editing the Center's Events Videos",
            "Follow-up with university students and marketing for the center"
          ] 
        }
      ]
    },
    {
      id: "extra",
      title: "Extracurricular Activities",
      items: [
        { id: "ext1", date: "2023-01-01 - 2024-12-01", title: "Volunteer at the Young Egyptians Entity (EYE) of the Ministry of Youth and Sports", description: "Head of Graphics Committee", bullets: [] },
        { id: "ext2", date: "2022-10-01 - 2024-12-01", title: "Volunteer in the Energy team, Faculty of Commerce, Menoufia University", description: "Head of Graphics Committee", bullets: [] }
      ]
    },
    {
      id: "course",
      title: "Courses",
      items: [
        { 
          id: "c1", 
          date: "2024-01-01", 
          title: "Marketing course from the American Chamber of Commerce at the University Center for Career Development, Menoufia University.", 
          description: "", 
          bullets: ["Identify target customers", "Determine the customer's need", "Start Up Strategies"] 
        },
        { id: "c2", date: "2024-01-01", title: "Seals course from the American Chamber of Commerce at the University Center for Career Development, Menoufia University.", description: "", bullets: [] },
        { id: "c3", date: "2023-11-01", title: "English Course from the University Center for Career Development.", description: "", bullets: [] },
        { id: "c4", date: "2023-09-01", title: "Communication skills from the University Center for Career Development.", description: "", bullets: [] }
      ]
    }
  ],
  skills: [
    {
      id: "soft",
      title: "Personal Skills",
      items: ["Multitasking.", "Social & Flexibility.", "Time Management.", "Relationship Management."]
    },
    {
      id: "tech",
      title: "Technical Skills",
      items: ["Designing architectural plans according to engineering standards.", "Transforming ideas into clear visual models.", "Analyzing architectural drawings."]
    },
    {
      id: "lang",
      title: "Language Skills",
      items: ["Arabic (Mother Tongue)", "English (Good)"]
    },
    {
      id: "comp",
      title: "Computer Skills",
      items: ["Microsoft Office (Word, Excel, PowerPoint)"]
    }
  ],
  personalData: {
    gender: "Male",
    maritalStatus: "Single",
    dateOfBirth: "2002-11-30"
  }
};

const BLANK_DATA: CVData = {
  name: "",
  professionalTitle: "",
  photo: "",
  showPhoto: true,
  governorate: "",
  country: "",
  email: "",
  mobile: "",
  mobile2: "",
  linkedin: "",
  frameConfig: {
    enabled: false,
    thickness: 1,
    offset: 5
  },
  styleConfig: {
    primaryColor: "#e5e7eb",
    fontFamily: "Cairo",
    fontSize: 11,
    headerAlignment: "left",
    sectionStyle: "filled"
  },
  layoutOrder: ["edu", "exp", "int", "vol", "extra", "course", "skills", "personal_data"],
  sections: [
    { id: "edu", title: "Education", items: [] },
    { id: "exp", title: "Experience", items: [] },
    { id: "int", title: "Internships", items: [] },
    { id: "vol", title: "Volunteer", items: [] },
    { id: "extra", title: "Extracurricular Activities", items: [] },
    { id: "course", title: "Courses", items: [] }
  ],
  skills: [],
  personalData: {
    gender: "",
    maritalStatus: "",
    dateOfBirth: ""
  }
};

export default function App() {
  const [data, setData] = useState<CVData>(INITIAL_DATA);
  const [isExporting, setIsExporting] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const isRtl = isArabicText(data.name);
  const lastLangRef = useRef(isRtl);

  useEffect(() => {
    const currentIsArabic = isArabicText(data.name);
    if (currentIsArabic !== lastLangRef.current && data.name.trim().length > 3) {
      handleAutoTranslate(currentIsArabic);
      lastLangRef.current = currentIsArabic;
    }
  }, [data.name]);

  const handleAutoTranslate = async (toArabic: boolean) => {
    setIsTranslating(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const targetLang = toArabic ? "Arabic" : "English";
    
    try {
      const prompt = `Translate the following professional CV content into ${targetLang}. 
      Return ONLY a JSON object with the exact same structure. 
      
      CRITICAL INSTRUCTIONS:
      1. Translate all section titles (e.g., 'Education', 'Experience').
      2. Translate all 'skills' group titles (e.g., 'Soft Skills', 'Technical Skills').
      3. Translate all bullet points and skill items.
      4. Keep dates, emails, and standard software names (e.g., 'Excel', 'Word') unchanged unless translation is required for context.
      5. Target tone: Formal and professional for a CV.
      
      Content to translate:
      ${JSON.stringify({
        governorate: data.governorate,
        country: data.country,
        sections: data.sections,
        skills: data.skills,
        personalData: data.personalData
      }, null, 2)}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const translated = JSON.parse(response.text);
      setData(prev => ({
        ...prev,
        ...translated
      }));
    } catch (error) {
      console.error("Translation failed:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleDocxExport = async () => {
    setIsExporting(true);
    try {
      await exportToDocx(data);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to export Word document.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleReset = () => {
    const confirmMessage = isRtl 
      ? "هل أنت متأكد من رغبتك في مسح كافة البيانات؟ سيتم تفريغ السيرة الذاتية بالكامل." 
      : "Are you sure you want to clear all data? This will empty the CV completely.";
    
    if (window.confirm(confirmMessage)) {
      setData(BLANK_DATA);
      lastLangRef.current = false;
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row-reverse bg-slate-100 font-['Cairo',_sans-serif]">
      <div className={`w-full md:w-1/2 lg:w-[45%] h-full md:h-screen overflow-y-auto bg-white border-l border-slate-200 no-print p-6 relative`} dir={isRtl ? 'rtl' : 'ltr'}>
        {isTranslating && (
          <div className="absolute inset-0 bg-white/80 z-50 flex flex-col items-center justify-center backdrop-blur-sm">
            <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 flex flex-col items-center">
              <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
              <p className="font-bold text-slate-700 text-lg animate-pulse">
                {isRtl ? 'جاري ترجمة المحتوى بذكاء...' : 'Smart translating content...'}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-4 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg shadow-lg">
                <FileText className="text-white" size={24} />
              </div>
              <div className="flex flex-col">
                <h1 className="text-lg font-extrabold text-slate-900 leading-tight">
                  {isRtl ? 'منصة المهندس محمد عبد الخالق' : 'Eng. Mohamed Abdelkhalek Platform'}
                </h1>
                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">
                  {isRtl ? 'لتصميم السير الذاتية الاحترافية' : 'Professional CV Designer'}
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={handleDocxExport}
              disabled={isExporting}
              className={`flex-[2] flex items-center justify-center gap-2 ${isExporting ? 'bg-slate-400' : 'bg-emerald-600 hover:bg-emerald-700'} text-white px-4 py-3 rounded-xl transition-all shadow-md active:scale-95 text-sm font-bold uppercase tracking-wide`}
            >
              <FileDown size={18} />
              <span>{isExporting ? (isRtl ? 'جاري التصدير...' : 'Exporting...') : (isRtl ? 'تصدير بصيغة Word' : 'Export Word Doc')}</span>
            </button>
            <button 
              onClick={handleReset}
              className="flex-1 flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-3 rounded-xl transition-all border border-slate-200 active:scale-95 text-sm font-bold uppercase tracking-wide"
            >
              <RotateCcw size={18} />
              <span>{isRtl ? 'مسح الكل' : 'Clear All'}</span>
            </button>
          </div>
        </div>

        <CVForm data={data} setData={setData} />
      </div>

      <div className="w-full md:w-1/2 lg:w-[55%] h-full md:h-screen overflow-y-auto bg-slate-200 flex justify-center p-4 md:p-8 lg:p-12 print:p-0 print:bg-white print:w-full print:h-auto overflow-x-hidden">
        <div className="w-full max-w-[210mm] bg-white shadow-2xl print:shadow-none min-h-[297mm] transition-all duration-300 relative">
          <CVPreview data={data} />
        </div>
      </div>
    </div>
  );
}
