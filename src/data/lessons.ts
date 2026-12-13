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
  { id: "1", name: "Grade 1", subject: "Mathematics", lessonCount: 3 },
  { id: "2", name: "Grade 2", subject: "Mathematics", lessonCount: 3 },
  { id: "3", name: "Grade 3", subject: "Mathematics", lessonCount: 3 },
]

export const LESSONS: Lesson[] = [
  // Grade 1
  {
    id: "g1-l1",
    gradeId: "1",
    title: "Natural Numbers",
    content: "In this lesson, we learn the concept of natural numbers, how to read and write them, compare them, and order them on a number line.",
    mcq: {
      question: "Which of the following is a natural number?",
      options: ["-5", "0", "12", "3.5"],
      correctAnswer: 2,
      explanation: "Natural numbers start from 1 onward, so 12 is a natural number.",
    },
  },
  {
    id: "g1-l2",
    gradeId: "1",
    title: "Addition and Subtraction of Integers",
    content: "We practice addition and subtraction of positive and negative integers, and use properties to simplify operations.",
    mcq: {
      question: "What is the result of (-5) + 8?",
      options: ["-13", "-3", "3", "13"],
      correctAnswer: 2,
      explanation: "When adding numbers with different signs, we subtract and take the sign of the larger number, so the result is 3.",
    },
  },
  {
    id: "g1-l3",
    gradeId: "1",
    title: "Basic Geometry Concepts",
    content: "We learn about points, lines, rays, line segments, and how to name and measure angles.",
    mcq: {
      question: "How many endpoints does a line have?",
      options: ["None", "Two", "One", "Three"],
      correctAnswer: 0,
      explanation: "A line extends infinitely in both directions and has no endpoints.",
    },
  },
  // Grade 2
  {
    id: "g2-l1",
    gradeId: "2",
    title: "Linear Equation in One Variable",
    content: "We learn how to solve linear equations ax + b = 0 and apply them to real-world problems.",
    mcq: {
      question: "What is x in the equation 2x - 6 = 0?",
      options: ["-3", "3", "6", "-6"],
      correctAnswer: 1,
      explanation: "Move 6 to the other side and divide by 2: 2x = 6, so x = 3.",
    },
  },
  {
    id: "g2-l2",
    gradeId: "2",
    title: "Types of Polygons and Sum of Angles",
    content: "We learn types of polygons, sum of their interior angles, and regular polygons.",
    mcq: {
      question: "Sum of angles of any triangle equals?",
      options: ["90°", "180°", "270°", "360°"],
      correctAnswer: 1,
      explanation: "Sum of angles of any triangle equals 180 degrees.",
    },
  },
  {
    id: "g2-l3",
    gradeId: "2",
    title: "Circle Area and Circumference",
    content: "We learn the formula for circumference and area of a circle using pi (π), and apply to compound shapes.",
    mcq: {
      question: "What is the formula for circle area?",
      options: ["2πr", "πr²", "πd", "πr"],
      correctAnswer: 1,
      explanation: "Circle area equals π times radius squared r².",
    },
  },
  // Grade 3
  {
    id: "g3-l1",
    gradeId: "3",
    title: "Square Roots",
    content: "We learn about square roots, simplifying radicals, and operations of addition and multiplication on roots.",
    mcq: {
      question: "What is √144?",
      options: ["11", "12", "13", "14"],
      correctAnswer: 1,
      explanation: "Since 12 × 12 = 144, the square root of 144 is 12.",
    },
  },
  {
    id: "g3-l2",
    gradeId: "3",
    title: "Statistics and Graphical Representation",
    content: "We learn how to organize data in frequency tables and represent it with bar and pie charts.",
    mcq: {
      question: "Which chart shows parts of a whole?",
      options: ["Bar", "Pie", "Line", "Dot"],
      correctAnswer: 1,
      explanation: "A pie chart shows parts of a whole as percentages.",
    },
  },
  {
    id: "g3-l3",
    gradeId: "3",
    title: "Triangle Similarity",
    content: "We learn similarity conditions for triangles (AA, SAS, SSS) and use them to solve geometry problems.",
    mcq: {
      question: "Which condition proves two triangles are similar?",
      options: ["S.A.S", "A.A", "S.S.A", "A.S.S"],
      correctAnswer: 1,
      explanation: "Condition A.A (two matching angles) is enough to prove triangle similarity.",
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
