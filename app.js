const films=[
{id:1,title:"Beyond the Horizon",genre:"Adventure",year:2025,language:"English",tone:"#304b69",mark:"航",tag:"FEATURED"},
{id:2,title:"The Quiet Promise",genre:"Drama",year:2024,language:"Amharic",tone:"#75544c",mark:"Ա",tag:"DRAMA"},
{id:3,title:"Orbit Unknown",genre:"Sci-Fi",year:2026,language:"Korean",tone:"#354c70",mark:"星",tag:"SCI-FI"},
{id:4,title:"Earth in Motion",genre:"Documentary",year:2023,language:"French",tone:"#53664e",mark:"地",tag:"DOCUMENTARY"},
{id:5,title:"Letters at Dawn",genre:"Drama",year:2025,language:"Spanish",tone:"#765d78",mark:"L",tag:"DRAMA"},
{id:6,title:"The Last Expedition",genre:"Adventure",year:2024,language:"Hindi",tone:"#80633c",mark:"अ",tag:"ADVENTURE"},
{id:7,title:"Signals from Tomorrow",genre:"Sci-Fi",year:2026,language:"Japanese",tone:"#405b69",mark:"未来",tag:"SCI-FI"},
{id:8,title:"Blue Planet Stories",genre:"Documentary",year:2022,language:"Portuguese",tone:"#426a70",mark:"海",tag:"DOCUMENTARY"},
{id:9,title:"Midnight in the City",genre:"Drama",year:2025,language:"German",tone:"#493d55",mark:"夜",tag:"NEW"},
{id:10,title:"Across the Wild",genre:"Adventure",year:2026,language:"English",tone:"#4d624a",mark:"山",tag:"NEW"},
{id:11,title:"The Deep Signal",genre:"Sci-Fi",year:2024,language:"French",tone:"#31536a",mark:"◉",tag:"SCI-FI"},
{id:12,title:"Voices of the Valley",genre:"Documentary",year:2025,language:"Amharic",tone:"#796044",mark:"V",tag:"DOCUMENTARY"}];
const catalog=document.querySelector("#catalog"),watchlist=document.querySelector("#watchlist"),search=document.querySelector("#search"),rail=document.querySelector("#trending-rail");
let genre="All",saved=JSON.parse(localStorage.getItem("starlight-watchlist")||"[]");
function card(f){return `<article class="film-card"><div class="poster" data-mark="${f.mark}" style="--tone:${f.tone}"><span>${f.title}</span></div><div class="film-info"><h3>${f.title}</h3><div class="meta">${f.genre} · ${f.year} · ${f.language}</div><div class="card-actions"><button class="watch" data-play="${f.id}">View details</button><button data-save="${f.id}">${saved.includes(f.id)?"✓ Saved":"+ My List"}</button></div></div></article>`}
function render(){const q=search.value.toLowerCase();const found=films.filter(f=>(genre==="All"||f.genre===genre)&&f.title.toLowerCase().includes(q));catalog.innerHTML=found.map(card).join("")||'<p class="empty">No matching titles found. Try another search.</p>';watchlist.innerHTML=films.filter(f=>saved.includes(f.id)).map(card).join("")||'<p class="empty">Your list is empty. Save a title to find it here.</p>'}
rail.innerHTML=films.slice(0,4).map(f=>`<article class="feature-card" data-mark="${f.mark}" style="--tone:${f.tone}"><div><small>${f.tag} · ${f.year}</small><h3>${f.title}</h3><p>${f.genre} &nbsp;·&nbsp; ${f.language}</p></div></article>`).join("");
document.addEventListener("click",e=>{const s=e.target.closest("[data-save]"),p=e.target.closest("[data-play]");if(s){const id=Number(s.dataset.save);saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];localStorage.setItem("starlight-watchlist",JSON.stringify(saved));render()}if(p){const f=films.find(x=>x.id===Number(p.dataset.play));document.querySelector("#player-title").textContent=f.title;document.querySelector("#player-dialog").showModal()}});
document.querySelector("#close-player").addEventListener("click",()=>document.querySelector("#player-dialog").close());search.addEventListener("input",render);document.querySelector("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-genre]");if(!b)return;genre=b.dataset.genre;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render()});render();