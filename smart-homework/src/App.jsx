import React, { useState, useEffect, useRef } from "react";
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  doc, 
  onSnapshot, 
  query, 
  where, 
  setDoc, 
  getDoc,
  deleteDoc, 
  serverTimestamp 
} from "firebase/firestore";
import { 
  getAuth, 
  signInAnonymously, 
  signInWithCustomToken,
  onAuthStateChanged 
} from "firebase/auth";
import { 
  BookOpen, 
  Gamepad2, 
  History, 
  Settings, 
  LogOut, 
  User, 
  Plus, 
  Save, 
  Trash2, 
  ChevronRight, 
  RotateCcw,
  Trophy,
  AlertCircle,
  CheckCircle2,
  Clock,
  Sparkles,
  Lock,
  Eraser,
  Type,
  X,
  Maximize2,
  Brain,
  Rocket,
  Star,
  Heart,
  Lightbulb,
  Zap,
  Target,
  Medal,
  ListOrdered,
  Book,
  PenTool,
  Globe,
  Music,
  Compass,
  Smile,
  Shield,
  Palette,
  Cloud,
  Moon,
  Send,
  Trophy as TrophyIcon,
  Play,
  FastForward,
  Coins,
  ClipboardList,
  RefreshCw,
  KeyRound
} from "lucide-react";

// --- Firebase Configuration ---
c// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBE0FxYDUYE6BiLoFtek7VvV2V-lpcB4XA",
  authDomain: "smart-homework-dc0d5.firebaseapp.com",
  projectId: "smart-homework-dc0d5",
  storageBucket: "smart-homework-dc0d5.firebasestorage.app",
  messagingSenderId: "169106817177",
  appId: "1:169106817177:web:c19e30c5af78ce2728f808",
  measurementId: "G-9BRC9MJNRN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// --- UI Components ---
const Button = ({ children, onClick, variant = "default", className = "", disabled = false, size = "md" }) => {
  const baseStyles = "inline-flex items-center justify-center rounded-xl font-semibold transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    default: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md",
    outline: "border-2 border-gray-200 dark:border-gray-700 bg-transparent hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200",
    destructive: "bg-red-500 text-white hover:bg-red-600 shadow-md",
    secondary: "bg-amber-500 text-white hover:bg-amber-600 shadow-md",
    ghost: "bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300"
  };
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-8 py-3 text-base"
  };
  return (
    <button disabled={disabled} onClick={onClick} className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}>
      {children}
    </button>
  );
};

const Card = ({ children, className = "", ...props }) => (
  <div className={`bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden ${className}`} {...props}>
    {children}
  </div>
);

const CardContent = ({ children, className = "", ...props }) => (
  <div className={`p-6 ${className}`} {...props}>{children}</div>
);

const Input = ({ type = "text", placeholder, value, onChange, className = "", onKeyDown }) => (
  <input 
    type={type} 
    placeholder={placeholder} 
    value={value} 
    onChange={onChange}
    onKeyDown={onKeyDown}
    className={`w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder-gray-400 dark:placeholder-gray-500 ${className}`}
  />
);

const Textarea = ({ placeholder, value, onChange, className = "" }) => (
  <textarea 
    placeholder={placeholder} 
    value={value} 
    onChange={onChange}
    className={`w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all h-24 placeholder-gray-400 dark:placeholder-gray-500 ${className}`}
  />
);

