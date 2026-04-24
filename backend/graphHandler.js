function processHierarchies(dataArray) {
    const hierarchies = [];
    const invalid_entries = [];
    const duplicate_edges = [];
    
    // Summary tracking
    let total_trees = 0;
    let total_cycles = 0;
    let largest_tree_root = null;
    let max_tree_depth = 0;

    const seenStrings = new Set();
    const parentMap = {}; // child -> parent
    const adj = {};       // parent -> children
    const nodes = new Set();
    const inDegree = {};

    // 1. INPUT PROCESSING
    for (const item of dataArray) {
        if (typeof item !== 'string') {
            invalid_entries.push(item);
            continue;
        }
        
        const trimmed = item.trim();
        
        // Validate Format X->Y
        if (!/^[A-Z]->[A-Z]$/.test(trimmed)) {
            invalid_entries.push(item);
            continue;
        }

        // Self loop check
        if (trimmed[0] === trimmed[3]) {
            invalid_entries.push(item);
            continue;
        }

        // Duplicate check
        if (seenStrings.has(trimmed)) {
            duplicate_edges.push(item); // Requirement: push un-trimmed or original? We push original
            continue;
        }
        seenStrings.add(trimmed);

        const u = trimmed[0];
        const v = trimmed[3];

        // Multi-parent rule: First parent wins. Silently ignore others.
        if (parentMap[v]) {
            continue;
        }
        
        parentMap[v] = u;
        if (!adj[u]) adj[u] = [];
        adj[u].push(v);
        
        nodes.add(u);
        nodes.add(v);
    }
    
    const unvisited = new Set(nodes);
    
    // Initialize inDegree
    for (const node of nodes) {
        inDegree[node] = parentMap[node] ? 1 : 0;
    }
    
    // 2. TREE CONSTRUCTION & DEPTH CALCULATION
    function buildTree(u, currentDepth) {
        unvisited.delete(u);
        let tree = {};
        let longestPath = currentDepth;
        if (adj[u]) {
            for (const child of adj[u]) {
                const result = buildTree(child, currentDepth + 1);
                tree[child] = result.tree;
                if (result.longestPath > longestPath) {
                    longestPath = result.longestPath;
                }
            }
        }
        return { tree, longestPath };
    }

    // Process all degree 0 nodes first (these are proper roots for trees)
    const rootsQueue = Array.from(nodes).filter(n => inDegree[n] === 0);
    rootsQueue.sort(); // Lexicographical sorting
    
    for (const root of rootsQueue) {
        const { tree, longestPath } = buildTree(root, 1);
        const depth = longestPath; 
        
        hierarchies.push({
            [root]: tree
        });
        
        total_trees++;
        
        // Update largest root tracking
        if (depth > max_tree_depth) {
            max_tree_depth = depth;
            largest_tree_root = root;
        } else if (depth === max_tree_depth && max_tree_depth > 0) {
            // tie break lexicographically
            if (!largest_tree_root || root < largest_tree_root) {
                largest_tree_root = root;
            }
        }
    }
    
    // 3. CYCLE DETECTION
    // Any remaining nodes in `unvisited` belong to cycle components
    while (unvisited.size > 0) {
        const startNode = unvisited.values().next().value;
        const comp = [];
        const queue = [startNode];
        unvisited.delete(startNode);
        
        // Component discovery (Undirected BFS)
        while(queue.length > 0) {
            const curr = queue.shift();
            comp.push(curr);
            
            const neighbors = [...(adj[curr] || [])];
            if (parentMap[curr]) {
                neighbors.push(parentMap[curr]);
            }
            
            for (const neighbor of neighbors) {
                if (unvisited.has(neighbor)) {
                    unvisited.delete(neighbor);
                    queue.push(neighbor);
                }
            }
        }
        
        // Cycle component isolated.
        comp.sort();
        const cycleRoot = comp[0];
        
        // Isolate actual directed cycle loop using parentMap traversal
        let tracer = cycleRoot;
        let visitedPath = [];
        while (!visitedPath.includes(tracer)) {
            visitedPath.push(tracer);
            tracer = parentMap[tracer];
        }
        let cycleStartIndex = visitedPath.indexOf(tracer);
        let cycleArrayReversed = visitedPath.slice(cycleStartIndex);
        let cyclePath = cycleArrayReversed.reverse();
        cyclePath.push(cyclePath[0]); // close loop
        
        hierarchies.push({
            "root": cycleRoot,
            "cycle_path": cyclePath,
            "tree": {},
            "has_cycle": true
        });
        
        total_cycles++;
    }

    // Default `largest_tree_root` should be null if no trees are present
    if (total_trees === 0) {
        largest_tree_root = null;
    }
    
    return {
        hierarchies,
        invalid_entries,
        duplicate_edges,
        summary: {
            total_trees,
            total_cycles,
            largest_tree_root
        }
    };
}

module.exports = { processHierarchies };
