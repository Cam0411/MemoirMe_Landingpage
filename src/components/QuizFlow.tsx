import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, ArrowRight, ArrowLeft, Sparkles, Timer, Mic, Play, 
  CheckCircle2, ShieldCheck, Star, Gift, BookOpen, Download,
  History, AlertCircle, ChevronRight, MessageSquare
} from 'lucide-react';
import { Language } from '../types';
import { translations } from '../App';

interface QuizFlowProps {
  language: Language;
  onClose: () => void;
  onComplete: () => void;
}

const QuizFlow: React.FC<QuizFlowProps> = ({ language, onClose, onComplete }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes timer
  const [showExitPopup, setShowExitPopup] = useState(false);
  const [microReward, setMicroReward] = useState<string | null>(null);

  const t = {
    vi: {
      intro: {
        badge: "Khám phá bản thân",
        title: "3 phút để thấu hiểu",
        titleItalic: "tâm hồn bạn",
        desc: "Dành 3 phút mỗi ngày giúp giảm 30% căng thẳng. Bắt đầu hành trình chữa lành ngay bây giờ.",
        cta: "Bắt đầu trắc nghiệm",
        roi: "3 phút/ngày = 30% ít stress hơn"
      },
      steps: [
        {
          q: "Hôm nay bạn cảm thấy thế nào?",
          options: ["Hào hứng", "Bình yên", "Mệt mỏi", "Lo lắng", "Trống rỗng", "Tệ"],
          reward: "Cảm ơn bạn đã trung thực với cảm xúc của mình!"
        },
        {
          q: "Điều gì đang chiếm lấy tâm trí bạn nhiều nhất?",
          type: "text",
          placeholder: "Hôm nay mình cảm thấy... vì...",
          reward: "Viết ra là bước đầu tiên của sự chữa lành."
        },
        {
          q: "Mục tiêu viết nhật ký của bạn là gì?",
          options: ["Giải tỏa căng thẳng", "Lưu giữ kỷ niệm", "Phát triển bản thân", "Cải thiện giấc ngủ", "Thấu hiểu cảm xúc", "Khác"],
          reward: "Mục tiêu tuyệt vời! MemoirME sẽ đồng hành cùng bạn."
        },
        {
          q: "Bạn thường gặp khó khăn gì khi viết nhật ký?",
          options: ["Không biết viết gì", "Không có thời gian", "Sợ người khác đọc", "Lười biếng"],
          reward: "Đừng lo, AI của chúng tôi sẽ gợi ý chủ đề cho bạn mỗi ngày."
        }
      ],
      analyzing: "Đang phân tích dữ liệu tâm hồn...",
      result: {
        title: "Kết quả của bạn",
        badge: "Smart AI Analysis",
        timer: "Kết quả sẽ biến mất sau:",
        testimonial: "50,000 người đã lưu kết quả và bắt đầu hành trình",
        offer: "Món quà dành riêng cho bạn: 1 tháng dùng thử Premium MIỄN PHÍ",
        cta: "Nhận quà & Tải App ngay"
      },
      exit: {
        title: "Bạn đã hoàn thành 80%!",
        desc: "Chỉ còn vài bước nữa để nhận món quà 1 tháng Premium và lộ trình cá nhân hóa. Bạn có muốn tiếp tục?",
        continue: "Tiếp tục ngay",
        save: "Lưu lại làm sau"
      }
    },
    en: {
      intro: {
        badge: "Self Discovery",
        title: "3 minutes to understand",
        titleItalic: "your soul",
        desc: "3 minutes a day helps reduce stress by 30%. Start your healing journey now.",
        cta: "Start Quiz",
        roi: "3 mins/day = 30% less stress"
      },
      steps: [
        {
          q: "How are you feeling today?",
          options: ["Excited", "Peaceful", "Tired", "Anxious", "Empty", "Bad"],
          reward: "Thank you for being honest with your feelings!"
        },
        {
          q: "What's on your mind the most right now?",
          type: "text",
          placeholder: "Today I feel... because...",
          reward: "Writing it down is the first step to healing."
        },
        {
          q: "What is your journaling goal?",
          options: ["Stress relief", "Save memories", "Self growth", "Better sleep", "Understand emotions", "Other"],
          reward: "Great goal! MemoirME will support you."
        },
        {
          q: "What's your biggest challenge with journaling?",
          options: ["Don't know what to write", "No time", "Privacy concerns", "Laziness"],
          reward: "Don't worry, our AI suggests topics for you every day."
        }
      ],
      analyzing: "Analyzing your soul data...",
      result: {
        title: "Your Results",
        badge: "Smart AI Analysis",
        timer: "Results disappear in:",
        testimonial: "50,000 people saved their results and started",
        offer: "Special Gift for You: 1 Month Premium Trial FREE",
        cta: "Claim Gift & Download Now"
      },
      exit: {
        title: "You're 80% finished!",
        desc: "Only a few steps left to get your 1-month Premium gift and personalized roadmap. Continue?",
        continue: "Continue Now",
        save: "Save for later"
      }
    }
  }[language];

  useEffect(() => {
    let interval: any;
    if (showResult && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showResult, timeLeft]);

  const handleNext = (answer: any) => {
    const newAnswers = { ...answers, [step]: answer };
    setAnswers(newAnswers);
    
    // Show micro reward
    if (t.steps[step]?.reward) {
      setMicroReward(t.steps[step].reward);
      setTimeout(() => setMicroReward(null), 2000);
    }

    if (step < t.steps.length - 1) {
      setStep(step + 1);
    } else {
      startAnalysis();
    }
  };

  const startAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setShowResult(true);
    }, 3000);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progress = ((step + 1) / t.steps.length) * 100;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col h-[600px]"
      >
        {/* Header / Progress */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex-grow mr-8">
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-brand-primary"
              />
            </div>
          </div>
          <button 
            onClick={() => setShowExitPopup(true)}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-y-auto p-8 md:p-12 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {!showResult && !isAnalyzing && (
              <motion.div
                key={step}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                className="space-y-8"
              >
                <h3 className="text-3xl font-serif text-slate-800 leading-tight">
                  {t.steps[step].q}
                </h3>

                {t.steps[step].type === 'text' ? (
                  <div className="space-y-4">
                    <textarea 
                      className="w-full p-6 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary outline-none transition-all min-h-[150px] text-lg font-light"
                      placeholder={t.steps[step].placeholder}
                      autoFocus
                    />
                    <div className="flex items-center justify-between">
                      <button className="flex items-center gap-2 text-brand-primary font-bold text-sm hover:opacity-80">
                        <Mic className="w-4 h-4" />
                        Voice to text
                      </button>
                      <button 
                        onClick={() => handleNext("Text answer")}
                        className="px-8 py-3 bg-brand-primary text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg"
                      >
                        Tiếp theo
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {t.steps[step].options?.map((opt: string, idx: number) => (
                      <button
                        key={idx}
                        onClick={() => handleNext(opt)}
                        className="p-5 text-left bg-white border border-slate-200 rounded-2xl hover:border-brand-primary hover:bg-brand-primary/5 transition-all group flex items-center justify-between"
                      >
                        <span className="text-slate-700 font-medium group-hover:text-brand-primary">{opt}</span>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-brand-primary group-hover:translate-x-1 transition-all" />
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {isAnalyzing && (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center space-y-6"
              >
                <div className="relative w-24 h-24 mx-auto">
                  <div className="absolute inset-0 border-4 border-brand-primary/20 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-brand-primary rounded-full border-t-transparent animate-spin"></div>
                  <Sparkles className="absolute inset-0 m-auto w-10 h-10 text-brand-primary animate-pulse" />
                </div>
                <p className="text-xl font-serif italic text-slate-600">{t.analyzing}</p>
              </motion.div>
            )}

            {showResult && (
              <motion.div
                key="result"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-3xl font-serif text-slate-800">{t.result.title}</h3>
                  <div className="px-3 py-1 bg-brand-primary/10 rounded-full border border-brand-primary/20 flex items-center gap-2">
                    <div className="w-2 h-2 bg-brand-primary rounded-full animate-pulse"></div>
                    <span className="text-[10px] font-bold text-brand-primary uppercase tracking-widest">{t.result.badge}</span>
                  </div>
                </div>

                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 flex items-center gap-2">
                      <Timer className="w-4 h-4" />
                      {t.result.timer}
                    </span>
                    <span className="font-mono font-bold text-brand-primary text-lg">{formatTime(timeLeft)}</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed italic">
                    "Dựa trên phân tích, bạn đang có xu hướng tích lũy cảm xúc dồn nén. Viết nhật ký 5 phút mỗi tối sẽ giúp bạn giải tỏa 40% áp lực này..."
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400 justify-center">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span>{t.result.testimonial}</span>
                </div>

                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="p-8 bg-gradient-to-br from-indigo-600 via-brand-primary to-purple-700 rounded-[2.5rem] text-white relative overflow-hidden shadow-2xl shadow-brand-primary/30 group"
                >
                  {/* Decorative elements */}
                  <div className="absolute top-0 right-0 w-40 h-40 bg-white/20 rounded-full blur-3xl -mr-20 -mt-20 group-hover:scale-110 transition-transform duration-700"></div>
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-black/20 rounded-full blur-2xl -ml-16 -mb-16"></div>
                  
                  <div className="relative z-10 space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <motion.div 
                          animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                          className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30"
                        >
                          <Gift className="w-6 h-6 text-white" />
                        </motion.div>
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">Món quà đặc biệt</span>
                          <h5 className="font-bold text-lg leading-tight">{t.result.offer}</h5>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <a 
                        href="https://apps.apple.com/vn/app/memoirme/id1640973202"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-4 bg-white text-brand-primary rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-50 transition-all shadow-xl hover:-translate-y-1 active:scale-95"
                      >
                        <Download className="w-5 h-5" />
                        {t.result.cta}
                      </a>
                      <p className="text-[10px] text-center text-white/60 font-medium italic">
                        * Áp dụng cho người dùng mới khi tải app lần đầu
                      </p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Micro Reward Toast */}
        <AnimatePresence>
          {microReward && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="absolute bottom-10 left-1/2 -translate-x-1/2 px-6 py-3 bg-slate-900 text-white rounded-full text-sm font-medium shadow-2xl flex items-center gap-2 z-50"
            >
              <Sparkles className="w-4 h-4 text-brand-primary" />
              {microReward}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Exit Intent Popup */}
        <AnimatePresence>
          {showExitPopup && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[60] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-8"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white p-8 rounded-[2.5rem] text-center space-y-6 max-w-sm"
              >
                <div className="w-16 h-16 bg-brand-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <AlertCircle className="w-8 h-8 text-brand-primary" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-2xl font-serif text-slate-800">{t.exit.title}</h4>
                  <p className="text-slate-500 text-sm leading-relaxed">{t.exit.desc}</p>
                </div>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => setShowExitPopup(false)}
                    className="w-full py-4 bg-brand-primary text-white rounded-2xl font-bold shadow-lg shadow-brand-primary/20"
                  >
                    {t.exit.continue}
                  </button>
                  <button 
                    onClick={onClose}
                    className="w-full py-4 text-slate-400 font-bold text-sm hover:text-slate-600"
                  >
                    {t.exit.save}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default QuizFlow;
