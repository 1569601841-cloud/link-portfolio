import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";

const config = {
  projectId: "gen-lang-client-0424314830",
  appId: "1:220809158248:web:8e0e0a30d925130d6325dd",
  apiKey: "AIzaSyCfRRQukVEuYxNia6etwfMQ9YVn7Uf0b8A",
  authDomain: "gen-lang-client-0424314830.firebaseapp.com",
  storageBucket: "gen-lang-client-0424314830.firebasestorage.app",
};

const app = initializeApp(config);
const db = getFirestore(app, "ai-studio-linksportfolioin-9fa24c87-3f00-43d3-9b7c-c494fe04c66c");

const newBooks = [
  {
    id: "book-5",
    title: "《设计心理学：情感设计》",
    author: "Don Norman",
    coverColor: "#F59E0B",
    tag: "体验设计",
    rating: 5,
    takeaway: "情感化设计的三个层次：本能层（外观）、行为层（使用愉悦）、反思层（自我认同）。好设计在三个层次上同时打动用户。",
    quote: "“有吸引力的东西确实更好用——它们让人感觉良好，从而让人们更具创造性地思考解决方案。”"
  },
  {
    id: "book-6",
    title: "《批判性设计》",
    author: "Anthony Dunne & Fiona Raby",
    coverColor: "#8B5CF6",
    tag: "思辨设计",
    rating: 4.8,
    takeaway: "设计不只是解决问题，还可以提出问题。批判性设计通过虚构场景挑战我们对科技与未来的固有假设。",
    quote: "“设计不必总是提供答案，有时提出一个好问题比给出解决方案更有价值。”"
  },
  {
    id: "book-7",
    title: "《设计思维：整合创新用户体验与品牌价值》",
    author: "Thomas Lockwood",
    coverColor: "#06B6D4",
    tag: "设计思维",
    rating: 5,
    takeaway: "设计思维的终极目标是将用户体验洞察转化为品牌商业价值，让设计从成本中心变为增长引擎。",
    quote: "“设计思维不是设计师的专利，而是整个组织理解用户、定义问题和创造价值的共同语言。”"
  },
  {
    id: "book-8",
    title: "《创意行为：存在即答案》",
    author: "Rick Rubin",
    coverColor: "#EF4444",
    tag: "创意哲学",
    rating: 5,
    takeaway: "创造力不是一种技能，而是一种存在方式。安静下来，倾听世界给你的信号，创意自然流淌。",
    quote: "“创造力不是我们做的事，而是我们存在的方式。当你把自己调整到接收状态时，宇宙会源源不断地给你灵感。”"
  }
];

const ref = doc(db, "content", "mind");
const snap = await getDoc(ref);
if (!snap.exists()) {
  console.log("Mind doc not found");
  process.exit(1);
}

const data = snap.data();
const existingBooks = data.readingList || [];
const existingIds = new Set(existingBooks.map(b => b.id));
const toAdd = newBooks.filter(b => !existingIds.has(b.id));

if (toAdd.length === 0) {
  console.log("All 4 books already exist, nothing to add.");
  process.exit(0);
}

const updated = [...existingBooks, ...toAdd];
await setDoc(ref, { ...data, readingList: updated }, { merge: true });
console.log("Added " + toAdd.length + " books. Total now: " + updated.length);
toAdd.forEach(b => console.log("  + " + b.title));
