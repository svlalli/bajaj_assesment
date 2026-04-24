import { useState } from 'react';
import axios from 'axios';
import { Network, AlertCircle, RefreshCw, FolderTree, Info } from 'lucide-react';
import TreeViewer from './components/TreeViewer';

function App() {
  const [inputData, setInputData] = useState('A->B, A->C, B->D, C->E, E->F, X->Y, Y->Z, Z->X, P->Q, Q->R, G->H, G->H, G->I, hello, 1->2, A->');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    // Split by comma or newline
    const dataArray = inputData.split(/[\n,]+/).map(i => i.trim()).filter(i => i);

    try {
      const response = await axios.post('http://localhost:3000/bfhl', {
        data: dataArray
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An error occurred while calling the API.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex items-center space-x-3 pb-6 border-b border-slate-200">
          <div className="p-3 bg-blue-600 rounded-lg text-white">
            <Network size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">Hierarchy Processor</h1>
            <p className="text-slate-500 font-medium">SRM Full Stack Engineering Challenge</p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Input Panel */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-xl font-semibold mb-4 flex items-center text-slate-800">
                <FolderTree className="mr-2 h-5 w-5 text-blue-500" />
                Input Data
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">
                    Node relationships (Comma or newline separated)
                  </label>
                  <textarea
                    className="w-full h-64 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none shadow-inner text-slate-700 font-mono text-sm leading-relaxed"
                    value={inputData}
                    onChange={(e) => setInputData(e.target.value)}
                    placeholder={'A->B\nA->C\nB->D'}
                    spellCheck="false"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors flex items-center justify-center disabled:opacity-70 shadow-md hover:shadow-lg disabled:shadow-none"
                >
                  {loading ? (
                    <RefreshCw className="animate-spin h-5 w-5 mr-no2 text-white" />
                  ) : (
                    'Process Hierarchies'
                  )}
                </button>
              </form>
            </div>

            {/* API Identity Summary - if Result exists */}
            {result && (
              <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-2xl border border-blue-100 shadow-sm text-sm">
                <h3 className="font-semibold text-indigo-900 mb-3 flex items-center"><Info className="h-4 w-4 mr-2" />Identity Headers</h3>
                <div className="space-y-2 text-indigo-800">
                  <p><span className="font-medium mr-2">User:</span> {result.user_id}</p>
                  <p><span className="font-medium mr-2">Email:</span> {result.email_id}</p>
                  <p><span className="font-medium mr-2">Roll No:</span> {result.college_roll_number}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Results Panel */}
          <div className="lg:col-span-2 space-y-6">
            
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-5 rounded-xl shadow-sm text-red-700 flex items-start">
                <AlertCircle className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-1">Processing Error</h3>
                  <p className="text-sm">{error}</p>
                </div>
              </div>
            )}

            {!result && !error && (
              <div className="h-full min-h-[400px] flex items-center justify-center bg-white rounded-2xl border border-slate-200 border-dashed text-slate-400 p-8 text-center flex-col shadow-sm">
                <Network className="h-16 w-16 mb-4 text-slate-200" />
                <p className="text-lg font-medium text-slate-500">Awaiting Input Data...</p>
                <p className="text-sm mt-2 max-w-sm">Enter node edges on the left to visualize trees, discover cycles, and observe data constraints.</p>
              </div>
            )}

            {result && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                {/* Summary Widgets */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center text-center">
                    <div className="text-sm text-slate-500 font-medium mb-1">Total Trees</div>
                    <div className="text-3xl font-bold text-slate-800">{result.summary.total_trees}</div>
                  </div>
                  <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center text-center">
                    <div className="text-sm text-slate-500 font-medium mb-1">Total Cycles</div>
                    <div className="text-3xl font-bold text-rose-600">{result.summary.total_cycles}</div>
                  </div>
                  <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center text-center">
                    <div className="text-sm text-slate-500 font-medium mb-1">Largest Root</div>
                    <div className="text-3xl font-bold text-emerald-600">{result.summary.largest_tree_root || '-'}</div>
                  </div>
                </div>

                {/* Main Content Area */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  
                  {/* Valid Trees */}
                  <div className="p-6">
                    <h2 className="text-lg font-semibold text-slate-800 mb-4 pb-2 border-b border-slate-100 flex items-center">
                       <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span>
                       Valid Hierarchies ({result.hierarchies.length})
                    </h2>
                    
                    {result.hierarchies.length === 0 ? (
                      <p className="text-slate-500 italic text-sm">No valid hierarchies generated.</p>
                    ) : (
                      <div className="space-y-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {result.hierarchies.map((h, i) => (
                           <TreeViewer key={i} data={h} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Rejected/Errors View */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Invalid Entries */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                     <h2 className="text-md font-semibold text-slate-800 mb-3 flex items-center text-rose-600">
                        <AlertCircle className="mr-2 h-4 w-4" />
                        Invalid Entries ({result.invalid_entries.length})
                     </h2>
                     <div className="bg-rose-50/50 rounded-xl p-3 h-40 overflow-y-auto border border-rose-100">
                       {result.invalid_entries.length === 0 ? (
                         <p className="text-slate-400 italic text-sm text-center mt-12">No invalid entries detected.</p>
                       ) : (
                         <div className="flex flex-wrap gap-2">
                           {result.invalid_entries.map((item, i) => (
                             <span key={i} className="inline-flex px-2 py-1 bg-white border border-rose-200 rounded text-xs font-mono text-rose-700 shadow-sm">{item || '""'}</span>
                           ))}
                         </div>
                       )}
                     </div>
                  </div>

                  {/* Duplicate Edges */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                     <h2 className="text-md font-semibold text-slate-800 mb-3 flex items-center text-amber-600">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Duplicate Edges ({result.duplicate_edges.length})
                     </h2>
                     <div className="bg-amber-50/50 rounded-xl p-3 h-40 overflow-y-auto border border-amber-100">
                       {result.duplicate_edges.length === 0 ? (
                         <p className="text-slate-400 italic text-sm text-center mt-12">No duplicate edges found.</p>
                       ) : (
                         <div className="flex flex-wrap gap-2">
                           {result.duplicate_edges.map((item, i) => (
                             <span key={i} className="inline-flex px-2 py-1 bg-white border border-amber-200 rounded text-xs font-mono text-amber-700 shadow-sm">{item}</span>
                           ))}
                         </div>
                       )}
                     </div>
                  </div>
                </div>
                
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
