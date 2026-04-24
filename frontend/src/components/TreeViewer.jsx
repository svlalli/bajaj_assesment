import { ChevronRight, RefreshCcw, Folder, File, Activity, Maximize2 } from 'lucide-react';
import { useState } from 'react';

const NestedNodes = ({ treeObj }) => {
  const keys = Object.keys(treeObj);
  if (keys.length === 0) return null;

  return (
    <div className="relative pl-6 ml-3 mt-2 space-y-1 branch-line before:border-l-2 before:border-slate-200 dark:before:border-slate-700">
      {keys.map((node, index) => {
        const isLast = index === keys.length - 1;
        const hasChildren = Object.keys(treeObj[node]).length > 0;
        
        return (
          <div key={node} className="relative mt-2">
            {/* The horizontal connecting line */}
            <div className={`absolute -ml-6 w-6 border-b-2 border-slate-200 dark:border-slate-700 ${isLast ? 'h-4 top-0' : 'h-full top-4'} ${isLast ? 'rounded-bl-md' : ''}`} 
                 style={{ bottom: isLast ? 'auto' : 0 }} />
                 
            <div className="flex items-center text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 shadow-sm dark:border-slate-600 rounded-md px-3 py-1.5 inline-flex text-sm font-medium hover:border-blue-300 dark:hover:border-blue-500 transition-colors z-10 relative">
              {hasChildren ? (
                <Folder className="h-4 w-4 mr-2 text-blue-500 dark:text-blue-400" />
              ) : (
                <File className="h-4 w-4 mr-2 text-slate-400 dark:text-slate-500" />
              )}
              {node}
            </div>
            
            {hasChildren && <NestedNodes treeObj={treeObj[node]} />}
          </div>
        );
      })}
    </div>
  );
};

export default function TreeViewer({ data }) {
  const [expanded, setExpanded] = useState(true);
  
  // Cycle View
  if (data.has_cycle) {
    return (
      <div className="bg-gradient-to-br from-rose-50 to-red-50 dark:from-rose-900/10 dark:to-red-900/10 border border-rose-200 dark:border-rose-800/50 rounded-xl p-5 shadow-sm h-full flex flex-col justify-between group overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-5">
           <RefreshCcw size={80} />
        </div>
        <div className="z-10">
           <div className="text-rose-800 dark:text-rose-400 font-bold mb-1.5 flex items-center tracking-tight text-lg">
             <RefreshCcw className="h-5 w-5 mr-2 animate-spin-slow" style={{ animationDuration: '4s' }} /> 
             Cycle Detected
           </div>
           <p className="text-sm text-rose-600 dark:text-rose-500 mb-4 bg-white/50 dark:bg-black/20 p-2 rounded-lg border border-rose-100 dark:border-rose-900/30 inline-block font-medium">
             Invalid recursive loop. No standard root.
           </p>
        </div>
        
        <div className="mt-2 bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-300 border border-rose-100 dark:border-rose-800 px-4 py-4 rounded-xl text-center shadow-inner z-10">
          <p className="text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 font-bold">Execution Path</p>
          <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-lg font-bold">
            {data.cycle_path ? (
               data.cycle_path.map((node, i) => (
                 <span key={i} className="flex items-center">
                   <span className="bg-rose-100 dark:bg-rose-900/50 px-2.5 py-1 rounded-md">{node}</span>
                   {i < data.cycle_path.length - 1 && <ChevronRight className="h-4 w-4 mx-1.5 text-rose-300 dark:text-rose-600" />}
                 </span>
               ))
            ) : (
               <span>{data.root} (Fallback Root)</span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Standard Tree View
  const rootNode = Object.keys(data)[0];
  const treeStructure = data[rootNode];
  const hasChildren = Object.keys(treeStructure).length > 0;

  return (
    <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-sm h-full flex flex-col transition-colors">
      <div 
        className="flex items-center cursor-pointer mb-3 group/header select-none" 
        onClick={() => setExpanded(!expanded)}
      >
        <button className="p-1 rounded bg-white dark:bg-slate-700 shadow-sm border border-slate-200 dark:border-slate-600 mr-3 group-hover/header:bg-slate-100 dark:group-hover/header:bg-slate-600 transition-colors">
          <ChevronRight className={`h-4 w-4 text-slate-500 dark:text-slate-300 transition-transform duration-300 ${expanded ? 'rotate-90' : ''}`} />
        </button>
        
        <div className="flex items-center text-lg font-bold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-200 shadow-sm dark:border-slate-600 px-4 py-2 rounded-lg group-hover/header:border-blue-400 dark:group-hover/header:border-blue-500 transition-colors">
          <Folder className="h-5 w-5 mr-2.5 text-indigo-500 dark:text-indigo-400" fill="currentColor" fillOpacity={0.2} />
          {rootNode}
        </div>
        
        <div className="ml-auto opacity-0 group-hover/header:opacity-100 transition-opacity">
           <Maximize2 className="h-4 w-4 text-slate-400" />
        </div>
      </div>
      
      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${expanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
         {hasChildren ? (
           <NestedNodes treeObj={treeStructure} />
         ) : (
           <div className="ml-10 mt-2 flex items-center text-slate-400 dark:text-slate-500 text-sm italic py-2">
             <Activity className="h-4 w-4 mr-2 opacity-50" />
             No descending branches
           </div>
         )}
      </div>
    </div>
  );
}
