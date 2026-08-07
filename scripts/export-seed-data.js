// Run in browser console on your live site to export current Firestore data as seed files.
// Copy the entire output and send it to Claude.

(async () => {
  const { getFirestore, collection, doc, getDocs, getDoc } = await import('firebase/firestore');
  const { getApp } = await import('firebase/app');
  const app = getApp();
  const dbId = 'ai-studio-linksportfolioin-9fa24c87-3f00-43d3-9b7c-c494fe04c66c';
  const db = getFirestore(app, dbId);

  const [p, e, a, m, q, i, eggs] = await Promise.all([
    getDocs(collection(db, 'projects')),
    getDocs(collection(db, 'experiments')),
    getDoc(doc(db, 'content', 'about')),
    getDoc(doc(db, 'content', 'mind')),
    getDocs(collection(db, 'questions')),
    getDocs(collection(db, 'ideas')),
    getDoc(doc(db, 'content', 'easterEggs')),
  ]);

  const result = {
    projects: p.docs.map(d => d.data()),
    experiments: e.docs.map(d => d.data()),
    about: a.data(),
    mind: m.data(),
    questions: q.docs.map(d => d.data()),
    ideas: i.docs.map(d => d.data()),
    easterEggs: eggs.data()?.items || [],
  };

  console.log('=== EXPORT COMPLETE ===');
  console.log(JSON.stringify(result, null, 2));
  console.log('=== COPY EVERYTHING ABOVE ===');
})();
