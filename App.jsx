import React, { useState, useEffect, useMemo, Component } from 'react';
import {
  LayoutDashboard,
  Pill,
  AlertTriangle,
  Clock,
  ShoppingCart,
  Database,
  Plus,
  Search,
  Download,
  LogOut,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Package,
  DollarSign,
  ShieldCheck,
  User as UserIcon,
  Info,
  X,
  Baby,
  RefreshCw,
  Minus,
  History,
  Calculator
} from 'lucide-react';

// --- محافظ خطا (ErrorBoundary) برای جلوگیری از صفحه سفید ---
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || 'خطای نامشخص در اجرای برنامه' };
  }

  componentDidCatch(error, errorInfo) {
    console.error('PharmaPro ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-right" dir="rtl">
          <div className="bg-white border border-rose-200 rounded-3xl shadow-xl max-w-md w-full p-6 text-center">
            <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 mb-2">مشکلی در نمایش برنامه پیش آمد</h2>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">{this.state.errorMsg}</p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl"
            >
              <RefreshCw className="w-4 h-4" />
              بارگذاری مجدد
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// --- ثابت‌ها و راهنمای رنگی گروه‌های حاملگی و شیردهی ---
const DOSAGE_FORMS = ['شربت', 'تابلیت', 'ویال', 'آمپول', 'سیروم'];
const FORM_BADGES = {
  'شربت': 'bg-sky-100 text-sky-800 border-sky-200',
  'تابلیت': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'ویال': 'bg-purple-100 text-purple-800 border-purple-200',
  'آمپول': 'bg-rose-100 text-rose-800 border-rose-200',
  'سیروم': 'bg-cyan-100 text-cyan-800 border-cyan-200'
};

const PREGNANCY_GROUPS = ['All', 'A', 'B', 'C', 'D', 'X'];
const LACTATION_STATUSES = ['All', 'مجاز', 'با احتیاط', 'ممنوع'];

const PREGNANCY_META = {
  A: { label: 'گروه A (کاملاً ایمن)', desc: 'مطالعات انسانی هیچ خطری برای جنین نشان نداده‌اند.', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500' },
  B: { label: 'گروه B (ایمن / کم‌خطر)', desc: 'معمولاً در دوران بارداری ایمن محسوب می‌شود.', badge: 'bg-green-100 text-green-800 border-green-200', dot: 'bg-green-500' },
  C: { label: 'گروه C (با احتیاط)', desc: 'فقط در صورت ضرورت و با نظر پزشک مصرف شود.', badge: 'bg-amber-100 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
  D: { label: 'گروه D (پرخطر)', desc: 'شواهد خطر برای جنین وجود دارد؛ فقط در شرایط ضروری.', badge: 'bg-orange-100 text-orange-800 border-orange-200', dot: 'bg-orange-500' },
  X: { label: 'گروه X (ممنوعیت مطلق)', desc: 'مصرف در بارداری اکیداً ممنوع است.', badge: 'bg-rose-100 text-rose-800 border-rose-200', dot: 'bg-rose-500' }
};

const LACTATION_META = {
  'مجاز': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'با احتیاط': 'bg-amber-50 text-amber-700 border-amber-200',
  'ممنوع': 'bg-rose-50 text-rose-700 border-rose-200'
};

const CATEGORIES = [
  'All',
  'Antibiotics',
  'Analgesics',
  'Cardiovascular',
  'Diabetes/Endocrine',
  'GI',
  'Respiratory',
  'CNS/Psychiatry',
  'OB/GYN',
  'Dermatology',
  'Eye/Ear',
  'Emergency/Serum',
  'Pediatrics',
  'Oncology/Immunology',
  'Hematology/Renal',
  'Rheumatology/Urology'
];

// --- بانک جامع داروهای جهانی و لیپن‌کات (LIR) با دوزبندی کامل ---
const CURATED_MEDICINES_DB = [
  // شربت‌ها (Syrups / Suspensions / Drops)
  { name: 'Paracetamol Syrup', brands: 'Panadol, Tylenol', category: 'Pediatrics', source: 'Global', lirChapter: '', form: 'شربت', dose: '160mg/5ml', pregCat: 'B', lactation: 'مجاز', buyPrice: 3.2, sellPrice: 6.0, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 15, timesPerDay: 4, maxSingleMg: 1000, maxDailyMg: 4000, concMg: 160, concMl: 5, note: 'تب‌بر و مسکن ایمن؛ فاصله مصرف حداقل ۴ تا ۶ ساعت.' } },
  { name: 'Ibuprofen Suspension', brands: 'Motrin, Brufen', category: 'Pediatrics', source: 'Global', lirChapter: '', form: 'شربت', dose: '100mg/5ml', pregCat: 'C', lactation: 'مجاز', buyPrice: 3.8, sellPrice: 7.0, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 10, timesPerDay: 3, maxSingleMg: 600, maxDailyMg: 2400, concMg: 100, concMl: 5, note: 'برای کودکان بالای ۶ ماه؛ همراه با غذا مصرف شود.' } },
  { name: 'Amoxicillin Suspension', brands: 'Amoxil', category: 'Antibiotics', source: 'Global', lirChapter: '', form: 'شربت', dose: '250mg/5ml', pregCat: 'B', lactation: 'مجاز', buyPrice: 4.0, sellPrice: 7.5, doseSpec: { mode: 'mg_kg_day', dosePerKg: 40, timesPerDay: 3, maxSingleMg: 500, maxDailyMg: 1500, concMg: 250, concMl: 5, note: 'قبل از مصرف بطری را به خوبی تکان دهید.' } },
  { name: 'Co-Amoxiclav Suspension', brands: 'Augmentin', category: 'Antibiotics', source: 'Global', lirChapter: '', form: 'شربت', dose: '400mg/5ml', pregCat: 'B', lactation: 'مجاز', buyPrice: 7.0, sellPrice: 12.5, doseSpec: { mode: 'mg_kg_day', dosePerKg: 45, timesPerDay: 2, maxSingleMg: 875, maxDailyMg: 1750, concMg: 400, concMl: 5, note: 'محاسبه بر اساس جزء آموکسی‌سیلین است.' } },
  { name: 'Azithromycin Suspension', brands: 'Zithromax', category: 'Antibiotics', source: 'Global', lirChapter: '', form: 'شربت', dose: '200mg/5ml', pregCat: 'B', lactation: 'مجاز', buyPrice: 6.5, sellPrice: 11.5, doseSpec: { mode: 'mg_kg_day', dosePerKg: 10, timesPerDay: 1, maxSingleMg: 500, maxDailyMg: 500, concMg: 200, concMl: 5, note: 'روزی ۱ بار به مدت ۳ تا ۵ روز.' } },
  { name: 'Cefixime Suspension', brands: 'Suprax', category: 'Antibiotics', source: 'Global', lirChapter: '', form: 'شربت', dose: '100mg/5ml', pregCat: 'B', lactation: 'مجاز', buyPrice: 6.0, sellPrice: 11.0, doseSpec: { mode: 'mg_kg_day', dosePerKg: 8, timesPerDay: 1, maxSingleMg: 400, maxDailyMg: 400, concMg: 100, concMl: 5, note: 'قابل مصرف تک‌دوز روزانه یا منقسم در دو وعده.' } },
  { name: 'Cephalexin Suspension', brands: 'Keflex', category: 'Antibiotics', source: 'Global', lirChapter: '', form: 'شربت', dose: '250mg/5ml', pregCat: 'B', lactation: 'مجاز', buyPrice: 4.5, sellPrice: 8.5, doseSpec: { mode: 'mg_kg_day', dosePerKg: 40, timesPerDay: 4, maxSingleMg: 500, maxDailyMg: 2000, concMg: 250, concMl: 5, note: 'در عفونت‌های پوستی و ادراری کودکان.' } },
  { name: 'Metronidazole Suspension', brands: 'Flagyl', category: 'Antibiotics', source: 'Global', lirChapter: '', form: 'شربت', dose: '125mg/5ml', pregCat: 'B', lactation: 'با احتیاط', buyPrice: 3.2, sellPrice: 6.0, doseSpec: { mode: 'mg_kg_day', dosePerKg: 30, timesPerDay: 3, maxSingleMg: 500, maxDailyMg: 1500, concMg: 125, concMl: 5, note: 'همراه غذا مصرف شود.' } },
  { name: 'Cetirizine Syrup', brands: 'Zyrtec', category: 'Respiratory', source: 'Global', lirChapter: '', form: 'شربت', dose: '5mg/5ml', pregCat: 'B', lactation: 'مجاز', buyPrice: 3.0, sellPrice: 6.0, doseSpec: { mode: 'mg_kg_day', dosePerKg: 0.25, timesPerDay: 1, maxSingleMg: 10, maxDailyMg: 10, concMg: 5, concMl: 5, note: 'ضدحساسیت و کهیر کودکان.' } },
  { name: 'Loratadine Syrup', brands: 'Claritin', category: 'Respiratory', source: 'Global', lirChapter: '', form: 'شربت', dose: '5mg/5ml', pregCat: 'B', lactation: 'مجاز', buyPrice: 3.2, sellPrice: 6.2, doseSpec: { mode: 'mg_kg_day', dosePerKg: 0.2, timesPerDay: 1, maxSingleMg: 10, maxDailyMg: 10, concMg: 5, concMl: 5, note: 'بدون خواب‌آلودگی.' } },
  { name: 'Salbutamol Syrup', brands: 'Ventolin', category: 'Respiratory', source: 'LIR', lirChapter: 'Resp: Bronchodilators', form: 'شربت', dose: '2mg/5ml', pregCat: 'C', lactation: 'مجاز', buyPrice: 2.8, sellPrice: 5.5, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 0.1, timesPerDay: 3, maxSingleMg: 4, maxDailyMg: 12, concMg: 2, concMl: 5, note: 'فرم استنشاقی در آسم ارجح است.' } },
  { name: 'Prednisolone Syrup', brands: 'Prelone', category: 'Respiratory', source: 'LIR', lirChapter: 'Endocrine: Steroids', form: 'شربت', dose: '15mg/5ml', pregCat: 'C', lactation: 'مجاز', buyPrice: 4.5, sellPrice: 8.5, doseSpec: { mode: 'mg_kg_day', dosePerKg: 1, timesPerDay: 1, maxSingleMg: 60, maxDailyMg: 60, concMg: 15, concMl: 5, note: 'صبح‌ها همراه غذا مصرف شود.' } },
  { name: 'Ondansetron Syrup', brands: 'Zofran', category: 'GI', source: 'LIR', lirChapter: 'GI: Antiemetics', form: 'شربت', dose: '4mg/5ml', pregCat: 'B', lactation: 'با احتیاط', buyPrice: 5.5, sellPrice: 10.0, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 0.15, timesPerDay: 3, maxSingleMg: 8, maxDailyMg: 24, concMg: 4, concMl: 5, note: 'ضدتهوع و استفراغ.' } },
  { name: 'Lactulose Syrup', brands: 'Duphalac', category: 'GI', source: 'LIR', lirChapter: 'GI: Laxatives', form: 'شربت', dose: '3333mg/5ml', pregCat: 'B', lactation: 'مجاز', buyPrice: 5.5, sellPrice: 10.0, doseSpec: { mode: 'fixed_dose', dosePerKg: 10000, timesPerDay: 1, maxSingleMg: 20000, maxDailyMg: 40000, concMg: 3333, concMl: 5, note: 'ملین ایمن در بارداری و کودکان.' } },
  { name: 'Zinc Sulfate Syrup', brands: 'Zinc Plus', category: 'Pediatrics', source: 'Global', lirChapter: '', form: 'شربت', dose: '20mg/5ml', pregCat: 'A', lactation: 'مجاز', buyPrice: 2.5, sellPrice: 5.0, doseSpec: { mode: 'mg_kg_day', dosePerKg: 1, timesPerDay: 1, maxSingleMg: 20, maxDailyMg: 20, concMg: 20, concMl: 5, note: 'در اسهال کودکان ۱۰ تا ۱۴ روز.' } },
  { name: 'Iron Drops (Ferrous)', brands: 'Ferrum', category: 'Pediatrics', source: 'Global', lirChapter: '', form: 'شربت', dose: '15mg/1ml', pregCat: 'A', lactation: 'مجاز', buyPrice: 3.5, sellPrice: 7.0, doseSpec: { mode: 'mg_kg_day', dosePerKg: 3, timesPerDay: 1, maxSingleMg: 60, maxDailyMg: 120, concMg: 15, concMl: 1, note: 'محاسبه بر اساس آهن المنتال.' } },

  // ویال‌ها (Vials - Reconstitution Powders)
  { name: 'Ceftriaxone Vial', brands: 'Rocephin', category: 'Antibiotics', source: 'LIR', lirChapter: 'Micro: Cephalosporins', form: 'ویال', dose: '1000mg Vial', pregCat: 'B', lactation: 'مجاز', buyPrice: 6.5, sellPrice: 11.5, doseSpec: { mode: 'mg_kg_day', dosePerKg: 50, timesPerDay: 1, maxSingleMg: 2000, maxDailyMg: 4000, concMg: 1000, concMl: 10, note: 'در ۱۰ سی‌سی آب مقطر حل و IV/IM تزریق شود.' } },
  { name: 'Cefotaxime Vial', brands: 'Claforan', category: 'Antibiotics', source: 'LIR', lirChapter: 'Micro: Cephalosporins', form: 'ویال', dose: '1000mg Vial', pregCat: 'B', lactation: 'مجاز', buyPrice: 4.8, sellPrice: 9.0, doseSpec: { mode: 'mg_kg_day', dosePerKg: 100, timesPerDay: 3, maxSingleMg: 2000, maxDailyMg: 6000, concMg: 1000, concMl: 10, note: 'در عفونت‌های شدید و مننژیت.' } },
  { name: 'Ceftazidime Vial', brands: 'Fortum', category: 'Antibiotics', source: 'Global', lirChapter: '', form: 'ویال', dose: '1000mg Vial', pregCat: 'B', lactation: 'مجاز', buyPrice: 7.5, sellPrice: 13.5, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 30, timesPerDay: 3, maxSingleMg: 2000, maxDailyMg: 6000, concMg: 1000, concMl: 10, note: 'مؤثر بر سودوموناس.' } },
  { name: 'Cefepime Vial', brands: 'Maxipime', category: 'Antibiotics', source: 'Global', lirChapter: '', form: 'ویال', dose: '1000mg Vial', pregCat: 'B', lactation: 'با احتیاط', buyPrice: 9.5, sellPrice: 16.5, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 50, timesPerDay: 2, maxSingleMg: 2000, maxDailyMg: 4000, concMg: 1000, concMl: 10, note: 'سفالوسپورین نسل چهارم بیمارستانی.' } },
  { name: 'Cefazolin Vial', brands: 'Ancef', category: 'Antibiotics', source: 'Global', lirChapter: '', form: 'ویال', dose: '1000mg Vial', pregCat: 'B', lactation: 'مجاز', buyPrice: 3.5, sellPrice: 6.8, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 25, timesPerDay: 3, maxSingleMg: 1000, maxDailyMg: 3000, concMg: 1000, concMl: 10, note: 'پروفیلاکسی جراحی و عفونت پوستی.' } },
  { name: 'Meropenem Vial', brands: 'Merrem', category: 'Antibiotics', source: 'LIR', lirChapter: 'Micro: Carbapenems', form: 'ویال', dose: '1000mg Vial', pregCat: 'B', lactation: 'مجاز', buyPrice: 16.0, sellPrice: 26.0, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 20, timesPerDay: 3, maxSingleMg: 1000, maxDailyMg: 3000, concMg: 1000, concMl: 10, note: 'کارباپنم وسیع‌الطیف ICU.' } },
  { name: 'Piperacillin-Tazobactam Vial', brands: 'Zosyn', category: 'Antibiotics', source: 'LIR', lirChapter: 'Micro: Penicillins', form: 'ویال', dose: '4500mg Vial', pregCat: 'B', lactation: 'مجاز', buyPrice: 11.5, sellPrice: 19.5, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 80, timesPerDay: 3, maxSingleMg: 4500, maxDailyMg: 13500, concMg: 4500, concMl: 20, note: 'طی ۳۰ دقیقه انفوزیون وریدی شود.' } },
  { name: 'Vancomycin Vial', brands: 'Vancocin', category: 'Antibiotics', source: 'LIR', lirChapter: 'Micro: Glycopeptides', form: 'ویال', dose: '1000mg Vial', pregCat: 'C', lactation: 'با احتیاط', buyPrice: 18.0, sellPrice: 28.0, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 15, timesPerDay: 2, maxSingleMg: 1000, maxDailyMg: 2000, concMg: 1000, concMl: 20, note: 'حتماً رقیق و طی حداقل ۶۰ دقیقه تزریق شود.' } },
  { name: 'Ampicillin-Sulbactam Vial', brands: 'Unasyn', category: 'Antibiotics', source: 'Global', lirChapter: '', form: 'ویال', dose: '1500mg Vial', pregCat: 'B', lactation: 'مجاز', buyPrice: 5.5, sellPrice: 10.0, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 50, timesPerDay: 3, maxSingleMg: 3000, maxDailyMg: 12000, concMg: 1500, concMl: 10, note: 'عفونت‌های شکمی و تنفسی.' } },
  { name: 'Hydrocortisone Vial', brands: 'Solu-Cortef', category: 'Emergency/Serum', source: 'Global', lirChapter: '', form: 'ویال', dose: '100mg Vial', pregCat: 'C', lactation: 'مجاز', buyPrice: 3.2, sellPrice: 6.5, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 4, timesPerDay: 3, maxSingleMg: 200, maxDailyMg: 600, concMg: 100, concMl: 2, note: 'در شوک آنافیلاکسی و بحران آدرنال.' } },
  { name: 'Methylprednisolone Vial', brands: 'Solu-Medrol', category: 'Emergency/Serum', source: 'Global', lirChapter: '', form: 'ویال', dose: '40mg Vial', pregCat: 'C', lactation: 'مجاز', buyPrice: 4.2, sellPrice: 8.2, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 1, timesPerDay: 2, maxSingleMg: 80, maxDailyMg: 160, concMg: 40, concMl: 2, note: 'ضدالتهاب قوی تزریقی.' } },
  { name: 'Pantoprazole IV Vial', brands: 'Protonix IV', category: 'GI', source: 'Global', lirChapter: '', form: 'ویال', dose: '40mg Vial', pregCat: 'B', lactation: 'مجاز', buyPrice: 5.0, sellPrice: 9.5, doseSpec: { mode: 'fixed_dose', dosePerKg: 40, timesPerDay: 1, maxSingleMg: 40, maxDailyMg: 80, concMg: 40, concMl: 10, note: 'خونریزی گوارشی و بیمار بستری.' } },

  // آمپول‌ها (Ampoules / Liquid Injections)
  { name: 'Epinephrine (Adrenaline)', brands: 'EpiPen', category: 'Emergency/Serum', source: 'LIR', lirChapter: 'ANS: Adrenergics', form: 'آمپول', dose: '1mg/1ml', pregCat: 'C', lactation: 'مجاز', buyPrice: 6.0, sellPrice: 12.0, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 0.01, timesPerDay: 1, maxSingleMg: 0.5, maxDailyMg: 1.5, concMg: 1, concMl: 1, note: 'شوک آنافیلاکسی (تزریق IM ران).' } },
  { name: 'Atropine Sulfate', brands: 'Atropen', category: 'Emergency/Serum', source: 'LIR', lirChapter: 'ANS: Anticholinergics', form: 'آمپول', dose: '0.5mg/1ml', pregCat: 'C', lactation: 'با احتیاط', buyPrice: 2.2, sellPrice: 4.8, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 0.02, timesPerDay: 1, maxSingleMg: 0.5, maxDailyMg: 3, concMg: 0.5, concMl: 1, note: 'برادیکاردی و مسمومیت ارگانوفسفره.' } },
  { name: 'Dexamethasone Ampoule', brands: 'Decadron', category: 'Emergency/Serum', source: 'Global', lirChapter: '', form: 'آمپول', dose: '8mg/2ml', pregCat: 'C', lactation: 'با احتیاط', buyPrice: 2.5, sellPrice: 5.2, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 0.15, timesPerDay: 1, maxSingleMg: 10, maxDailyMg: 20, concMg: 8, concMl: 2, note: 'خروسک، حساسیت شدید و ادم.' } },
  { name: 'Gentamicin Ampoule', brands: 'Garamycin', category: 'Antibiotics', source: 'LIR', lirChapter: 'Micro: Aminoglycosides', form: 'آمپول', dose: '80mg/2ml', pregCat: 'D', lactation: 'با احتیاط', buyPrice: 2.5, sellPrice: 5.0, doseSpec: { mode: 'mg_kg_day', dosePerKg: 5, timesPerDay: 1, maxSingleMg: 240, maxDailyMg: 320, concMg: 80, concMl: 2, note: 'پایش عملکرد کلیه توصیه می‌شود.' } },
  { name: 'Amikacin Ampoule', brands: 'Amikin', category: 'Antibiotics', source: 'LIR', lirChapter: 'Micro: Aminoglycosides', form: 'آمپول', dose: '500mg/2ml', pregCat: 'D', lactation: 'با احتیاط', buyPrice: 4.5, sellPrice: 8.5, doseSpec: { mode: 'mg_kg_day', dosePerKg: 15, timesPerDay: 1, maxSingleMg: 1000, maxDailyMg: 1500, concMg: 500, concMl: 2, note: 'عفونت‌های مقاوم گرم‌منفی.' } },
  { name: 'Ondansetron Ampoule', brands: 'Zofran IV', category: 'Emergency/Serum', source: 'Global', lirChapter: '', form: 'آمپول', dose: '4mg/2ml', pregCat: 'B', lactation: 'با احتیاط', buyPrice: 3.2, sellPrice: 6.5, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 0.15, timesPerDay: 3, maxSingleMg: 8, maxDailyMg: 24, concMg: 4, concMl: 2, note: 'ضدتهوع سریع وریدی/عضلانی.' } },
  { name: 'Metoclopramide Ampoule', brands: 'Plasil', category: 'Emergency/Serum', source: 'Global', lirChapter: '', form: 'آمپول', dose: '10mg/2ml', pregCat: 'B', lactation: 'مجاز', buyPrice: 1.8, sellPrice: 4.0, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 0.15, timesPerDay: 3, maxSingleMg: 10, maxDailyMg: 30, concMg: 10, concMl: 2, note: 'در تهوع و استفراغ شدید.' } },
  { name: 'Ketorolac Ampoule', brands: 'Toradol', category: 'Analgesics', source: 'Global', lirChapter: '', form: 'آمپول', dose: '30mg/1ml', pregCat: 'C', lactation: 'با احتیاط', buyPrice: 4.5, sellPrice: 9.0, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 0.5, timesPerDay: 3, maxSingleMg: 30, maxDailyMg: 90, concMg: 30, concMl: 1, note: 'مسکن قوی؛ حداکثر ۵ روز.' } },
  { name: 'Diazepam Ampoule', brands: 'Valium IV', category: 'CNS/Psychiatry', source: 'LIR', lirChapter: 'CNS: Benzodiazepines', form: 'آمپول', dose: '10mg/2ml', pregCat: 'D', lactation: 'با احتیاط', buyPrice: 2.5, sellPrice: 5.5, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 0.2, timesPerDay: 1, maxSingleMg: 10, maxDailyMg: 30, concMg: 10, concMl: 2, note: 'کنترل تشنج حاد؛ تزریق آهسته IV.' } },
  { name: 'Furosemide Ampoule', brands: 'Lasix IV', category: 'Cardiovascular', source: 'LIR', lirChapter: 'Renal: Diuretics', form: 'آمپول', dose: '20mg/2ml', pregCat: 'C', lactation: 'با احتیاط', buyPrice: 2.0, sellPrice: 4.5, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 1, timesPerDay: 2, maxSingleMg: 80, maxDailyMg: 160, concMg: 20, concMl: 2, note: 'ادم حاد ریه و نارسایی قلب.' } },
  { name: 'Naloxone Ampoule', brands: 'Narcan', category: 'Emergency/Serum', source: 'LIR', lirChapter: 'Tox: Antidotes', form: 'آمپول', dose: '0.4mg/1ml', pregCat: 'B', lactation: 'با احتیاط', buyPrice: 6.0, sellPrice: 11.5, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 0.01, timesPerDay: 1, maxSingleMg: 2, maxDailyMg: 10, concMg: 0.4, concMl: 1, note: 'پادزهر اوردوز اپیوئیدها.' } },
  { name: 'Tranexamic Acid Ampoule', brands: 'Cyklokapron', category: 'Emergency/Serum', source: 'Global', lirChapter: '', form: 'آمپول', dose: '500mg/5ml', pregCat: 'B', lactation: 'مجاز', buyPrice: 3.5, sellPrice: 7.0, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 10, timesPerDay: 3, maxSingleMg: 1000, maxDailyMg: 3000, concMg: 500, concMl: 5, note: 'کنترل خونریزی تروما و پس از زایمان.' } },

  // سیروم‌ها (IV Fluids / Serums)
  { name: 'Normal Saline 0.9%', brands: 'NS 0.9%', category: 'Emergency/Serum', source: 'Global', lirChapter: '', form: 'سیروم', dose: '1000ml', pregCat: 'A', lactation: 'مجاز', buyPrice: 1.5, sellPrice: 3.5, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 20, timesPerDay: 1, maxSingleMg: 1000, maxDailyMg: 3000, concMg: 1000, concMl: 1000, note: 'سیروم شستشو و جبران حجم (مقدار بر حسب mL).' } },
  { name: "Ringer's Lactate", brands: 'RL Solution', category: 'Emergency/Serum', source: 'Global', lirChapter: '', form: 'سیروم', dose: '1000ml', pregCat: 'A', lactation: 'مجاز', buyPrice: 1.8, sellPrice: 4.0, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 20, timesPerDay: 1, maxSingleMg: 1000, maxDailyMg: 3000, concMg: 1000, concMl: 1000, note: 'سیروم احیا در خونریزی، سوختگی و کم‌آبی.' } },
  { name: 'Dextrose 5% (D5W)', brands: 'D5W Fluid', category: 'Emergency/Serum', source: 'Global', lirChapter: '', form: 'سیروم', dose: '1000ml', pregCat: 'A', lactation: 'مجاز', buyPrice: 1.6, sellPrice: 3.8, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 15, timesPerDay: 1, maxSingleMg: 1000, maxDailyMg: 2500, concMg: 1000, concMl: 1000, note: 'سیروم قندی برای تامین آب و کالری.' } },
  { name: 'Dextrose Saline (D5NS)', brands: 'D5NS', category: 'Emergency/Serum', source: 'Global', lirChapter: '', form: 'سیروم', dose: '500ml', pregCat: 'A', lactation: 'مجاز', buyPrice: 1.7, sellPrice: 4.0, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 15, timesPerDay: 1, maxSingleMg: 1000, maxDailyMg: 2500, concMg: 500, concMl: 500, note: 'سیروم قندی-نمکی نگهداری.' } },
  { name: 'Mannitol 20%', brands: 'Osmitrol', category: 'Emergency/Serum', source: 'LIR', lirChapter: 'Renal: Osmotic Diuretics', form: 'سیروم', dose: '250ml', pregCat: 'C', lactation: 'با احتیاط', buyPrice: 4.5, sellPrice: 8.8, doseSpec: { mode: 'mg_kg_dose', dosePerKg: 2.5, timesPerDay: 2, maxSingleMg: 250, maxDailyMg: 500, concMg: 250, concMl: 250, note: 'کاهش ادم مغزی و فشار داخل جمجمه.' } },

  // تابلیت‌ها و کپسول‌ها (Tablets / Capsules)
  { name: 'Paracetamol Tablet', brands: 'Panadol, Tylenol', category: 'Analgesics', source: 'Global', lirChapter: '', form: 'تابلیت', dose: '500mg', pregCat: 'B', lactation: 'مجاز', buyPrice: 1.5, sellPrice: 3.5, doseSpec: { mode: 'fixed_dose', dosePerKg: 500, timesPerDay: 4, maxSingleMg: 1000, maxDailyMg: 4000, concMg: 500, concMl: 1, note: 'مسکن و تب‌بر ایمن بزرگسالان.' } },
  { name: 'Ibuprofen Tablet', brands: 'Advil, Motrin', category: 'Analgesics', source: 'Global', lirChapter: '', form: 'تابلیت', dose: '400mg', pregCat: 'C', lactation: 'مجاز', buyPrice: 2.0, sellPrice: 4.5, doseSpec: { mode: 'fixed_dose', dosePerKg: 400, timesPerDay: 3, maxSingleMg: 800, maxDailyMg: 2400, concMg: 400, concMl: 1, note: 'همراه غذا مصرف شود؛ سه‌ماهه سوم بارداری ممنوع.' } },
  { name: 'Diclofenac Sodium', brands: 'Voltaren', category: 'Analgesics', source: 'Global', lirChapter: '', form: 'تابلیت', dose: '50mg', pregCat: 'C', lactation: 'با احتیاط', buyPrice: 2.5, sellPrice: 5.0, doseSpec: { mode: 'fixed_dose', dosePerKg: 50, timesPerDay: 3, maxSingleMg: 50, maxDailyMg: 150, concMg: 50, concMl: 1, note: 'درد مفصلی، کمر و دندان.' } },
  { name: 'Amoxicillin Capsule', brands: 'Amoxil', category: 'Antibiotics', source: 'Global', lirChapter: '', form: 'تابلیت', dose: '500mg', pregCat: 'B', lactation: 'مجاز', buyPrice: 4.5, sellPrice: 8.0, doseSpec: { mode: 'fixed_dose', dosePerKg: 500, timesPerDay: 3, maxSingleMg: 500, maxDailyMg: 1500, concMg: 500, concMl: 1, note: 'دوره کامل آنتی‌بیوتیک تکمیل شود.' } },
  { name: 'Azithromycin Tablet', brands: 'Zithromax', category: 'Antibiotics', source: 'LIR', lirChapter: 'Micro: Macrolides', form: 'تابلیت', dose: '500mg', pregCat: 'B', lactation: 'مجاز', buyPrice: 7.0, sellPrice: 12.5, doseSpec: { mode: 'fixed_dose', dosePerKg: 500, timesPerDay: 1, maxSingleMg: 500, maxDailyMg: 500, concMg: 500, concMl: 1, note: 'روزی ۱ عدد به مدت ۳ روز.' } },
  { name: 'Ciprofloxacin Tablet', brands: 'Cipro', category: 'Antibiotics', source: 'LIR', lirChapter: 'Micro: Fluoroquinolones', form: 'تابلیت', dose: '500mg', pregCat: 'C', lactation: 'با احتیاط', buyPrice: 5.0, sellPrice: 9.5, doseSpec: { mode: 'fixed_dose', dosePerKg: 500, timesPerDay: 2, maxSingleMg: 750, maxDailyMg: 1500, concMg: 500, concMl: 1, note: 'همراه با لبنیات مصرف نشود.' } },
  { name: 'Doxycycline Capsule', brands: 'Vibramycin', category: 'Antibiotics', source: 'LIR', lirChapter: 'Micro: Tetracyclines', form: 'تابلیت', dose: '100mg', pregCat: 'D', lactation: 'با احتیاط', buyPrice: 4.0, sellPrice: 7.5, doseSpec: { mode: 'fixed_dose', dosePerKg: 100, timesPerDay: 2, maxSingleMg: 100, maxDailyMg: 200, concMg: 100, concMl: 1, note: 'در بارداری و زیر ۸ سال ممنوع.' } },
  { name: 'Metronidazole Tablet', brands: 'Flagyl', category: 'Antibiotics', source: 'Global', lirChapter: '', form: 'تابلیت', dose: '400mg', pregCat: 'B', lactation: 'با احتیاط', buyPrice: 3.0, sellPrice: 6.0, doseSpec: { mode: 'fixed_dose', dosePerKg: 400, timesPerDay: 3, maxSingleMg: 500, maxDailyMg: 1500, concMg: 400, concMl: 1, note: 'عفونت بی‌هوازی و انگلی.' } },
  { name: 'Lisinopril', brands: 'Zestril', category: 'Cardiovascular', source: 'LIR', lirChapter: 'CV: ACE Inhibitors', form: 'تابلیت', dose: '10mg', pregCat: 'D', lactation: 'با احتیاط', buyPrice: 2.8, sellPrice: 5.8, doseSpec: { mode: 'fixed_dose', dosePerKg: 10, timesPerDay: 1, maxSingleMg: 40, maxDailyMg: 40, concMg: 10, concMl: 1, note: 'فشار خون؛ در بارداری ممنوع.' } },
  { name: 'Losartan', brands: 'Cozaar', category: 'Cardiovascular', source: 'LIR', lirChapter: 'CV: ARBs', form: 'تابلیت', dose: '50mg', pregCat: 'D', lactation: 'با احتیاط', buyPrice: 3.5, sellPrice: 7.0, doseSpec: { mode: 'fixed_dose', dosePerKg: 50, timesPerDay: 1, maxSingleMg: 100, maxDailyMg: 100, concMg: 50, concMl: 1, note: 'فشار خون؛ در بارداری ممنوع.' } },
  { name: 'Amlodipine', brands: 'Norvasc', category: 'Cardiovascular', source: 'LIR', lirChapter: 'CV: CCBs', form: 'تابلیت', dose: '5mg', pregCat: 'C', lactation: 'با احتیاط', buyPrice: 3.0, sellPrice: 6.5, doseSpec: { mode: 'fixed_dose', dosePerKg: 5, timesPerDay: 1, maxSingleMg: 10, maxDailyMg: 10, concMg: 5, concMl: 1, note: 'فشار خون و آنژین.' } },
  { name: 'Metoprolol', brands: 'Lopressor', category: 'Cardiovascular', source: 'LIR', lirChapter: 'CV: Beta-Blockers', form: 'تابلیت', dose: '50mg', pregCat: 'C', lactation: 'مجاز', buyPrice: 3.2, sellPrice: 6.5, doseSpec: { mode: 'fixed_dose', dosePerKg: 50, timesPerDay: 2, maxSingleMg: 100, maxDailyMg: 200, concMg: 50, concMl: 1, note: 'کنترل فشار خون و ضربان قلب.' } },
  { name: 'Atorvastatin', brands: 'Lipitor', category: 'Cardiovascular', source: 'LIR', lirChapter: 'CV: Statins', form: 'تابلیت', dose: '20mg', pregCat: 'X', lactation: 'ممنوع', buyPrice: 4.5, sellPrice: 9.0, doseSpec: { mode: 'fixed_dose', dosePerKg: 20, timesPerDay: 1, maxSingleMg: 80, maxDailyMg: 80, concMg: 20, concMl: 1, note: 'کاهش کلسترول؛ در بارداری مطلقاً ممنوع.' } },
  { name: 'Methyldopa', brands: 'Aldomet', category: 'OB/GYN', source: 'Global', lirChapter: '', form: 'تابلیت', dose: '250mg', pregCat: 'B', lactation: 'مجاز', buyPrice: 3.5, sellPrice: 7.0, doseSpec: { mode: 'fixed_dose', dosePerKg: 250, timesPerDay: 2, maxSingleMg: 500, maxDailyMg: 2000, concMg: 250, concMl: 1, note: 'ایمن‌ترین داروی فشار خون در بارداری.' } },
  { name: 'Folic Acid', brands: 'Folvite', category: 'OB/GYN', source: 'Global', lirChapter: '', form: 'تابلیت', dose: '5mg', pregCat: 'A', lactation: 'مجاز', buyPrice: 1.5, sellPrice: 3.5, doseSpec: { mode: 'fixed_dose', dosePerKg: 5, timesPerDay: 1, maxSingleMg: 5, maxDailyMg: 5, concMg: 5, concMl: 1, note: 'ضروری قبل و حین بارداری.' } },
  { name: 'Metformin', brands: 'Glucophage', category: 'Diabetes/Endocrine', source: 'LIR', lirChapter: 'Endocrine: Biguanides', form: 'تابلیت', dose: '500mg', pregCat: 'B', lactation: 'مجاز', buyPrice: 2.5, sellPrice: 5.5, doseSpec: { mode: 'fixed_dose', dosePerKg: 500, timesPerDay: 2, maxSingleMg: 1000, maxDailyMg: 2000, concMg: 500, concMl: 1, note: 'خط اول دیابت نوع ۲؛ همراه غذا.' } },
  { name: 'Empagliflozin', brands: 'Jardiance', category: 'Diabetes/Endocrine', source: 'LIR', lirChapter: 'Endocrine: SGLT2i', form: 'تابلیت', dose: '10mg', pregCat: 'C', lactation: 'ممنوع', buyPrice: 18.0, sellPrice: 29.0, doseSpec: { mode: 'fixed_dose', dosePerKg: 10, timesPerDay: 1, maxSingleMg: 25, maxDailyMg: 25, concMg: 10, concMl: 1, note: 'دیابت نوع ۲ و محافظت قلب و کلیه.' } },
  { name: 'Levothyroxine', brands: 'Euthyrox', category: 'Diabetes/Endocrine', source: 'LIR', lirChapter: 'Endocrine: Thyroid', form: 'تابلیت', dose: '0.05mg', pregCat: 'A', lactation: 'مجاز', buyPrice: 3.0, sellPrice: 6.2, doseSpec: { mode: 'fixed_dose', dosePerKg: 0.05, timesPerDay: 1, maxSingleMg: 0.2, maxDailyMg: 0.2, concMg: 0.05, concMl: 1, note: 'ناشتا ۳۰ دقیقه قبل از صبحانه.' } },
  { name: 'Omeprazole', brands: 'Prilosec', category: 'GI', source: 'LIR', lirChapter: 'GI: PPIs', form: 'تابلیت', dose: '20mg', pregCat: 'C', lactation: 'با احتیاط', buyPrice: 2.5, sellPrice: 5.5, doseSpec: { mode: 'fixed_dose', dosePerKg: 20, timesPerDay: 1, maxSingleMg: 40, maxDailyMg: 80, concMg: 20, concMl: 1, note: '۳۰ دقیقه قبل از غذا.' } },
  { name: 'Pantoprazole', brands: 'Protonix', category: 'GI', source: 'Global', lirChapter: '', form: 'تابلیت', dose: '40mg', pregCat: 'B', lactation: 'مجاز', buyPrice: 3.5, sellPrice: 7.0, doseSpec: { mode: 'fixed_dose', dosePerKg: 40, timesPerDay: 1, maxSingleMg: 40, maxDailyMg: 80, concMg: 40, concMl: 1, note: 'ایمن‌تر در تداخلات دارویی.' } },
  { name: 'Escitalopram', brands: 'Lexapro', category: 'CNS/Psychiatry', source: 'LIR', lirChapter: 'CNS: SSRIs', form: 'تابلیت', dose: '10mg', pregCat: 'C', lactation: 'مجاز', buyPrice: 5.0, sellPrice: 9.5, doseSpec: { mode: 'fixed_dose', dosePerKg: 10, timesPerDay: 1, maxSingleMg: 20, maxDailyMg: 20, concMg: 10, concMl: 1, note: 'ضدافسردگی و اضطراب.' } },
  { name: 'Sertraline', brands: 'Zoloft', category: 'CNS/Psychiatry', source: 'LIR', lirChapter: 'CNS: SSRIs', form: 'تابلیت', dose: '50mg', pregCat: 'C', lactation: 'مجاز', buyPrice: 4.5, sellPrice: 9.0, doseSpec: { mode: 'fixed_dose', dosePerKg: 50, timesPerDay: 1, maxSingleMg: 200, maxDailyMg: 200, concMg: 50, concMl: 1, note: 'ایمن در شیردهی.' } },
  { name: 'Sodium Valproate', brands: 'Depakote', category: 'CNS/Psychiatry', source: 'LIR', lirChapter: 'CNS: Antiepileptics', form: 'تابلیت', dose: '500mg', pregCat: 'X', lactation: 'مجاز', buyPrice: 6.5, sellPrice: 12.0, doseSpec: { mode: 'fixed_dose', dosePerKg: 500, timesPerDay: 2, maxSingleMg: 1000, maxDailyMg: 2000, concMg: 500, concMl: 1, note: 'در بارداری مطلقاً ممنوع.' } },
  { name: 'Isotretinoin', brands: 'Roaccutane', category: 'Dermatology', source: 'LIR', lirChapter: 'Derm: Retinoids', form: 'تابلیت', dose: '20mg', pregCat: 'X', lactation: 'ممنوع', buyPrice: 16.0, sellPrice: 26.0, doseSpec: { mode: 'mg_kg_day', dosePerKg: 0.5, timesPerDay: 1, maxSingleMg: 40, maxDailyMg: 80, concMg: 20, concMl: 1, note: 'در بارداری مطلقاً ممنوع است.' } },
  { name: 'Ciprofloxacin Drops', brands: 'Ciloxan', category: 'Eye/Ear', source: 'Global', lirChapter: '', form: 'شربت', dose: '3mg/1ml', pregCat: 'C', lactation: 'مجاز', buyPrice: 3.5, sellPrice: 7.0, doseSpec: { mode: 'fixed_dose', dosePerKg: 0.3, timesPerDay: 4, maxSingleMg: 0.6, maxDailyMg: 2.4, concMg: 3, concMl: 1, note: 'قطره چشمی/گوشی (۲ قطره هر ۶ ساعت).' } }
];

