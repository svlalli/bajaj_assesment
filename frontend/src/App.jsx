import { useState, useEffect } from 'react';
import axios from 'axios';
import { Network, AlertCircle, RefreshCw, FolderTree, Info, Moon, Sun, Trash2, Copy, Download, CheckCircle2 } from 'lucide-react';
import TreeViewer from './components/TreeViewer';

function App() {
  const [inputData, setInputData] = useState('A->B, B->C, C->D\nX->Y, Y->Z, Z->X\nP->Q');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [copied, setCopied] = useState(false);

  // Toggle Dark Mode globally
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputData.trim()) {
      setError("Input cannot be empty. Please enter node edges.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    const dataArray = inputData.split(/[\n,]+/).map(i => i.trim()).filter(i => i);

    try {
      const response = await axios.post('http://localhost:3000/bfhl', {
        data: dataArray
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to process. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setInputData('');
    setResult(null);
    setError(null);
  };

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadJSON = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hierarchy-result.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 bg-slate-50 dark:bg-slate-900 transition-colors duration-300 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex items-center justify-between pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-600 rounded-lg text-white shadow-lg shadow-blue-500/30">
              <Network size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-300 bg-clip-text text-transparent tracking-tight">Hierarchy Processor</h1>
              <p className="text-slate-500 dark:text-slate-400 font-medium">SRM Full Stack Engineering Challenge</p>
            </div>
          </div>
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            title="Toggle Dark Mode"
          >
            {darkMode ? <Sun size={24} /> : <Moon size={24} />}
          </button>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          
          {/* Left Column - Input Panel */}
          <div className="xl:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200 dark:border-slate-700 hover:shadow-2xl hover:shadow-slate-200/50 dark:hover:border-slate-600 transition-all">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold flex items-center text-slate-800 dark:text-slate-100">
                  <FolderTree className="mr-2 h-5 w-5 text-blue-500" />
                  Input Data
                </h2>
                <button 
                  onClick={handleClear}
                  className="text-xs flex items-center text-slate-400 hover:text-rose-500 transition-colors"
                >
                  <Trash2 size={14} className="mr-1" /> Clear
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
                    Node relationships <br/><span className="text-xs opacity-70">(Comma or newline separated)</span>
                  </label>
                  <textarea
                    className="w-full h-64 p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none shadow-inner text-slate-700 dark:text-slate-300 font-mono text-sm leading-relaxed"
                    value={inputData}
                    onChange={(e) => setInputData(e.target.value)}
                    placeholder={'A->B\nB->C\nC->D'}
                    spellCheck="false"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/40"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="animate-spin h-5 w-5 mr-no2 text-white mr-2" /> 
                      Processing...
                    </>
                  ) : (
                    'Process Hierarchies'
                  )}
                </button>
              </form>
            </div>

            {/* API Identity Summary - if Result exists */}
            {result && (
              <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/40 dark:to-blue-900/40 p-6 rounded-2xl border border-blue-100 dark:border-indigo-800 shadow-sm text-sm transition-all duration-300 animate-in fade-in zoom-in-95">
                <h3 className="font-semibold text-indigo-900 dark:text-indigo-300 mb-3 flex items-center"><Info className="h-4 w-4 mr-2" />Identity Headers</h3>
                <div className="space-y-2 text-indigo-800 dark:text-indigo-200">
                  <p><span className="font-semibold mr-2 opacity-80">User:</span> {result.user_id}</p>
                  <p><span className="font-semibold mr-2 opacity-80">Email:</span> {result.email_id}</p>
                  <p><span className="font-semibold mr-2 opacity-80">Roll No:</span> {result.college_roll_number}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Results Panel */}
          <div className="xl:col-span-2 space-y-6">
            
            {error && (
              <div className="bg-red-50 dark:bg-rose-900/20 border-l-4 border-red-500 p-5 rounded-xl shadow-sm text-red-700 dark:text-rose-400 flex items-start animate-in slide-in-from-top-2">
                <AlertCircle className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-1">Processing Error</h3>
                  <p className="text-sm">{error}</p>
                </div>
              </div>
            )}

            {!result && !error && (
              <div className="h-full min-h-[400px] flex items-center justify-center bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 border-dashed text-slate-400 dark:text-slate-500 p-8 text-center flex-col transition-colors">
                {loading ? (
                    <RefreshCw className="h-16 w-16 mb-4 text-blue-400 animate-spin" />
                ) : (
                    <Network className="h-16 w-16 mb-4 opacity-50" />
                )}
                <p className="text-lg font-medium">{loading ? 'Analyzing Neural Edges...' : 'Awaiting Input Data...'}</p>
                <p className="text-sm mt-2 max-w-sm">Enter node edges on the left to visualize robust folder trees, discover explicit network cycles, and observe isolation patterns.</p>
              </div>
            )}

            {result && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                {/* Utility Actions */}
                <div className="flex justify-end space-x-2">
                   <button onClick={copyToClipboard} className="flex items-center text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition">
                     {copied ? <CheckCircle2 size={14} className="mr-1.5 text-emerald-500" /> : <Copy size={14} className="mr-1.5" />}
                     {copied ? 'Copied' : 'Copy JSON'}
                   </button>
                   <button onClick={downloadJSON} className="flex items-center text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition">
                     <Download size={14} className="mr-1.5" /> Download JSON
                   </button>
                </div>

                {/* Summary Widgets */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center text-center shadow-lg shadow-slate-200/50 dark:shadow-none hover:-translate-y-1 transition-transform cursor-default">
                    <div className="text-sm text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider mb-2">Total Trees</div>
                    <div className="text-4xl font-black text-slate-800 dark:text-white drop-shadow-sm">{result.summary.total_trees}</div>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center text-center shadow-lg shadow-slate-200/50 dark:shadow-none hover:-translate-y-1 transition-transform cursor-default">
                    <div className="text-sm text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider mb-2">Total Cycles</div>
                    <div className="text-4xl font-black text-rose-600 dark:text-rose-500 drop-shadow-sm">{result.summary.total_cycles}</div>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900 border-b-4 border-b-emerald-400 dark:border-b-emerald-600 flex flex-col items-center justify-center text-center shadow-lg shadow-emerald-100 dark:shadow-none hover:-translate-y-1 transition-transform cursor-default relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 opacity-10"><FolderTree size={64} /></div>
                    <div className="text-sm text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider mb-2 z-10">Largest Root</div>
                    <div className="text-4xl font-black text-emerald-600 dark:text-emerald-400 drop-shadow-sm z-10 flex items-center">
                       {result.summary.largest_tree_root || '-'}
                    </div>
                  </div>
                </div>

                {/* Main Content Area */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-xl shadow-slate-200/30 dark:shadow-none transition-colors">
                  <div className="p-6">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6 pb-3 border-b border-slate-100 dark:border-slate-700 flex items-center">
                       <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-3 animate-pulse"></span>
                       Valid Hierarchies 
                       <span className="ml-3 px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs rounded-full">{result.hierarchies.length} nodes</span>
                    </h2>
                    
                    {result.hierarchies.length === 0 ? (
                      <div className="text-center py-10">
                        <FolderTree className="h-10 w-10 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                        <p className="text-slate-500 dark:text-slate-400 font-medium">No valid hierarchies generated.</p>
                      </div>
                    ) : (
                      <div className="space-y-4 grid grid-cols-1 lg:grid-cols-2 gap-5 place-items-start">
                        {result.hierarchies.map((h, i) => (
                           <div className="w-full relative group" key={i}>
                              <TreeViewer data={h} />
                           </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Rejected/Errors View */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Invalid Entries */}
                  <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg shadow-slate-200/40 dark:shadow-none hover:border-rose-200 dark:hover:border-rose-900 transition-colors">
                     <h2 className="text-md font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center text-rose-600 dark:text-rose-500 tracking-tight">
                        <AlertCircle className="mr-2 h-4 w-4" />
                        Invalid Entries
                        <span className="ml-auto px-2 py-0.5 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 text-xs rounded-full">{result.invalid_entries.length} items</span>
                     </h2>
                     <div className="bg-red-50/50 dark:bg-black/20 rounded-xl p-4 h-48 overflow-y-auto border border-rose-100 dark:border-rose-900/30 custom-scrollbar">
                       {result.invalid_entries.length === 0 ? (
                         <div className="h-full flex flex-col items-center justify-center opacity-50">
                            <CheckCircle2 className="h-6 w-6 text-slate-400 mb-2" />
                            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">All clear! No invalid formats.</p>
                         </div>
                       ) : (
                         <div className="flex flex-wrap gap-2">
                           {result.invalid_entries.map((item, i) => (
                             <span key={i} className="inline-flex px-2 py-1 bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-800/50 rounded-md text-sm font-mono text-rose-700 dark:text-rose-300 shadow-sm">{item || '<empty>'}</span>
                           ))}
                         </div>
                       )}
                     </div>
                  </div>

                  {/* Duplicate Edges */}
                  <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg shadow-slate-200/40 dark:shadow-none hover:border-amber-200 dark:hover:border-amber-900 transition-colors">
                     <h2 className="text-md font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center text-amber-600 dark:text-amber-500 tracking-tight">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Duplicate Edges
                        <span className="ml-auto px-2 py-0.5 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 text-xs rounded-full">{result.duplicate_edges.length} items</span>
                     </h2>
                     <div className="bg-amber-50/40 dark:bg-black/20 rounded-xl p-4 h-48 overflow-y-auto border border-amber-100 dark:border-amber-900/30 custom-scrollbar">
                       {result.duplicate_edges.length === 0 ? (
                         <div className="h-full flex flex-col items-center justify-center opacity-50">
                            <CheckCircle2 className="h-6 w-6 text-slate-400 mb-2" />
                            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">No identical edges found.</p>
                         </div>
                       ) : (
                         <div className="flex flex-wrap gap-2">
                           {result.duplicate_edges.map((item, i) => (
                             <span key={i} className="inline-flex px-2 py-1 bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800/50 rounded-md text-sm font-mono text-amber-700 dark:text-amber-300 shadow-sm">{item}</span>
                           ))}
                         </div>
                       )}
                     </div>
                  </div>
                </div>
                
              </div>
            )}

            {/* Footer Tag */}
            <div className="text-center text-xs text-slate-400 pt-8 pb-4">
              <p>SRM Assessment Web Portal. Developed systematically.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
