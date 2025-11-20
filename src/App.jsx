import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, 
  Calendar, 
  MapPin, 
  BookOpen, 
  Beaker, 
  Info, 
  X, 
  ChevronRight, 
  MoreHorizontal,
  Settings,
  Check,
  Minus,
  Plus,
  ExternalLink,
  AlertCircle,
  GraduationCap,
  LayoutGrid
} from 'lucide-react';

// --- Data Extraction from PDF ---

const courses = {
  "ECT201": { name: "Microprocessors & Microcontrollers", faculty: "Dr. Rahul Makkar", type: "Lecture" },
  "ECT203": { name: "Analog Integrated Circuits", faculty: "Dr. Amit Kumar Garg", type: "Lecture" },
  "ECT205": { name: "Signals and Systems", faculty: "Dr. Anand Agrawal", type: "Lecture" },
  "ECT207": { name: "Circuits and Networks", faculty: "Dr. Parikshit Kishor Singh", type: "Lecture" },
  "MAT201": { name: "Mathematics-II", faculty: "Dr. Pragnya Das", type: "Lecture/Tutorial" },
  "CST241": { name: "DBMS (Open Elective)", faculty: "Ms. Anjali Vyas", type: "Lecture" },
  "AIP211": { name: "Web Development Lab", faculty: "Mr. Momuddin", type: "Lab" },
  "ECP201": { name: "Microprocessors Lab", faculty: "Dr. Rahul Makkar", type: "Lab" },
  "ECP203": { name: "Analog IC Lab", faculty: "Dr. Amit Kumar Garg / Ms. Reema Jain", type: "Lab" },
  "MMP201": { name: "Eng. Creativity & Innovation", faculty: "Dr. Rajiv Raman Mahto", type: "Lecture" },
  "CSP201": { name: "DBMS Lab", faculty: "Ms. Avli Saxena", type: "Lab" },
};

const schedule = {
  Monday: [
    { time: "09:00 - 10:00", code: "ECT205", room: "RM-LT4", batch: "All" },
    { time: "10:00 - 11:00", code: "MAT201", room: "RM-LT4", batch: "All" },
    { time: "11:00 - 12:00", code: "ECT203", room: "RM-LT4", batch: "All" },
    { time: "12:00 - 13:00", code: "ECT201", room: "RM-LT4", batch: "All" },
    { time: "13:00 - 14:00", code: "LUNCH", room: "-", batch: "-" },
    { time: "14:00 - 16:00", code: "AIP211", room: "RM-124", batch: "C1" },
    { time: "14:00 - 16:00", code: "MAT201", room: "RM-243", batch: "C3" },
  ],
  Tuesday: [
    { time: "09:00 - 10:00", code: "ECT207", room: "RM-LT4", batch: "All" },
    { time: "09:00 - 11:00", code: "ECP203", room: "RM-236", batch: "C1" },
    { time: "10:00 - 11:00", code: "CST241", room: "RM-LT4", batch: "All" },
    { time: "11:00 - 12:00", code: "ECT201", room: "RM-LT4", batch: "All" },
    { time: "12:00 - 13:00", code: "ECT205", room: "RM-LT4", batch: "All" },
    { time: "13:00 - 14:00", code: "LUNCH", room: "-", batch: "-" },
    { time: "14:00 - 16:00", code: "MAT201", room: "RM-243", batch: "C1" },
    { time: "14:00 - 16:00", code: "ECP201", room: "RM-222", batch: "C2" }, // Corrected from PDF logic grouping
    { time: "14:00 - 16:00", code: "AIP211", room: "RM-36", batch: "C2" },
    { time: "14:00 - 16:00", code: "CSP201", room: "RM-137", batch: "C3" },
  ],
  Wednesday: [
    { time: "09:00 - 11:00", code: "ECP201", room: "RM-222", batch: "C2" },
    { time: "11:00 - 12:00", code: "MAT201", room: "RM-244", batch: "C2" },
    { time: "12:00 - 13:00", code: "ECT207", room: "RM-LT5", batch: "All" },
    { time: "13:00 - 14:00", code: "LUNCH", room: "-", batch: "-" },
    { time: "14:00 - 16:00", code: "ECP201", room: "RM-222", batch: "C3" },
    { time: "14:00 - 16:00", code: "ECT205", room: "RM-LT4", batch: "C1" }, // Inferred Tut/Lab split usually rotates, assigning C1 for balance based on PDF gaps
    { time: "14:00 - 16:00", code: "AIP211", room: "RM-138", batch: "C3" },
  ],
  Thursday: [
    { time: "09:00 - 10:00", code: "ECT203", room: "RM-LT5", batch: "All" },
    { time: "09:00 - 11:00", code: "CSP201", room: "RM-137", batch: "C1" },
    { time: "09:00 - 11:00", code: "ECP203", room: "RM-236", batch: "C2" },
    { time: "10:00 - 11:00", code: "ECT201", room: "RM-LT5", batch: "All" },
    { time: "11:00 - 14:00", code: "FREE / LUNCH", room: "-", batch: "-" },
    { time: "14:00 - 15:00", code: "MAT201", room: "RM-LT4", batch: "All" },
    { time: "15:00 - 16:00", code: "CST241", room: "RM-LT4", batch: "All" },
    { time: "16:00 - 17:00", code: "MMP201", room: "RM-LT4", batch: "All" },
  ],
  Friday: [
    { time: "09:00 - 10:00", code: "ECT207", room: "RM-LT4", batch: "All" },
    { time: "09:00 - 11:00", code: "CSP201", room: "RM-137", batch: "C2" },
    { time: "09:00 - 11:00", code: "ECP203", room: "RM-236", batch: "C3" },
    { time: "10:00 - 11:00", code: "MAT201", room: "RM-LT4", batch: "All" },
    { time: "11:00 - 14:00", code: "FREE / LUNCH", room: "-", batch: "-" },
    { time: "14:00 - 15:00", code: "MMP201", room: "RM-LT4", batch: "All" },
    { time: "15:00 - 16:00", code: "CST241", room: "RM-LT4", batch: "All" },
    { time: "16:00 - 17:00", code: "ECT203", room: "RM-LT4", batch: "All" },
  ],
  Saturday: [],
  Sunday: []
};

