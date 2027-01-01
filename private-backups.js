(() => {
  const panel=document.querySelector('#new-leaf [data-panel="settings"]');
  if(!panel)return;
  const keys=['fawn-bramble-checklist-v1','fawn-bramble-study-prefs-v1','fawn-bramble-flashcards'];
  const box=document.createElement('section');box.className='private-backup-box';
  box.innerHTML='<h4>Study desk backup</h4><p>Study notes, assignments and flashcards have their own backup file. Save this privately alongside your planner backup.</p><button type="button" data-study-download>Download study backup</button><label>Restore study backup <input type="file" accept="application/json,.json" data-study-upload></label><p data-study-message role="status"></p>';
  const message=box.querySelector('[data-study-message]');
  box.querySelector('[data-study-download]').onclick=()=>{try{
    const saved=Object.fromEntries(keys.map(k=>[k,JSON.parse(localStorage.getItem(k)||'null')]));
    const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify({format:'my-new-leaf-study-v1',saved},null,2)],{type:'application/json'}));link.download='my-new-leaf-study-backup.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);message.textContent='Study backup downloaded.';
  }catch(e){message.textContent='Could not download your study backup.';}};
  box.querySelector('[data-study-upload]').onchange=async e=>{const file=e.target.files[0];if(!file)return;
    try{if(file.size>5*1024*1024)throw Error('File too large.');
      const value=JSON.parse(await file.text());if(value.format!=='my-new-leaf-study-v1'||!value.saved||typeof value.saved!=='object')throw Error('Not a study backup.');
      const s=value.saved;if(s[keys[0]]!==null&&!Array.isArray(s[keys[0]]))throw Error('Invalid assignments.');
      if(s[keys[1]]!==null&&(!s[keys[1]]||typeof s[keys[1]]!=='object'||Array.isArray(s[keys[1]])))throw Error('Invalid notes.');
      if(s[keys[2]]!==null&&!Array.isArray(s[keys[2]]))throw Error('Invalid flashcards.');
      if(!confirm('Replace the study desk entries in this browser with this backup?'))return;
      const previous=keys.map(k=>localStorage.getItem(k));
      try{keys.forEach(k=>{if(s[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(s[k]));});}
      catch(err){keys.forEach((k,i)=>{try{if(previous[i]===null)localStorage.removeItem(k);else localStorage.setItem(k,previous[i]);}catch{}});throw err;}
      message.textContent='Study backup restored. Reloading…';location.reload();
    }catch(err){message.textContent=err.message||'Could not restore study backup.';}finally{e.target.value='';}};
  panel.append(box);
})();