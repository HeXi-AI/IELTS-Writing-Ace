
import React, { useState } from 'react';
import { PenTool, Book, Loader2, Send, AlignLeft, Layout, Sparkles, LogOut, Settings, AlertTriangle } from 'lucide-react';
import { IELTSTaskType, AnalysisState, Attachment } from './types';
import { analyzeEssay } from './services/aiService';
import AnalysisResult from './components/AnalysisResult';
import FileUploader from './components/FileUploader';
import ExampleLibrary from './components/ExampleLibrary';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthScreen from './components/AuthScreen';
import SettingsModal from './components/SettingsModal';

type ViewMode = 'analyze' | 'examples';

const MainContent: React.FC = () => {
  const { user, logout } = useAuth();
  const [view, setView] = useState<ViewMode>('analyze');
  const [taskType, setTaskType] = useState<IELTSTaskType>(IELTSTaskType.TASK_2);
  const [showSettings, setShowSettings] = useState(false);
  
  // Question State
  const [question, setQuestion] = useState('');
  const [questionFile, setQuestionFile] = useState<Attachment | null>(null);
  
  // Essay State
  const [essay, setEssay] = useState('');
  const [essayFile, setEssayFile] = useState<Attachment | null>(null);
  
  const [state, setState] = useState<AnalysisState>({
    isLoading: false,
    result: null,
    error: null,
  });

  const inputWordCount = essay.trim().split(/\s+/).filter(w => w.length > 0).length;
  const inputCharCount = essay.length;

  // Check if at least some content is provided for both sections
  const isFormValid = (question.trim() || questionFile) && (essay.trim() || essayFile);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    if (!user) return;

    const provider = user.selectedProvider;
    const apiKey = user.apiKeys[provider];

    // Validate API Key presence for selected provider
    if (!apiKey) {
      setShowSettings(true);
      setState({ ...state, error: `Please add your API Key for ${provider.toUpperCase()} in settings.` });
      return;
    }

    setState({ isLoading: true, result: null, error: null });

    try {
      const data = await analyzeEssay(
        provider, 
        taskType, 
        question, 
        questionFile, 
        essay, 
        essayFile, 
        apiKey
      );
      setState({ isLoading: false, result: data, error: null });
    } catch (err: any) {
      setState({
        isLoading: false,
        result: null,
        error: err.message || "Failed to analyze. Please check your API Key and connection.",
      });
    }
  };

  const handleReset = () => {
    setState({ isLoading: false, result: null, error: null });
    setQuestion('');
    setEssay('');
    setQuestionFile(null);
    setEssayFile(null);
  };

  if (!user) {
    return <AuthScreen />;
  }

  // Determine prompt for API key button
  const currentKeyExists = !!user.apiKeys[user.selectedProvider];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 font-sans">
      
      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 bg-opacity-90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setView('analyze'); handleReset(); }}>
            <div className="bg-indigo-600 p-2 rounded-lg shadow-sm">
              <PenTool className="w-5 h-5 text-white" />
            </div>
            <h1 className="hidden sm:block text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              IELTS Ace
            </h1>
          </div>

          {/* Main Navigation */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg">
             <button
               onClick={() => setView('analyze')}
               className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                 view === 'analyze' 
                 ? 'bg-white text-indigo-600 shadow-sm' 
                 : 'text-slate-500 hover:text-slate-700'
               }`}
             >
               <Layout className="w-4 h-4" />
               Analyzer
             </button>
             <button
               onClick={() => setView('examples')}
               className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                 view === 'examples' 
                 ? 'bg-white text-indigo-600 shadow-sm' 
                 : 'text-slate-500 hover:text-slate-700'
               }`}
             >
               <Sparkles className="w-4 h-4" />
               Examples
             </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-xs font-bold text-slate-700">{user.username}</span>
              <span className="text-[10px] text-indigo-600 font-bold uppercase">{user.selectedProvider}</span>
            </div>
            
            <div className="h-8 w-px bg-slate-200 mx-1"></div>

            <button 
              onClick={() => setShowSettings(true)}
              className={`p-2 rounded-full transition-colors ${!currentKeyExists ? 'bg-red-100 text-red-600 animate-pulse' : 'hover:bg-slate-100 text-slate-500'}`}
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
            
            <button 
              onClick={logout}
              className="p-2 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-full transition-colors"
              title="Log Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        {view === 'examples' ? (
          <ExampleLibrary 
            analysisResult={state.result} 
            questionText={question} 
            currentTaskType={taskType} 
          />
        ) : (
          <>
            {state.error && (
              <div className="mb-8 bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl flex items-center gap-3 animate-fade-in shadow-sm">
                <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
                {state.error}
                {(state.error.includes("Key") || state.error.includes("settings")) && (
                   <button onClick={() => setShowSettings(true)} className="text-sm font-bold underline ml-auto whitespace-nowrap">
                     Fix Settings
                   </button>
                )}
              </div>
            )}

            {state.isLoading ? (
              <div className="flex flex-col items-center justify-center h-[60vh] space-y-6 animate-fade-in">
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                      <PenTool className="w-8 h-8 text-indigo-600" />
                  </div>
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-2xl font-bold text-slate-800">Analyzing via {user.selectedProvider.toUpperCase()}...</h3>
                  <p className="text-slate-500">Counting words, checking grammar, and simulating examiner scoring.</p>
                </div>
              </div>
            ) : state.result ? (
              <AnalysisResult result={state.result} onReset={handleReset} />
            ) : (
              <div className="animate-fade-in">
                <div className="text-center mb-12 max-w-3xl mx-auto">
                  <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
                    Your Personal <span className="text-indigo-600">IELTS Examiner</span>
                  </h2>
                  <p className="text-lg text-slate-600 leading-relaxed">
                    Get an instant, accurate band score with detailed feedback. <br/>
                    Currently powered by <span className="font-bold text-slate-800 uppercase">{user.selectedProvider}</span>.
                  </p>
                  
                  {!currentKeyExists && (
                     <div className="mt-4 inline-flex items-center gap-2 bg-amber-50 text-amber-800 px-4 py-2 rounded-lg text-sm font-bold border border-amber-100">
                       <AlertTriangle className="w-4 h-4" />
                       Missing API Key for {user.selectedProvider}. Please configure settings.
                     </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-200 overflow-hidden transition-shadow hover:shadow-2xl hover:shadow-indigo-100/50">
                  <form onSubmit={handleSubmit} className="divide-y divide-slate-100">
                    
                    {/* Task Type Selection */}
                    <div className="p-6 sm:p-8 bg-slate-50/50">
                      <div className="flex justify-center">
                        <div className="bg-slate-200 p-1 rounded-xl inline-flex">
                          <button
                            type="button"
                            onClick={() => setTaskType(IELTSTaskType.TASK_1)}
                            className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-bold transition-all ${
                              taskType === IELTSTaskType.TASK_1
                                ? 'bg-white text-indigo-600 shadow-sm'
                                : 'text-slate-600 hover:text-slate-800'
                            }`}
                          >
                            <AlignLeft className="w-4 h-4" />
                            Task 1 (Report)
                          </button>
                          <button
                            type="button"
                            onClick={() => setTaskType(IELTSTaskType.TASK_2)}
                            className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-bold transition-all ${
                              taskType === IELTSTaskType.TASK_2
                                ? 'bg-white text-indigo-600 shadow-sm'
                                : 'text-slate-600 hover:text-slate-800'
                            }`}
                          >
                            <Book className="w-4 h-4" />
                            Task 2 (Essay)
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Input Fields */}
                    <div className="p-6 sm:p-10 space-y-10">
                      {/* Question Section */}
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 text-xs">1</span>
                            The Question
                          </h3>
                          <p className="text-sm text-slate-500 ml-8">Upload the chart/topic image or paste the text.</p>
                        </div>
                        
                        <div className="ml-8 space-y-4">
                          <FileUploader 
                            label="Upload Question Image"
                            accept="image/*" 
                            currentFile={questionFile}
                            onFileSelect={setQuestionFile}
                          />

                          <div className="relative">
                            <textarea
                              id="question"
                              value={question}
                              onChange={(e) => setQuestion(e.target.value)}
                              placeholder={taskType === IELTSTaskType.TASK_1 
                                ? "E.g., The chart below shows the number of..." 
                                : "E.g., Some people believe that teaching children at home is best..."}
                              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all resize-none bg-slate-50 focus:bg-white min-h-[80px] text-sm"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Essay Section */}
                      <div className="space-y-4">
                        <div className="flex justify-between items-end">
                          <div>
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 text-xs">2</span>
                              Your Answer
                            </h3>
                            <p className="text-sm text-slate-500 ml-8">Upload handwritten photo or type.</p>
                          </div>
                          {essay && (
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-500">
                                {inputCharCount} chars
                              </span>
                              <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                                inputWordCount < (taskType === IELTSTaskType.TASK_1 ? 150 : 250) 
                                ? 'bg-amber-100 text-amber-700' 
                                : 'bg-emerald-100 text-emerald-700'
                              }`}>
                                {inputWordCount} words typed
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="ml-8 space-y-4">
                          <FileUploader 
                            label="Upload Essay Photo"
                            accept="image/*"
                            currentFile={essayFile}
                            onFileSelect={setEssayFile}
                          />

                          <textarea
                            id="essay"
                            value={essay}
                            onChange={(e) => setEssay(e.target.value)}
                            placeholder="Type your essay here..."
                            className="w-full px-5 py-4 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all resize-none bg-slate-50 focus:bg-white min-h-[320px] font-serif text-lg leading-relaxed text-slate-800 placeholder:font-sans placeholder:text-slate-400"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Submit Footer */}
                    <div className="p-6 sm:p-8 bg-slate-50 flex items-center justify-between">
                      <div className="hidden sm:block text-xs text-slate-400 max-w-xs">
                        AI scoring is an estimation. For official results, consult a certified examiner.
                      </div>
                      <button
                        type="submit"
                        disabled={!isFormValid || state.isLoading}
                        className="w-full sm:w-auto group flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-10 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-300 hover:-translate-y-0.5"
                      >
                        {state.isLoading ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <span>Get Score ({user.selectedProvider.toUpperCase()})</span>
                            <Send className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
                
                {/* Features Grid */}
                <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
                  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4 text-indigo-600">
                      <AlignLeft className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-slate-800 mb-2">Official Criteria</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">Scoring strictly follows the public band descriptors for TR, CC, LR, and GRA.</p>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4 text-indigo-600">
                      <PenTool className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-slate-800 mb-2">Detailed Feedback</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">Don't just get a score. Get lists of specific strengths, errors, and actionable fixes.</p>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4 text-indigo-600">
                      <Book className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-slate-800 mb-2">Band 8.0 Rewrite</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">See a rewritten version of your essay to understand what a high score looks like.</p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
};

export default App;
