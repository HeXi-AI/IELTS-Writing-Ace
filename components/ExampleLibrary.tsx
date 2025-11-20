
import React, { useState, useEffect } from 'react';
import { IELTSTaskType, IELTSAnalysisResult } from '../types';
import { BookOpen, Star, CheckCircle2, Quote, Award, BarChart2, PenTool } from 'lucide-react';

interface Annotation {
  text: string;
  category: 'Task Response' | 'Coherence' | 'Lexical' | 'Grammar';
}

interface ExampleEssay {
  id: string;
  type: IELTSTaskType;
  band: number;
  title: string;
  question: string;
  essayContent: string;
  annotations: Annotation[];
  examinerSummary: string;
}

const EXAMPLES: ExampleEssay[] = [
  {
    id: 't1-001',
    type: IELTSTaskType.TASK_1,
    band: 8.0,
    title: "Bar Chart: Internet Usage",
    question: "The chart below shows the percentage of adults of different age groups in the UK who used the Internet everyday from 2003 to 2006. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    essayContent: `The bar chart illustrates the percentage of adults in the UK who used the internet on a daily basis across five different age groups between 2003 and 2006.

Overall, it is clear that internet usage increased in every age group over the given period. Furthermore, younger people used the internet significantly more than older people, with the 16-24 age group consistently having the highest percentage of daily users.

In 2003, the 16-24 age group had the highest rate of daily internet use at 80%, compared to only 30% for the 65+ age group. By 2005, the figure for 16-24 year olds had risen to 100% and remained at this level in 2006. Similarly, the 25-44 age group saw a steady increase from 50% in 2003 to 80% in 2006.

The older age groups also experienced growth, though at a slower rate. The 45-54 age group started at roughly 60% and rose to 80% by 2006, matching the 25-44 demographic. In contrast, those aged 55-64 and 65+ had the lowest usage, starting at around 30% and 0% respectively in 2003, but both groups showed improvements, reaching approximately 50% and 20% by the end of the period.`,
    annotations: [
      { category: 'Task Response', text: "Clear 'Overall' overview paragraph summarizing the main trends without data." },
      { category: 'Coherence', text: "Logical paragraphing: Introduction -> Overview -> Specific details grouped by age." },
      { category: 'Lexical', text: "Precise vocabulary: 'illustrates', 'consistently', 'demographic', 'respectively'." },
      { category: 'Grammar', text: "Variety of comparison structures: 'compared to', 'similarly', 'in contrast'." }
    ],
    examinerSummary: "This is a strong Band 8.0 answer. It provides a comprehensive overview of the main trends. Data is grouped logically, and comparisons are made effectively throughout. The vocabulary is precise, and grammatical accuracy is high with complex structures used correctly."
  },
  {
    id: 't2-001',
    type: IELTSTaskType.TASK_2,
    band: 8.0,
    title: "Opinion: Remote Work",
    question: "Many employees may work from home with modern technology. Some people claim that it can benefit workers alone, while others argue that it benefits employers as well. Discuss both views and give your own opinion.",
    essayContent: `The widespread adoption of modern technology has revolutionized the traditional workplace, enabling a significant number of employees to work remotely. While some argue that this arrangement primarily favors the workforce, I believe that working from home offers substantial benefits to both employees and employers, creating a mutually beneficial dynamic.

On the one hand, the advantages for employees are undeniable. The most significant benefit is the flexibility it offers, allowing individuals to strike a better work-life balance. For instance, working parents can manage childcare duties more effectively without the constraint of a rigid 9-to-5 schedule. Furthermore, the elimination of the daily commute not only saves time but also reduces stress and financial costs associated with transport. This autonomy often leads to higher job satisfaction and improved mental well-being.

On the other hand, employers also stand to gain significantly from this shift. Firstly, companies can drastically reduce overhead costs related to office space, utilities, and maintenance. A smaller physical footprint means higher profitability. Secondly, remote work expands the talent pool; employers are no longer restricted to hiring candidates within a specific geographical radius. They can recruit the best talent globally, potentially leading to innovation and higher productivity.

In conclusion, while the perks for employees—such as flexibility and saved commuting time—are evident, the advantages for employers in terms of cost-saving and access to global talent are equally compelling. Therefore, I argue that remote work is a positive development for the entire labor market, not just the individual worker.`,
    annotations: [
      { category: 'Task Response', text: "Fully addresses all parts of the prompt with a clear position throughout." },
      { category: 'Coherence', text: "Excellent use of linking words: 'On the one hand', 'Furthermore', 'Secondly', 'In conclusion'." },
      { category: 'Lexical', text: "Sophisticated collocations: 'mutually beneficial dynamic', 'rigid 9-to-5 schedule', 'overhead costs'." },
      { category: 'Grammar', text: "Complex sentence structures used accurately, including relative clauses and conditionals." }
    ],
    examinerSummary: "This essay achieves Band 8.0 because it presents a clear, well-developed argument. The ideas are logically organized into paragraphs with clear central topics. The vocabulary is natural and sophisticated, and grammar is largely error-free with a good range of complex structures."
  }
];

interface ExampleLibraryProps {
  analysisResult?: IELTSAnalysisResult | null;
  questionText?: string;
  currentTaskType?: IELTSTaskType;
}

const ExampleLibrary: React.FC<ExampleLibraryProps> = ({ analysisResult, questionText, currentTaskType }) => {
  const [activeTab, setActiveTab] = useState<IELTSTaskType>(currentTaskType || IELTSTaskType.TASK_2);
  
  // If the task type prop changes (e.g. from parent), update the tab to match
  useEffect(() => {
    if (currentTaskType) {
      setActiveTab(currentTaskType);
    }
  }, [currentTaskType]);

  // Base examples
  let currentExamples = EXAMPLES.filter(e => e.type === activeTab);

  // If we have an analysis result, we create a dynamic example for it
  if (analysisResult && analysisResult.improvedVersion) {
    const dynamicExample: ExampleEssay = {
      id: 'generated-dynamic',
      type: currentTaskType || IELTSTaskType.TASK_2,
      band: 8.0,
      title: "Model Answer (Your Topic)",
      question: analysisResult.topic || questionText || "Question based on your submission",
      essayContent: analysisResult.improvedVersion,
      annotations: [
        { category: 'Task Response', text: "Directly and fully addresses the specific prompt provided." },
        { category: 'Coherence', text: "Uses logical paragraphing and clear progression of ideas." },
        { category: 'Lexical', text: "Demonstrates a wide range of precise vocabulary suitable for Band 8." },
        { category: 'Grammar', text: "Uses complex structures accurately and naturally." }
      ],
      examinerSummary: "This Band 8.0 model answer was generated specifically for your topic. It demonstrates an excellent standard of writing that is well-structured and accurate, serving as a realistic but high-level goal for learners."
    };

    // If the dynamic example matches the active tab, show it exclusively (or prioritize it)
    if (dynamicExample.type === activeTab) {
      currentExamples = [dynamicExample];
    }
  }

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-8">
      
      <div className="text-center space-y-4 mb-12">
        <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">
          Band 8.0 <span className="text-indigo-600">Model Answers</span>
        </h2>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          {analysisResult 
            ? "Study this Band 8.0 model answer written specifically for your essay topic."
            : "Study these high-scoring examples to understand what examiners are looking for in terms of structure, vocabulary, and coherence."
          }
        </p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center mb-8">
        <div className="bg-slate-200 p-1 rounded-xl inline-flex">
          <button
            onClick={() => setActiveTab(IELTSTaskType.TASK_1)}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-bold transition-all ${
              activeTab === IELTSTaskType.TASK_1
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            Task 1 (Academic)
          </button>
          <button
            onClick={() => setActiveTab(IELTSTaskType.TASK_2)}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-bold transition-all ${
              activeTab === IELTSTaskType.TASK_2
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <PenTool className="w-4 h-4" />
            Task 2 (Essay)
          </button>
        </div>
      </div>

      {/* Examples Grid */}
      <div className="space-y-12">
        {currentExamples.map((example) => (
          <div key={example.id} className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-200 overflow-hidden">
            
            {/* Header */}
            <div className="bg-slate-50 p-6 md:p-8 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                    {example.type === IELTSTaskType.TASK_1 ? 'Report' : 'Essay'}
                  </span>
                  <span className="flex items-center gap-1 bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                    <Star className="w-3 h-3 fill-current" /> Band {example.band}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900">{example.title}</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
              
              {/* Question & Content */}
              <div className="col-span-2 p-6 md:p-8 space-y-8">
                {/* Question Box */}
                <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 relative">
                  <div className="absolute top-0 left-0 -mt-3 -ml-3 bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
                    <BookOpen className="w-5 h-5 text-slate-400" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">The Question</h4>
                  <p className="text-slate-700 font-medium italic">{example.question}</p>
                </div>

                {/* Essay Content */}
                <div>
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Model Answer</h4>
                  <div className="prose prose-slate max-w-none font-serif text-lg leading-relaxed text-slate-800 whitespace-pre-wrap">
                    {example.essayContent}
                  </div>
                </div>
              </div>

              {/* Annotations Sidebar */}
              <div className="bg-slate-50/50 p-6 md:p-8 space-y-6">
                <div>
                  <h4 className="flex items-center gap-2 text-lg font-bold text-slate-900 mb-4">
                    <Award className="w-5 h-5 text-indigo-600" />
                    Why is this Band {example.band}?
                  </h4>
                  <p className="text-sm text-slate-600 mb-6 leading-relaxed bg-white p-4 rounded-xl border border-slate-200">
                    {example.examinerSummary}
                  </p>
                </div>

                <div className="space-y-4">
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Key Features</h5>
                  {example.annotations.map((note, idx) => (
                    <div key={idx} className="flex gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm transition-transform hover:scale-[1.02]">
                      <div className="mt-0.5">
                         <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      </div>
                      <div>
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider mb-1 ${
                          note.category === 'Grammar' ? 'bg-amber-100 text-amber-700' :
                          note.category === 'Lexical' ? 'bg-purple-100 text-purple-700' :
                          note.category === 'Coherence' ? 'bg-blue-100 text-blue-700' :
                          'bg-rose-100 text-rose-700'
                        }`}>
                          {note.category}
                        </span>
                        <p className="text-sm text-slate-700 font-medium">{note.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExampleLibrary;