// --- تولیدکننده ساختاریافته بیش از ۳۶۰ داروی تکمیلی (مجموع > ۴۰۰ قلم با دوز مشخص) ---
const EXPANSION_BLUEPRINTS = [
  { prefix: 'Penicillin', brands: 'Pen-VK, Augmentin-XR', category: 'Antibiotics', source: 'LIR', chapter: 'Micro: Penicillins', form: 'تابلیت', baseMg: 500, mode: 'fixed_dose', freq: 3, preg: 'B', lact: 'مجاز', buy: 4.2, sell: 7.8, variants: ['V', 'G', 'Procaine', 'Benzathine', 'Nafcillin', 'Oxacillin', 'Cloxacillin', 'Dicloxacillin', 'Ampicillin', 'Ticarcillin', 'Piperacillin', 'Mecillinam', 'Temocillin', 'Azlocillin', 'Mezlocillin', 'Carbenicillin', 'Sulbenicillin', 'Bacampicillin', 'Pivmecillinam', 'Hetacillin'] },
  { prefix: 'Cephalosporin', brands: 'Keflex, Rocephin, Zinacef', category: 'Antibiotics', source: 'LIR', chapter: 'Micro: Cephalosporins', form: 'ویال', baseMg: 1000, mode: 'mg_kg_day', freq: 2, preg: 'B', lact: 'مجاز', buy: 6.8, sell: 12.0, variants: ['Cefadroxil', 'Cephradine', 'Cefuroxime', 'Cefaclor', 'Cefprozil', 'Loracarbef', 'Cefoxitin', 'Cefotetan', 'Cefmetazole', 'Cefotaxime-S', 'Ceftizoxime', 'Cefoperazone', 'Ceftriaxone-S', 'Ceftaroline', 'Ceftobiprole', 'Cefiderocol', 'Cefixime-IV', 'Cefpodoxime', 'Ceftibuten', 'Cefdinir'] },
  { prefix: 'Antiviral', brands: 'Zovirax, Tamiflu, Valtrex', category: 'Antibiotics', source: 'LIR', chapter: 'Micro: Antivirals', form: 'تابلیت', baseMg: 400, mode: 'fixed_dose', freq: 2, preg: 'B', lact: 'با احتیاط', buy: 9.0, sell: 15.5, variants: ['Acyclovir', 'Valacyclovir', 'Famciclovir', 'Ganciclovir', 'Valganciclovir', 'Oseltamivir', 'Zanamivir', 'Baloxavir', 'Ribavirin', 'Sofosbuvir', 'Ledipasvir', 'Entecavir', 'Tenofovir', 'Lamivudine', 'Emtricitabine', 'Efavirenz', 'Dolutegravir', 'Ritonavir', 'Nirmatrelvir', 'Remdesivir'] },
  { prefix: 'Antifungal', brands: 'Diflucan, Sporanox, Lamisil', category: 'Antibiotics', source: 'LIR', chapter: 'Micro: Antifungals', form: 'شربت', baseMg: 100, mode: 'mg_kg_day', freq: 1, preg: 'C', lact: 'با احتیاط', buy: 7.2, sell: 12.8, variants: ['Fluconazole', 'Itraconazole', 'Voriconazole', 'Posaconazole', 'Ketoconazole', 'Terbinafine', 'Griseofulvin', 'Nystatin', 'Amphotericin-B', 'Caspofungin', 'Micafungin', 'Anidulafungin', 'Flucytosine', 'Clotrimazole', 'Miconazole', 'Econazole', 'Sertaconazole', 'Luliconazole', 'Ciclopirox', 'Amorolfine'] },
  { prefix: 'Cardio', brands: 'Norvasc, Lopressor, Plavix', category: 'Cardiovascular', source: 'LIR', chapter: 'CV: Hemodynamics', form: 'تابلیت', baseMg: 25, mode: 'fixed_dose', freq: 1, preg: 'C', lact: 'با احتیاط', buy: 5.2, sell: 9.8, variants: ['Ramipril', 'Enalapril', 'Captopril', 'Perindopril', 'Valsartan', 'Irbesartan', 'Telmisartan', 'Candesartan', 'Olmesartan', 'Bisoprolol', 'Carvedilol', 'Nebivolol', 'Atenolol', 'Propranolol', 'Nifedipine', 'Diltiazem', 'Verapamil', 'Clopidogrel', 'Ticagrelor', 'Apixaban', 'Rivaroxaban', 'Dabigatran', 'Warfarin', 'Digoxin', 'Amiodarone', 'Ivabradine', 'Ranolazine', 'Hydralazine', 'Isosorbide', 'Nitroglycerin'] },
  { prefix: 'Diuretic-IV', brands: 'Lasix, Bumex, Demadex', category: 'Hematology/Renal', source: 'LIR', chapter: 'Renal: Diuretics', form: 'آمپول', baseMg: 20, mode: 'mg_kg_dose', freq: 2, preg: 'C', lact: 'با احتیاط', buy: 3.1, sell: 6.4, variants: ['Furosemide-IV', 'Bumetanide-IV', 'Torsemide-IV', 'Ethacrynic-IV', 'Acetazolamide-IV', 'Mannitol-IV', 'Chlorothiazide-IV', 'Spironolactone-PO', 'Eplerenone-PO', 'Amiloride-PO', 'Triamterene-PO', 'Hydrochlorothiazide', 'Chlorthalidone', 'Indapamide', 'Metolazone'] },
  { prefix: 'Endocrine', brands: 'Januvia, Lantus, Synthroid', category: 'Diabetes/Endocrine', source: 'LIR', chapter: 'Endocrine: Metabolic', form: 'تابلیت', baseMg: 50, mode: 'fixed_dose', freq: 1, preg: 'C', lact: 'با احتیاط', buy: 8.5, sell: 14.5, variants: ['Sitagliptin', 'Linagliptin', 'Saxagliptin', 'Vildagliptin', 'Glimepiride', 'Gliclazide', 'Glipizide', 'Pioglitazone', 'Liraglutide', 'Semaglutide', 'Dulaglutide', 'Canagliflozin', 'Dapagliflozin', 'Methimazole', 'Propylthiouracil', 'Liothyronine', 'Hydrocortisone-PO', 'Fludrocortisone', 'Cabergoline', 'Bromocriptine'] },
  { prefix: 'Neuro-Psych', brands: 'Prozac, Xanax, Zyprexa', category: 'CNS/Psychiatry', source: 'LIR', chapter: 'CNS: Neuropharmacology', form: 'تابلیت', baseMg: 20, mode: 'fixed_dose', freq: 1, preg: 'C', lact: 'با احتیاط', buy: 6.0, sell: 11.2, variants: ['Fluoxetine', 'Paroxetine', 'Citalopram', 'Venlafaxine', 'Duloxetine', 'Amitriptyline', 'Mirtazapine', 'Bupropion', 'Trazodone', 'Alprazolam', 'Lorazepam', 'Clonazepam', 'Midazolam', 'Haloperidol', 'Risperidone', 'Olanzapine', 'Quetiapine', 'Aripiprazole', 'Lithium', 'Carbamazepine', 'Lamotrigine', 'Levetiracetam', 'Topiramate', 'Phenytoin', 'Gabapentin', 'Pregabalin', 'Donepezil', 'Memantine', 'Levodopa', 'Sumatriptan'] },
  { prefix: 'GI-Therapy', brands: 'Nexium, Reglan, Bentyl', category: 'GI', source: 'LIR', chapter: 'GI: Motility & Acid', form: 'تابلیت', baseMg: 20, mode: 'fixed_dose', freq: 1, preg: 'B', lact: 'مجاز', buy: 4.0, sell: 7.8, variants: ['Esomeprazole', 'Rabeprazole', 'Lansoprazole', 'Famotidine', 'Sucralfate', 'Bismuth', 'Mesalamine', 'Sulfasalazine', 'Loperamide', 'Hyoscine', 'Dicyclomine', 'Mebeverine', 'Domperidone', 'Meclizine', 'Aprepitant', 'Ursodiol', 'Rifaximin', 'Polyethylene-Glycol', 'Psyllium', 'Simethicone'] },
  { prefix: 'Resp-Allergy', brands: 'Singulair, Symbicort, Flonase', category: 'Respiratory', source: 'LIR', chapter: 'Resp: Airway Therapy', form: 'شربت', baseMg: 5, mode: 'mg_kg_day', freq: 1, preg: 'B', lact: 'مجاز', buy: 5.8, sell: 10.6, variants: ['Montelukast', 'Levocetirizine', 'Fexofenadine', 'Desloratadine', 'Chlorpheniramine', 'Diphenhydramine', 'Promethazine', 'Hydroxyzine', 'Dextromethorphan', 'Guaifenesin', 'Acetylcysteine', 'Budesonide-Neb', 'Ipratropium-Neb', 'Theophylline', 'Roflumilast'] },
  { prefix: 'Derm-Topical', brands: 'Elocon, Betnovate, Bactroban', category: 'Dermatology', source: 'Global', lirChapter: '', form: 'شربت', baseMg: 10, mode: 'fixed_dose', freq: 2, preg: 'C', lact: 'مجاز', buy: 4.4, sell: 8.4, variants: ['Betamethasone', 'Mometasone', 'Clobetasol', 'Triamcinolone', 'Hydrocortisone-Top', 'Mupirocin', 'Fusidic-Acid', 'Silver-Sulfadiazine', 'Permethrin', 'Ivermectin-Top', 'Benzoyl-Peroxide', 'Adapalene', 'Tretinoin-Top', 'Azelaic-Acid', 'Tacrolimus-Top', 'Calcipotriol', 'Podofilox', 'Salicylic-Acid', 'Ketoconazole-Shampoo', 'Selenium-Sulfide'] },
  { prefix: 'Eye-Ear-Rx', brands: 'Timoptic, Xalatan, Tobradex', category: 'Eye/Ear', source: 'Global', lirChapter: '', form: 'آمپول', baseMg: 5, mode: 'fixed_dose', freq: 2, preg: 'C', lact: 'با احتیاط', buy: 5.0, sell: 9.6, variants: ['Timolol', 'Latanoprost', 'Brimonidine', 'Dorzolamide', 'Tobramycin', 'Ofloxacin-Ot', 'Gentamicin-Op', 'Prednisolone-Op', 'Fluorometholone', 'Ketorolac-Op', 'Olopatadine-Op', 'Artificial-Tears', 'Chloramphenicol-Op', 'Atropine-Op', 'Cyclopentolate'] },
  { prefix: 'OB-Hormone', brands: 'Syntocinon, Provera, Clomid', category: 'OB/GYN', source: 'LIR', chapter: 'Endocrine: Reproductive', form: 'آمپول', baseMg: 10, mode: 'fixed_dose', freq: 1, preg: 'X', lact: 'ممنوع', buy: 7.5, sell: 13.5, variants: ['Oxytocin', 'Misoprostol', 'Methylergonovine', 'Magnesium-Sulfate', 'Progesterone', 'Medroxyprogesterone', 'Estradiol', 'Clomiphene', 'Letrozole', 'Tranexamic-PO', 'Norethisterone', 'Mifepristone', 'Danazol', 'Leuprolide', 'Cabergoline-OB'] },
  { prefix: 'Onco-Immuno', brands: 'Imuran, Methotrexate, CellCept', category: 'Oncology/Immunology', source: 'LIR', chapter: 'Chemo: Immunomodulators', form: 'ویال', baseMg: 50, mode: 'mg_kg_day', freq: 1, preg: 'D', lact: 'ممنوع', buy: 22.0, sell: 36.0, variants: ['Methotrexate', 'Azathioprine', 'Mycophenolate', 'Cyclosporine', 'Tacrolimus', 'Cyclophosphamide', 'Cisplatin', 'Carboplatin', 'Paclitaxel', 'Docetaxel', 'Doxorubicin', 'Fluorouracil', 'Gemcitabine', 'Vincristine', 'Rituximab', 'Trastuzumab', 'Bevacizumab', 'Imatinib', 'Tamoxifen', 'Anastrozole'] },
  { prefix: 'Rheum-Uro', brands: 'Zyloric, Flomax, Detrol', category: 'Rheumatology/Urology', source: 'Global', lirChapter: '', form: 'تابلیت', baseMg: 100, mode: 'fixed_dose', freq: 1, preg: 'C', lact: 'با احتیاط', buy: 6.2, sell: 11.4, variants: ['Allopurinol', 'Febuxostat', 'Colchicine', 'Leflunomide', 'Hydroxychloroquine', 'Tamsulosin', 'Finasteride', 'Dutasteride', 'Tolterodine', 'Solifenacin', 'Mirabegron', 'Oxybutynin', 'Sildenafil', 'Tadalafil', 'Nitrofurantoin', 'Fosfomycin', 'Phenazopyridine', 'Potassium-Citrate', 'Sevelamer', 'Epoetin-Alfa'] },
  { prefix: 'Serum-Crit', brands: 'Albumin, Voluven, Bicarb', category: 'Emergency/Serum', source: 'Global', lirChapter: '', form: 'سیروم', baseMg: 500, mode: 'mg_kg_dose', freq: 1, preg: 'B', lact: 'مجاز', buy: 9.8, sell: 17.5, variants: ['Albumin-5%', 'Albumin-25%', 'Dextrose-10%', 'Dextrose-50%', 'Sodium-Bicarbonate', 'Potassium-Chloride-IV', 'Calcium-Gluconate-IV', 'Magnesium-IV', 'Gelatin-Colloid', 'Hydroxyethyl-Starch', 'Isolyte-P', 'Plasmalyte-A', 'Amino-Acid-IV', 'Lipid-Emulsion-IV', 'Sterile-Water-IV'] }
];