// --- Helper Functions ---

const getDayName = (date) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[date.getDay()];
};

// Time Utils
const parseTime = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
};

const isHappeningNow = (timeRange) => {
  if (!timeRange.includes('-')) return false;
  const now = new Date();
  const [start, end] = timeRange.split(' - ');
  const startTime = parseTime(start);
  const endTime = parseTime(end);
  return now >= startTime && now < endTime;
};

const isFuture = (timeRange) => {
  if (!timeRange.includes('-')) return false;
  const now = new Date();
  const [start] = timeRange.split(' - ');
  const startTime = parseTime(start);
  return startTime > now;
};

const getClassProgress = (timeRange) => {
  if (!timeRange.includes('-')) return 0;
  const now = new Date();
  const [start, end] = timeRange.split(' - ');
  const startTime = parseTime(start);
  const endTime = parseTime(end);
  
  const totalDuration = endTime - startTime;
  const elapsed = now - startTime;
  const progress = (elapsed / totalDuration) * 100;
  
  return Math.min(Math.max(progress, 0), 100);
};

// --- Sub-Components ---

const AttendanceControl = ({ code, name, attendance, updateAttendance }) => {
  const data = attendance[code] || { attended: 0, total: 0 };
  const percentage = data.total === 0 ? 100 : Math.round((data.attended / data.total) * 100);
  const isLow = percentage < 75;

  return (
    <div className="bg-emerald-900/20 border border-emerald-500/10 p-4 rounded-xl flex flex-col gap-3">
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2">
             <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">{code}</span>
             {isLow && <span className="text-xs font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded flex items-center gap-1"><AlertCircle size={10} /> Low Attendance</span>}
          </div>
          <h3 className="font-medium text-emerald-50 mt-1 text-sm">{name}</h3>
        </div>
        <div className={`text-xl font-bold ${isLow ? 'text-red-400' : 'text-emerald-400'}`}>
          {percentage}%
        </div>
      </div>
      
      <div className="flex items-center justify-between bg-black/20 rounded-lg p-1.5">
        <div className="flex items-center gap-3 px-2">
          <span className="text-xs text-white/40 uppercase tracking-wider">Attended</span>
          <span className="font-mono text-white font-bold">{data.attended}/{data.total}</span>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => updateAttendance(code, 'attended', -1)}
            className="p-1.5 hover:bg-white/10 rounded-md text-white/60 transition-colors"
          >
            <Minus size={14} />
          </button>
          <button 
            onClick={() => updateAttendance(code, 'attended', 1)}
            className="p-1.5 hover:bg-emerald-500/20 hover:text-emerald-400 rounded-md text-white/60 transition-colors"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between bg-black/20 rounded-lg p-1.5">
        <div className="flex items-center gap-3 px-2">
          <span className="text-xs text-white/40 uppercase tracking-wider">Total Classes</span>
        </div>
        <div className="flex items-center gap-1">
           <button 
            onClick={() => updateAttendance(code, 'total', -1)}
            className="p-1.5 hover:bg-white/10 rounded-md text-white/60 transition-colors"
          >
            <Minus size={14} />
          </button>
          <button 
            onClick={() => updateAttendance(code, 'total', 1)}
            className="p-1.5 hover:bg-emerald-500/20 hover:text-emerald-400 rounded-md text-white/60 transition-colors"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

const InfoModal = ({ isOpen, onClose, attendance, updateAttendance }) => {
  const [activeTab, setActiveTab] = useState('attendance'); // 'attendance', 'resources'

  if (!isOpen) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-md bg-[#0a1f15] border border-emerald-500/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-emerald-500/20 flex justify-between items-center bg-gradient-to-r from-emerald-900/50 to-transparent">
          <div className="flex gap-2">
            <button 
              onClick={() => setActiveTab('attendance')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'attendance' ? 'bg-emerald-500 text-black' : 'text-emerald-400 hover:bg-emerald-500/10'}`}
            >
              Attendance
            </button>
            <button 
              onClick={() => setActiveTab('resources')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'resources' ? 'bg-emerald-500 text-black' : 'text-emerald-400 hover:bg-emerald-500/10'}`}
            >
              Resources
            </button>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-emerald-200 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-4 custom-scrollbar flex-1">
          {activeTab === 'attendance' ? (
            <div className="space-y-3">
              {Object.entries(courses).map(([code, details]) => (
                <AttendanceControl 
                  key={code} 
                  code={code} 
                  name={details.name} 
                  attendance={attendance} 
                  updateAttendance={updateAttendance}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="bg-emerald-900/20 border border-emerald-500/10 p-4 rounded-xl">
                <h3 className="text-white font-medium mb-3 flex items-center gap-2">
                  <GraduationCap size={18} className="text-emerald-400"/> Quick Links
                </h3>
                <div className="space-y-2">
                  <a href="#" className="block p-3 rounded-lg bg-black/20 hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 transition-all group">
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-200 text-sm">Academic Calendar</span>
                      <ExternalLink size={14} className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </a>
                  <a href="#" className="block p-3 rounded-lg bg-black/20 hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 transition-all group">
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-200 text-sm">Campus Map (RM Rooms)</span>
                      <ExternalLink size={14} className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </a>
                  <a href="#" className="block p-3 rounded-lg bg-black/20 hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 transition-all group">
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-200 text-sm">Institute ERP/LMS</span>
                      <ExternalLink size={14} className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

const App = () => {
  // State
  const [selectedBatch, setSelectedBatch] = useState('C1');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [attendance, setAttendance] = useState(() => {
    const saved = localStorage.getItem('ece_attendance');
    return saved ? JSON.parse(saved) : {};
  });

  // Init active day logic
  const getInitialDay = () => {
    const now = new Date();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    let dayName = days[now.getDay()];
    if (dayName === 'Saturday' || dayName === 'Sunday') return 'Monday';
    
    // If end of day, switch to next
    const daySchedule = schedule[dayName];
    if (daySchedule && daySchedule.length > 0) {
       const lastClass = daySchedule[daySchedule.length - 1];
       const [_, end] = lastClass.time.split(' - ');
       const d = new Date();
       const [h, m] = end.split(':');
       d.setHours(h, m, 0);
       if (now > d) {
         const nextDayIndex = (now.getDay() + 1) % 7;
         let nextDay = days[nextDayIndex];
         if (nextDay === 'Saturday' || nextDay === 'Sunday') nextDay = 'Monday';
         return nextDay;
       }
    }
    return dayName;
  };
  
  const [activeDay, setActiveDay] = useState(getInitialDay);
  const activeItemRef = useRef(null);

  // Effects
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 10000); // Update every 10s for progress bar smoothness
    
    setTimeout(() => {
      if (activeItemRef.current) {
        activeItemRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 500);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const updateMousePosition = (ev) => setMousePosition({ x: ev.clientX, y: ev.clientY });
    window.addEventListener('mousemove', updateMousePosition);
    return () => window.removeEventListener('mousemove', updateMousePosition);
  }, []);

  useEffect(() => {
    localStorage.setItem('ece_attendance', JSON.stringify(attendance));
  }, [attendance]);

  // Handlers
  const updateAttendance = (code, field, value) => {
    setAttendance(prev => {
      const current = prev[code] || { attended: 0, total: 0 };
      const newVal = Math.max(0, current[field] + value);
      
      // Logic check: Attended cannot be > Total
      if (field === 'attended' && newVal > current.total) return prev;
      // Logic check: Total cannot be < Attended
      if (field === 'total' && newVal < current.attended) return prev;

      return {
        ...prev,
        [code]: { ...current, [field]: newVal }
      };
    });
  };

  const toggleBatch = () => {
    const batches = ['C1', 'C2', 'C3'];
    const nextIndex = (batches.indexOf(selectedBatch) + 1) % batches.length;
    setSelectedBatch(batches[nextIndex]);
  };

  // Filtering
  const todaysSchedule = (schedule[activeDay] || []).filter(item => {
    if (item.batch === 'All') return true;
    return item.batch.includes(selectedBatch);
  });

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  let foundNext = false;

  return (
    <div className="min-h-screen bg-[#020c07] text-white font-sans selection:bg-emerald-500/30 overflow-x-hidden relative">
      {/* Dynamic Mouse Glow */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-green-600/10 rounded-full blur-[120px]" />
        <div 
            className="absolute inset-0 z-0 transition-opacity duration-300"
            style={{
              background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(16, 185, 129, 0.15), transparent 40%)`
            }}
        />
      </div>

      <div className="relative z-10 max-w-md mx-auto p-4 pb-20">
        
        {/* Header */}
        <header className="flex justify-between items-start mb-6 mt-2">
          <div>
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-bold tracking-wider mb-1"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              ECE SEM 3
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-3xl font-bold text-white"
            >
              Timetable
            </motion.h1>
            <motion.p className="text-emerald-400/60 text-sm">
              {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </motion.p>
          </div>

          <div className="flex gap-2">
            <motion.button
              onClick={toggleBatch}
              whileTap={{ scale: 0.95 }}
              className="h-10 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 backdrop-blur-md flex items-center gap-2 hover:bg-emerald-500/20 transition-colors"
            >
              <LayoutGrid size={18} />
              <span className="font-bold text-sm">{selectedBatch}</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsInfoOpen(true)}
              className="h-10 w-10 flex items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 backdrop-blur-md hover:bg-emerald-500/20 transition-colors"
            >
              <Settings size={18} />
            </motion.button>
          </div>
        </header>

        {/* Day Selector */}
        <div className="mb-6 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
          <div className="flex space-x-2 min-w-max">
            {days.map((day) => (
              <button
                key={day}
                onClick={() => setActiveDay(day)}
                className="relative outline-none"
              >
                <motion.div
                  className={`relative z-10 px-4 py-2 rounded-lg font-medium text-sm transition-colors duration-300 ${
                    activeDay === day ? 'text-white' : 'text-emerald-400/50 hover:text-emerald-300'
                  }`}
                >
                  {day.slice(0,3)}
                </motion.div>
                {activeDay === day && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-emerald-600 shadow-[0_0_15px_rgba(16,185,129,0.4)] rounded-lg z-0"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Schedule List */}
        <div className="space-y-3">
          <AnimatePresence mode='wait'>
            <motion.div
              key={`${activeDay}-${selectedBatch}`}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              {todaysSchedule.length > 0 ? (
                todaysSchedule.map((item, index) => {
                  const isToday = activeDay === getDayName(new Date());
                  const isNow = isToday && isHappeningNow(item.time);
                  
                  let isNext = false;
                  if (isToday && !isNow && !foundNext && isFuture(item.time)) {
                    isNext = true;
                    foundNext = true;
                  }

                  const isHighlighted = isNow || isNext;
                  const isLunch = item.code === 'LUNCH' || item.code.includes('FREE');
                  const courseDetails = courses[item.code] || { name: isLunch ? 'Free Time' : 'Unknown', faculty: '', type: '' };
                  const progress = isNow ? getClassProgress(item.time) : 0;

                  return (
                    <motion.div
                      key={index}
                      ref={isHighlighted ? activeItemRef : null}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`relative overflow-hidden rounded-2xl border backdrop-blur-md transition-all duration-300
                        ${isNow 
                          ? 'bg-emerald-900/40 border-emerald-400/50 shadow-[0_0_30px_-10px_rgba(16,185,129,0.4)]' 
                          : isNext 
                            ? 'bg-[#0d261c]/80 border-emerald-500/30'
                            : 'bg-[#0d261c]/40 border-white/5'
                        }
                      `}
                    >
                      {isNow && (
                        <>
                          <div className="absolute top-0 right-0 px-2 py-0.5 bg-emerald-500 text-black text-[10px] font-bold rounded-bl-lg shadow-lg z-20">
                            NOW
                          </div>
                          <div className="absolute bottom-0 left-0 h-1 bg-emerald-500/20 w-full z-10">
                             <motion.div 
                                className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]"
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 1, ease: "linear" }}
                             />
                          </div>
                        </>
                      )}
                      
                      <div className="p-4 flex items-center gap-4 relative z-10">
                        {/* Time Column */}
                        <div className="flex flex-col items-center w-12">
                          <span className={`text-xs font-bold ${isHighlighted ? 'text-white' : 'text-emerald-400/80'}`}>
                            {item.time.split('-')[0].trim()}
                          </span>
                          <div className={`w-0.5 h-6 my-0.5 rounded-full ${isHighlighted ? 'bg-emerald-500' : 'bg-white/10'}`} />
                          <span className={`text-[10px] ${isHighlighted ? 'text-emerald-200' : 'text-white/30'}`}>
                            {item.time.split('-')[1].trim()}
                          </span>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-0.5">
                            <h3 className={`text-lg font-bold truncate pr-2 ${isHighlighted ? 'text-white' : 'text-emerald-50'}`}>
                              {item.code}
                            </h3>
                            {!isLunch && (
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border
                                ${courseDetails.type?.includes('Lab') 
                                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/20' 
                                  : 'bg-emerald-500/10 text-emerald-400/60 border-emerald-500/10'}
                              `}>
                                {courseDetails.type?.split(' ')[0] || 'BREAK'}
                              </span>
                            )}
                          </div>

                          <p className={`text-xs truncate mb-2 ${isHighlighted ? 'text-emerald-100' : 'text-white/50'}`}>
                            {courseDetails.name}
                          </p>

                          {!isLunch && (
                            <div className="flex items-center gap-3 text-[10px] text-emerald-400/60">
                              <div className="flex items-center gap-1">
                                <MapPin size={10} />
                                {item.room}
                              </div>
                              {courseDetails.faculty && (
                                <div className="flex items-center gap-1 truncate max-w-[120px]">
                                  <MoreHorizontal size={10} />
                                  {courseDetails.faculty.split(',')[0]}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-white/30">
                  <Calendar size={32} className="mb-2 opacity-50" />
                  <p className="text-sm">No classes for {selectedBatch}</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <InfoModal 
          isOpen={isInfoOpen} 
          onClose={() => setIsInfoOpen(false)} 
          attendance={attendance}
          updateAttendance={updateAttendance}
        />

      </div>
    </div>
  );
};

export default App;