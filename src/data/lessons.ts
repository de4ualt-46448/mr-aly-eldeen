export type GradeId = "1" | "2" | "3"

export interface Grade {
  id: GradeId
  name: string
  subject: string
  lessonCount: number
}

export interface Lesson {
  id: string
  gradeId: GradeId
  title: string
  content: string
  mcq: {
    question: string
    options: string[]
    correctAnswer: number // index in options
    explanation: string
  }
}

export const GRADES: Grade[] = [
  { id: "1", name: "الصف الأول الإعدادي", subject: "الرياضيات", lessonCount: 3 },
  { id: "2", name: "الصف الثاني الإعدادي", subject: "الرياضيات", lessonCount: 3 },
  { id: "3", name: "الصف الثالث الإعدادي", subject: "الرياضيات", lessonCount: 3 },
]

export const LESSONS: Lesson[] = [
  // الصف الأول الإعدادي
  {
    id: "g1-l1",
    gradeId: "1",
    title: "الأعداد الطبيعية",
    content: "نتعلم في هذا الدرس مفهوم الأعداد الطبيعية، وكيفية قراءتها وكتابتها، ومقارنتها وترتيبها على خط الأعداد.",
    mcq: {
      question: "أي الأعداد التالية عدد طبيعي؟",
      options: ["-5", "0", "12", "3.5"],
      correctAnswer: 2,
      explanation: "الأعداد الطبيعية تبدأ من 1 فصاعداً، فـ 12 عدد طبيعي.",
    },
  },
  {
    id: "g1-l2",
    gradeId: "1",
    title: "الجمع والطرح على الأعداد الصحيحة",
    content: "نتدرب على عملية الجمع والطرح للأعداد الصحيحة الموجبة والسالبة، واستخدام الخصائص لتبسيط العمليات.",
    mcq: {
      question: "ما نتيجة (-5) + 8؟",
      options: ["-13", "-3", "3", "13"],
      correctAnswer: 2,
      explanation: "عند جمع عددين بعلامتين مختلفتين، نطرح ونأخذ علامة العدد الأكبر، إذن النتيجة 3.",
    },
  },
  {
    id: "g1-l3",
    gradeId: "1",
    title: "المفاهيم الهندسية الأساسية",
    content: "نتعرف على النقطة والخط المستقيم والنصف المستقيم والشعة، وكيفية تسمية الزوايا وقياسها.",
    mcq: {
      question: "كم عدد نقاط نهاية للخط المستقيم؟",
      options: ["لا يوجد", "نقطتان", "نهاية واحدة", "ثلاث"],
      correctAnswer: 0,
      explanation: "الخط المستقيم يمتد في الاتجاهين إلى ما لا نهاية، وليس له نقاط نهاية.",
    },
  },
  // الصف الثاني الإعدادي
  {
    id: "g2-l1",
    gradeId: "2",
    title: "المعادلة الخطية في متغير واحد",
    content: "نتعلم كيفية حل المعادلة الخطية ax + b = 0، وتطبيقها على المسائل التطبيقية.",
    mcq: {
      question: "ما قيمة x في المعادلة 2x - 6 = 0؟",
      options: ["-3", "3", "6", "-6"],
      correctAnswer: 1,
      explanation: "ننقل 6 إلى جهة ثانية ونقسّم على 2: 2x = 6، إذن x = 3.",
    },
  },
  {
    id: "g2-l2",
    gradeId: "2",
    title: "أنواع المضلعات ومجموع الزوايا",
    content: "نتعرف على أنواع المضلعات، ومجموع زواياها الداخلية، والمضلعات المنتظمة.",
    mcq: {
      question: "مجموع زوايا أي مثلث يساوي؟",
      options: ["90°", "180°", "270°", "360°"],
      correctAnswer: 1,
      explanation: "مجموع زوايا أي مثلث من أي نوع يساوي 180 درجة.",
    },
  },
  {
    id: "g2-l3",
    gradeId: "2",
    title: "مساحة الدائرة ومحيطها",
    content: "نتعلم صيغة محيط الدائرة ومساحتها باستخدام باي (π)، ونطبقها على الأشكال المركبة.",
    mcq: {
      question: "ما صيغة مساحة الدائرة؟",
      options: ["2πr", "πr²", "πd", "πr"],
      correctAnswer: 1,
      explanation: "مساحة الدائرة تساوي π مضروباً في مربع النصف القطر r².",
    },
  },
  // الصف الثالث الإعدادي
  {
    id: "g3-l1",
    gradeId: "3",
    title: "الجذور التربيعية",
    content: "نتعرف على الجذر التربيعي، وكيفية تبسيط التجذير، وعمليات الجمع والضرب على الجذور.",
    mcq: {
      question: "ما قيمة √144؟",
      options: ["11", "12", "13", "14"],
      correctAnswer: 1,
      explanation: "لأن 12 × 12 = 144، إذن الجذر التربيعي لـ 144 يساوي 12.",
    },
  },
  {
    id: "g3-l2",
    gradeId: "3",
    title: "الإحصاء والتمثيل البياني",
    content: "نتعلم كيفية تنظيم البيانات في جداول تكرارية، وتمثيلها بالرسم البياني الشريطي والدائري.",
    mcq: {
      question: "أي رسم بياني يظهر أجزاء الكل؟",
      options: ["الشريطي", "الدائري", "الخطّي", "النقطي"],
      correctAnswer: 1,
      explanation: "الرسم البياني الدائري يظهر أجزاء الكل كنسب مئوية.",
    },
  },
  {
    id: "g3-l3",
    gradeId: "3",
    title: "التشابه بين المثلثات",
    content: "نتعلم شروط تشابه المثلثات (ز.ز.ز، ج.ز.ج، ج.ج.ج)، ونستخدمها في حل المسائل الهندسية.",
    mcq: {
      question: "أي شرط يثبت تشابه مثلثين؟",
      options: ["ز.ع.ز", "ز.ز.ز", "ج.ع.ع", "ع.ع.ع"],
      correctAnswer: 1,
      explanation: "شرط ز.ز.ز (زاويتان متطابقتان) يكفي لإثبات تشابه المثلثين.",
    },
  },
]

export function getLessonById(id: string) {
    return LESSONS.find((l) => l.id === id)
}

export function getLessonsForGrade(gradeId: GradeId) {
  return LESSONS.filter((l) => l.gradeId === gradeId)
}

export function getGradeById(id: GradeId) {
  return GRADES.find((g) => g.id === id)
}