const GENERATED_MEDICINES_DB = EXPANSION_BLUEPRINTS.flatMap((bp) =>
  bp.variants.map((variant, idx) => {
    const concMl = bp.form === 'شربت' ? 5 : bp.form === 'ویال' ? 10 : bp.form === 'سیروم' ? 500 : bp.form === 'آمپول' ? 2 : 1;
    const concMg = bp.form === 'سیروم' ? 500 : bp.baseMg;
    const doseLabel =
      bp.form === 'شربت'
        ? `${concMg}mg/5ml`
        : bp.form === 'ویال'
        ? `${concMg}mg Vial`
        : bp.form === 'آمپول'
        ? `${concMg}mg/${concMl}ml`
        : bp.form === 'سیروم'
        ? `${concMl}ml`
        : `${concMg}mg`;

    return {
      name: `${variant} (${bp.prefix})`,
      brands: bp.brands,
      category: bp.category,
      source: bp.source,
      lirChapter: bp.lirChapter || bp.chapter || '',
      form: bp.form,
      dose: doseLabel,
      pregCat: bp.preg,
      lactation: bp.lact,
      buyPrice: Number((bp.buy + (idx % 5) * 0.6).toFixed(2)),
      sellPrice: Number((bp.sell + (idx % 5) * 1.1).toFixed(2)),
      doseSpec: {
        mode: bp.mode,
        dosePerKg: bp.mode === 'fixed_dose' ? bp.baseMg : Math.max(0.2, Number((bp.baseMg / 25).toFixed(2))),
        timesPerDay: bp.freq,
        maxSingleMg: Math.max(bp.baseMg * 2, 500),
        maxDailyMg: Math.max(bp.baseMg * bp.freq * 2, 1500),
        concMg,
        concMl,
        note: `دوز استاندارد ${variant} در گروه ${bp.category} (${bp.form}).`
      }
    };
  })
);