// --- Main Application ---
export default function App() {
  const [theme, setTheme] = useState("dark");
  const [view, setView] = useState("login");
  const [user, setUser] = useState(null);
  const [loggedInRole, setLoggedInRole] = useState(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [loginError, setLoginError] = useState("");

  const [appSettings, setAppSettings] = useState({ 
    parent: "parent123", 
    child: "child123",
    childName: "",
    blockSize: "medium"
  });
  const MASTER_PIN = "9999";

  const [homeworks, setHomeworks] = useState([]);
  const [activeHomework, setActiveHomework] = useState(null);
  const [history, setHistory] = useState([]);
  const [gameHistory, setGameHistory] = useState([]);
  const [questions, setQuestions] = useState([{ id: 1, type: "True/False", text: "", answer: "True", options: ["", "", "", ""] }]);
  const [title, setTitle] = useState("");
  const [customTitle, setCustomTitle] = useState("");
  const [isCustomSubject, setIsCustomSubject] = useState(false);
  const [childAnswers, setChildAnswers] = useState({});
  const [resultData, setResultData] = useState(null);

  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [resetHistoryConfirm, setResetHistoryConfirm] = useState(false);
  const [resetGamesConfirm, setResetHistoryGamesConfirm] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Authentication failed:", err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const hwQuery = collection(db, 'artifacts', appId, 'public', 'data', 'homeworks');
    const unsubHw = onSnapshot(hwQuery, (snap) => setHomeworks(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (err) => console.error(err));
    const histQuery = collection(db, 'artifacts', appId, 'public', 'data', 'history');
    const unsubHist = onSnapshot(histQuery, (snap) => setHistory(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => b.timestamp - a.timestamp)), (err) => console.error(err));
    const gameHistQuery = collection(db, 'artifacts', appId, 'public', 'data', 'gameHistory');
    const unsubGameHist = onSnapshot(gameHistQuery, (snap) => setGameHistory(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (err) => console.error(err));
    const settingsRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'auth');
    const unsubSettings = onSnapshot(settingsRef, (snap) => { if (snap.exists()) setAppSettings(prev => ({...prev, ...snap.data()})); }, (err) => console.error(err));
    return () => { unsubHw(); unsubHist(); unsubSettings(); unsubGameHist(); };
  }, [user]);

  const toggleTheme = () => setTheme(prev => prev === "light" ? "dark" : "light");

  const updateQuestion = (id, field, value) => {
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, [field]: value } : q));
  };

  const addQuestion = () => {
    setQuestions(prev => [...prev, { id: Date.now(), type: "True/False", text: "", answer: "True", options: ["", "", "", ""] }]);
  };

  const handleLogin = () => {
    setLoginError("");
    if (!loggedInRole) { setLoginError("Please select a role first."); return; }
    if (!passwordInput) { setLoginError("Please enter your password."); return; }
    if (loggedInRole === "parent") {
      if (passwordInput === appSettings.parent) { setView("parent"); } 
      else { setLoginError("Incorrect Parent password!"); }
    } else if (loggedInRole === "child") {
      if (passwordInput === appSettings.child) { setView("child"); } 
      else { setLoginError("Incorrect Child password!"); }
    }
    if (passwordInput !== appSettings.parent && passwordInput !== appSettings.child) { setPasswordInput(""); }
  };

  const handleMasterReset = async () => {
    if (passwordInput === MASTER_PIN) {
      const resetSettings = { ...appSettings, parent: "parent123", child: "child123" };
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'auth'), resetSettings);
        setStatusMessage("Passwords Reset Successfully!");
        setPasswordInput("");
        setTimeout(() => { setStatusMessage(""); setView("login"); }, 2000);
      } catch (err) { setStatusMessage("Error resetting passwords."); }
    } else {
      setStatusMessage("Invalid Master PIN!");
      setPasswordInput("");
      setTimeout(() => setStatusMessage(""), 2000);
    }
  };

  const saveHomework = async () => {
    if (!user) return;
    const finalTitle = isCustomSubject ? customTitle.trim() : title;
    if (!finalTitle) { setStatusMessage("Please select or type a subject!"); return; }
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'homeworks'), {
        title: finalTitle, questions, assigned: true, completed: false, timestamp: Date.now()
      });
      setStatusMessage("Homework Assigned!");
      setTimeout(() => setStatusMessage(""), 2000);
      setTitle(""); setCustomTitle(""); setIsCustomSubject(false);
      setQuestions([{ id: 1, type: "True/False", text: "", answer: "True", options: ["", "", "", ""] }]);
    } catch (e) { console.error(e); }
  };

  const executeDeleteHomework = async () => {
    if (!user || !deleteConfirm) return;
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'homeworks', deleteConfirm.id));
    setDeleteConfirm(null);
    setStatusMessage("Deleted!");
    setTimeout(() => setStatusMessage(""), 2000);
  };

  const executeResetHistory = async () => {
    if (!user) return;
    const deletePromises = history.map(h => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'history', h.id)));
    await Promise.all(deletePromises);
    setResetHistoryConfirm(false);
    setStatusMessage("History Cleared!");
    setTimeout(() => setStatusMessage(""), 2000);
  };

  const executeResetGameHistory = async () => {
    if (!user) return;
    const deletePromises = gameHistory.map(h => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'gameHistory', h.id)));
    await Promise.all(deletePromises);
    setResetHistoryGamesConfirm(false);
    setStatusMessage("Records Cleared!");
    setTimeout(() => setStatusMessage(""), 2000);
  };

  const submitHomework = async () => {
    if (!user) return;
    let score = 0;
    const details = activeHomework.questions.map((q) => {
      const isCorrect = childAnswers[q.id] === q.answer;
      if (isCorrect) score++;
      return { questionText: q.text, childAnswer: childAnswers[q.id] || "No Answer", correctAnswer: q.answer, isCorrect };
    });
    const res = { title: activeHomework.title, score, total: activeHomework.questions.length, timestamp: Date.now(), date: new Date().toLocaleString(), details };
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'homeworks', activeHomework.id));
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'history'), res);
    setResultData(res);
    setView("result");
    setChildAnswers({});
  };

  return (
    <div className={`${theme === 'dark' ? 'dark' : ''}`}>
      <div className={`min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-950 text-white' : 'bg-gray-50 text-gray-800'}`}>
        
        {/* Confirms */}
        {deleteConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl p-8 text-center border border-gray-100 dark:border-gray-800 animate-in zoom-in-95">
              <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-black dark:text-white mb-2 uppercase">Cancel Homework?</h3>
              <p className="text-gray-500 text-sm mb-8 italic">Delete {deleteConfirm.title} assignment?</p>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirm(null)}>No</Button>
                <Button variant="destructive" className="flex-1" onClick={executeDeleteHomework}>Yes, Delete</Button>
              </div>
            </div>
          </div>
        )}

        {resetHistoryConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl p-8 text-center border border-gray-100 dark:border-gray-800 animate-in zoom-in-95">
              <Eraser size={48} className="text-amber-500 mx-auto mb-4" />
              <h3 className="text-xl font-black dark:text-white mb-2 uppercase text-white">Reset History?</h3>
              <div className="flex gap-3 mt-8">
                <Button variant="outline" className="flex-1" onClick={() => setResetHistoryConfirm(false)}>Cancel</Button>
                <Button variant="destructive" className="flex-1 bg-amber-600" onClick={executeResetHistory}>Yes, Reset</Button>
              </div>
            </div>
          </div>
        )}

        {resetGamesConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl p-8 text-center border border-gray-100 dark:border-gray-800 animate-in zoom-in-95">
              <Medal size={48} className="text-blue-500 mx-auto mb-4" />
              <h3 className="text-xl font-black dark:text-white mb-2 uppercase tracking-tighter text-white">Clear All Records?</h3>
              <p className="text-gray-500 text-xs mb-8 italic">This will wipe the Memory game leaderboards.</p>
              <div className="flex gap-3 mt-8">
                <Button variant="outline" className="flex-1" onClick={() => setResetHistoryGamesConfirm(false)}>Cancel</Button>
                <Button variant="destructive" className="flex-1 bg-blue-600" onClick={executeResetGameHistory}>Clear All</Button>
              </div>
            </div>
          </div>
        )}

        <header className={`sticky top-0 z-30 px-6 py-4 flex justify-between items-center border-b shadow-sm ${theme === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-100'}`}>
          <div className="flex items-center gap-2" onClick={() => setView("login")} style={{cursor: 'pointer'}}>
            <BookOpen className="text-indigo-600" />
            <h1 className={`text-xl font-bold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Smart Homework</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={toggleTheme}>{theme === "light" ? "🌙 Dark" : "☀️ Light"}</Button>
            <Button variant="outline" size="sm" onClick={() => { setView("login"); setLoggedInRole(null); setPasswordInput(""); setLoginError(""); }}><LogOut size={16} /></Button>
          </div>
        </header>

        <main className="max-w-5xl mx-auto p-4 md:p-8">
          {view === "login" && (
            <div className="flex items-center justify-center pt-20">
              <Card className="w-full max-w-md">
                <CardContent className="space-y-6">
                  <div className="text-center">
                    <div className="bg-indigo-100 dark:bg-indigo-900/30 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4"><BookOpen className="text-indigo-600 dark:text-indigo-400 w-8 h-8" /></div>
                    <h2 className="text-2xl font-bold dark:text-white">Homework Hub</h2>
                  </div>
                  <div className="space-y-4">
                    {loginError && <div className="p-4 rounded-xl bg-red-500/10 text-red-500 text-xs font-bold text-center animate-in fade-in">{loginError}</div>}
                    <select className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl px-4 py-3 text-sm" onChange={(e) => { setLoggedInRole(e.target.value); setLoginError(""); }} value={loggedInRole || ""}>
                      <option value="">Select Role</option>
                      <option value="parent">Parent</option>
                      <option value="child">Child</option>
                    </select>
                    <Input type="password" placeholder="Password" value={passwordInput} onChange={(e) => { setPasswordInput(e.target.value); setLoginError(""); }} onKeyDown={(e) => e.key === 'Enter' && handleLogin()} />
                    <Button className="w-full py-4 shadow-xl" onClick={handleLogin}>Sign In</Button>
                  </div>
                  <div className="flex flex-col gap-2 pt-4 border-t dark:border-gray-800">
                    <Button variant="ghost" onClick={() => setView("gamesMenu")}><Gamepad2 className="mr-2" size={18} /> Play Games (No Login)</Button>
                    <Button variant="ghost" onClick={() => { setView("forgotPassword"); setPasswordInput(""); setStatusMessage(""); }}><KeyRound className="mr-2" size={18} /> Forgot Password?</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {view === "forgotPassword" && (
            <div className="flex items-center justify-center pt-20">
              <Card className="w-full max-w-md">
                <CardContent className="space-y-6">
                  <div className="text-center">
                    <div className="bg-red-100 dark:bg-red-900/30 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4"><RefreshCw className="text-red-600 dark:text-red-400 w-8 h-8" /></div>
                    <h2 className="text-2xl font-black dark:text-white uppercase tracking-tighter italic">Recovery Mode</h2>
                    <p className="text-gray-500 text-xs mt-2 font-bold uppercase tracking-widest text-white">Enter Master PIN to Reset</p>
                  </div>
                  <div className="space-y-4">
                    <Input type="password" placeholder="MASTER PIN" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleMasterReset()} />
                    {statusMessage && <div className={`p-4 rounded-xl text-xs font-black text-center animate-in zoom-in ${statusMessage.includes("Success") ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>{statusMessage}</div>}
                    <Button variant="destructive" className="w-full py-4 font-black uppercase shadow-xl" onClick={handleMasterReset}>Force Reset Keys</Button>
                    <Button variant="ghost" className="w-full py-4 text-xs font-bold" onClick={() => setView("login")}>Back to Login</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {view === "parent" && (
            <div className="space-y-12 pb-20 animate-in fade-in">
              <div className="flex justify-between items-end">
                <div><h2 className="text-3xl font-black dark:text-white italic uppercase tracking-tighter">Parent Hub</h2><p className="text-gray-500 font-bold italic tracking-wide">Manager Mode: {appSettings.childName || 'Champ'}</p></div>
                <Button onClick={() => setView("passwordSettings")} variant="outline" size="sm"><Settings size={16} className="mr-2" /> Settings</Button>
              </div>

              {/* Assignment Form */}
              <Card className="border-l-[12px] border-indigo-500">
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-2 mb-2 text-white"><Plus className="text-indigo-500" size={20} /><h3 className="text-xl font-black uppercase tracking-tighter">Create New Homework</h3></div>
                  <select value={title} onChange={(e) => { setTitle(e.target.value); setIsCustomSubject(e.target.value === "Other"); }} className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl px-4 py-3 text-sm font-bold">
                    <option value="">Select Subject</option>
                    {["Math", "EVS", "ELA", "Hindi", "GK", "ICT"].map(s => <option key={s}>{s}</option>)}
                    <option value="Other">Other / Custom</option>
                  </select>
                  {isCustomSubject && <Input placeholder="Type Subject Name..." value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} />}
                  
                  {(title && (!isCustomSubject || customTitle)) && (
                    <div className="space-y-6 pt-4 animate-in slide-in-from-top-4">
                      {questions.map((q, idx) => (
                        <div key={q.id} className="p-6 border-2 border-gray-100 dark:border-gray-800 rounded-[2rem] bg-white dark:bg-gray-900 relative">
                          <div className="flex justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <span className="px-4 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-full text-xs font-black uppercase tracking-widest">Q {idx + 1}</span>
                              <select value={q.type} onChange={(e) => updateQuestion(q.id, "type", e.target.value)} className="bg-transparent border-none font-black text-[10px] uppercase focus:ring-0 text-gray-400">
                                <option>True/False</option>
                                <option>MCQ</option>
                              </select>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => setQuestions(prev => prev.filter(item => item.id !== q.id))}><Trash2 size={16} className="text-red-400" /></Button>
                          </div>
                          <Textarea value={q.text} onChange={(e) => updateQuestion(q.id, "text", e.target.value)} placeholder="Type the question here..." />
                          {q.type === "True/False" ? (
                            <div className="flex gap-2 mt-4">{["True", "False"].map(ans => <Button key={ans} variant={q.answer === ans ? "default" : "outline"} className="flex-1 rounded-2xl py-4" onClick={() => updateQuestion(q.id, "answer", ans)}>{ans}</Button>)}</div>
                          ) : (
                            <div className="space-y-3 mt-4 animate-in fade-in">
                              <div className="grid grid-cols-2 gap-2">{q.options.map((opt, oIdx) => <Input key={oIdx} placeholder={`Option ${oIdx + 1}`} value={opt} onChange={(e) => { const n = [...q.options]; n[oIdx] = e.target.value; updateQuestion(q.id, "options", n); }} />)}</div>
                              <select value={q.answer} onChange={(e) => updateQuestion(q.id, "answer", e.target.value)} className="w-full bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border-none rounded-xl px-4 py-3 text-sm font-black"><option value="">Select Correct Option</option>{q.options.filter(o => o).map((o, i) => <option key={i} value={o}>{o}</option>)}</select>
                            </div>
                          )}
                        </div>
                      ))}
                      <div className="flex gap-3"><Button onClick={addQuestion} variant="outline" className="flex-1 border-dashed font-black text-xs uppercase"><Plus size={16} className="mr-2" /> Add Question</Button><Button onClick={saveHomework} className="flex-1 font-black uppercase shadow-xl"><Save size={16} className="mr-2" /> Assign Homework</Button></div>
                    </div>
                  )}
                  {statusMessage && <p className="text-center text-green-500 font-black animate-pulse">{statusMessage}</p>}
                </CardContent>
              </Card>

              {/* Active Homework */}
              <div className="space-y-4 text-white">
                <div className="flex items-center gap-3 mb-2"><ClipboardList className="text-amber-500" /><h3 className="text-2xl font-black dark:text-white uppercase italic tracking-tighter">Active Homework</h3></div>
                {homeworks.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {homeworks.map(h => (
                      <div key={h.id} className="p-6 bg-white dark:bg-gray-900 rounded-[2rem] border-2 border-amber-500/20 shadow-sm flex items-center justify-between group hover:border-amber-500 transition-all text-white">
                        <div className="flex items-center gap-6">
                           <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500"><Trophy size={24} /></div>
                           <div><p className="text-xl font-black uppercase italic text-indigo-600 dark:text-indigo-400">{h.title}</p><p className="text-[10px] font-black opacity-50 uppercase tracking-widest">{h.questions?.length} Qs Assigned</p></div>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => setDeleteConfirm({ id: h.id, title: h.title })}><Trash2 size={18} className="text-red-400" /></Button>
                      </div>
                    ))}
                  </div>
                ) : <div className="text-center py-10 bg-gray-500/5 rounded-3xl border-2 border-dashed border-gray-500/20 font-bold opacity-30 italic">No homework currently assigned.</div>}
              </div>

              {/* Homework History */}
              <div className="space-y-4 text-white">
                <div className="flex justify-between items-center mb-2"><div className="flex items-center gap-3"><History className="text-indigo-500" /><h3 className="text-2xl font-black dark:text-white uppercase italic tracking-tighter">Homework History</h3></div>{history.length > 0 && <Button variant="ghost" size="sm" onClick={() => setResetHistoryConfirm(true)} className="text-red-500 font-black text-[10px] uppercase tracking-widest"><Eraser size={14} className="mr-2" /> Clear All</Button>}</div>
                {history.length > 0 ? (
                  <Card><table className="w-full text-left text-xs text-white">
                    <thead className="bg-gray-800 text-gray-400 uppercase tracking-widest text-[9px]"><tr><th className="p-4 text-left">Subject</th><th className="p-4 text-center">Score</th><th className="p-4">Date Completed</th><th className="p-4"></th></tr></thead>
                    <tbody className="divide-y divide-gray-800">
                      {history.map(h => (
                        <tr key={h.id} className="hover:bg-gray-800/20 group">
                          <td className="p-4 font-black uppercase text-indigo-400 italic text-sm">{h.title}</td>
                          <td className="p-4 font-black text-center text-lg">{h.score}/{h.total}</td>
                          <td className="p-4 text-[10px] opacity-40 font-bold italic">{h.date}</td>
                          <td className="p-4 text-right"><Button variant="ghost" size="sm" className="font-black uppercase text-[9px]" onClick={() => { setResultData(h); setView("result"); }}>Details</Button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table></Card>
                ) : <div className="text-center py-10 bg-gray-500/5 rounded-3xl border-2 border-dashed border-gray-500/20 font-bold opacity-30 italic">No history data.</div>}
              </div>

              {/* Mind Game Leaderboard */}
              <div className="space-y-4 text-white">
                <div className="flex justify-between items-center mb-2"><div className="flex items-center gap-3"><Medal className="text-blue-500" /><h3 className="text-2xl font-black dark:text-white uppercase italic tracking-tighter">Memory Match Leaderboard</h3></div>{gameHistory.length > 0 && <Button variant="ghost" size="sm" onClick={() => setResetHistoryGamesConfirm(true)} className="text-blue-500 font-black text-[10px] uppercase tracking-widest"><Eraser size={14} className="mr-2" /> Reset Records</Button>}</div>
                <Card><div className="overflow-x-auto text-white"><table className="w-full text-left text-xs">
                  <thead className="bg-gray-800 text-gray-400 uppercase font-black tracking-widest text-[9px]"><tr><th className="p-4">Winner</th><th className="p-4">Size</th><th className="p-4">Moves</th><th className="p-4">Date</th></tr></thead>
                  <tbody className="divide-y divide-gray-800">
                    {gameHistory.sort((a,b) => a.moves - b.moves).map(gh => (
                      <tr key={gh.id} className="hover:bg-gray-800/30 transition-all">
                        <td className="p-4 font-black text-blue-500 uppercase italic">{gh.name}</td>
                        <td className="p-4 font-black opacity-60 uppercase text-[9px]">{gh.gridSize}</td>
                        <td className="p-4 font-black text-sm">{gh.moves} Moves</td>
                        <td className="p-4 text-gray-400 italic font-bold">{gh.date.split(',')[0]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table></div></Card>
              </div>
            </div>
          )}

          {view === "child" && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4">
              <h2 className="text-4xl font-black text-center dark:text-indigo-400 mb-8 uppercase italic tracking-tighter text-white">Hello, {appSettings.childName || 'Champ'}! 🚀</h2>
              {homeworks.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2">
                  {homeworks.map(hw => (
                    <Card key={hw.id} onClick={() => { setActiveHomework(hw); setView("childQuestions"); }} className="cursor-pointer hover:-translate-y-2 transition-all shadow-xl group border-b-[12px] border-indigo-500/20 text-white">
                      <CardContent className="p-10">
                        <TrophyIcon className="text-amber-400 mb-4 group-hover:rotate-12 transition-transform" size={48} />
                        <h3 className="text-3xl font-black uppercase italic text-white tracking-tighter mb-2">{hw.title}</h3>
                        <p className="opacity-50 font-bold uppercase text-[10px] tracking-[0.2em]">{hw.questions.length} Homework Qs</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : <div className="text-center py-20 bg-indigo-500/5 rounded-[4rem] border-4 border-dashed border-indigo-500/20 text-white">
                    <Sparkles className="mx-auto text-indigo-400 w-20 h-20 mb-6 animate-pulse" />
                    <p className="text-2xl font-black opacity-30 italic">No homework assigned.<br/>Go enjoy the Game Zone!</p>
                  </div>}
            </div>
          )}

          {view === "childQuestions" && activeHomework && (
            <div className="max-w-2xl mx-auto space-y-6 pb-20 text-white">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-black uppercase italic tracking-tighter">{activeHomework.title} Homework</h2>
                <Button variant="outline" size="sm" onClick={() => setView("child")}>Cancel</Button>
              </div>
              {activeHomework.questions.map((q, idx) => (
                <Card key={q.id}>
                  <CardContent className="space-y-8 p-8">
                    <p className="text-2xl font-black mb-10 leading-tight italic text-white">Q {idx+1}: {q.text}</p>
                    <div className="grid gap-4">
                      {(q.type === "True/False" ? ["True", "False"] : q.options.filter(o => o)).map(ans => (
                        <button key={ans} onClick={() => setChildAnswers(p => ({...p, [q.id]: ans}))} className={`p-6 rounded-3xl text-left border-4 transition-all text-xl font-black ${childAnswers[q.id] === ans ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-white/5 border-transparent hover:border-indigo-400'}`}>{ans}</button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
              <Button size="lg" className="w-full py-10 text-3xl font-black bg-green-500 hover:bg-green-600 rounded-[3rem] shadow-2xl" onClick={submitHomework}>Submit Homework</Button>
            </div>
          )}

          {view === "result" && resultData && (
            <div className="max-w-2xl mx-auto text-center space-y-8 pb-20 animate-in zoom-in duration-500">
               <div className="bg-indigo-600 p-16 rounded-[4rem] shadow-2xl text-white border-b-[20px] border-indigo-800">
                  <TrophyIcon className="mx-auto w-32 h-32 mb-8 drop-shadow-xl animate-bounce" />
                  <h2 className="text-6xl font-black italic tracking-tighter uppercase mb-4 text-white">Success!</h2>
                  <div className="text-8xl font-black my-8 tabular-nums">{resultData.score}/{resultData.total}</div>
                  <p className="text-xl font-bold opacity-80 uppercase tracking-widest text-white">{resultData.title} Homework Accomplished</p>
               </div>
               <div className="space-y-4">
                  {resultData.details?.map((d, i) => {
                    const sizes = { small: { p: 'p-3', rounded: 'rounded-xl', text: 'text-sm', qText: 'text-base', icon: 20 }, medium: { p: 'p-6', rounded: 'rounded-3xl', text: 'text-sm', qText: 'text-lg', icon: 32 }, large: { p: 'p-14', rounded: 'rounded-[4rem]', text: 'text-2xl', qText: 'text-4xl', icon: 64 } };
                    const s = sizes[appSettings.blockSize || 'medium'];
                    return (
                      <div key={i} className={`${s.p} ${s.rounded} border-4 flex items-center justify-between text-left transition-all duration-300 ${d.isCorrect ? 'bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-800 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800 text-red-700 dark:text-red-400'}`}>
                        <div><p className={`${s.qText} font-black`}>{d.questionText}</p><p className={`${s.text} font-bold opacity-70`}>Answered: {d.childAnswer}</p></div>
                        {d.isCorrect ? <CheckCircle2 size={s.icon}/> : <AlertCircle size={s.icon}/>}
                      </div>
                    );
                  })}
               </div>
               <Button size="lg" className="w-full py-7 text-2xl font-black uppercase rounded-[2.5rem]" onClick={() => setView(loggedInRole === "parent" ? "parent" : "child")}>Back to Dashboard</Button>
            </div>
          )}

          {view === "gamesMenu" && (
            <div className="max-w-md mx-auto space-y-8 text-center pb-20 animate-in fade-in duration-300">
               <h2 className="text-5xl font-black italic uppercase tracking-tighter text-indigo-400">Game Zone</h2>
               <div className="grid gap-6">
                  <Card className="hover:scale-105 active:scale-95 cursor-pointer border-b-[12px] border-indigo-100 shadow-xl" onClick={() => setView("memoryGame")}>
                    <CardContent className="flex items-center gap-8 text-left p-8"><div className="w-16 h-16 bg-indigo-500 rounded-2xl flex items-center justify-center text-white"><Brain /></div><div><h4 className="text-2xl font-black text-white uppercase tracking-tighter">Memory Match</h4><p className="opacity-50 text-xs font-bold uppercase text-white">Brain Training</p></div></CardContent>
                  </Card>
                  <Card className="hover:scale-105 active:scale-95 cursor-pointer border-b-[12px] border-blue-100 shadow-xl" onClick={() => setView("iplSim")}>
                    <CardContent className="flex items-center gap-8 text-left p-8"><div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center text-white"><Zap /></div><div><h4 className="text-2xl font-black text-white uppercase tracking-tighter">IPL Simulation</h4><p className="opacity-50 text-xs font-bold uppercase text-white">League Strategy</p></div></CardContent>
                  </Card>
                  <Card className="hover:scale-105 active:scale-95 cursor-pointer border-b-[12px] border-amber-100 shadow-xl" onClick={() => setView("chessGame")}>
                    <CardContent className="flex items-center gap-8 text-left p-8"><div className="w-16 h-16 bg-amber-500 rounded-2xl flex items-center justify-center text-white">♟️</div><div><h4 className="text-2xl font-black text-white uppercase tracking-tighter">Smart Chess</h4><p className="opacity-50 text-xs font-bold uppercase text-white">Master Strategy</p></div></CardContent>
                  </Card>
               </div>
               <Button variant="outline" className="w-full py-4 font-black uppercase tracking-widest text-[10px]" onClick={() => setView("login")}>Exit Zone</Button>
            </div>
          )}

          {view === "memoryGame" && <MemoryGame onBack={() => setView("gamesMenu")} childName={appSettings.childName} gameHistory={gameHistory} />}
          {view === "iplSim" && <IPLGame onBack={() => setView("gamesMenu")} />}
          {view === "chessGame" && <ChessGame onBack={() => setView("gamesMenu")} />}

          {view === "passwordSettings" && (
            <div className="max-w-md mx-auto space-y-8 pb-20 animate-in slide-in-from-right duration-300">
              <h2 className="text-3xl font-black text-center uppercase italic tracking-tighter text-white">Settings</h2>
              <Card><CardContent className="space-y-8">
                <div><label className="text-[10px] font-black uppercase text-gray-500 mb-2 block tracking-widest">Child Name</label><Input placeholder="Ayaan" value={appSettings.childName} onChange={e => setAppSettings(s => ({...s, childName: e.target.value}))} /></div>
                <div><label className="text-[10px] font-black uppercase text-gray-500 mb-3 block tracking-widest">Display Scale</label><div className="flex gap-2">{['small', 'medium', 'large'].map(sz => (<button key={sz} onClick={() => setAppSettings(s => ({ ...s, blockSize: sz }))} className={`flex-1 py-3 rounded-xl border-2 font-black uppercase text-[10px] transition-all ${appSettings.blockSize === sz ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-800 border-transparent text-gray-500'}`}>{sz}</button>))}</div></div>
                <div className="space-y-4 pt-4 border-t border-gray-800">
                    <div><label className="text-[10px] font-black uppercase text-gray-500 mb-2 block tracking-widest">Parent Key</label><Input type="password" value={appSettings.parent} onChange={e => setAppSettings(s => ({ ...s, parent: e.target.value }))} /></div>
                    <div><label className="text-[10px] font-black uppercase text-gray-500 mb-2 block tracking-widest">Child Key</label><Input type="password" value={appSettings.child} onChange={e => setAppSettings(s => ({ ...s, child: e.target.value }))} /></div>
                </div>
                <Button className="w-full py-5 text-xl font-black uppercase tracking-widest shadow-xl" onClick={async () => { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'auth'), appSettings); setStatusMessage("Hub Updated!"); setTimeout(() => setStatusMessage(""), 2000); }}>Apply All Changes</Button>
                {statusMessage && <p className="text-center text-green-500 font-black animate-pulse">{statusMessage}</p>}
              </CardContent></Card>
              <Button variant="outline" className="w-full font-black uppercase tracking-widest text-[10px]" onClick={() => setView("parent")}>Return to Hub</Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

// --- IPL Simulation Game ---

function IPLGame({ onBack }) {
  const teamsPool = [
    { name: 'PBKS', color: 'bg-red-500' }, { name: 'RCB', color: 'bg-red-700' },
    { name: 'RR', color: 'bg-pink-500' }, { name: 'SRH', color: 'bg-orange-500' },
    { name: 'GT', color: 'bg-blue-900' }, { name: 'CSK', color: 'bg-yellow-500' },
    { name: 'DC', color: 'bg-blue-700' }, { name: 'KKR', color: 'bg-purple-700' },
    { name: 'MI', color: 'bg-blue-600' }, { name: 'LSG', color: 'bg-cyan-500' }
  ];

  const [gameState, setGameState] = useState('selection');
  const [selectedTeams, setSelectedTeams] = useState([]);
  const [fixtures, setFixtures] = useState([]);
  const [currentMatchIdx, setCurrentMatchIdx] = useState(0);
  const [standings, setStandings] = useState({});
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStatus, setSimStatus] = useState({ phase: 'idle', t1Score: 0, t1Wickets: 0, t2Score: 0, t2Wickets: 0, over: 0, innings: 1, tossWinner: '' });
  const [lastMatchResult, setLastMatchResult] = useState(null);
  const intervalRef = useRef(null);

  const toggleTeam = (t) => setSelectedTeams(prev => prev.find(st => st.name === t.name) ? prev.filter(st => st.name !== t.name) : [...prev, t]);

  const startTournament = () => {
    if (selectedTeams.length < 3) return;
    let matchUps = [];
    for (let i = 0; i < selectedTeams.length; i++) {
      for (let j = 0; j < selectedTeams.length; j++) if (i !== j) matchUps.push({ team1: selectedTeams[i], team2: selectedTeams[j] });
    }
    setFixtures(matchUps.sort(() => Math.random() - 0.5));
    let init = {};
    selectedTeams.forEach(t => { init[t.name] = { name: t.name, p: 0, w: 0, l: 0, pts: 0, nrr: 0, runsScored: 0, runsConceded: 0 }; });
    setStandings(init); setGameState('league'); setCurrentMatchIdx(0);
  };

  const processFinalResult = (matchData) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    const match = fixtures[currentMatchIdx];
    const { score1, score2, wickets1, wickets2 } = matchData;
    const winner = score1 > score2 ? match.team1.name : match.team2.name;
    const loser = score1 > score2 ? match.team2.name : match.team1.name;

    setStandings(prev => {
      const u = { ...prev };
      u[match.team1.name].p++; u[match.team2.name].p++;
      u[winner].w++; u[winner].pts += 2; u[loser].l++;
      u[match.team1.name].runsScored += score1; u[match.team1.name].runsConceded += score2;
      u[match.team2.name].runsScored += score2; u[match.team2.name].runsConceded += score1;
      Object.keys(u).forEach(k => { const p = u[k].p || 1; u[k].nrr = ((u[k].runsScored / (p * 20)) - (u[k].runsConceded / (p * 20))) * 10; });
      return u;
    });

    setLastMatchResult({ ...match, score1, score2, wickets1, wickets2, winner });
    setCurrentMatchIdx(p => p + 1); setIsSimulating(false);
    if (currentMatchIdx + 1 === fixtures.length) setGameState('final_ready');
  };

  const startSimulation = () => {
    const match = fixtures[currentMatchIdx];
    const tossWinner = Math.random() > 0.5 ? match.team1.name : match.team2.name;
    const genInnings = (target = Infinity) => {
        let overs = []; let r = 0; let w = 0;
        for(let i=0; i<20; i++) {
            const runs = Math.floor(Math.random() * 25) + 1;
            let wkts = 0; const wR = Math.random();
            if(wR < 0.04) wkts = 2; else if(wR < 0.18) wkts = 1;
            r += runs; w += wkts;
            if(w >= 10) { w = 10; overs.push({ r, w, ov: i + 1 }); break; }
            overs.push({ r, w, ov: i + 1 });
            if(r > target) break;
        }
        return overs;
    };
    const i1 = genInnings(); const i1Final = i1[i1.length-1];
    const i2 = genInnings(i1Final.r); const i2Final = i2[i2.length-1];
    const finalData = { score1: i1Final.r, wickets1: i1Final.w, score2: i2Final.r, wickets2: i2Final.w };

    setIsSimulating(true);
    let cur = 'toss'; let idx = 0;
    setSimStatus({ phase: 'toss', t1Score: 0, t1Wickets: 0, t2Score: 0, t2Wickets: 0, over: 0, innings: 1, tossWinner });

    intervalRef.current = setInterval(() => {
      if (cur === 'toss') { cur = 'i1'; setSimStatus(s => ({ ...s, phase: 'i1' })); }
      else if (cur === 'i1') {
        if (i1[idx]) {
          setSimStatus(s => ({ ...s, over: i1[idx].ov, t1Score: i1[idx].r, t1Wickets: i1[idx].w }));
          idx++;
          if (idx >= i1.length) {
            cur = 'break'; setSimStatus(s => ({ ...s, phase: 'break' }));
            setTimeout(() => { cur = 'i2'; idx = 0; setSimStatus(s => ({ ...s, phase: 'i2', innings: 2, over: 0 })); }, 2000);
          }
        }
      } else if (cur === 'i2') {
        if (i2[idx]) {
          setSimStatus(s => ({ ...s, over: i2[idx].ov, t2Score: i2[idx].r, t2Wickets: i2[idx].w }));
          idx++; if (idx >= i2.length) { clearInterval(intervalRef.current); processFinalResult(finalData); }
        }
      }
    }, 1000);
  };

  const skipMatch = () => {
    const run = () => { let r=0; let w=0; for(let i=0; i<20; i++){ r+=Math.floor(Math.random()*25)+1; const wr=Math.random(); if(wr<0.04)w+=2; else if(wr<0.18)w+=1; if(w>=10){w=10;break;}} return {r,w};};
    const final1 = run(); const final2 = run();
    processFinalResult({ score1: final1.r, wickets1: final1.w, score2: final2.r, wickets2: final2.w });
  };

  const sortedStandings = Object.values(standings).sort((a, b) => b.pts - a.pts || b.nrr - a.nrr);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in pb-20 px-4 text-white">
       <div className="flex justify-between items-center text-white">
         <h3 className="text-3xl font-black italic uppercase text-blue-500 tracking-tighter">IPL Simulation</h3>
         <Button variant="outline" size="sm" onClick={() => { if(intervalRef.current) clearInterval(intervalRef.current); onBack(); }}>Exit</Button>
       </div>

       {gameState === 'selection' && (
         <Card>
            <CardContent className="space-y-6">
              <h4 className="text-xl font-bold">Pick Competing Teams</h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {teamsPool.map(t => (
                  <button key={t.name} onClick={() => toggleTeam(t)} className={`p-4 rounded-2xl border-4 transition-all flex flex-col items-center gap-2 ${selectedTeams.find(st => st.name === t.name) ? 'border-blue-500 bg-blue-500/10' : 'border-gray-800'}`}>
                    <div className={`w-8 h-8 rounded-full ${t.color}`} /><span className="font-black text-xs">{t.name}</span>
                  </button>
                ))}
              </div>
              <Button className="w-full py-5 text-xl font-black shadow-xl rounded-2xl" onClick={startTournament}>Generate Season</Button>
            </CardContent>
         </Card>
       )}

       {(gameState === 'league' || gameState === 'final_ready') && (
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
               <Card>
                  <table className="w-full text-xs text-white">
                    <thead className="bg-gray-800 text-gray-400 uppercase font-bold tracking-widest text-[10px]"><tr><th className="p-3 text-left">Team</th><th className="p-3 text-center">P</th><th className="p-3 text-center">W</th><th className="p-3 text-center text-blue-400">Pts</th><th className="p-3 text-right">NRR</th></tr></thead>
                    <tbody className="divide-y divide-gray-800">
                      {sortedStandings.map((s, i) => (
                        <tr key={s.name} className={i < 4 ? 'bg-blue-500/5' : ''}>
                          <td className="p-3 font-black uppercase italic">{s.name}</td>
                          <td className="p-3 text-center font-bold">{s.p}</td><td className="p-3 text-center font-bold">{s.w}</td><td className="p-3 text-center font-black text-blue-400 text-sm">{s.pts}</td>
                          <td className={`p-3 text-right font-black ${s.nrr >= 0 ? 'text-green-500' : 'text-red-500'}`}>{s.nrr.toFixed(3)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
               </Card>
            </div>

            <div className="space-y-4">
               {isSimulating ? (
                 <div className="p-10 rounded-[3rem] bg-indigo-600 text-white shadow-2xl animate-in zoom-in border-b-[16px] border-indigo-800 text-center relative overflow-hidden">
                    <p className="text-xs font-black opacity-60 uppercase mb-10 tracking-[0.4em]">Live Broadcast</p>
                    <div className="space-y-16">
                       <div className="space-y-4">
                          <div className="text-7xl font-black tabular-nums tracking-tighter leading-none">{simStatus.t1Score}/{simStatus.t1Wickets}</div>
                          {simStatus.innings === 1 && simStatus.phase !== 'break' && <div className="text-4xl font-black text-yellow-300">Overs: {simStatus.over}.0</div>}
                          <div className="flex items-center justify-center gap-3">
                             <span className="text-3xl font-black uppercase italic tracking-tighter">{fixtures[currentMatchIdx]?.team1.name}</span>
                             {simStatus.tossWinner === fixtures[currentMatchIdx]?.team1.name && <span className="text-[10px] bg-white/30 text-white px-2 py-0.5 rounded font-black uppercase border border-white/20 shadow-sm">Toss</span>}
                          </div>
                       </div>
                       <div className="text-xl opacity-10 font-black italic">VS</div>
                       <div className="space-y-4">
                          <div className="text-7xl font-black tabular-nums tracking-tighter leading-none">{simStatus.t2Score}/{simStatus.t2Wickets}</div>
                          {simStatus.innings === 2 && <div className="text-4xl font-black text-yellow-300">Overs: {simStatus.over}.0</div>}
                          <div className="flex items-center justify-center gap-3">
                             <span className="text-3xl font-black uppercase italic tracking-tighter">{fixtures[currentMatchIdx]?.team2.name}</span>
                             {simStatus.tossWinner === fixtures[currentMatchIdx]?.team2.name && <span className="text-[10px] bg-white/30 text-white px-2 py-0.5 rounded font-black uppercase border border-white/20 shadow-sm">Toss</span>}
                          </div>
                       </div>
                    </div>
                    <Button variant="ghost" className="mt-12 text-white/30 text-[10px] uppercase font-black tracking-widest gap-2 hover:text-white transition-colors" onClick={skipMatch}><FastForward size={14} /> Skip broadcast</Button>
                 </div>
               ) : (
                 <>
                   {gameState === 'league' && (
                     <Card className="bg-indigo-900/20 border-indigo-500/30">
                        <CardContent className="text-center space-y-8 p-10">
                           <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Upcoming Battle</p>
                           <div className="flex items-center justify-center gap-6 font-black text-5xl uppercase italic tracking-tighter">
                             <span>{fixtures[currentMatchIdx]?.team1.name}</span><span className="text-xs opacity-20">VS</span><span>{fixtures[currentMatchIdx]?.team2.name}</span>
                           </div>
                           <Button className="w-full py-6 text-xl font-black uppercase tracking-widest shadow-2xl rounded-2xl" onClick={startSimulation}><Play size={20} className="mr-3" /> Simulate Match</Button>
                        </CardContent>
                     </Card>
                   )}
                   {lastMatchResult && (
                     <div className="p-8 rounded-[3rem] bg-white dark:bg-gray-900 border-b-[10px] border-indigo-500 shadow-2xl animate-in slide-in-from-bottom duration-500 text-white">
                        <p className="text-[10px] font-black opacity-20 uppercase mb-8 text-center tracking-[0.3em]">Official Result</p>
                        <div className="flex justify-between items-center text-center gap-4">
                           <div className="flex-1 space-y-1"><p className="text-5xl font-black text-indigo-500 tracking-tighter">{lastMatchResult.score1}/{lastMatchResult.wickets1}</p><p className="font-black text-sm uppercase opacity-60 italic">{lastMatchResult.team1.name}</p></div>
                           <div className="text-lg opacity-10 font-black italic">VS</div>
                           <div className="flex-1 space-y-1"><p className="text-5xl font-black text-indigo-500 tracking-tighter">{lastMatchResult.score2}/{lastMatchResult.wickets2}</p><p className="font-black text-sm uppercase opacity-60 italic">{lastMatchResult.team2.name}</p></div>
                        </div>
                        <div className="mt-8 text-center"><span className="px-6 py-2 bg-green-500/10 text-green-500 border border-green-500/20 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-sm">{lastMatchResult.winner} WON</span></div>
                     </div>
                   )}
                 </>
               )}
            </div>
         </div>
       )}

       {gameState === 'final_ready' && !isSimulating && (
         <div className="max-w-md mx-auto text-center space-y-8 animate-in zoom-in duration-500">
            <div className="bg-amber-500 text-white p-16 rounded-[4rem] shadow-2xl border-b-[20px] border-amber-700">
               <TrophyIcon size={120} className="mx-auto mb-6 drop-shadow-xl animate-bounce" />
               <h2 className="text-5xl font-black uppercase tracking-tighter italic text-white">Season Over!</h2>
               <div className="text-8xl font-black my-8 uppercase italic tracking-tighter text-white">{sortedStandings[0].name}</div>
               <p className="font-black opacity-80 text-xs tracking-[0.5em] uppercase">League Champions</p>
            </div>
            <Button size="lg" className="w-full py-8 text-3xl font-black uppercase rounded-[2.5rem]" onClick={() => { setGameState('selection'); setSelectedTeams([]); }}>Start New Season</Button>
         </div>
       )}
    </div>
  );
}

// --- Memory Match Game ---

function MemoryGame({ onBack, childName, gameHistory }) {
  const [gameState, setGameState] = useState('menu');
  const [gridSize, setGridSize] = useState(16);
  const iconPool = [Brain, Rocket, Star, Heart, Lightbulb, Zap, Trophy, Target, Book, PenTool, Globe, Music, Compass, Smile, Shield, Palette, Cloud, Moon];
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const initGame = (size) => {
    const pairsCount = size / 2;
    const selectedIcons = iconPool.slice(0, pairsCount);
    const deck = [...selectedIcons, ...selectedIcons].map((Icon, i) => ({ id: i, Icon })).sort(() => Math.random() - 0.5);
    setCards(deck); setFlipped([]); setMatched([]); setMoves(0); setIsWon(false); setPlayerName(""); setIsSaved(false); setGameState('playing');
  };

  const saveGameRecord = async () => {
    if (!playerName.trim()) return;
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'gameHistory'), {
        name: playerName.trim(), gridSize: gridSize === 16 ? "4x4" : "6x6", moves: moves, date: new Date().toLocaleString(), timestamp: Date.now()
      });
      setIsSaved(true);
    } catch (err) { console.error(err); } finally { setIsSubmitting(false); }
  };

  const handleFlip = (index) => {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(index)) return;
    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);
    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;
      if (cards[first].Icon === cards[second].Icon) {
        const newMatched = [...matched, first, second];
        setMatched(newMatched); setFlipped([]);
        if (newMatched.length === cards.length) setIsWon(true);
      } else { setTimeout(() => setFlipped([]), 1000); }
    }
  };

  const leaderboard = [...gameHistory].filter(e => e.gridSize === (gridSize === 16 ? "4x4" : "6x6")).sort((a, b) => a.moves - b.moves).slice(0, 5);

  if (gameState === 'menu') {
    return (
      <div className="max-w-md mx-auto text-center space-y-8 pb-20 animate-in zoom-in-95">
        <h3 className="text-4xl font-black dark:text-white italic tracking-tighter">SELECT LEVEL</h3>
        <div className="grid gap-4">
           <Card className="cursor-pointer border-b-[8px] border-indigo-100 shadow-xl" onClick={() => { setGridSize(16); initGame(16); }}>
              <CardContent className="p-8 text-white"><div className="text-3xl font-black uppercase tracking-tighter">Standard 4x4</div></CardContent>
           </Card>
           <Card className="cursor-pointer border-b-[8px] border-purple-100 shadow-xl" onClick={() => { setGridSize(36); initGame(36); }}>
              <CardContent className="p-8 text-white"><div className="text-3xl font-black text-purple-500 uppercase tracking-tighter">Master 6x6</div></CardContent>
           </Card>
        </div>
        <Button variant="ghost" onClick={onBack}>Cancel</Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in zoom-in-95 pb-20 px-4 text-white">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-2xl font-black uppercase italic tracking-tighter text-white">Memory Homework</h3>
        <Button variant="outline" size="sm" onClick={() => setGameState('menu')}>Levels</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-6">
          <div className={`grid ${gridSize === 16 ? 'grid-cols-4' : 'grid-cols-6'} gap-2 bg-white dark:bg-gray-900 p-3 rounded-[2rem] shadow-2xl border-[10px] border-indigo-100 aspect-square`}>
            {cards.map((card, i) => {
              const isRevealed = flipped.includes(i) || matched.includes(i);
              const Icon = card.Icon;
              return (
                <div key={i} onClick={() => handleFlip(i)} className={`aspect-square rounded-xl cursor-pointer transition-all duration-300 flex items-center justify-center border-2 ${isRevealed ? 'bg-indigo-600 border-indigo-400 scale-105 shadow-xl' : 'bg-gray-100 dark:bg-gray-800 border-transparent hover:border-indigo-300'}`}>
                  {isRevealed ? <Icon className="text-white w-2/3 h-2/3" /> : <div className="text-indigo-400 font-black italic text-xs">?</div>}
                </div>
              );
            })}
          </div>
          <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border-2 border-indigo-100 flex justify-between items-center">
            <div><span className="text-[10px] font-black uppercase text-gray-500">Moves</span><div className="text-3xl font-black text-indigo-600 tabular-nums">{moves}</div></div>
            <Button variant="ghost" onClick={() => initGame(gridSize)} className="font-black text-xs uppercase tracking-widest"><RotateCcw size={16} className="mr-2" /> Reset</Button>
          </div>
        </div>
        <div className="space-y-4">
          <h4 className="text-xl font-black uppercase italic flex items-center gap-2"><Medal className="text-blue-500" /> Leaderboard</h4>
          <div className="space-y-2">
            {leaderboard.length > 0 ? leaderboard.map((entry, idx) => (
              <div key={entry.id} className="p-4 rounded-2xl border-2 border-indigo-900/50 bg-white/5 flex items-center justify-between">
                 <span className="text-xs font-black uppercase italic tracking-tighter">#{idx + 1} {entry.name}</span>
                 <span className="text-sm font-black">{entry.moves} moves</span>
              </div>
            )) : <div className="text-center py-10 opacity-30 italic font-black uppercase tracking-widest text-[10px]">No records yet.</div>}
          </div>
        </div>
      </div>
      {isWon && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-white dark:bg-gray-900 p-10 rounded-[4rem] text-center w-full max-w-md shadow-2xl border-b-[16px] border-green-500">
            <TrophyIcon size={80} className="text-amber-400 mx-auto mb-6 animate-bounce" />
            <h2 className="text-5xl font-black dark:text-white italic uppercase tracking-tighter">Homework Clear!</h2>
            <p className="text-gray-500 font-bold mb-8 italic">Excellent focus! Solved in {moves} moves.</p>
            
            <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-3xl mb-8 space-y-4 border border-gray-100 dark:border-gray-800">
               {!isSaved ? (
                 <>
                   <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest block text-left mb-1 ml-1 text-white">Winner Name</label>
                   <Input placeholder="Winner Name" value={playerName} onChange={e => setPlayerName(e.target.value)} />
                   <Button className="w-full py-5 text-xl font-black uppercase shadow-lg flex gap-2 text-white" onClick={saveGameRecord} disabled={!playerName.trim() || isSubmitting}>
                      {isSubmitting ? <RotateCcw className="animate-spin" size={24} /> : <Send size={24} />} Save Score
                   </Button>
                 </>
               ) : <div className="py-6 text-green-500 font-black text-2xl animate-in zoom-in flex flex-col items-center gap-2"><CheckCircle2 size={50}/> SAVED!</div>}
            </div>
            <Button size="lg" variant={isSaved ? "default" : "outline"} className="w-full py-6 text-xl font-black uppercase tracking-widest rounded-3xl text-white" onClick={() => initGame(gridSize)}>{isSaved ? "Play Again" : "Cancel"}</Button>
          </div>
        </div>
      )}
    </div>
  );
}

function ChessGame({ onBack }) {
  const [board, setBoard] = useState([['r','n','b','q','k','b','n','r'],['p','p','p','p','p','p','p','p'],['','','','','','','',''],['','','','','','','',''],['','','','','','','',''],['','','','','','','',''],['P','P','P','P','P','P','P','P'],['R','N','B','Q','K','B','N','R']]);
  const [selected, setSelected] = useState(null);
  const pieceIcons = { 'k': '♚', 'q': '♛', 'r': '♜', 'b': '♝', 'n': '♞', 'p': '♟', 'K': '♔', 'Q': '♕', 'R': '♖', 'B': '♗', 'N': '♘', 'P': '♙' };
  const handleSquareClick = (r, c) => {
    if (selected) {
      const [sr, sc] = selected;
      if (sr === r && sc === c) { setSelected(null); return; }
      const newBoard = board.map(row => [...row]);
      newBoard[r][c] = board[sr][sc]; newBoard[sr][sc] = '';
      setBoard(newBoard); setSelected(null);
    } else { if (board[r][c]) setSelected([r, c]); }
  };
  return (
    <div className="max-w-2xl mx-auto space-y-8 text-center animate-in fade-in duration-500 pb-20">
      <div className="flex justify-between items-center mb-4 text-white"><h3 className="text-3xl font-black dark:text-white uppercase italic tracking-tighter">Chess Master</h3><Button variant="outline" size="sm" onClick={onBack}>Exit</Button></div>
      <div className="bg-white dark:bg-gray-900 p-2 sm:p-4 rounded-[2.5rem] shadow-2xl border-[12px] border-gray-100 dark:border-gray-800 w-full max-w-lg mx-auto">
        <div className="grid grid-cols-8 grid-rows-8 border-2 border-indigo-100 dark:border-indigo-900 overflow-hidden rounded-xl">
          {board.map((row, r) => row.map((cell, c) => {
            const isDark = (r + c) % 2 === 1;
            const isSelected = selected && selected[0] === r && selected[1] === c;
            const isWhitePiece = cell !== '' && /[A-Z]/.test(cell);
            const isBlackPiece = cell !== '' && /[a-z]/.test(cell);
            return (
              <div key={`${r}-${c}`} onClick={() => handleSquareClick(r, c)} className={`aspect-square w-full flex items-center justify-center text-3xl sm:text-4xl cursor-pointer transition-all ${isDark ? 'bg-indigo-100 dark:bg-slate-800' : 'bg-white dark:bg-slate-600'} ${isSelected ? 'bg-amber-400 dark:bg-amber-500 ring-4 ring-inset ring-amber-200 z-10' : 'hover:bg-indigo-50 dark:hover:bg-slate-500/50'}`}>
                <span className={`select-none transition-colors duration-200 ${isWhitePiece ? 'text-gray-800 dark:text-white' : ''} ${isBlackPiece ? 'text-indigo-600 dark:text-blue-400 font-bold' : ''}`}>{pieceIcons[cell] || ''}</span>
              </div>
            );
          }))}
        </div>
      </div>
      <div className="max-w-md mx-auto space-y-4 pb-10">
        <Card className="bg-indigo-50 dark:bg-indigo-900/20 border-indigo-100 dark:border-indigo-800"><CardContent className="p-5 flex items-center gap-4 text-left text-white font-bold text-sm leading-tight italic uppercase tracking-tighter">Control the center to win!</CardContent></Card>
        <Button variant="outline" className="w-full py-4 text-lg font-bold font-black text-white" onClick={() => { setBoard([['r','n','b','q','k','b','n','r'],['p','p','p','p','p','p','p','p'],['','','','','','','',''],['','','','','','','',''],['','','','','','','',''],['','','','','','','',''],['P','P','P','P','P','P','P','P'],['R','N','B','Q','K','B','N','R']]); setSelected(null); }}><RotateCcw size={24} className="mr-2" /> Reset Chessboard</Button>
      </div>
    </div>
  );
}