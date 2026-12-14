/** Starter quiz shown in the editor until the host writes their own. */
import type { Quiz } from "~/types/game";

export const DEMO_QUIZ: Quiz = {
  title: "Сонячна система",
  className: "5-Б",
  questions: [
    {
      id: "q1",
      text: "Скільки планет у Сонячній системі?",
      options: ["7", "8", "9", "10"],
      correctIndex: 1,
      timeLimit: 20,
    },
    {
      id: "q2",
      text: "Яка планета найближча до Сонця?",
      options: ["Венера", "Земля", "Меркурій", "Марс"],
      correctIndex: 2,
      timeLimit: 20,
    },
    {
      id: "q3",
      text: "Яка планета найбільша в Сонячній системі?",
      options: ["Марс", "Сатурн", "Венера", "Юпітер"],
      correctIndex: 3,
      timeLimit: 20,
    },
    {
      id: "q4",
      text: "Як називається супутник Землі?",
      options: ["Місяць", "Фобос", "Титан", ""],
      correctIndex: null,
      timeLimit: 20,
    },
    {
      id: "q5",
      text: "Яку планету називають Червоною?",
      options: ["Юпітер", "Марс", "Нептун", "Уран"],
      correctIndex: 1,
      timeLimit: 20,
    },
  ],
};
