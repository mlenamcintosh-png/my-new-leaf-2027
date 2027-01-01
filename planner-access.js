import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.89.0';
const client=createClient('https://gjsoaxehzgbapsxozium.supabase.co','sb_publishable_RFOLNch3AZ5s_Ft2W9fl6w_1Ftn1ady',{auth:{flowType:'pkce',storageKey:'fawn-my-space-auth'}});
const ownerHash='bd78fef381932283712ef13c9c90e4a14d148919e0b69efa2212946136cab95b';
const pinHash='53afbd44c8d0fccc720062cb3db3165d9dc9e38b545e3edbea5f4de67667a5c2';
const id=name=>document.getElementById(name);
const sha=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),n=>n.toString(16).padStart(2,'0')).join('');
let unlocked=false,loading=false,opened=false,ownerUser='';
const status=message=>{id('planner-access-message').textContent=message;};
const safeSessionGet=()=>{try{return sessionStorage.getItem('new-leaf-code-session')==='yes'}catch{return false}};
const safeSessionSet=()=>{try{sessionStorage.setItem('new-leaf-code-session','yes')}catch{}};
const clearSession=()=>{try{sessionStorage.removeItem('new-leaf-code-session')}catch{}};
function loadScript(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s);});}
async function openPlanner(){
 if(!unlocked||loading||opened)return;
 loading=true;id('planner-auth-links').hidden=true;status('Checking your owner account…');
 try{
  const {data:{user},error}=await client.auth.getUser();
  if(error||!user){status('Sign into your Fawn Notes account, then come back and select Check again.');id('planner-auth-links').hidden=false;return;}
  if(await sha((user.email||'').trim().toLowerCase())!==ownerHash){status('This account is not the planner owner. Sign into the owner account and return.');id('planner-auth-links').hidden=false;return;}
  const {data:resident,error:residentError}=await client.from('fawn_residents').select('resident_no,display_name').eq('user_id',user.id).maybeSingle();
  if(residentError||!resident||!Number.isSafeInteger(Number(resident.resident_no))||Number(resident.resident_no)<0){status('Your Resident ID could not be loaded. Open My Space, check your Resident ID, then return.');id('planner-auth-links').hidden=false;return;}
  ownerUser=user.id;
  id('resident-number').textContent='PCW-'+String(resident.resident_no).padStart(8,'0');
  id('resident-name').textContent=resident.display_name||'Planner owner';
  // No planner data is loaded until the owner account and PIN have been checked.
  await loadScript('bramble-library.js');await loadScript('study-flashcards.js');await loadScript('new-leaf.js');await loadScript('private-backups.js');
  opened=true;id('planner-app').hidden=false;id('planner-access').hidden=true;id('planner-lock').hidden=false;
 }catch(e){status('Could not open your planner. Reload and try again.');id('planner-auth-links').hidden=false;}
 finally{loading=false;}
}
id('planner-code-form').addEventListener('submit',async e=>{
 e.preventDefault();
 const value=id('planner-code').value;
 id('planner-code').value='';
 if(await sha('my-new-leaf-2027:'+value)!==pinHash){status('That code is not correct. Try again.');return;}
 unlocked=true;safeSessionSet();id('planner-code-form').hidden=true;await openPlanner();
});
id('planner-retry').addEventListener('click',openPlanner);
id('planner-lock').addEventListener('click',()=>{clearSession();id('planner-app').hidden=true;location.reload();});
client.auth.onAuthStateChange((event,session)=>{
 if(opened&&(!session||session.user?.id!==ownerUser)){clearSession();id('planner-app').hidden=true;location.reload();}
});
if(safeSessionGet()){unlocked=true;id('planner-code-form').hidden=true;openPlanner();}
else status('Enter your access code to continue.');
