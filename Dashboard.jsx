import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'
import api from '../services/api.js'

const NAV = [
  { id:'overview', icon:'📊', label:'Visão geral' },
  { id:'chat',     icon:'💬', label:'Consultar IA' },
  { id:'meals',    icon:'🥗', label:'Refeições' },
  { id:'goals',    icon:'🎯', label:'Metas' },
  { id:'profile',  icon:'👤', label:'Perfil' },
  { id:'plan',     icon:'⭐', label:'Plano' },
]

// ── SIDEBAR ──────────────────────────────────────────────────
function Sidebar({ page, setPage, user, onLogout }) {
  return (
    <div style={{background:'#fff',borderRight:'0.5px solid rgba(59,109,17,0.12)',display:'flex',flexDirection:'column',width:'220px',flexShrink:0}}>
      <div style={{padding:'1.2rem',borderBottom:'0.5px solid rgba(59,109,17,0.1)'}}>
        <div style={{fontFamily:'DM Serif Display,serif',fontSize:'1.3rem',color:'#3B6D11'}}>
          Nutri<span style={{color:'#1D9E75',fontStyle:'italic'}}>Flux</span>
        </div>
      </div>
      <nav style={{padding:'1rem 0.8rem',flex:1}}>
        {NAV.map(n => (
          <button key={n.id} onClick={() => setPage(n.id)}
            style={{display:'flex',alignItems:'center',gap:'10px',padding:'0.55rem 0.8rem',borderRadius:'8px',fontSize:'0.84rem',color: page===n.id ?'#27500A':'#4a5540',cursor:'pointer',marginBottom:'2px',border:'none',background: page===n.id ?'#EAF3DE':'transparent',width:'100%',textAlign:'left',fontWeight: page===n.id ?500:400,fontFamily:'DM Sans,sans-serif'}}>
            <span style={{fontSize:'14px'}}>{n.icon}</span>{n.label}
          </button>
        ))}
      </nav>
      <div style={{padding:'0.8rem',borderTop:'0.5px solid rgba(59,109,17,0.1)'}}>
        <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'8px'}}>
          <div style={{width:'32px',height:'32px',borderRadius:'50%',background:'#3B6D11',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:'0.72rem',fontWeight:500,flexShrink:0}}>
            {user?.name?.slice(0,2).toUpperCase()}
          </div>
          <div>
            <div style={{fontSize:'0.8rem',fontWeight:500,color:'#1a2614'}}>{user?.name}</div>
            <div style={{fontSize:'0.68rem',color:'#1D9E75'}}>● Plano {user?.plan}</div>
          </div>
        </div>
        <button onClick={onLogout} style={{width:'100%',padding:'0.4rem',background:'transparent',border:'0.5px solid rgba(59,109,17,0.2)',borderRadius:'8px',fontSize:'0.75rem',color:'#888780',cursor:'pointer',fontFamily:'DM Sans,sans-serif'}}>
          Sair
        </button>
      </div>
    </div>
  )
}