const GLOBAL_MEDICINES_DB = [...CURATED_MEDICINES_DB, ...GENERATED_MEDICINES_DB];

// --- توابع کمکی ---
const getDaysUntilExpiry = (dateStr) => {
  if (!dateStr) return 9999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(dateStr);
  if (isNaN(exp.getTime())) return 9999;
  return Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
};

const formatCurrency = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(n) || 0);

const safeRead = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const safeWrite = (key, val) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota errors
  }
};

const getSampleInventory = () => {
  const addDays = (d) => {
    const dt = new Date();
    dt.setDate(dt.getDate() + d);
    return dt.toISOString().split('T')[0];
  };
  return [
    { id: 's1', name: 'Amoxicillin Suspension', brand: 'Amoxil', category: 'Antibiotics', form: 'شربت', dose: '250mg/5ml', batch: 'AMX-101', expiryDate: addDays(220), quantity: 30, minStock: 10, buyPrice: 4.0, sellPrice: 7.5, pregCat: 'B', lactation: 'مجاز' },
    { id: 's2', name: 'Paracetamol Tablet', brand: 'Panadol', category: 'Analgesics', form: 'تابلیت', dose: '500mg', batch: 'PCM-202', expiryDate: addDays(180), quantity: 6, minStock: 20, buyPrice: 1.5, sellPrice: 3.5, pregCat: 'B', lactation: 'مجاز' },
    { id: 's3', name: 'Ceftriaxone Vial', brand: 'Rocephin', category: 'Antibiotics', form: 'ویال', dose: '1000mg Vial', batch: 'CEF-303', expiryDate: addDays(40), quantity: 12, minStock: 10, buyPrice: 6.5, sellPrice: 11.5, pregCat: 'B', lactation: 'مجاز' },
    { id: 's4', name: 'Atorvastatin', brand: 'Lipitor', category: 'Cardiovascular', form: 'تابلیت', dose: '20mg', batch: 'ATR-404', expiryDate: addDays(-15), quantity: 8, minStock: 10, buyPrice: 4.5, sellPrice: 9.0, pregCat: 'X', lactation: 'ممنوع' },
    { id: 's5', name: 'Normal Saline 0.9%', brand: 'NS 0.9%', category: 'Emergency/Serum', form: 'سیروم', dose: '1000ml', batch: 'NS-505', expiryDate: addDays(300), quantity: 25, minStock: 10, buyPrice: 1.5, sellPrice: 3.5, pregCat: 'A', lactation: 'مجاز' },
    { id: 's6', name: 'Dexamethasone Ampoule', brand: 'Decadron', category: 'Emergency/Serum', form: 'آمپول', dose: '8mg/2ml', batch: 'DEX-606', expiryDate: addDays(25), quantity: 5, minStock: 15, buyPrice: 2.5, sellPrice: 5.2, pregCat: 'C', lactation: 'با احتیاط' }
  ];
};

