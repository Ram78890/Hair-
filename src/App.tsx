/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Calendar, 
  Sparkles, 
  MessageSquare, 
  Leaf, 
  Droplets, 
  Apple, 
  Activity, 
  ChevronRight, 
  CheckCircle2, 
  Info, 
  AlertTriangle,
  User,
  ArrowLeft,
  Flame,
  Send
} from 'lucide-react';
import { UserData, DayPlan } from './types';
import { THIRTY_DAY_PROGRAM, REMEDIES, JUICE_PLAN, MEDICAL_OPTIONS, WEEKLY_PROGRAMS } from './constants';
import { useLocalStorage } from './hooks/useLocalStorage';
import { getHairCoachResponse } from './services/gemini';

const INITIAL_USER_DATA: UserData = {
  onboarded: false,
  name: '',
  age: '',
  gender: '',
  hairProblem: '',
  dietType: '',
  stressLevel: '',
  streak: 0,
  lastVisit: '',
  currentDay: 1,
  completedDays: []
};

export default function App() {
  const [userData, setUserData] = useLocalStorage<UserData>('hair_coach_data', INITIAL_USER_DATA);
  const [activeTab, setActiveTab] = useState<'home' | 'program' | 'remedies' | 'chat'>('home');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Sync current day and streak
  useEffect(() => {
    const today = new Date().toDateString();
    if (userData.lastVisit !== today) {
      // Check for streak
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      let newStreak = userData.streak;
      if (userData.lastVisit === yesterday.toDateString()) {
        // Continue streak - only if tasks were completed? 
        // For simplicity, we just check visits for now
      } else if (userData.lastVisit !== '') {
        // Reset streak if missed a day
        // newStreak = 0;
      }
      
      setUserData({
        ...userData,
        lastVisit: today,
        streak: newStreak
      });
    }
  }, []);

  const handleOnboard = (details: Partial<UserData>) => {
    setUserData({ ...userData, ...details, onboarded: true });
  };

  if (!userData.onboarded) {
    return <Onboarding onComplete={handleOnboard} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return <HomeScreen userData={userData} setUserData={setUserData} setActiveTab={setActiveTab} />;
      case 'program': return <ProgramScreen userData={userData} setUserData={setUserData} />;
      case 'remedies': return <RemediesScreen />;
      case 'chat': return <ChatScreen userData={userData} />;
      default: return <HomeScreen userData={userData} setUserData={setUserData} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F7F0] text-[#2D4F2D] flex flex-col font-sans">
      <main className="flex-1 overflow-y-auto pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E0EBE0] px-6 py-3 flex justify-between items-center rounded-t-3xl shadow-lg z-50">
        <NavButton active={activeTab === 'home'} icon={<Home size={24} />} label="Home" onClick={() => setActiveTab('home')} id="nav-home" />
        <NavButton active={activeTab === 'program'} icon={<Calendar size={24} />} label="Program" onClick={() => setActiveTab('program')} id="nav-program" />
        <NavButton active={activeTab === 'remedies'} icon={<Sparkles size={24} />} label="Desi" onClick={() => setActiveTab('remedies')} id="nav-remedies" />
        <NavButton active={activeTab === 'chat'} icon={<MessageSquare size={24} />} label="Coach" onClick={() => setActiveTab('chat')} id="nav-chat" />
      </nav>
    </div>
  );
}

// --- Sub-Components ---

