// Run via javascript_tool on a https://developers.facebook.com page (built-in browser).
// Page token (never expires) lives in that origin's localStorage key "__page". Never print or commit it.
// Set VIDEO (public raw.githubusercontent URL) and CAPTION, then run.
const P = localStorage.getItem('__page'), G = 'https://graph.facebook.com/v21.0/';
const post = (path, o) => fetch(G + path, {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body:new URLSearchParams({...o, access_token:P})}).then(r=>r.json());
const VIDEO = '...', CAPTION = '...';
// Facebook (Page 1337629632777556)
const fb = await post('1337629632777556/videos', {file_url: VIDEO, description: CAPTION});
// Instagram (17841434142829315): container, wait until FINISHED, publish
const c = await post('17841434142829315/media', {media_type:'REELS', video_url: VIDEO, caption: CAPTION});
let st; for (let i=0;i<30;i++){ await new Promise(r=>setTimeout(r,5000)); st = (await fetch(G+c.id+'?fields=status_code&access_token='+P).then(r=>r.json())).status_code; if (st==='FINISHED'||st==='ERROR') break; }
const ig = st==='FINISHED' ? await post('17841434142829315/media_publish', {creation_id: c.id}) : {error: st};
JSON.stringify({fb, ig});