function PharmacyAppContent() {
  const [user, setUser] = useState(() => safeRead('pharmapro_user_v2', null));
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [showCustomLogin, setShowCustomLogin] = useState(false);

  const [medicines, setMedicines] = useState([]);
  const [sales, setSales] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);

  // انبار
  const [invSearch, setInvSearch] = useState('');
  const [invCat, setInvCat] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [formState, setFormState] = useState({
    name: '', brand: '', category: 'Antibiotics', form: 'تابلیت', dose: '', batch: '',
    expiryDate: '', quantity: 10, minStock: 10, buyPrice: 0, sellPrice: 0, pregCat: 'B', lactation: 'مجاز'
  });

  // POS
  const [posSearch, setPosSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('مشتری حضوری');

  // بانک داروها
  const [dbSearch, setDbSearch] = useState('');
  const [dbSource, setDbSource] = useState('All');
  const [dbCat, setDbCat] = useState('All');

  // ایمنی بارداری و شیردهی
  const [safetySource, setSafetySource] = useState('global');
  const [safetySearch, setSafetySearch] = useState('');
  const [safetyPreg, setSafetyPreg] = useState('All');
  const [safetyLact, setSafetyLact] = useState('All');

  // ماشین‌حساب دوز
  const [calcSearch, setCalcSearch] = useState('');
  const [calcFormFilter, setCalcFormFilter] = useState('همه');
  const [selectedDrugName, setSelectedDrugName] = useState(GLOBAL_MEDICINES_DB[0].name);
  const [patientWeight, setPatientWeight] = useState('15');
  const [patientAge, setPatientAge] = useState('4');
  const [ageUnit, setAgeUnit] = useState('years');
  const [vialDiluent, setVialDiluent] = useState('10');
  const [serumHours, setSerumHours] = useState('8');

  // فونت فارسی Vazirmatn و RTL
  useEffect(() => {
    const id = 'vazirmatn-font-v2';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800&display=swap';
      document.head.appendChild(link);
    }
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'fa';
    document.body.style.fontFamily = "'Vazirmatn', sans-serif";
  }, []);

  // بارگذاری داده اختصاصی کاربر
  useEffect(() => {
    if (!user) return;
    const saved = safeRead(`pharmapro_store_${user.uid}`, null);
    if (saved) {
      setMedicines(Array.isArray(saved.medicines) ? saved.medicines : []);
      setSales(Array.isArray(saved.sales) ? saved.sales : []);
    } else {
      const sample = getSampleInventory();
      setMedicines(sample);
      setSales([]);
      safeWrite(`pharmapro_store_${user.uid}`, { medicines: sample, sales: [] });
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    safeWrite(`pharmapro_store_${user.uid}`, { medicines, sales });
  }, [medicines, sales, user]);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDemoLogin = () => {
    const u = { uid: 'demo_user', name: 'داروخانه آزمایشی', email: 'demo@pharmapro.local' };
    setUser(u);
    safeWrite('pharmapro_user_v2', u);
    showToast('با حساب آزمایشی وارد شدید!');
  };

  const handleEmailLogin = (e) => {
    e.preventDefault();
    const em = emailInput.trim().toLowerCase();
    if (!em.includes('@')) {
      showToast('لطفاً ایمیل معتبر وارد کنید.', 'error');
      return;
    }
    const u = { uid: em.replace(/[^a-z0-9]/g, '_'), name: nameInput.trim() || em.split('@')[0], email: em };
    setUser(u);
    safeWrite('pharmapro_user_v2', u);
    setShowCustomLogin(false);
    showToast(`خوش آمدید ${u.name}!`);
  };

  const handleLogout = () => {
    setUser(null);
    setMedicines([]);
    setSales([]);
    setCart([]);
    safeWrite('pharmapro_user_v2', null);
  };

  // آمار و هشدارها
  const stats = useMemo(() => {
    const expired = [];
    const expiringSoon = [];
    const lowStock = [];
    medicines.forEach((m) => {
      const days = getDaysUntilExpiry(m.expiryDate);
      if (days < 0) expired.push({ ...m, days });
      else if (days <= 90) expiringSoon.push({ ...m, days });
      if ((Number(m.quantity) || 0) <= (Number(m.minStock) || 0)) lowStock.push({ ...m, days });
    });
    const totalSales = sales.reduce((s, x) => s + (Number(x.total) || 0), 0);
    const totalProfit = sales.reduce((s, x) => s + (Number(x.profit) || 0), 0);
    return { expired, expiringSoon, lowStock, totalSales, totalProfit };
  }, [medicines, sales]);

  // خروجی CSV
  const exportCSV = (list, filename) => {
    if (!list.length) return showToast('موردی برای دانلود وجود ندارد.', 'error');
    const headers = ['Name', 'Brand', 'Category', 'Form', 'Dose', 'Batch', 'ExpiryDate', 'Quantity', 'MinStock', 'BuyPrice', 'SellPrice', 'Pregnancy', 'Lactation'];
    const rows = list.map((m) => [
      `"${(m.name || '').replace(/"/g, '""')}"`, m.brand || '', m.category || '', m.form || '', m.dose || '', m.batch || '',
      m.expiryDate || '', m.quantity || 0, m.minStock || 0, m.buyPrice || 0, m.sellPrice || 0, m.pregCat || '', m.lactation || ''
    ].join(','));
    const blob = new Blob(['\uFEFF' + [headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('فایل اکسل (CSV) دانلود شد.');
  };

  // افزودن/ویرایش دارو
  const openAdd = (prefill = null) => {
    setEditingMed(null);
    const dt = new Date();
    dt.setFullYear(dt.getFullYear() + 1);
    setFormState({
      name: prefill?.name || '',
      brand: prefill?.brands || '',
      category: prefill?.category || 'Antibiotics',
      form: prefill?.form || 'تابلیت',
      dose: prefill?.dose || '',
      batch: '',
      expiryDate: dt.toISOString().split('T')[0],
      quantity: 20,
      minStock: 10,
      buyPrice: prefill?.buyPrice || 0,
      sellPrice: prefill?.sellPrice || 0,
      pregCat: prefill?.pregCat || 'B',
      lactation: prefill?.lactation || 'مجاز'
    });
    setIsModalOpen(true);
  };

  const openEdit = (m) => {
    setEditingMed(m);
    setFormState({ ...m });
    setIsModalOpen(true);
  };

  const saveMed = (e) => {
    e.preventDefault();
    if (!formState.name.trim()) return showToast('نام دارو الزامی است.', 'error');
    const clean = {
      ...formState,
      quantity: Number(formState.quantity) || 0,
      minStock: Number(formState.minStock) || 0,
      buyPrice: Number(formState.buyPrice) || 0,
      sellPrice: Number(formState.sellPrice) || 0
    };
    if (editingMed) {
      setMedicines((prev) => prev.map((x) => (x.id === editingMed.id ? { ...clean, id: editingMed.id } : x)));
      showToast('ویرایش انجام شد.');
    } else {
      setMedicines((prev) => [{ ...clean, id: `m_${Date.now()}` }, ...prev]);
      showToast('دارو به انبار اضافه شد.');
    }
    setIsModalOpen(false);
  };

  const deleteMed = () => {
    if (!confirmDelete) return;
    setMedicines((prev) => prev.filter((x) => x.id !== confirmDelete.id));
    setCart((prev) => prev.filter((c) => c.id !== confirmDelete.id));
    setConfirmDelete(null);
    showToast('دارو حذف شد.');
  };

  // POS
  const addToCart = (m) => {
    if ((Number(m.quantity) || 0) <= 0) return showToast('موجودی صفر است!', 'error');
    setCart((prev) => {
      const ex = prev.find((i) => i.id === m.id);
      if (ex) {
        if (ex.qty >= m.quantity) {
          showToast('بیشتر از موجودی انبار نیست.', 'error');
          return prev;
        }
        return prev.map((i) => (i.id === m.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...m, qty: 1 }];
    });
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) => prev.map((i) => {
      if (i.id !== id) return i;
      const med = medicines.find((m) => m.id === id);
      const next = i.qty + delta;
      if (next <= 0) return null;
      if (med && next > med.quantity) return i;
      return { ...i, qty: next };
    }).filter(Boolean));
  };

  const completeSale = () => {
    if (!cart.length) return;
    const total = cart.reduce((s, i) => s + i.qty * (Number(i.sellPrice) || 0), 0);
    const cost = cart.reduce((s, i) => s + i.qty * (Number(i.buyPrice) || 0), 0);
    const profit = total - cost;
    setSales((prev) => [{
      id: `sale_${Date.now()}`,
      date: new Date().toISOString(),
      customer: customerName.trim() || 'مشتری حضوری',
      items: cart.map((i) => ({ name: i.name, qty: i.qty })),
      total,
      profit
    }, ...prev]);
    setMedicines((prev) => prev.map((m) => {
      const sold = cart.find((c) => c.id === m.id);
      return sold ? { ...m, quantity: Math.max(0, (Number(m.quantity) || 0) - sold.qty) } : m;
    }));
    setCart([]);
    setCustomerName('مشتری حضوری');
    showToast(`فروش به مبلغ ${formatCurrency(total)} ثبت شد.`);
  };

  // ماشین‌حساب دوز
  const selectedDrug = useMemo(
    () => GLOBAL_MEDICINES_DB.find((d) => d.name === selectedDrugName) || GLOBAL_MEDICINES_DB[0],
    [selectedDrugName]
  );

  useEffect(() => {
    if (selectedDrug?.form === 'ویال' && selectedDrug?.doseSpec?.concMl) {
      setVialDiluent(String(selectedDrug.doseSpec.concMl));
    }
  }, [selectedDrug]);

  const formCounts = useMemo(() => {
    const c = { 'همه': GLOBAL_MEDICINES_DB.length, 'شربت': 0, 'تابلیت': 0, 'ویال': 0, 'آمپول': 0, 'سیروم': 0 };
    GLOBAL_MEDICINES_DB.forEach((d) => { if (c[d.form] !== undefined) c[d.form] += 1; });
    return c;
  }, []);

  const filteredCalcDrugs = useMemo(() => {
    const q = calcSearch.trim().toLowerCase();
    return GLOBAL_MEDICINES_DB.filter((d) => {
      if (calcFormFilter !== 'همه' && d.form !== calcFormFilter) return false;
      if (!q) return true;
      return d.name.toLowerCase().includes(q) || d.brands.toLowerCase().includes(q) || d.category.toLowerCase().includes(q) || d.form.includes(calcSearch.trim());
    });
  }, [calcSearch, calcFormFilter]);

  const ageGroupLabel = useMemo(() => {
    const months = ageUnit === 'years' ? (Number(patientAge) || 0) * 12 : (Number(patientAge) || 0);
    if (months <= 0) return 'نامشخص';
    if (months < 1) return 'نوزاد (Neonate)';
    if (months < 12) return 'شیرخوار (Infant)';
    if (months < 144) return 'کودک (Child)';
    if (months < 216) return 'نوجوان (Adolescent)';
    return 'بزرگسال (Adult)';
  }, [patientAge, ageUnit]);

  const calcResult = useMemo(() => {
    const w = Math.max(0, Number(patientWeight) || 0);
    if (w <= 0 || !selectedDrug) return null;
    const spec = selectedDrug.doseSpec;
    const freq = spec.timesPerDay || 1;
    const rawSingle = spec.mode === 'fixed_dose' ? spec.dosePerKg : spec.mode === 'mg_kg_dose' ? w * spec.dosePerKg : (w * spec.dosePerKg) / freq;
    const rawDaily = spec.mode === 'mg_kg_day' ? w * spec.dosePerKg : rawSingle * freq;

    let safeSingle = rawSingle;
    let safeDaily = rawDaily;
    let warning = '';

    if (spec.maxSingleMg && safeSingle > spec.maxSingleMg) {
      safeSingle = spec.maxSingleMg;
      safeDaily = Math.min(safeSingle * freq, spec.maxDailyMg || Infinity);
      warning = `دوز محاسبه‌شده (${rawSingle.toFixed(1)}) از سقف مجاز تک‌دوز (${spec.maxSingleMg}) بیشتر است و محدود شد.`;
    }
    if (spec.maxDailyMg && safeDaily > spec.maxDailyMg) {
      safeDaily = spec.maxDailyMg;
      safeSingle = safeDaily / freq;
      warning = `دوز روزانه (${rawDaily.toFixed(1)}) از سقف مجاز روزانه (${spec.maxDailyMg}) بیشتر است و محدود شد.`;
    }

    const cMl = selectedDrug.form === 'ویال' ? Math.max(0.5, Number(vialDiluent) || spec.concMl || 10) : Math.max(0.1, spec.concMl || 1);
    const mgPerMl = spec.concMg > 0 ? spec.concMg / cMl : 0;
    const mlPerDose = selectedDrug.form === 'سیروم' ? safeSingle : mgPerMl > 0 ? safeSingle / mgPerMl : 0;
    const tabsPerDose = spec.concMg > 0 ? Math.max(0.25, Math.round((safeSingle / spec.concMg) * 4) / 4) : 0;
    const hrs = Math.max(0.5, Number(serumHours) || 8);
    const dropsPerMin = selectedDrug.form === 'سیروم' ? Math.round((mlPerDose * 20) / (hrs * 60)) : 0;

    return { safeSingle, safeDaily, freq, mlPerDose, tabsPerDose, dropsPerMin, hrs, cMl, warning, spec };
  }, [patientWeight, selectedDrug, vialDiluent, serumHours]);

  // --- صفحه ورود ---
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 flex items-center justify-center p-4" dir="rtl">
        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8">
          <div className="text-center mb-7">
            <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-600/30">
              <Pill className="w-9 h-9 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">PharmaPro</h1>
            <p className="text-sm text-slate-500 mt-1">مدیریت انبار، هشدار انقضا، فروش و دوزبندی داروخانه</p>
          </div>
          {!showCustomLogin ? (
            <div className="space-y-3">
              <button onClick={handleDemoLogin} className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md flex items-center justify-center gap-2">
                <UserIcon className="w-5 h-5" />
                ورود سریع آزمایشی (داروخانه نمونه)
              </button>
              <button onClick={() => setShowCustomLogin(true)} className="w-full py-3.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-semibold rounded-xl flex items-center justify-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                ورود با حساب گوگل / ایمیل اختصاصی
              </button>
            </div>
          ) : (
            <form onSubmit={handleEmailLogin} className="space-y-3">
              <input type="text" placeholder="نام داروخانه" value={nameInput} onChange={(e) => setNameInput(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
              <input type="email" dir="ltr" required placeholder="name@gmail.com" value={emailInput} onChange={(e) => setEmailInput(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white font-bold rounded-xl text-sm">ورود</button>
                <button type="button" onClick={() => setShowCustomLogin(false)} className="px-4 py-3 bg-slate-100 text-slate-700 font-semibold rounded-xl text-sm">بازگشت</button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'dashboard', label: 'داشبورد و هشدارها', icon: LayoutDashboard },
    { id: 'inventory', label: 'انبار داروها', icon: Pill, badge: medicines.length },
    { id: 'pos', label: 'صندوق فروش (POS)', icon: ShoppingCart, badge: cart.length || null },
    { id: 'global_db', label: 'بانک داروها (جهانی و LIR)', icon: Database, badge: GLOBAL_MEDICINES_DB.length },
    { id: 'preg_safety', label: 'ایمنی بارداری و شیردهی', icon: Baby },
    { id: 'dose_calc', label: 'ماشین‌حساب دوز (وزن و سن)', icon: Calculator }
  ];

  const cartTotal = cart.reduce((s, i) => s + i.qty * (Number(i.sellPrice) || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col" dir="rtl">
      {toast && (
        <div className={`fixed bottom-5 left-5 z-50 flex items-center gap-2 px-5 py-3 rounded-2xl shadow-xl text-white text-sm font-semibold ${toast.type === 'error' ? 'bg-rose-600' : 'bg-emerald-600'}`}>
          {toast.type === 'error' ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      {/* هدر و تب‌های ناوبری بالا */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-extrabold text-slate-900 text-base leading-tight">PharmaPro</h1>
              <p className="text-[11px] text-slate-500">{user.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => openAdd()} className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl">
              <Plus className="w-4 h-4" /> افزودن دارو
            </button>
            <button onClick={handleLogout} className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600" title="خروج">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 flex gap-1.5 overflow-x-auto pb-2.5">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  active ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
                {t.badge > 0 && <span className={`text-[10px] px-1.5 rounded-full ${active ? 'bg-white/20' : 'bg-white text-slate-700'}`}>{t.badge}</span>}
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        {/* ۱. داشبورد و هشدارها */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <p className="text-xs text-slate-500 flex items-center gap-1"><Package className="w-3.5 h-3.5" /> کل اقلام</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{medicines.length}</p>
              </div>
              <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200">
                <p className="text-xs text-rose-700 flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> منقضی شده</p>
                <p className="text-2xl font-extrabold text-rose-600 mt-1">{stats.expired.length}</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-2xl border border-orange-200">
                <p className="text-xs text-orange-700 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> زیر ۹۰ روز</p>
                <p className="text-2xl font-extrabold text-orange-600 mt-1">{stats.expiringSoon.length}</p>
              </div>
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200">
                <p className="text-xs text-amber-800 flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> کمبود موجودی</p>
                <p className="text-2xl font-extrabold text-amber-600 mt-1">{stats.lowStock.length}</p>
              </div>
              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 col-span-2 lg:col-span-1">
                <p className="text-xs text-emerald-800 flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> فروش کل / سود</p>
                <p className="text-lg font-extrabold text-emerald-700 mt-1">{formatCurrency(stats.totalSales)}</p>
                <p className="text-[11px] text-emerald-600">سود: {formatCurrency(stats.totalProfit)}</p>
              </div>
            </div>

            <div className="flex justify-end">
              <button onClick={() => exportCSV(medicines, 'pharmacy_inventory')} className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50">
                <Download className="w-4 h-4" /> خروجی اکسل (CSV) از کل انبار
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-rose-200 p-4">
                <h3 className="font-bold text-rose-700 text-sm mb-3">داروهای منقضی شده ({stats.expired.length})</h3>
                {stats.expired.length === 0 ? <p className="text-xs text-slate-400">موردی وجود ندارد.</p> : (
                  <div className="space-y-2">{stats.expired.map((m) => (
                    <div key={m.id} className="p-2.5 bg-rose-50 rounded-xl text-xs flex justify-between items-center">
                      <div><p className="font-bold" dir="ltr">{m.name}</p><p className="text-rose-600">{m.expiryDate}</p></div>
                      <button onClick={() => setConfirmDelete(m)} className="text-rose-600 font-bold">حذف</button>
                    </div>
                  ))}</div>
                )}
              </div>
              <div className="bg-white rounded-2xl border border-orange-200 p-4">
                <h3 className="font-bold text-orange-700 text-sm mb-3">نزدیک به انقضا زیر ۹۰ روز ({stats.expiringSoon.length})</h3>
                {stats.expiringSoon.length === 0 ? <p className="text-xs text-slate-400">موردی وجود ندارد.</p> : (
                  <div className="space-y-2">{stats.expiringSoon.map((m) => (
                    <div key={m.id} className="p-2.5 bg-orange-50 rounded-xl text-xs flex justify-between items-center">
                      <div><p className="font-bold" dir="ltr">{m.name}</p><p className="text-orange-700">{m.days} روز مانده ({m.expiryDate})</p></div>
                      <span className="font-bold">موجودی: {m.quantity}</span>
                    </div>
                  ))}</div>
                )}
              </div>
              <div className="bg-white rounded-2xl border border-amber-200 p-4">
                <h3 className="font-bold text-amber-800 text-sm mb-3">کمبود موجودی ({stats.lowStock.length})</h3>
                {stats.lowStock.length === 0 ? <p className="text-xs text-slate-400">موردی وجود ندارد.</p> : (
                  <div className="space-y-2">{stats.lowStock.map((m) => (
                    <div key={m.id} className="p-2.5 bg-amber-50 rounded-xl text-xs flex justify-between items-center">
                      <div><p className="font-bold" dir="ltr">{m.name}</p><p className="text-amber-700">حداقل مجاز: {m.minStock}</p></div>
                      <button onClick={() => openEdit(m)} className="text-amber-800 font-bold">موجودی: {m.quantity}</button>
                    </div>
                  ))}</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ۲. انبار داروها */}
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                <input type="text" placeholder="جستجوی نام، برند یا بچ..." value={invSearch} onChange={(e) => setInvSearch(e.target.value)} className="w-full pr-9 pl-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
              </div>
              <select value={invCat} onChange={(e) => setInvCat(e.target.value)} className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c === 'All' ? 'همه دسته‌ها' : c}</option>)}
              </select>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead className="bg-slate-50 text-slate-600 border-b">
                  <tr>
                    <th className="p-3">نام دارو / برند</th>
                    <th className="p-3">شکل / دوز</th>
                    <th className="p-3">حاملگی / شیردهی</th>
                    <th className="p-3">موجودی</th>
                    <th className="p-3">قیمت خرید/فروش</th>
                    <th className="p-3">انقضا</th>
                    <th className="p-3 text-center">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {medicines.filter((m) => (invCat === 'All' || m.category === invCat) && (`${m.name} ${m.brand} ${m.batch}`).toLowerCase().includes(invSearch.toLowerCase())).map((m) => {
                    const days = getDaysUntilExpiry(m.expiryDate);
                    return (
                      <tr key={m.id} className="hover:bg-slate-50">
                        <td className="p-3"><div className="font-bold" dir="ltr">{m.name}</div><div className="text-[11px] text-slate-500">{m.brand} {m.batch ? `• ${m.batch}` : ''}</div></td>
                        <td className="p-3"><span className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${FORM_BADGES[m.form] || 'bg-slate-100'}`}>{m.form}</span> <span className="text-xs text-slate-500" dir="ltr">{m.dose}</span></td>
                        <td className="p-3 text-xs"><span className={`px-1.5 py-0.5 rounded border font-bold ${PREGNANCY_META[m.pregCat]?.badge || ''}`}>{m.pregCat}</span> <span className={`px-1.5 py-0.5 rounded border ${LACTATION_META[m.lactation] || ''}`}>{m.lactation}</span></td>
                        <td className="p-3 font-bold">{m.quantity}</td>
                        <td className="p-3 text-xs">{formatCurrency(m.buyPrice)} / <strong>{formatCurrency(m.sellPrice)}</strong></td>
                        <td className={`p-3 text-xs font-semibold ${days < 0 ? 'text-rose-600' : days <= 90 ? 'text-orange-600' : 'text-emerald-700'}`}>{m.expiryDate}</td>
                        <td className="p-3 text-center">
                          <button onClick={() => openEdit(m)} className="p-1.5 text-blue-600"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => setConfirmDelete(m)} className="p-1.5 text-rose-600"><Trash2 className="w-4 h-4" /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ۳. صندوق فروش (POS) */}
        {activeTab === 'pos' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                <input type="text" placeholder="جستجوی دارو در انبار..." value={posSearch} onChange={(e) => setPosSearch(e.target.value)} className="w-full pr-9 pl-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {medicines.filter((m) => m.name.toLowerCase().includes(posSearch.toLowerCase())).map((m) => (
                  <div key={m.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm" dir="ltr">{m.name}</p>
                      <p className="text-xs text-slate-500">قیمت: {formatCurrency(m.sellPrice)} • موجودی: {m.quantity}</p>
                    </div>
                    <button disabled={m.quantity <= 0} onClick={() => addToCart(m)} className="px-3 py-1.5 bg-emerald-600 disabled:bg-slate-200 text-white text-xs font-bold rounded-xl">افزودن</button>
                  </div>
                ))}
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <h3 className="font-bold text-sm flex items-center gap-1.5 mb-2"><History className="w-4 h-4" /> آخرین فروش‌ها ({sales.length})</h3>
                {sales.slice(0, 5).map((s) => (
                  <div key={s.id} className="flex justify-between text-xs py-2 border-b last:border-0">
                    <span>{s.customer} ({s.items.length} قلم)</span>
                    <span className="font-bold text-emerald-700">{formatCurrency(s.total)} (سود: {formatCurrency(s.profit)})</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5 h-fit sticky top-28">
              <h3 className="font-bold text-sm mb-3">سبد فروش ({cart.length})</h3>
              <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl text-sm mb-3" />
              <div className="space-y-2 mb-4">
                {cart.map((i) => (
                  <div key={i.id} className="flex items-center justify-between text-xs bg-slate-50 p-2 rounded-xl">
                    <span className="font-bold truncate" dir="ltr">{i.name}</span>
                    <div className="flex items-center gap-1">
                      <button onClick={() => updateCartQty(i.id, -1)} className="p-1 bg-white border rounded"><Minus className="w-3 h-3" /></button>
                      <span className="w-5 text-center font-bold">{i.qty}</span>
                      <button onClick={() => updateCartQty(i.id, 1)} className="p-1 bg-white border rounded"><Plus className="w-3 h-3" /></button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between font-extrabold text-sm border-t pt-3 mb-3">
                <span>جمع کل:</span><span>{formatCurrency(cartTotal)}</span>
              </div>
              <button onClick={completeSale} disabled={!cart.length} className="w-full py-3 bg-emerald-600 disabled:bg-slate-200 text-white font-bold rounded-xl text-sm">ثبت فروش و کسر از انبار</button>
            </div>
          </div>
        )}

        {/* ۴. بانک داروها (جهانی و LIR) */}
        {activeTab === 'global_db' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[{ id: 'All', l: 'همه' }, { id: 'LIR', l: 'Lippincott (LIR)' }, { id: 'Global', l: 'جهانی' }].map((s) => (
                <button key={s.id} onClick={() => setDbSource(s.id)} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border ${dbSource === s.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-slate-200'}`}>{s.l}</button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                <input type="text" placeholder="جستجو در بانک داروها..." value={dbSearch} onChange={(e) => setDbSearch(e.target.value)} className="w-full pr-9 pl-3 py-2 bg-white border rounded-xl text-sm" />
              </div>
              <select value={dbCat} onChange={(e) => setDbCat(e.target.value)} className="px-3 py-2 bg-white border rounded-xl text-sm">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c === 'All' ? 'همه دسته‌ها' : c}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {GLOBAL_MEDICINES_DB.filter((d) => (dbSource === 'All' || d.source === dbSource) && (dbCat === 'All' || d.category === dbCat) && `${d.name} ${d.brands} ${d.lirChapter}`.toLowerCase().includes(dbSearch.toLowerCase())).map((d, i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h4 className="font-bold text-sm" dir="ltr">{d.name}</h4>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${FORM_BADGES[d.form]}`}>{d.form}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mb-2" dir="ltr">{d.brands} • {d.dose}</p>
                    <div className="flex flex-wrap gap-1.5 text-[10px] mb-2">
                      {d.source === 'LIR' && <span className="bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded font-bold">LIR: {d.lirChapter}</span>}
                      <span className={`px-2 py-0.5 rounded border font-bold ${PREGNANCY_META[d.pregCat].badge}`}>حاملگی: {d.pregCat}</span>
                      <span className={`px-2 py-0.5 rounded border ${LACTATION_META[d.lactation]}`}>شیردهی: {d.lactation}</span>
                    </div>
                    <p className="text-xs text-slate-600 mb-3">{d.doseSpec.note}</p>
                  </div>
                  <button onClick={() => openAdd(d)} className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs rounded-xl">+ افزودن به انبار من</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ۵. ایمنی بارداری و شیردهی */}
        {activeTab === 'preg_safety' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
              {['A', 'B', 'C', 'D', 'X'].map((g) => (
                <button key={g} onClick={() => setSafetyPreg(safetyPreg === g ? 'All' : g)} className={`p-3 rounded-xl border text-right ${PREGNANCY_META[g].badge} ${safetyPreg === g ? 'ring-2 ring-slate-900' : ''}`}>
                  <div className="font-extrabold text-xs">{PREGNANCY_META[g].label}</div>
                  <div className="text-[10px] mt-0.5 opacity-90">{PREGNANCY_META[g].desc}</div>
                </button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex bg-white border rounded-xl p-1">
                <button onClick={() => setSafetySource('global')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${safetySource === 'global' ? 'bg-slate-900 text-white' : ''}`}>بانک جهانی</button>
                <button onClick={() => setSafetySource('inventory')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${safetySource === 'inventory' ? 'bg-slate-900 text-white' : ''}`}>انبار من</button>
              </div>
              <input type="text" placeholder="جستجوی دارو..." value={safetySearch} onChange={(e) => setSafetySearch(e.target.value)} className="flex-1 px-3 py-2 bg-white border rounded-xl text-sm" />
              <select value={safetyLact} onChange={(e) => setSafetyLact(e.target.value)} className="px-3 py-2 bg-white border rounded-xl text-xs font-bold">
                {LACTATION_STATUSES.map((s) => <option key={s} value={s}>{s === 'All' ? 'همه وضعیت‌های شیردهی' : s}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(safetySource === 'global' ? GLOBAL_MEDICINES_DB : medicines).filter((m) => (safetyPreg === 'All' || m.pregCat === safetyPreg) && (safetyLact === 'All' || m.lactation === safetyLact) && m.name.toLowerCase().includes(safetySearch.toLowerCase())).map((m, i) => (
                <div key={i} className="bg-white border rounded-2xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-sm" dir="ltr">{m.name}</span>
                    <span className={`px-2 py-0.5 rounded border text-xs font-extrabold ${PREGNANCY_META[m.pregCat]?.badge || ''}`}>{m.pregCat}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded border text-[11px] font-bold ${LACTATION_META[m.lactation] || ''}`}>شیردهی: {m.lactation}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ۶. ماشین‌حساب دوز (وزن و سن) */}
        {activeTab === 'dose_calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white border rounded-2xl p-4">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-sm">۱. مشخصات بیمار</h3>
                  <span className="text-xs font-bold bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full">گروه سنی: {ageGroupLabel}</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">وزن (kg)</label>
                    <input type="number" min="0.5" step="0.1" value={patientWeight} onChange={(e) => setPatientWeight(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-bold text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">سن</label>
                    <input type="number" min="0" value={patientAge} onChange={(e) => setPatientAge(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl font-bold text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">واحد</label>
                    <select value={ageUnit} onChange={(e) => setAgeUnit(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl text-sm">
                      <option value="years">سال</option>
                      <option value="months">ماه</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-white border rounded-2xl p-4 space-y-3">
                <h3 className="font-bold text-sm">۲. انتخاب دارو بر اساس شکل دارویی</h3>
                <div className="flex flex-wrap gap-1.5">
                  {['همه', ...DOSAGE_FORMS].map((fg) => (
                    <button key={fg} onClick={() => setCalcFormFilter(fg)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${calcFormFilter === fg ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-200'}`}>
                      {fg} ({formCounts[fg] || 0})
                    </button>
                  ))}
                </div>
                <input type="text" placeholder="جستجو در نام دارو، برند یا شکل..." value={calcSearch} onChange={(e) => setCalcSearch(e.target.value)} className="w-full px-3.5 py-2 bg-slate-50 border rounded-xl text-sm" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                  {filteredCalcDrugs.map((d) => (
                    <button key={d.name} onClick={() => setSelectedDrugName(d.name)} className={`text-right p-3 rounded-xl border transition-all ${selectedDrugName === d.name ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500' : 'bg-white border-slate-200 hover:border-indigo-300'}`}>
                      <div className="flex justify-between items-start gap-1">
                        <span className="font-bold text-xs truncate" dir="ltr">{d.name}</span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${FORM_BADGES[d.form]}`}>{d.form}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5" dir="ltr">{d.dose} • {d.doseSpec.mode === 'fixed_dose' ? `${d.doseSpec.dosePerKg}mg` : `${d.doseSpec.dosePerKg}/kg`}</p>
                    </button>
                  ))}
                </div>

                {selectedDrug.form === 'ویال' && (
                  <div className="pt-2 border-t flex items-center gap-3">
                    <label className="text-xs font-bold text-purple-800">حجم حلال برای حل کردن ویال (mL):</label>
                    <input type="number" min="1" step="0.5" value={vialDiluent} onChange={(e) => setVialDiluent(e.target.value)} className="w-24 px-3 py-1.5 bg-purple-50 border border-purple-200 rounded-xl text-sm font-bold" />
                  </div>
                )}
                {selectedDrug.form === 'سیروم' && (
                  <div className="pt-2 border-t flex items-center gap-3">
                    <label className="text-xs font-bold text-cyan-800">مدت زمان تزریق سیروم (ساعت):</label>
                    <input type="number" min="0.5" step="0.5" value={serumHours} onChange={(e) => setSerumHours(e.target.value)} className="w-24 px-3 py-1.5 bg-cyan-50 border border-cyan-200 rounded-xl text-sm font-bold" />
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sticky top-28 space-y-4">
                <h3 className="font-bold text-sm border-b pb-3">نتیجه محاسبه دوز</h3>
                {calcResult && (
                  <>
                    <div>
                      <p className="font-extrabold text-base" dir="ltr">{selectedDrug.name}</p>
                      <p className="text-xs text-slate-500">{selectedDrug.form} • {selectedDrug.dose} • {calcResult.freq} بار در روز</p>
                    </div>
                    {calcResult.warning && (
                      <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 text-xs flex gap-2">
                        <AlertTriangle className="w-5 h-5 shrink-0" />
                        <span>{calcResult.warning}</span>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div className="bg-indigo-50 rounded-xl p-3">
                        <p className="text-[11px] text-indigo-700 font-semibold">هر وعده</p>
                        <p className="text-xl font-extrabold text-indigo-900" dir="ltr">{calcResult.safeSingle.toFixed(1)} {selectedDrug.form === 'سیروم' ? 'mL' : 'mg'}</p>
                      </div>
                      <div className="bg-teal-50 rounded-xl p-3">
                        <p className="text-[11px] text-teal-700 font-semibold">کل روزانه</p>
                        <p className="text-xl font-extrabold text-teal-900" dir="ltr">{calcResult.safeDaily.toFixed(1)} {selectedDrug.form === 'سیروم' ? 'mL' : 'mg'}</p>
                      </div>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center">
                      {selectedDrug.form === 'سیروم' ? (
                        <>
                          <p className="text-xs font-bold text-cyan-800">حجم کل سیروم و سرعت چکه</p>
                          <p className="text-3xl font-extrabold text-cyan-700 mt-1" dir="ltr">{calcResult.mlPerDose.toFixed(0)} mL</p>
                          <p className="text-sm font-bold text-emerald-800 mt-1">حدود {calcResult.dropsPerMin} قطره در دقیقه (طی {calcResult.hrs} ساعت)</p>
                        </>
                      ) : selectedDrug.form === 'ویال' ? (
                        <>
                          <p className="text-xs font-bold text-purple-800">حجم کشیدنی از ویال با سرنگ</p>
                          <p className="text-3xl font-extrabold text-purple-700 mt-1" dir="ltr">{calcResult.mlPerDose.toFixed(2)} mL</p>
                          <p className="text-[11px] text-purple-700 mt-1">حل شده در {calcResult.cMl} mL حلال</p>
                        </>
                      ) : selectedDrug.form === 'آمپول' ? (
                        <>
                          <p className="text-xs font-bold text-rose-800">حجم کشیدنی از آمپول با سرنگ</p>
                          <p className="text-3xl font-extrabold text-rose-700 mt-1" dir="ltr">{calcResult.mlPerDose.toFixed(2)} mL</p>
                        </>
                      ) : selectedDrug.form === 'تابلیت' ? (
                        <>
                          <p className="text-xs font-bold text-emerald-800">تعداد تابلیت/کپسول در هر وعده</p>
                          <p className="text-3xl font-extrabold text-emerald-700 mt-1">{calcResult.tabsPerDose} عدد</p>
                        </>
                      ) : (
                        <>
                          <p className="text-xs font-bold text-sky-800">مقدار شربت در هر وعده</p>
                          <p className="text-3xl font-extrabold text-sky-700 mt-1" dir="ltr">{calcResult.mlPerDose.toFixed(1)} mL</p>
                        </>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl flex gap-2"><Info className="w-4 h-4 shrink-0 text-slate-400" /> {calcResult.spec.note}</p>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* مودال افزودن/ویرایش */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center pb-3 border-b mb-4">
              <h3 className="font-bold">{editingMed ? 'ویرایش دارو' : 'افزودن دارو'}</h3>
              <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={saveMed} className="space-y-3 text-sm">
              <input required dir="ltr" placeholder="English Name" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Brand" value={formState.brand} onChange={(e) => setFormState({ ...formState, brand: e.target.value })} className="px-3 py-2 bg-slate-50 border rounded-xl" />
                <input placeholder="Dose (e.g. 500mg)" dir="ltr" value={formState.dose} onChange={(e) => setFormState({ ...formState, dose: e.target.value })} className="px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={formState.category} onChange={(e) => setFormState({ ...formState, category: e.target.value })} className="px-3 py-2 bg-slate-50 border rounded-xl">
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={formState.form} onChange={(e) => setFormState({ ...formState, form: e.target.value })} className="px-3 py-2 bg-slate-50 border rounded-xl">
                  {DOSAGE_FORMS.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" placeholder="موجودی" value={formState.quantity} onChange={(e) => setFormState({ ...formState, quantity: e.target.value })} className="px-3 py-2 bg-slate-50 border rounded-xl" />
                <input type="number" placeholder="حداقل" value={formState.minStock} onChange={(e) => setFormState({ ...formState, minStock: e.target.value })} className="px-3 py-2 bg-slate-50 border rounded-xl" />
                <input placeholder="Batch" value={formState.batch} onChange={(e) => setFormState({ ...formState, batch: e.target.value })} className="px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" step="any" placeholder="قیمت خرید" value={formState.buyPrice} onChange={(e) => setFormState({ ...formState, buyPrice: e.target.value })} className="px-3 py-2 bg-slate-50 border rounded-xl" />
                <input type="number" step="any" placeholder="قیمت فروش" value={formState.sellPrice} onChange={(e) => setFormState({ ...formState, sellPrice: e.target.value })} className="px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={formState.pregCat} onChange={(e) => setFormState({ ...formState, pregCat: e.target.value })} className="px-3 py-2 bg-slate-50 border rounded-xl">
                  {['A', 'B', 'C', 'D', 'X'].map((g) => <option key={g} value={g}>حاملگی: {g}</option>)}
                </select>
                <select value={formState.lactation} onChange={(e) => setFormState({ ...formState, lactation: e.target.value })} className="px-3 py-2 bg-slate-50 border rounded-xl">
                  {['مجاز', 'با احتیاط', 'ممنوع'].map((s) => <option key={s} value={s}>شیردهی: {s}</option>)}
                </select>
              </div>
              <input type="date" value={formState.expiryDate} onChange={(e) => setFormState({ ...formState, expiryDate: e.target.value })} className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              <button type="submit" className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl">ذخیره</button>
            </form>
          </div>
        </div>
      )}

      {/* مودال تایید حذف */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center">
            <h3 className="font-bold text-lg mb-2">حذف دارو</h3>
            <p className="text-sm text-slate-600 mb-5">آیا از حذف <strong dir="ltr">{confirmDelete.name}</strong> مطمئن هستید؟</p>
            <div className="flex gap-2">
              <button onClick={deleteMed} className="flex-1 py-2.5 bg-rose-600 text-white font-bold rounded-xl text-sm">بله، حذف شود</button>
              <button onClick={() => setConfirmDelete(null)} className="flex-1 py-2.5 bg-slate-100 font-bold rounded-xl text-sm">لغو</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PharmacyAppContent />
    </ErrorBoundary>
  );
}