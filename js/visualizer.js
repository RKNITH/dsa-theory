/* visualizer.js — Canvas and SVG visualizations for DSA concepts */

window.Visualizer = (function(){

  /* ── Hero canvas animated graph ── */
  function initHeroCanvas(){
    const canvas = document.getElementById('heroCanvas');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    const nodes = [];
    const edges = [];
    const NODE_COUNT = 14;

    // Create nodes
    for(let i=0; i<NODE_COUNT; i++){
      nodes.push({
        x: 60 + Math.random()*(W-120),
        y: 60 + Math.random()*(H-120),
        vx: (Math.random()-0.5)*0.8,
        vy: (Math.random()-0.5)*0.8,
        r: 6 + Math.random()*8,
        color: ['#00e5ff','#7c5cfc','#ff6b6b','#00ff9d','#ffd166'][Math.floor(Math.random()*5)],
        label: String.fromCharCode(65+i)
      });
    }
    // Create edges
    for(let i=0; i<NODE_COUNT; i++){
      const targets = Math.floor(1+Math.random()*2);
      for(let t=0; t<targets; t++){
        const j = Math.floor(Math.random()*NODE_COUNT);
        if(j!==i) edges.push([i,j]);
      }
    }

    let frame=0;
    function draw(){
      ctx.clearRect(0,0,W,H);

      // Draw edges
      edges.forEach(([a,b])=>{
        const na=nodes[a], nb=nodes[b];
        ctx.beginPath();
        ctx.moveTo(na.x, na.y);
        ctx.lineTo(nb.x, nb.y);
        ctx.strokeStyle = 'rgba(0,229,255,0.12)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Draw nodes
      nodes.forEach((n,i)=>{
        // Glow
        const grd = ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,n.r*2.5);
        grd.addColorStop(0, n.color+'44');
        grd.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(n.x,n.y,n.r*2.5,0,Math.PI*2);
        ctx.fillStyle = grd;
        ctx.fill();

        // Node circle
        ctx.beginPath();
        ctx.arc(n.x,n.y,n.r,0,Math.PI*2);
        ctx.fillStyle = n.color+'22';
        ctx.fill();
        ctx.strokeStyle = n.color+'88';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Label
        ctx.fillStyle = n.color+'cc';
        ctx.font = `bold ${Math.max(9, n.r-1)}px JetBrains Mono, monospace`;
        ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(n.label, n.x, n.y);

        // Move
        n.x += n.vx; n.y += n.vy;
        if(n.x<n.r||n.x>W-n.r) n.vx*=-1;
        if(n.y<n.r||n.y>H-n.r) n.vy*=-1;
      });

      frame++;
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ── Array visualizer ── */
  function renderArrayViz(container, arr){
    const colors = ['#00e5ff','#7c5cfc','#ff6b6b','#00ff9d','#ffd166'];
    let html = `<svg class="viz-svg" viewBox="0 0 ${arr.length*64+20} 90" xmlns="http://www.w3.org/2000/svg">`;
    arr.forEach((v,i)=>{
      const x = 10+i*64;
      const col = colors[i%colors.length];
      html += `<rect x="${x}" y="20" width="54" height="50" rx="8" fill="${col}22" stroke="${col}" stroke-width="1.5"/>
        <text x="${x+27}" y="50" font-family="JetBrains Mono" font-size="16" fill="${col}" text-anchor="middle" dominant-baseline="middle" font-weight="700">${v}</text>
        <text x="${x+27}" y="82" font-family="JetBrains Mono" font-size="10" fill="#5a637a" text-anchor="middle">[${i}]</text>`;
    });
    html += '</svg>';
    container.innerHTML = html;
  }

  /* ── Linked list visualizer ── */
  function renderLinkedListViz(container, values){
    const W = values.length*120+30;
    let html = `<svg class="viz-svg" viewBox="0 0 ${W} 80" xmlns="http://www.w3.org/2000/svg">`;
    values.forEach((v,i)=>{
      const x = 15+i*120;
      html += `
        <rect x="${x}" y="20" width="70" height="40" rx="8" fill="#7c5cfc22" stroke="#7c5cfc" stroke-width="1.5"/>
        <text x="${x+22}" y="44" font-family="JetBrains Mono" font-size="15" fill="#7c5cfc" text-anchor="middle" font-weight="700">${v}</text>
        <rect x="${x+45}" y="20" width="25" height="40" rx="0 8 8 0" fill="#7c5cfc11" stroke="#7c5cfc" stroke-width="1" stroke-dasharray="3,2"/>
        <text x="${x+57}" y="44" font-family="JetBrains Mono" font-size="9" fill="#5a637a" text-anchor="middle">next</text>`;
      if(i<values.length-1){
        const ax=x+70, ay=40;
        html += `<line x1="${ax}" y1="${ay}" x2="${ax+50}" y2="${ay}" stroke="#00e5ff55" stroke-width="1.5" marker-end="url(#arr)"/>`;
      } else {
        html += `<text x="${x+83}" y="44" font-family="JetBrains Mono" font-size="10" fill="#5a637a" text-anchor="start">null</text>`;
      }
    });
    html += `<defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
      <path d="M0,0 L0,6 L8,3 z" fill="#00e5ff55"/></marker></defs></svg>`;
    container.innerHTML = html;
  }

  /* ── Binary tree visualizer ── */
  function renderTreeViz(container, values){
    // Build BST
    function buildBST(vals){
      let root=null;
      function ins(n,v){
        if(!n) return {v,l:null,r:null};
        if(v<n.v) n.l=ins(n.l,v);
        else if(v>n.v) n.r=ins(n.r,v);
        return n;
      }
      vals.forEach(v=>{ root=ins(root,v); });
      return root;
    }
    function assignPos(node, depth, lo, hi){
      if(!node) return;
      node.x = (lo+hi)/2; node.y = depth*70+40;
      assignPos(node.l, depth+1, lo, (lo+hi)/2);
      assignPos(node.r, depth+1, (lo+hi)/2, hi);
    }
    function collectNodes(node, ns, es){
      if(!node) return;
      ns.push(node);
      if(node.l){ es.push([node, node.l]); collectNodes(node.l, ns, es); }
      if(node.r){ es.push([node, node.r]); collectNodes(node.r, ns, es); }
    }
    const root = buildBST(values);
    assignPos(root, 0, 0, 480);
    const ns=[], es=[];
    collectNodes(root, ns, es);

    let svg = `<svg class="viz-svg" viewBox="0 0 480 280" xmlns="http://www.w3.org/2000/svg">`;
    es.forEach(([a,b])=>{
      svg += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#00e5ff33" stroke-width="1.5"/>`;
    });
    ns.forEach(n=>{
      svg += `<circle cx="${n.x}" cy="${n.y}" r="20" fill="#00e5ff15" stroke="#00e5ff" stroke-width="1.5"/>
        <text x="${n.x}" y="${n.y+5}" font-family="JetBrains Mono" font-size="13" fill="#00e5ff" text-anchor="middle" font-weight="700">${n.v}</text>`;
    });
    svg += '</svg>';
    container.innerHTML = svg;
  }

  /* ── Sort bars visualizer ── */
  function renderSortViz(container, arr, highlight=[]){
    const maxV = Math.max(...arr);
    const W = arr.length*50+20, H=180;
    let svg = `<svg class="viz-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
    arr.forEach((v,i)=>{
      const bh = Math.round((v/maxV)*(H-50));
      const x = 10+i*50, y = H-bh-20;
      const col = highlight.includes(i) ? '#ff6b6b' : '#7c5cfc';
      svg += `<rect x="${x}" y="${y}" width="40" height="${bh}" rx="4" fill="${col}44" stroke="${col}" stroke-width="1.5"/>
        <text x="${x+20}" y="${H-5}" font-family="JetBrains Mono" font-size="11" fill="#8f9ab5" text-anchor="middle">${v}</text>`;
    });
    svg += '</svg>';
    container.innerHTML = svg;
  }

  /* ── Graph visualizer ── */
  function renderGraphViz(container, nodes, edges){
    const W=400, H=300;
    const colors = ['#00e5ff','#7c5cfc','#ff6b6b','#00ff9d','#ffd166'];
    let svg = `<svg class="viz-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;

    // Draw edges
    edges.forEach(([a,b,w])=>{
      const na=nodes[a], nb=nodes[b];
      svg += `<line x1="${na.x}" y1="${na.y}" x2="${nb.x}" y2="${nb.y}" stroke="#00e5ff44" stroke-width="2"/>`;
      if(w!==undefined){
        const mx=(na.x+nb.x)/2, my=(na.y+nb.y)/2;
        svg += `<text x="${mx}" y="${my-6}" font-family="JetBrains Mono" font-size="10" fill="#ffd166" text-anchor="middle">${w}</text>`;
      }
    });

    // Draw nodes
    nodes.forEach((n,i)=>{
      const col = colors[i%colors.length];
      svg += `<circle cx="${n.x}" cy="${n.y}" r="22" fill="${col}22" stroke="${col}" stroke-width="2"/>
        <text x="${n.x}" y="${n.y+5}" font-family="JetBrains Mono" font-size="13" fill="${col}" text-anchor="middle" font-weight="700">${n.label||i}</text>`;
    });

    svg += '</svg>';
    container.innerHTML = svg;
  }

  /* ── Attach viz to a topic container ── */
  function attachViz(topicTitle, containerId){
    const container = document.getElementById(containerId);
    if(!container) return;

    const t = topicTitle.toLowerCase();

    if(t.includes('array') || t.includes('prefix sum') || t.includes('suffix')){
      const arr = [3,7,1,9,4,6,2,8,5];
      renderArrayViz(container, arr);
      const ctrl = document.createElement('div');
      ctrl.className='viz-controls';
      ctrl.innerHTML=`<button class="viz-btn active" onclick="Visualizer.showArray(this)">Show Array</button>
        <button class="viz-btn" onclick="Visualizer.showPrefixSum(this)">Show Prefix Sum</button>`;
      container.parentElement.appendChild(ctrl);
    } else if(t.includes('linked')){
      renderLinkedListViz(container, [10,20,30,40,50]);
    } else if(t.includes('binary search tree') || t.includes('bst')){
      renderTreeViz(container, [8,4,12,2,6,10,14,1,3,5,7]);
    } else if(t.includes('sort')){
      renderSortViz(container, [38,27,43,3,9,82,10]);
    } else if(t.includes('bfs') || t.includes('dfs') || t.includes('graph') || t.includes('dijkstra')){
      renderGraphViz(container, [
        {x:200,y:50,label:'A'},{x:100,y:150,label:'B'},{x:300,y:150,label:'C'},
        {x:50,y:250,label:'D'},{x:200,y:250,label:'E'},{x:350,y:250,label:'F'}
      ],[
        [0,1,4],[0,2,3],[1,3,2],[1,4,5],[2,4,1],[2,5,6],[3,4,3],[4,5,2]
      ]);
    } else if(t.includes('heap') || t.includes('priority')){
      renderTreeViz(container, [1,3,5,7,9,2,4,6,8]);
    } else if(t.includes('hash')){
      container.innerHTML = `<svg class="viz-svg" viewBox="0 0 460 200" xmlns="http://www.w3.org/2000/svg">
        ${[0,1,2,3,4,5,6].map((i)=>{
          const y=20+i*25;
          const fill = i===2||i===5 ? '#00e5ff' : '#7c5cfc';
          const val = ['—','key1→val1','key2→val2 → key5→val5','—','key3→val3','key4→val4','—'][i];
          return `<rect x="10" y="${y}" width="60" height="18" rx="3" fill="${fill}22" stroke="${fill}" stroke-width="1"/>
            <text x="40" y="${y+12}" font-family="JetBrains Mono" font-size="9" fill="${fill}" text-anchor="middle">[${i}]</text>
            <text x="80" y="${y+12}" font-family="JetBrains Mono" font-size="9" fill="#8f9ab5">${val}</text>`;
        }).join('')}
        <text x="230" y="15" font-family="Syne" font-size="11" fill="#5a637a" font-weight="700">Hash Table (Chaining)</text>
      </svg>`;
    } else {
      // Generic: show Big O growth graph
      const pts = {
        'O(1)':    [50,50,50,50,50,50,50,50],
        'O(log n)':[5,8,11,13,15,17,18,19],
        'O(n)':    [5,14,23,32,41,50,59,68],
        'O(n²)':   [0,2,8,18,32,50,72,98]
      };
      const colors2 = { 'O(1)':'#00ff9d','O(log n)':'#00e5ff','O(n)':'#ffd166','O(n²)':'#ff6b6b' };
      const W2=420, H2=160;
      let svg = `<svg class="viz-svg" viewBox="0 0 ${W2} ${H2}" xmlns="http://www.w3.org/2000/svg">
        <text x="5" y="12" font-family="Syne" font-size="10" fill="#5a637a" font-weight="700">Big O Growth Rates</text>`;
      Object.entries(pts).forEach(([label, ys])=>{
        const col = colors2[label];
        let d = ys.map((y,i)=>`${i===0?'M':'L'}${30+i*50} ${H2-10-y}`).join(' ');
        svg += `<path d="${d}" stroke="${col}" stroke-width="2" fill="none" opacity="0.8"/>
          <text x="${30+7*50+5}" y="${H2-10-ys[7]}" font-family="JetBrains Mono" font-size="9" fill="${col}">${label}</text>`;
      });
      svg += '</svg>';
      container.innerHTML = svg;
    }
  }

  function showArray(btn){
    const wrap = btn.closest('.viz-wrap');
    const cont = wrap.querySelector('[id^="vizContainer"]');
    renderArrayViz(cont, [3,7,1,9,4,6,2,8,5]);
    wrap.querySelectorAll('.viz-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
  }

  function showPrefixSum(btn){
    const wrap = btn.closest('.viz-wrap');
    const cont = wrap.querySelector('[id^="vizContainer"]');
    const arr = [3,7,1,9,4,6,2,8,5];
    let psum=0, prefix=arr.map(v=>{ psum+=v; return psum; });
    renderArrayViz(cont, prefix);
    wrap.querySelectorAll('.viz-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
  }

  return { initHeroCanvas, attachViz, renderArrayViz, renderLinkedListViz,
           renderTreeViz, renderSortViz, renderGraphViz, showArray, showPrefixSum };
})();