function NavButton({ active, icon, label, onClick, id }: { active: boolean, icon: React.ReactNode, label: string, onClick: () => void, id: string }) {
  return (
    <button
      id={id}
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-[#4CAF50] scale-110' : 'text-gray-400'}`}
    >
      {icon}
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
      {active && <motion.div layoutId="nav-dot" className="w-1 h-1 rounded-full bg-[#4CAF50] mt-0.5" />}
    </button>
  );
}

function Onboarding({ onComplete }: { onComplete: (details: Partial<UserData>) => void }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    hairProblem: '',
    dietType: '',
    stressLevel: ''
  });

  const nextStep = () => setStep(s => s + 1);

  return (
    <div className="min-h-screen bg-white p-8 flex flex-col font-sans">
      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          {step === 1 && (
            <div className="space-y-6">
              <div className="w-20 h-20 bg-[#F0F7F0] rounded-3xl flex items-center justify-center">
                <Leaf className="text-[#4CAF50]" size={40} />
              </div>
              <h1 className="text-4xl font-bold tracking-tight text-[#1A2E1A]">Welcome to Hair Coach!</h1>
              <p className="text-xl text-gray-500 leading-relaxed">
                Aapka personal guru "Baal Guru". <br />
                Chalo aapki details fill karein.
              </p>
              <button 
                id="start-btn"
                onClick={nextStep}
                className="w-full bg-[#4CAF50] text-white py-5 rounded-2xl text-xl font-bold shadow-xl shadow-[#4CAF50]/20 active:scale-95 transition-all"
              >
                Chalo Start Karein!
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-[#1A2E1A]">Basic Details</h2>
              <div className="space-y-4">
                <InputGroup label="Aapka Naam?" placeholder="Eg. Ramesh" value={formData.name} onChange={v => setFormData({...formData, name: v})} id="name-input" />
                <InputGroup label="Aapki Age?" placeholder="Eg. 25" type="number" value={formData.age} onChange={v => setFormData({...formData, age: v})} id="age-input" />
              </div>
              <div className="pt-4">
                <button onClick={nextStep} disabled={!formData.name || !formData.age} className="w-full bg-[#4CAF50] text-white py-5 rounded-2xl text-xl font-bold disabled:opacity-50 shadow-xl shadow-[#4CAF50]/20 active:scale-95 transition-all">Next</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-[#1A2E1A]">Aapka Gender?</h2>
              <div className="grid grid-cols-2 gap-4">
                <OptionCard selected={formData.gender === 'Male'} label="Male" icon={<User />} onClick={() => setFormData({...formData, gender: 'Male'})} id="gender-male" />
                <OptionCard selected={formData.gender === 'Female'} label="Female" icon={<User />} onClick={() => setFormData({...formData, gender: 'Female'})} id="gender-female" />
              </div>
              <button onClick={nextStep} disabled={!formData.gender} className="w-full bg-[#4CAF50] text-white py-5 rounded-2xl text-xl font-bold disabled:opacity-50 mt-8 active:scale-95 transition-all">Next</button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-[#1A2E1A]">Main Problem Kya hai?</h2>
              <div className="space-y-3">
                <OptionCard selected={formData.hairProblem === 'Hair Fall'} label="Hair Fall (Baal Girna)" onClick={() => setFormData({...formData, hairProblem: 'Hair Fall'})} id="prob-1" fullWidth />
                <OptionCard selected={formData.hairProblem === 'Dandruff'} label="Dandruff (Rusi)" onClick={() => setFormData({...formData, hairProblem: 'Dandruff'})} id="prob-2" fullWidth />
                <OptionCard selected={formData.hairProblem === 'Slow Growth'} label="Slow Growth (Dheere Badhna)" onClick={() => setFormData({...formData, hairProblem: 'Slow Growth'})} id="prob-3" fullWidth />
                <OptionCard selected={formData.hairProblem === 'Thickness'} label="Thickness (Patle Baal)" onClick={() => setFormData({...formData, hairProblem: 'Thickness'})} id="prob-4" fullWidth />
              </div>
              <button onClick={nextStep} disabled={!formData.hairProblem} className="w-full bg-[#4CAF50] text-white py-5 rounded-2xl text-xl font-bold disabled:opacity-50 mt-8 active:scale-95 transition-all">Next</button>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-[#1A2E1A]">Bas 2 questions aur!</h2>
              <div className="space-y-4">
                <p className="font-bold text-gray-500">Diet Type?</p>
                <div className="flex gap-4">
                   <button onClick={() => setFormData({...formData, dietType: 'Veg'})} className={`flex-1 py-3 border-2 rounded-xl font-bold ${formData.dietType === 'Veg' ? 'bg-[#4CAF50] text-white border-[#4CAF50]' : 'border-gray-100 text-gray-500'}`} id="diet-veg">Veg</button>
                   <button onClick={() => setFormData({...formData, dietType: 'Non-Veg'})} className={`flex-1 py-3 border-2 rounded-xl font-bold ${formData.dietType === 'Non-Veg' ? 'bg-[#4CAF50] text-white border-[#4CAF50]' : 'border-gray-100 text-gray-500'}`} id="diet-nonveg">Non-Veg</button>
                </div>
                <p className="font-bold text-gray-500 pt-4">Stress Level?</p>
                <div className="flex gap-2">
                   {['Low', 'Medium', 'High'].map(level => (
                     <button key={level} onClick={() => setFormData({...formData, stressLevel: level})} className={`flex-1 py-3 border-2 rounded-xl font-bold ${formData.stressLevel === level ? 'bg-[#4CAF50] text-white border-[#4CAF50]' : 'border-gray-100 text-gray-500'}`} id={`stress-${level}`}>{level}</button>
                   ))}
                </div>
              </div>
              <button onClick={() => onComplete(formData)} className="w-full bg-[#4CAF50] text-white py-5 rounded-2xl text-xl font-bold mt-8 active:scale-95 transition-all" id="finish-btn">Finish</button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

function InputGroup({ label, placeholder, type = 'text', value, onChange, id }: any) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-bold text-gray-400 uppercase tracking-widest">{label}</label>
      <input 
        id={id}
        type={type} 
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full bg-[#F5F8F5] border-none rounded-2xl py-5 px-6 text-lg focus:ring-2 focus:ring-[#4CAF50] transition-all"
      />
    </div>
  );
}

function OptionCard({ selected, label, icon, onClick, fullWidth, id }: any) {
  return (
    <button
      id={id}
      onClick={onClick}
      className={`p-5 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${fullWidth ? 'w-full flex-row justify-start' : ''} ${selected ? 'bg-[#F0F7F0] border-[#4CAF50] scale-[1.02]' : 'bg-white border-[#F0F5F0]'}`}
    >
      {icon && <div className={`${selected ? 'text-[#4CAF50]' : 'text-gray-400'}`}>{icon}</div>}
      <span className={`text-lg font-bold ${selected ? 'text-[#1A2E1A]' : 'text-gray-500'}`}>{label}</span>
    </button>
  );
}

function HomeScreen({ userData, setUserData, setActiveTab }: any) {
  const currentWeek = Math.ceil(userData.currentDay / 7);
  const weekInfo = WEEKLY_PROGRAMS[currentWeek - 1] || WEEKLY_PROGRAMS[3];

  const toggleDayCompletion = (day: number) => {
    let newList = [...userData.completedDays];
    if (newList.includes(day)) {
      newList = newList.filter(d => d !== day);
    } else {
      newList.push(day);
    }
    setUserData({ ...userData, completedDays: newList });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-4 rounded-3xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#4CAF50] rounded-full flex items-center justify-center text-white">
            <User size={20} />
          </div>
          <div>
            <h3 className="font-bold text-sm text-gray-400">Namaste,</h3>
            <h2 className="font-bold text-lg text-[#1A2E1A]">{userData.name || 'Dost'}!</h2>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-[#FFF3E0] px-3 py-1.5 rounded-full border border-[#FFE0B2]">
          <Flame size={18} className="text-[#FF9800]" fill="currentColor" />
          <span className="font-bold text-[#E65100]">{userData.streak} Streak</span>
        </div>
      </div>

      {/* Main Challenge Card */}
      <motion.div 
        whileTap={{ scale: 0.98 }}
        className="bg-gradient-to-br from-[#4CAF50] to-[#2E7D32] p-6 rounded-[2.5rem] text-white shadow-2xl shadow-[#4CAF50]/30 relative overflow-hidden"
      >
        <div className="relative z-10 space-y-4">
          <div className="flex justify-between items-start">
             <div>
               <p className="text-white/70 font-bold uppercase tracking-widest text-xs">CHALLENGE</p>
               <h1 className="text-2xl font-black">30 Days Hair Growth Challenge</h1>
             </div>
             <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
               <Calendar size={20} />
             </div>
          </div>
          
          <div className="space-y-1">
             <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
               <span>Day {userData.currentDay} of 30</span>
               <span>{Math.round((userData.completedDays.length / 30) * 100)}%</span>
             </div>
             <div className="h-3 bg-white/20 rounded-full overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: `${(userData.completedDays.length / 30) * 100}%` }}
                 className="h-full bg-white shadow-[0_0_10px_white]"
               />
             </div>
          </div>

          <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
             <p className="text-sm font-medium italic">"Consistency rakho, result pakka milega"</p>
          </div>

          <button 
            id="start-challenge-btn"
            onClick={() => setActiveTab('program')}
            className="w-full bg-white text-[#2E7D32] py-4 rounded-2xl font-black text-lg active:scale-95 transition-all shadow-lg"
          >
            Aaj ka Task Dekho
          </button>
        </div>
        
        {/* Background Decorations */}
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/5 rounded-full blur-2xl" />
      </motion.div>

      {/* Feature Grid */}
      <div className="grid grid-cols-2 gap-4">
        <HomeButton icon={<Droplets size={24} />} title="Hair Fall" sub="Control Karein" color="blue" onClick={() => setActiveTab('program')} id="home-hair-fall" />
        <HomeButton icon={<Activity size={24} />} title="Growth" sub="Tez Badhayein" color="green" onClick={() => setActiveTab('program')} id="home-growth" />
        <HomeButton icon={<Sparkles size={24} />} title="Thickness" sub="Baal Patle?" color="purple" onClick={() => setActiveTab('remedies')} id="home-thickness" />
        <HomeButton icon={<Info size={24} />} title="Dandruff" sub="Saaf Scalp" color="orange" onClick={() => setActiveTab('remedies')} id="home-dandruff" />
      </div>

      {/* Motivation Box */}
      <div className="bg-[#E8F5E9] p-5 rounded-3xl border-2 border-white flex items-center gap-4">
        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-[#4CAF50] shadow-sm">
          <Leaf size={24} />
        </div>
        <p className="text-sm font-bold text-[#2D4F2D] leading-snug">
          "Prakriti (nature) ke paas har marz ki dawa hai."
        </p>
      </div>

      {/* Juice of The Day */}
      <div className="space-y-3">
        <h3 className="font-bold text-lg px-2 flex items-center gap-2">
          <Apple size={20} className="text-[#E91E63]" />
          Aaj ka Juice 🥤
        </h3>
        <div className="bg-white p-4 rounded-3xl border border-[#E0EBE0] flex justify-between items-center shadow-sm">
          <div>
            <h4 className="font-black text-xl text-[#1A2E1A]">{JUICE_PLAN[userData.currentDay % 7]?.juice || 'Amla Juice'}</h4>
            <p className="text-xs font-bold text-gray-400">{JUICE_PLAN[userData.currentDay % 7]?.benefit}</p>
          </div>
          <motion.button 
            whileTap={{ scale: 0.9 }}
            className="w-12 h-12 bg-[#F0F7F0] rounded-2xl flex items-center justify-center text-[#4CAF50]"
            id="juice-check"
          >
            <CheckCircle2 size={24} />
          </motion.button>
        </div>
      </div>
    </div>
  );
}

function HomeButton({ icon, title, sub, color, onClick, id }: any) {
  const colors = {
    blue: 'bg-blue-50 text-blue-500',
    green: 'bg-green-50 text-green-500',
    purple: 'bg-indigo-50 text-indigo-500',
    orange: 'bg-orange-50 text-orange-500'
  };
  return (
    <button id={id} onClick={onClick} className="bg-white p-5 rounded-[2rem] shadow-sm flex flex-col items-start gap-2 border border-[#F0F5F0] active:scale-95 transition-all text-left">
      <div className={`p-3 rounded-2xl ${colors[color as keyof typeof colors]}`}>
        {icon}
      </div>
      <div>
        <h4 className="font-black text-lg text-[#1A2E1A]">{title}</h4>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{sub}</p>
      </div>
    </button>
  );
}

function ProgramScreen({ userData, setUserData }: any) {
  const [selectedDay, setSelectedDay] = useState(userData.currentDay);
  const dayPlan = THIRTY_DAY_PROGRAM[selectedDay - 1] || THIRTY_DAY_PROGRAM[0];

  const handleComplete = (day: number) => {
    let newList = [...userData.completedDays];
    if (!newList.includes(day)) {
      newList.push(day);
      setUserData({ ...userData, completedDays: newList });
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-black text-[#1A2E1A]">Your Program</h1>
        <p className="text-lg font-bold text-[#4CAF50]">{dayPlan.weekName}</p>
      </div>

      {/* Day Selector */}
      <div className="flex gap-3 overflow-x-auto py-2 no-scrollbar">
        {THIRTY_DAY_PROGRAM.map(d => (
          <button
            key={d.day}
            id={`day-${d.day}`}
            onClick={() => setSelectedDay(d.day)}
            className={`flex-shrink-0 w-16 h-20 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all border-2 ${selectedDay === d.day ? 'bg-[#4CAF50] border-[#4CAF50] text-white shadow-lg' : userData.completedDays.includes(d.day) ? 'bg-[#E8F5E9] border-[#A5D6A7] text-[#4CAF50]' : 'bg-white border-[#F0F5F0] text-gray-400'}`}
          >
             <span className="text-[10px] font-bold opacity-60">Day</span>
             <span className="text-2xl font-black">{d.day}</span>
             {userData.completedDays.includes(d.day) && <CheckCircle2 size={12} className="absolute top-1 right-1" />}
          </button>
        ))}
      </div>

      {/* Day Schedule */}
      <div className="space-y-4">
        <TaskCard task={dayPlan.morning} id="task-morning" />
        <TaskCard task={dayPlan.afternoon} id="task-afternoon" />
        <TaskCard task={dayPlan.evening} id="task-evening" />
        <TaskCard task={dayPlan.night} id="task-night" />
      </div>

      <button
        id="complete-day-btn"
        className={`w-full py-5 rounded-[2rem] text-xl font-bold transition-all ${userData.completedDays.includes(selectedDay) ? 'bg-gray-100 text-gray-400 pointer-events-none' : 'bg-[#4CAF50] text-white shadow-xl active:scale-95'}`}
        onClick={() => handleComplete(selectedDay)}
      >
        {userData.completedDays.includes(selectedDay) ? 'Completed! 🎉' : 'I did everything today! ✅'}
      </button>
    </div>
  );
}

function TaskCard({ task, id }: { task: any, id: string }) {
  const [done, setDone] = useState(false);
  return (
    <div 
      id={id}
      onClick={() => setDone(!done)}
      className={`p-5 rounded-[2rem] flex items-center justify-between transition-all border-2 ${done ? 'bg-[#F0F7F0] border-[#4CAF50]/30' : 'bg-white border-[#F0F5F0]'}`}
    >
      <div className="flex gap-4 items-center">
        <div className={`p-4 rounded-3xl ${done ? 'bg-[#4CAF50] text-white' : 'bg-[#F0F7F0] text-[#4CAF50]'}`}>
          <Droplets size={24} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">{task.time}</span>
            {done && <CheckCircle2 size={14} className="text-[#4CAF50]" />}
          </div>
          <h4 className={`font-black text-lg ${done ? 'text-[#4CAF50]' : 'text-[#1A2E1A]'}`}>{task.task}</h4>
          <p className="text-xs font-bold text-gray-400">{task.benefit}</p>
        </div>
      </div>
    </div>
  );
}

function RemediesScreen() {
  const [filter, setFilter] = useState<'Natural' | 'Medical'>('Natural');

  return (
    <div className="p-6 space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-black text-[#1A2E1A]">Gharelu Nuske</h1>
        <p className="text-lg font-bold text-[#4CAF50]">Desi treatments for hair</p>
      </div>

      <div className="flex bg-[#E0EBE0] p-1.5 rounded-2xl">
        <button onClick={() => setFilter('Natural')} className={`flex-1 py-3 rounded-xl font-bold transition-all ${filter === 'Natural' ? 'bg-white text-[#4CAF50] shadow-md' : 'text-gray-500'}`} id="tab-natural">Natural</button>
        <button onClick={() => setFilter('Medical')} className={`flex-1 py-3 rounded-xl font-bold transition-all ${filter === 'Medical' ? 'bg-white text-[#4CAF50] shadow-md' : 'text-gray-500'}`} id="tab-medical">Medical</button>
      </div>

      {filter === 'Natural' ? (
        <div className="grid gap-4">
          {REMEDIES.map((r, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-6 rounded-[2rem] border border-[#F0F5F0] space-y-4"
              id={`remedy-${i}`}
            >
               <div className="flex justify-between items-start">
                 <h3 className="text-2xl font-black text-[#1A2E1A]">{r.title}</h3>
                 <div className="p-2 bg-[#F0F7F0] rounded-xl"><Leaf className="text-[#4CAF50]" size={20} /></div>
               </div>
               <div className="space-y-2">
                 <div className="flex gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-[#4CAF50] mt-2 flex-shrink-0" />
                   <p className="text-sm font-bold text-gray-600"><span className="text-[#4CAF50]">Usage:</span> {r.usage}</p>
                 </div>
                 <div className="flex gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-[#4CAF50] mt-2 flex-shrink-0" />
                   <p className="text-sm font-bold text-gray-600"><span className="text-[#4CAF50]">Timing:</span> {r.when}</p>
                 </div>
               </div>
               <div className="bg-[#F0F7F0] p-4 rounded-2xl border-l-4 border-[#4CAF50]">
                  <p className="text-xs font-black text-[#2D4F2D] italic">✨ {r.benefit}</p>
               </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {MEDICAL_OPTIONS.map((m, i) => (
            <div key={i} className="bg-white p-6 rounded-[2rem] border border-[#F0F5F0] space-y-4 shadow-sm" id={`medical-${i}`}>
               <h3 className="text-2xl font-black text-indigo-900 leading-tight">{m.name}</h3>
               <div className="bg-red-50 p-4 rounded-2xl flex items-start gap-3 border border-red-100">
                 <AlertTriangle size={24} className="text-red-500 flex-shrink-0" />
                 <p className="text-sm font-bold text-red-600">{m.warning}</p>
               </div>
               <p className="text-gray-400 font-bold text-sm bg-gray-50 p-3 rounded-xl italic">Note: {m.note}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ChatScreen({ userData }: { userData: UserData }) {
  const [messages, setMessages] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);
    
    const aiResponse = await getHairCoachResponse(userMsg, userData);
    setMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
    setLoading(false);
  };

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col p-6 space-y-4">
      <div className="space-y-1">
        <h1 className="text-3xl font-black text-[#1A2E1A]">AI Coach</h1>
        <p className="text-lg font-bold text-[#4CAF50]">Baal Guru se baat karein</p>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pr-2 no-scrollbar">
        {messages.length === 0 && (
          <div className="bg-white p-8 rounded-[2.5rem] text-center space-y-4 border border-[#F0F5F0] shadow-sm">
            <div className="w-16 h-16 bg-[#F0F7F0] rounded-full mx-auto flex items-center justify-center">
              <MessageSquare className="text-[#4CAF50]" size={32} />
            </div>
            <h3 className="text-2xl font-black text-[#1A2E1A]">Puchiye kuch bhi!</h3>
            <p className="text-gray-400 font-bold leading-relaxed px-4">
              "Mere baal bahut jhad rahe hain, kya karun?" ya "Growth badhane ke tips dein?"
            </p>
          </div>
        )}

        {messages.map((m, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] p-5 rounded-3xl ${m.role === 'user' ? 'bg-[#4CAF50] text-white rounded-br-none' : 'bg-white text-[#1A2E1A] rounded-bl-none shadow-sm border border-[#F0F5F0]'}`}>
               <p className="text-lg font-bold leading-relaxed whitespace-pre-wrap">{m.text}</p>
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white p-5 rounded-3xl rounded-bl-none shadow-sm flex gap-2">
              <div className="w-2 h-2 bg-[#4CAF50] rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-[#4CAF50] rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 bg-[#4CAF50] rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 bg-white p-3 rounded-[2rem] shadow-xl border border-[#F0F5F0]">
        <input 
          id="chat-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyPress={e => e.key === 'Enter' && handleSend()}
          placeholder="Apna sawaal likhein..."
          className="flex-1 bg-transparent border-none py-2 px-4 focus:ring-0 text-lg font-bold"
        />
        <button 
          id="send-btn"
          onClick={handleSend}
          className="w-12 h-12 bg-[#4CAF50] text-white rounded-2xl flex items-center justify-center active:scale-95 shadow-lg"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}