// ── OVERVIEW ─────────────────────────────────────────────────
function Overview({ user, setPage }) {
  const metrics = [
    { label:'Calorias hoje', val:'1.840', unit:'/2.800 kcal', pct:66, color:'#3B6D11' },
    { label:'Proteína',       val:'124',  unit:'/180g',        pct:69, color:'#1D9E75' },
    { label:'Peso atual',     val:'78.2', unit:'kg',           pct:55, color:'#639922' },
    { label:'Streak',         val:'14',   unit:'dias',         pct:80, color:'#EF9F27' },
  ]
  return (
    <div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px',marginBottom:'1.2rem'}}>
        {metrics.map(m => (
          <div key={m.label} style={{background:'#fff',borderRadius:'12px',border:'0.5px solid rgba(59,109,17,0.1)',padding:'1rem'}}>
            <div style={{fontSize:'0.72rem',color:'#888780',marginBottom:'6px'}}>{m.label}</div>
            <div><span style={{fontSize:'1.5rem',fontWeight:500,color:'#1a2614'}}>{m.val}</span><span style={{fontSize:'0.72rem',color:'#888780',marginLeft:'2px'}}>{m.unit}</span></div>
            <div style={{height:'3px',background:'#f0f5eb',borderRadius:'100px',marginTop:'8px'}}><div style={{height:'3px',borderRadius:'100px',background:m.color,width:`${m.pct}%`}}></div></div>
            <div style={{fontSize:'0.7rem',color:'#639922',marginTop:'4px'}}>{m.pct}% da meta</div>
          </div>
        ))}
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'10px',marginBottom:'10px'}}>
        {/* Macros */}
        <div style={{background:'#fff',borderRadius:'12px',border:'0.5px solid rgba(59,109,17,0.1)',padding:'1rem'}}>
          <div style={{fontSize:'0.8rem',fontWeight:500,marginBottom:'0.8rem'}}>Macros de hoje</div>
          {[['Proteína','124g / 180g',69,'#3B6D11'],['Carboidratos','198g / 310g',64,'#1D9E75'],['Gorduras','52g / 80g',65,'#EF9F27']].map(([n,v,p,c])=>(
            <div key={n} style={{marginBottom:'0.7rem'}}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.75rem',marginBottom:'3px'}}>
                <span style={{color:'#4a5540'}}>{n}</span><span style={{fontWeight:500}}>{v}</span>
              </div>
              <div style={{height:'4px',background:'#f0f5eb',borderRadius:'100px'}}><div style={{height:'4px',borderRadius:'100px',background:c,width:`${p}%`}}></div></div>
            </div>
          ))}
        </div>
        {/* Refeições */}
        <div style={{background:'#fff',borderRadius:'12px',border:'0.5px solid rgba(59,109,17,0.1)',padding:'1rem'}}>
          <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.8rem',fontWeight:500,marginBottom:'0.8rem'}}>
            <span>Refeições de hoje</span>
            <span style={{color:'#1D9E75',cursor:'pointer',fontWeight:400}} onClick={()=>setPage('meals')}>ver todas</span>
          </div>
          {[['Café da manhã','07:30','465 kcal','#3B6D11'],['Lanche','10:00','210 kcal','#1D9E75'],['Almoço','13:00','720 kcal','#639922'],['Pré-treino','16:30','445 kcal','#EF9F27']].map(([n,t,k,c])=>(
            <div key={n} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'0.45rem 0',borderBottom:'0.5px solid rgba(59,109,17,0.07)'}}>
              <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                <div style={{width:'8px',height:'8px',borderRadius:'50%',background:c}}></div>
                <div><div style={{fontSize:'0.8rem'}}>{n}</div><div style={{fontSize:'0.7rem',color:'#888780'}}>{t}</div></div>
              </div>
              <div style={{fontSize:'0.78rem',fontWeight:500,color:'#27500A'}}>{k}</div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Tips */}
      <div style={{background:'#fff',borderRadius:'12px',border:'0.5px solid rgba(59,109,17,0.1)',padding:'1rem'}}>
        <div style={{fontSize:'0.8rem',fontWeight:500,marginBottom:'0.8rem'}}>Recomendações da IA para hoje</div>
        {[
          ['🥩','Você ainda precisa de 56g de proteína. Sugestão: 200g de frango grelhado no jantar (46g prot, 220 kcal).'],
          ['💧','Faltam 1.250ml de água. Beba um copo a cada 45 minutos até as 22h para atingir sua meta diária.'],
          ['🏋️','Dia de treino detectado! Consuma seu pós-treino em até 30 min após o exercício.'],
        ].map(([icon,text])=>(
          <div key={icon} onClick={()=>setPage('chat')} style={{display:'flex',gap:'8px',alignItems:'flex-start',padding:'0.6rem 0.7rem',background:'#f0f5eb',borderRadius:'8px',cursor:'pointer',marginBottom:'6px'}}>
            <span style={{fontSize:'13px',flexShrink:0}}>{icon}</span>
            <span style={{fontSize:'0.78rem',color:'#27500A',lineHeight:1.4,fontWeight:300}}>{text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── CHAT ─────────────────────────────────────────────────────
function ChatView({ user }) {
  const [msgs, setMsgs] = useState([
    { role:'assistant', content:`Olá, ${user?.name?.split(' ')[0]}! Sou sua consultora nutricional com IA. Como posso te ajudar hoje?` }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [convId, setConvId]   = useState(null)
  const bottomRef = useRef()

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }) }, [msgs])

  const send = async (text) => {
    if (!text.trim() || loading) return
    setInput('')
    setMsgs(m => [...m, { role:'user', content: text }])
    setLoading(true)
    try {
      const res = await api.post('/ai/chat', { message: text, conversationId: convId })
      setConvId(res.data.conversationId)
      setMsgs(m => [...m, { role:'assistant', content: res.data.message }])
    } catch (err) {
      setMsgs(m => [...m, { role:'assistant', content: err.error || 'Erro ao conectar com a IA.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{background:'#fff',borderRadius:'12px',border:'0.5px solid rgba(59,109,17,0.1)',height:'520px',display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div style={{padding:'1rem',borderBottom:'0.5px solid rgba(59,109,17,0.1)',display:'flex',alignItems:'center',gap:'8px'}}>
        <div style={{width:'8px',height:'8px',borderRadius:'50%',background:'#1D9E75'}}></div>
        <span style={{fontSize:'0.88rem',fontWeight:500}}>NutriFlux IA</span>
        <span style={{fontSize:'0.75rem',color:'#1D9E75'}}>Especialista nutricional</span>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'1rem',display:'flex',flexDirection:'column',gap:'10px'}}>
        {msgs.map((m,i) => (
          <div key={i} style={{display:'flex',gap:'8px',flexDirection: m.role==='user'?'row-reverse':'row'}}>
            <div style={{width:'28px',height:'28px',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'0.68rem',fontWeight:500,flexShrink:0,background: m.role==='user'?'#C0DD97':'#3B6D11',color: m.role==='user'?'#27500A':'#fff'}}>
              {m.role==='user' ? user?.name?.slice(0,2).toUpperCase() : 'NF'}
            </div>
            <div style={{padding:'0.7rem 1rem',borderRadius: m.role==='user'?'12px 4px 12px 12px':'4px 12px 12px 12px',fontSize:'0.84rem',maxWidth:'80%',lineHeight:1.55,fontWeight:300,background: m.role==='user'?'#3B6D11':'#EAF3DE',color: m.role==='user'?'#fff':'#1a2614'}}
              dangerouslySetInnerHTML={{__html: m.content.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>')}}>
            </div>
          </div>
        ))}
        {loading && (
          <div style={{display:'flex',gap:'8px'}}>
            <div style={{width:'28px',height:'28px',borderRadius:'50%',background:'#3B6D11',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:'0.68rem',fontWeight:500}}>NF</div>
            <div style={{background:'#EAF3DE',borderRadius:'4px 12px 12px 12px',padding:'0.65rem 1rem',display:'flex',gap:'5px',alignItems:'center'}}>
              {[0,200,400].map(d=><div key={d} style={{width:'6px',height:'6px',borderRadius:'50%',background:'#639922',animation:`blink 1.4s ${d}ms infinite`}}></div>)}
            </div>
          </div>
        )}
        <div ref={bottomRef}></div>
      </div>
      <div style={{padding:'0.8rem',borderTop:'0.5px solid rgba(59,109,17,0.1)'}}>
        <div style={{display:'flex',gap:'6px',marginBottom:'8px',flexWrap:'wrap'}}>
          {['Sugerir o jantar','Análise dos meus macros','Receita sem lactose'].map(q=>(
            <button key={q} onClick={()=>send(q)} style={{fontSize:'0.72rem',padding:'4px 10px',borderRadius:'100px',border:'0.5px solid rgba(59,109,17,0.25)',background:'transparent',color:'#3B6D11',cursor:'pointer',fontFamily:'DM Sans,sans-serif'}}>
              {q}
            </button>
          ))}
        </div>
        <div style={{display:'flex',gap:'8px',background:'#f7faf4',border:'0.5px solid rgba(59,109,17,0.2)',borderRadius:'10px',padding:'0.5rem 0.8rem'}}>
          <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send(input)}
            placeholder="Pergunte sobre alimentação, receitas, macros..."
            style={{flex:1,border:'none',background:'transparent',fontSize:'0.85rem',outline:'none',color:'#1a2614',fontFamily:'DM Sans,sans-serif'}} />
          <button onClick={()=>send(input)} style={{background:'#3B6D11',border:'none',borderRadius:'7px',width:'30px',height:'30px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="#fff"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/></svg>
          </button>
        </div>
      </div>
      <style>{`@keyframes blink{0%,80%,100%{opacity:0.2}40%{opacity:1}}`}</style>
    </div>
  )
}

// ── MEALS ────────────────────────────────────────────────────
function MealsView() {
  const [meals, setMeals] = useState([
    { id:1, name:'Ovos mexidos + pão integral', mealType:'BREAKFAST', calories:310, proteinG:22, createdAt:new Date() },
    { id:2, name:'Frango + arroz integral + legumes', mealType:'LUNCH', calories:620, proteinG:55, createdAt:new Date() },
  ])
  const [form, setForm] = useState({ name:'', calories:'', proteinG:'', mealType:'BREAKFAST' })
  const [saving, setSaving] = useState(false)

  const mealTypes = { BREAKFAST:'Café da manhã', MORNING_SNACK:'Lanche manhã', LUNCH:'Almoço', AFTERNOON_SNACK:'Lanche tarde', DINNER:'Jantar', EVENING_SNACK:'Ceia' }
  const total = meals.reduce((a,m)=>({ cal: a.cal+m.calories, prot: a.prot+(m.proteinG||0) }),{ cal:0, prot:0 })

  const add = async () => {
    if (!form.name || !form.calories) return
    setSaving(true)
    try {
      const res = await api.post('/meals', { ...form, calories: parseInt(form.calories), proteinG: parseFloat(form.proteinG)||0 })
      setMeals(m => [...m, res.data])
    } catch {
      setMeals(m => [...m, { id: Date.now(), ...form, calories: parseInt(form.calories), proteinG: parseFloat(form.proteinG)||0, createdAt: new Date() }])
    } finally {
      setForm({ name:'', calories:'', proteinG:'', mealType:'BREAKFAST' })
      setSaving(false)
    }
  }

  const colors = { BREAKFAST:'#3B6D11', MORNING_SNACK:'#639922', LUNCH:'#1D9E75', AFTERNOON_SNACK:'#EF9F27', DINNER:'#D85A30', EVENING_SNACK:'#888780' }

  return (
    <div>
      <div style={{background:'#fff',borderRadius:'12px',border:'0.5px solid rgba(59,109,17,0.1)',padding:'1rem',marginBottom:'10px'}}>
        <div style={{fontSize:'0.8rem',fontWeight:500,marginBottom:'0.8rem'}}>Registrar refeição</div>
        <div style={{display:'grid',gridTemplateColumns:'2fr 1fr 1fr 1fr auto',gap:'8px',alignItems:'end'}}>
          {[['Alimento','name','text','Ex: Frango grelhado'],['Calorias','calories','number','kcal'],['Proteína (g)','proteinG','number','g']].map(([l,k,t,ph])=>(
            <div key={k}>
              <div style={{fontSize:'0.72rem',color:'#888780',marginBottom:'4px'}}>{l}</div>
              <input type={t} placeholder={ph} value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))}
                style={{width:'100%',padding:'0.5rem 0.7rem',border:'0.5px solid rgba(59,109,17,0.2)',borderRadius:'8px',fontSize:'0.82rem',background:'#f7faf4',color:'#1a2614',outline:'none',fontFamily:'DM Sans,sans-serif'}} />
            </div>
          ))}
          <div>
            <div style={{fontSize:'0.72rem',color:'#888780',marginBottom:'4px'}}>Tipo</div>
            <select value={form.mealType} onChange={e=>setForm(f=>({...f,mealType:e.target.value}))}
              style={{width:'100%',padding:'0.5rem 0.7rem',border:'0.5px solid rgba(59,109,17,0.2)',borderRadius:'8px',fontSize:'0.82rem',background:'#f7faf4',color:'#1a2614',outline:'none',fontFamily:'DM Sans,sans-serif'}}>
              {Object.entries(mealTypes).map(([k,v])=><option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <button onClick={add} disabled={saving} style={{padding:'0.5rem 1rem',background:'#3B6D11',color:'#fff',border:'none',borderRadius:'8px',fontSize:'0.82rem',cursor:'pointer',whiteSpace:'nowrap',height:'34px',fontFamily:'DM Sans,sans-serif'}}>
            + Adicionar
          </button>
        </div>
      </div>
      <div style={{background:'#fff',borderRadius:'12px',border:'0.5px solid rgba(59,109,17,0.1)',padding:'1rem'}}>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.8rem',fontWeight:500,marginBottom:'0.8rem'}}>
          <span>Hoje — {meals.length} refeições</span>
          <span style={{color:'#27500A'}}>{total.cal} kcal · {total.prot.toFixed(0)}g prot</span>
        </div>
        {meals.map(m=>(
          <div key={m.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'0.6rem 0',borderBottom:'0.5px solid rgba(59,109,17,0.07)'}}>
            <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
              <div style={{width:'8px',height:'8px',borderRadius:'50%',background:colors[m.mealType]||'#639922'}}></div>
              <div><div style={{fontSize:'0.82rem'}}>{m.name}</div><div style={{fontSize:'0.7rem',color:'#888780'}}>{mealTypes[m.mealType]}</div></div>
            </div>
            <div style={{fontSize:'0.78rem',fontWeight:500,color:'#27500A'}}>{m.calories} kcal{m.proteinG?` · ${m.proteinG}g prot`:''}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── GOALS ─────────────────────────────────────────────────────
function GoalsView() {
  const goals = [
    { name:'Ganho de massa', current:78.2, target:85, unit:'kg', pct:55, color:'#3B6D11', deadline:'Jun 2026' },
    { name:'Consistência alimentar', current:14, target:30, unit:'dias', pct:47, color:'#EF9F27', deadline:'30 dias' },
    { name:'Hidratação diária', current:1.75, target:3, unit:'L', pct:58, color:'#1D9E75', deadline:'Hoje' },
  ]
  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'10px'}}>
      <div style={{background:'#fff',borderRadius:'12px',border:'0.5px solid rgba(59,109,17,0.1)',padding:'1rem'}}>
        <div style={{fontSize:'0.8rem',fontWeight:500,marginBottom:'0.8rem'}}>Metas ativas</div>
        {goals.map(g=>(
          <div key={g.name} style={{padding:'0.8rem 0',borderBottom:'0.5px solid rgba(59,109,17,0.07)'}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:'4px'}}>
              <span style={{fontSize:'0.85rem',fontWeight:500}}>{g.name}</span>
              <span style={{fontSize:'0.7rem',background:'#EAF3DE',color:'#27500A',padding:'2px 8px',borderRadius:'100px'}}>Em andamento</span>
            </div>
            <div style={{fontSize:'0.75rem',color:'#888780',marginBottom:'6px',fontWeight:300}}>{g.current} → {g.target}{g.unit} · {g.deadline}</div>
            <div style={{height:'6px',background:'#f0f5eb',borderRadius:'100px'}}><div style={{height:'6px',borderRadius:'100px',background:g.color,width:`${g.pct}%`}}></div></div>
            <div style={{fontSize:'0.7rem',color:'#639922',marginTop:'4px'}}>{g.pct}% concluída</div>
          </div>
        ))}
      </div>
      <div style={{background:'#fff',borderRadius:'12px',border:'0.5px solid rgba(59,109,17,0.1)',padding:'1rem'}}>
        <div style={{fontSize:'0.8rem',fontWeight:500,marginBottom:'0.8rem'}}>Semana em números</div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'10px'}}>
          {[['856g','Proteína total'],['14.2k','kcal consumidas'],['5/7','Dias na meta'],['+0.4kg','Ganho de peso']].map(([v,l])=>(
            <div key={l} style={{background:'#f0f5eb',borderRadius:'10px',padding:'0.8rem',textAlign:'center'}}>
              <div style={{fontSize:'1.4rem',fontWeight:500,color:'#27500A'}}>{v}</div>
              <div style={{fontSize:'0.72rem',color:'#639922',marginTop:'2px'}}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── PROFILE ───────────────────────────────────────────────────
function ProfileView({ user }) {
  const [form, setForm] = useState({ weightKg:'', heightCm:'', goal:'GAIN_MUSCLE', activityLevel:'ACTIVE', restrictions:'' })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    api.get('/profile').then(r => {
      const p = r.data
      if (p) setForm({ weightKg: p.weightKg||'', heightCm: p.heightCm||'', goal: p.goal||'GAIN_MUSCLE', activityLevel: p.activityLevel||'ACTIVE', restrictions: (p.restrictions||[]).join(', ') })
    }).catch(()=>{})
  }, [])

  const save = async () => {
    await api.put('/profile', { ...form, weightKg: parseFloat(form.weightKg)||undefined, heightCm: parseFloat(form.heightCm)||undefined, restrictions: form.restrictions.split(',').map(s=>s.trim()).filter(Boolean) })
    setSaved(true); setTimeout(()=>setSaved(false), 2000)
  }

  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'10px'}}>
      <div style={{background:'#fff',borderRadius:'12px',border:'0.5px solid rgba(59,109,17,0.1)',padding:'1rem'}}>
        <div style={{fontSize:'0.8rem',fontWeight:500,marginBottom:'0.8rem'}}>Dados pessoais</div>
        <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
          {[['Peso (kg)','weightKg','number'],['Altura (cm)','heightCm','number'],['Restrições alimentares','restrictions','text']].map(([l,k,t])=>(
            <div key={k}>
              <div style={{fontSize:'0.72rem',color:'#888780',marginBottom:'4px'}}>{l}</div>
              <input type={t} value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))}
                style={{width:'100%',padding:'0.6rem 0.8rem',border:'0.5px solid rgba(59,109,17,0.2)',borderRadius:'8px',fontSize:'0.84rem',background:'#f7faf4',color:'#1a2614',outline:'none',fontFamily:'DM Sans,sans-serif'}} />
            </div>
          ))}
          <div>
            <div style={{fontSize:'0.72rem',color:'#888780',marginBottom:'4px'}}>Objetivo</div>
            <select value={form.goal} onChange={e=>setForm(f=>({...f,goal:e.target.value}))}
              style={{width:'100%',padding:'0.6rem 0.8rem',border:'0.5px solid rgba(59,109,17,0.2)',borderRadius:'8px',fontSize:'0.84rem',background:'#f7faf4',color:'#1a2614',outline:'none',fontFamily:'DM Sans,sans-serif'}}>
              {[['GAIN_MUSCLE','Hipertrofia muscular'],['LOSE_WEIGHT','Emagrecimento'],['MAINTAIN','Manutenção'],['IMPROVE_HEALTH','Saúde geral']].map(([v,l])=><option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <button onClick={save} style={{background:'#3B6D11',color:'#fff',border:'none',padding:'0.7rem',borderRadius:'10px',fontFamily:'DM Sans,sans-serif',fontSize:'0.88rem',fontWeight:500,cursor:'pointer'}}>
            {saved ? '✓ Salvo!' : 'Salvar alterações'}
          </button>
        </div>
      </div>
      <div style={{background:'#fff',borderRadius:'12px',border:'0.5px solid rgba(59,109,17,0.1)',padding:'1rem'}}>
        <div style={{fontSize:'0.8rem',fontWeight:500,marginBottom:'0.8rem'}}>Conta</div>
        <div style={{fontSize:'0.84rem',color:'#4a5540',marginBottom:'8px',fontWeight:300}}>Nome: <strong style={{fontWeight:500,color:'#1a2614'}}>{user?.name}</strong></div>
        <div style={{fontSize:'0.84rem',color:'#4a5540',marginBottom:'8px',fontWeight:300}}>Email: <strong style={{fontWeight:500,color:'#1a2614'}}>{user?.email}</strong></div>
        <div style={{fontSize:'0.84rem',color:'#4a5540',marginBottom:'1rem',fontWeight:300}}>Plano: <span style={{background:'#EAF3DE',color:'#27500A',padding:'2px 10px',borderRadius:'100px',fontSize:'0.8rem',fontWeight:500}}>{user?.plan}</span></div>
        <div style={{background:'#EAF3DE',borderRadius:'10px',padding:'0.8rem',fontSize:'0.78rem',color:'#27500A',fontWeight:300,lineHeight:1.5}}>
          💡 Membro desde {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('pt-BR',{month:'long',year:'numeric'}) : 'hoje'}
        </div>
      </div>
    </div>
  )
}

// ── PLAN ──────────────────────────────────────────────────────
function PlanView({ user }) {
  const openPortal = async () => {
    try {
      const res = await api.post('/stripe/portal')
      window.open(res.data.url, '_blank')
    } catch { alert('Nenhuma assinatura ativa encontrada.') }
  }
  const checkout = async (planKey) => {
    try {
      const res = await api.post('/stripe/create-checkout', { planKey })
      window.location.href = res.data.url
    } catch (e) { alert(e.error || 'Erro ao iniciar checkout.') }
  }
  return (
    <div style={{background:'#fff',borderRadius:'12px',border:'0.5px solid rgba(59,109,17,0.1)',padding:'2rem',textAlign:'center'}}>
      <div style={{width:'56px',height:'56px',background:'#EAF3DE',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 1rem',fontSize:'1.4rem'}}>⭐</div>
      <div style={{fontFamily:'DM Serif Display,serif',fontSize:'1.4rem',color:'#27500A',marginBottom:'0.3rem'}}>
        Plano {user?.plan === 'FREE' ? 'Gratuito' : user?.plan}
      </div>
      {user?.plan === 'FREE' ? (
        <div>
          <p style={{fontSize:'0.88rem',color:'#888780',fontWeight:300,marginBottom:'1.5rem'}}>Faça upgrade para consultas ilimitadas e recursos avançados.</p>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'10px',maxWidth:'400px',margin:'0 auto'}}>
            <button onClick={()=>checkout('PRO')} style={{padding:'0.8rem',background:'#3B6D11',color:'#fff',border:'none',borderRadius:'100px',fontFamily:'DM Sans,sans-serif',fontSize:'0.9rem',fontWeight:500,cursor:'pointer'}}>Pro — R$49/mês</button>
            <button onClick={()=>checkout('FAMILY')} style={{padding:'0.8rem',background:'transparent',border:'1.5px solid #639922',color:'#3B6D11',borderRadius:'100px',fontFamily:'DM Sans,sans-serif',fontSize:'0.9rem',fontWeight:500,cursor:'pointer'}}>Família — R$89/mês</button>
          </div>
        </div>
      ) : (
        <div>
          <p style={{fontSize:'0.84rem',color:'#888780',fontWeight:300,marginBottom:'1.5rem'}}>Assinatura ativa · Pagamento via Stripe</p>
          <button onClick={openPortal} style={{background:'transparent',border:'0.5px solid rgba(59,109,17,0.3)',color:'#3B6D11',padding:'0.7rem 1.5rem',borderRadius:'100px',fontFamily:'DM Sans,sans-serif',fontSize:'0.88rem',cursor:'pointer'}}>Gerenciar assinatura</button>
        </div>
      )}
    </div>
  )
}

// ── DASHBOARD SHELL ───────────────────────────────────────────
export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [page, setPage] = useState('overview')
  const pageTitles = { overview:'Visão Geral', chat:'Consultar IA', meals:'Refeições', goals:'Metas', profile:'Perfil', plan:'Plano' }

  const handleLogout = async () => { await logout(); navigate('/') }

  const pages = { overview:<Overview user={user} setPage={setPage}/>, chat:<ChatView user={user}/>, meals:<MealsView/>, goals:<GoalsView/>, profile:<ProfileView user={user}/>, plan:<PlanView user={user}/> }

  return (
    <div style={{display:'flex',height:'100vh',overflow:'hidden',background:'#f7faf4'}}>
      <Sidebar page={page} setPage={setPage} user={user} onLogout={handleLogout} />
      <div style={{flex:1,display:'flex',flexDirection:'column',overflow:'hidden'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'1rem 1.4rem',background:'#fff',borderBottom:'0.5px solid rgba(59,109,17,0.1)',flexShrink:0}}>
          <div>
            <div style={{fontSize:'1rem',fontWeight:500}}>{pageTitles[page]}</div>
            <div style={{fontSize:'0.78rem',color:'#888780'}}>{new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div>
          </div>
          <div style={{display:'flex',gap:'8px'}}>
            <button onClick={()=>setPage('meals')} style={{background:'transparent',border:'0.5px solid rgba(59,109,17,0.3)',color:'#3B6D11',padding:'0.45rem 1rem',borderRadius:'100px',fontSize:'0.78rem',fontFamily:'DM Sans,sans-serif',cursor:'pointer'}}>+ Refeição</button>
            <button onClick={()=>setPage('chat')} style={{background:'#3B6D11',color:'#fff',border:'none',padding:'0.45rem 1rem',borderRadius:'100px',fontSize:'0.78rem',fontFamily:'DM Sans,sans-serif',cursor:'pointer',fontWeight:500}}>Consultar IA</button>
          </div>
        </div>
        <div style={{flex:1,overflowY:'auto',padding:'1.2rem 1.4rem'}}>
          {pages[page]}
        </div>
      </div>
    </div>
  )
}
