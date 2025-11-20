import React, { ReactElement } from 'react';
import { IELTSAnalysisResult, CriterionScore } from '../types';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts';
import { AlertCircle, CheckCircle, BookOpen, Activity, Lightbulb, XCircle, MinusCircle, AlignLeft, ArrowRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AnalysisResultProps {
  result: IELTSAnalysisResult;
  onReset: () => void;
}

const CriterionCard: React.FC<{
  title: string;
  data: CriterionScore;
  icon: React.ReactNode;
  colorClass: string;
}> = ({ title, data, icon, colorClass }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden transition-all hover:shadow-md flex flex-col h-full">
    <div className="p-6 border-b border-slate-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${colorClass} bg-opacity-10`}>
            {React.cloneElement(icon as ReactElement<any>, { className: `w-6 h-6 ${colorClass.replace('bg-', 'text-')}` })}
          </div>
          <h3 className="font-bold text-lg text-slate-800">{title}</h3>
        </div>
        <div className={`text-2xl font-black ${colorClass.replace('bg-', 'text-')}`}>
          {data.score.toFixed(1)}
        </div>
      </div>
    </div>
    
    <div className="p-6 space-y-4 flex-1">
      {/* Strengths */}
      {data.strengths.length > 0 && (
        <div className="bg-green-50 rounded-lg p-4 border border-green-100">
          <h4 className="text-sm font-bold text-green-800 flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4" /> Strengths
          </h4>
          <ul className="list-disc list-inside space-y-1">
            {data.strengths.map((item, idx) => (
              <li key={idx} className="text-sm text-green-900 leading-relaxed">{item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Weaknesses */}
      {data.weaknesses.length > 0 && (
        <div className="bg-red-50 rounded-lg p-4 border border-red-100">
          <h4 className="text-sm font-bold text-red-800 flex items-center gap-2 mb-2">
            <XCircle className="w-4 h-4" /> Problems / Errors
          </h4>
          <ul className="list-disc list-inside space-y-1">
            {data.weaknesses.map((item, idx) => (
              <li key={idx} className="text-sm text-red-900 leading-relaxed">{item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Suggestions */}
      {data.suggestions.length > 0 && (
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
          <h4 className="text-sm font-bold text-blue-800 flex items-center gap-2 mb-2">
            <Lightbulb className="w-4 h-4" /> Improvement Tips
          </h4>
          <ul className="list-disc list-inside space-y-1">
            {data.suggestions.map((item, idx) => (
              <li key={idx} className="text-sm text-blue-900 leading-relaxed">{item}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  </div>
);

const AnalysisResult: React.FC<AnalysisResultProps> = ({ result, onReset }) => {
  const chartData = [
    { subject: 'Task Response', A: result.taskResponse.score, fullMark: 9 },
    { subject: 'Coherence', A: result.coherenceCohesion.score, fullMark: 9 },
    { subject: 'Grammar', A: result.grammaticalRange.score, fullMark: 9 },
    { subject: 'Vocabulary', A: result.lexicalResource.score, fullMark: 9 },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 7.5) return 'text-emerald-600';
    if (score >= 6.0) return 'text-indigo-600';
    if (score >= 5.0) return 'text-amber-600';
    return 'text-red-600';
  };

  return (
    <div className="w-full max-w-5xl mx-auto animate-fade-in space-y-8">
      
      {/* Overall Score Header */}
      <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-full -mr-20 -mt-20 opacity-70 blur-3xl pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
          <div className="flex-1 text-center md:text-left space-y-2">
            <h2 className="text-4xl font-bold text-slate-900">Analysis Report</h2>
            <div className="flex items-center justify-center md:justify-start gap-4 text-slate-500">
              <span className="flex items-center gap-1 bg-slate-100 px-3 py-1 rounded-full text-sm font-medium">
                <BookOpen className="w-4 h-4" /> Based on Official Criteria
              </span>
              <span className="flex items-center gap-1 bg-slate-100 px-3 py-1 rounded-full text-sm font-medium">
                <Activity className="w-4 h-4" /> Word Count: {result.wordCount}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-10">
            <div className="text-center">
              <div className={`text-7xl font-black tracking-tighter ${getScoreColor(result.overallBand)}`}>
                {result.overallBand}
              </div>
              <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Overall Band</span>
            </div>
            
            <div className="hidden md:block h-32 w-px bg-slate-200"></div>
            
            <div className="h-48 w-64 hidden md:block">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                  <PolarGrid gridType="polygon" stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 9]} tick={false} axisLine={false} />
                  <Radar
                    name="Student Score"
                    dataKey="A"
                    stroke="#4f46e5"
                    strokeWidth={3}
                    fill="#6366f1"
                    fillOpacity={0.3}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: '#4f46e5', fontWeight: 600 }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Criteria Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CriterionCard 
          title="Task Response" 
          data={result.taskResponse}
          icon={<CheckCircle />}
          colorClass="text-emerald-600"
        />
        <CriterionCard 
          title="Coherence & Cohesion" 
          data={result.coherenceCohesion}
          icon={<Activity />}
          colorClass="text-indigo-600"
        />
        <CriterionCard 
          title="Lexical Resource" 
          data={result.lexicalResource}
          icon={<BookOpen />}
          colorClass="text-purple-600"
        />
        <CriterionCard 
          title="Grammatical Range" 
          data={result.grammaticalRange}
          icon={<AlertCircle />}
          colorClass="text-amber-600"
        />
      </div>

      {/* NEW SECTION: Detailed Error Report */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
           <div className="p-2 rounded-lg bg-red-100 text-red-600">
             <XCircle className="w-5 h-5" />
           </div>
           <div>
             <h3 className="text-lg font-bold text-slate-800">Detailed Error Report</h3>
             <p className="text-sm text-slate-500">Review every grammar and vocabulary error found in your text.</p>
           </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* Original Text Column */}
          <div className="p-6">
            <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
              <AlignLeft className="w-4 h-4" /> Original Essay (Transcribed)
            </h4>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-slate-700 leading-relaxed whitespace-pre-wrap font-serif text-lg">
              {result.transcribedEssay}
            </div>
          </div>

          {/* Errors List Column */}
          <div className="p-6 max-h-[600px] overflow-y-auto">
            <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> Corrections ({result.detailedErrors.length})
            </h4>
            
            {result.detailedErrors.length === 0 ? (
               <div className="text-center py-12 bg-green-50 rounded-xl border border-green-100">
                 <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                 <p className="font-medium text-green-800">Outstanding! No obvious errors found.</p>
               </div>
            ) : (
              <div className="space-y-4">
                {result.detailedErrors.map((error, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-red-400">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 border border-slate-200 px-2 py-0.5 rounded">
                        {error.type}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 gap-2 mb-3">
                      <div className="text-red-600 bg-red-50 px-3 py-2 rounded-lg line-through decoration-red-400 decoration-2 text-sm font-medium">
                        {error.originalText}
                      </div>
                      <div className="text-green-700 bg-green-50 px-3 py-2 rounded-lg text-base font-bold flex items-center gap-2">
                        <ArrowRight className="w-4 h-4" />
                        {error.correction}
                      </div>
                    </div>
                    
                    <p className="text-sm text-slate-600 italic">
                      <span className="font-semibold text-slate-400 mr-1">Why:</span>
                      {error.explanation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* General Advice & Improvement */}
      <div className="grid grid-cols-1 gap-8">
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-8">
          <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-1.5 h-8 bg-indigo-500 rounded-full"></span>
            Examiner's Summary Advice
          </h3>
          <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed">
            <ReactMarkdown>{result.generalAdvice}</ReactMarkdown>
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-50 to-white rounded-2xl border border-indigo-100 p-8 shadow-sm">
          <h3 className="text-xl font-bold text-indigo-900 mb-4 flex items-center gap-2">
             <span className="w-1.5 h-8 bg-indigo-500 rounded-full"></span>
             Band 8.0 Model Answer
          </h3>
          <div className="bg-white rounded-xl p-6 border border-indigo-100 shadow-inner">
            <p className="text-slate-500 italic mb-4 text-sm font-medium">
              Generated based on your topic. Compare your essay with this Band 8.0 example to see an excellent, attainable standard of writing:
            </p>
            <div className="prose prose-indigo max-w-none text-slate-800">
              <ReactMarkdown>{result.improvedVersion}</ReactMarkdown>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center pt-8 pb-12">
        <button
          onClick={onReset}
          className="group relative inline-flex items-center justify-center px-8 py-4 font-semibold text-white transition-all duration-200 bg-slate-900 rounded-full hover:bg-slate-800 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900"
        >
          Evaluate Another Essay
          <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};

export default AnalysisResult;