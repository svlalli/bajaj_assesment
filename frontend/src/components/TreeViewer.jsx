import { ChevronRight, RefreshCcw } from 'lucide-react';
import { useState } from 'react';

const NestedNodes = ({ treeObj }) => {
  const keys = Object.keys(treeObj);
  if (keys.length === 0) return null;

  return (
    <div className="pl-6 border-l-2 border-slate-100 ml-3 mt-2 space-y-2">
      {keys.map((node) => (
        <div key={node} className="mt-1">
          <div className="flex items-center text-slate-700 bg-slate-50 border border-slate-100 rounded px-2 py-1 inline-block text-sm font-medium">
            <span className="text-slate-400 mr-2 border-r border-slate-200 pr-2 block">↳</span> {node}
          </div>
          <NestedNodes treeObj={treeObj[node]} />
        </div>
      ))}
    </div>
  );
};

export default function TreeViewer({ data }) {
  const [expanded, setExpanded] = useState(true);
  
  if (data.has_cycle) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 shadow-sm h-full flex flex-col justify-between">
        <div>
           <div className="text-rose-800 font-semibold mb-1 flex items-center">
             <RefreshCcw className="h-4 w-4 mr-2" /> Cycle Detected
           </div>
           <p className="text-sm text-rose-600 mb-2">Cycle component fallback root.</p>
        </div>
        <div className="mt-2 text-xl font-bold bg-white text-rose-700 border border-rose-100 px-3 py-2 rounded-lg text-center">
          {data.root}
        </div>
      </div>
    );
  }

  // Find root
  const rootNode = Object.keys(data)[0];
  const treeStructure = data[rootNode];

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 shadow-sm h-full">
      <div 
        className="flex items-center cursor-pointer mb-2 group" 
        onClick={() => setExpanded(!expanded)}
      >
        <ChevronRight className={`h-5 w-5 text-slate-400 transition-transform ${expanded ? 'rotate-90' : ''}`} />
        <span className="text-lg font-bold text-slate-800 bg-white border border-slate-200 shadow-sm px-3 py-1 rounded-lg group-hover:border-blue-300 group-hover:text-blue-600 transition-colors ml-2">
          {rootNode}
        </span>
      </div>
      
      {expanded && (
        <div className="mt-3 animate-in fade-in duration-300">
           {Object.keys(treeStructure).length > 0 ? (
             <NestedNodes treeObj={treeStructure} />
           ) : (
             <span className="text-sm text-slate-400 ml-9 italic">No children</span>
           )}
        </div>
      )}
    </div>
  );
}
