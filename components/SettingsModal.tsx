
import React, { useState, useEffect } from 'react';
import { X, Key, Check, ExternalLink, Cpu, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AIProvider } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PROVIDER_INFO: Record<AIProvider, { name: string; link: string; desc: string }> = {
  [AIProvider.GEMINI]: { name: 'Google Gemini', link: 'https://aistudio.google.com/app/apikey', desc: 'Recommended. Fast, multimodal, and highly accurate.' },
  [AIProvider.OPENAI]: { name: 'OpenAI (GPT-4o)', link: 'https://platform.openai.com/api-keys', desc: 'The industry standard. Requires paid credits.' },
  [AIProvider.DEEPSEEK]: { name: 'DeepSeek', link: 'https://platform.deepseek.com/', desc: 'Very capable & cost-effective. Text focused.' },
  [AIProvider.GROK]: { name: 'Grok (xAI)', link: 'https://console.x.ai/', desc: 'Grok Beta models.' },
  [AIProvider.KIMI]: { name: 'Kimi (Moonshot)', link: 'https://platform.moonshot.cn/', desc: 'Strong Chinese/English bilingual performance.' },
  [AIProvider.QWEN]: { name: 'Qwen (Alibaba)', link: 'https://dashscope.aliyun.com/', desc: 'Qwen-Plus model.' },
  [AIProvider.GLM]: { name: 'Zhipu GLM', link: 'https://open.bigmodel.cn/', desc: 'GLM-4 model.' },
};

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { user, updateApiKey, updateSelectedProvider } = useAuth();
  
  const [activeTab, setActiveTab] = useState<AIProvider>(AIProvider.GEMINI);
  const [tempKey, setTempKey] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && user) {
      setActiveTab(user.selectedProvider || AIProvider.GEMINI);
    }
  }, [isOpen, user]);

  // When switching tabs, load the key for that provider
  useEffect(() => {
    if (user) {
      setTempKey(user.apiKeys[activeTab] || '');
      setStatusMsg(null);
    }
  }, [activeTab, user]);

  if (!isOpen || !user) return null;

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    updateApiKey(activeTab, tempKey);
    setStatusMsg('Key saved!');
    setTimeout(() => setStatusMsg(null), 2000);
  };

  const handleSetAsActive = () => {
    updateSelectedProvider(activeTab);
    setStatusMsg('Active provider updated!');
    setTimeout(() => setStatusMsg(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
        
        {/* Sidebar */}
        <div className="w-full md:w-64 bg-slate-50 border-r border-slate-200 p-4 overflow-y-auto">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 px-2">AI Providers</h3>
          <div className="space-y-1">
            {(Object.keys(PROVIDER_INFO) as AIProvider[]).map((provider) => (
              <button
                key={provider}
                onClick={() => setActiveTab(provider)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === provider 
                    ? 'bg-white text-indigo-600 shadow-sm border border-slate-200' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${user.apiKeys[provider] ? 'bg-green-400' : 'bg-slate-300'}`} />
                {PROVIDER_INFO[provider].name}
                {user.selectedProvider === provider && (
                   <Check className="w-4 h-4 ml-auto text-indigo-600" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Cpu className="w-6 h-6 text-indigo-600" />
                {PROVIDER_INFO[activeTab].name}
              </h2>
              <p className="text-sm text-slate-500 mt-1">{PROVIDER_INFO[activeTab].desc}</p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Activation Status */}
            <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${user.selectedProvider === activeTab ? 'bg-green-500' : 'bg-slate-300'}`} />
                <span className="text-sm font-semibold text-slate-700">
                  {user.selectedProvider === activeTab ? 'Currently Active' : 'Not Active'}
                </span>
              </div>
              {user.selectedProvider !== activeTab && (
                <button
                  onClick={handleSetAsActive}
                  className="text-sm bg-white border border-slate-300 text-slate-700 px-3 py-1.5 rounded-lg hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-all font-medium"
                >
                  Set as Active
                </button>
              )}
            </div>

            {/* API Key Input */}
            <form onSubmit={handleSaveKey} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  API Key
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    value={tempKey}
                    onChange={(e) => setTempKey(e.target.value)}
                    placeholder={`sk-... or key for ${PROVIDER_INFO[activeTab].name}`}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none font-mono text-sm transition-all"
                    autoComplete="off"
                  />
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex items-start gap-3">
                <ExternalLink className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-blue-800">
                  <p className="font-bold mb-1">Need a key?</p>
                  <p>
                    Get your API key from the official dashboard: 
                    <a 
                      href={PROVIDER_INFO[activeTab].link} 
                      target="_blank" 
                      rel="noreferrer"
                      className="underline ml-1 hover:text-blue-600"
                    >
                      {PROVIDER_INFO[activeTab].link}
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                 {statusMsg ? (
                   <span className="text-green-600 text-sm font-bold flex items-center gap-1 animate-fade-in">
                     <Check className="w-4 h-4" /> {statusMsg}
                   </span>
                 ) : (
                   <span></span>
                 )}
                 <button
                   type="submit"
                   className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-indigo-200"
                 >
                   <Save className="w-4 h-4" /> Save Key
                 </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SettingsModal;
