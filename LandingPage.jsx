import { useNavigate } from 'react-router-dom'
import { useState } from 'react'

const s = {
  nav: { display:'flex', alignItems:'center', justifyContent:'space-between', padding:'1.2rem 3rem', background:'rgba(248,250,245,0.95)', borderBottom:'0.5px solid rgba(59,109,17,0.12)', position:'sticky', top:0, zIndex:100, backdropFilter:'blur(8px)' },
  logo: { fontFamily:'DM Serif Display, serif', fontSize:'1.6rem', color:'#3B6D11' },
  navLinks: { display:'flex', gap:'2rem', listStyle:'none' },
  navLink: { color:'#444441', fontSize:'0.9rem', cursor:'pointer' },
  navCta: { background:'#3B6D11', color:'#fff', border:'none', padding:'0.6rem 1.4rem', borderRadius:'100px', fontSize:'0.88rem', fontWeight:500, cursor:'pointer' },
  hero: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'3rem', alignItems:'center', padding:'5rem 3rem 4rem', maxWidth:'1200px', margin:'0 auto' },
  badge: { display:'inline-flex', alignItems:'center', gap:'6px', background:'#EAF3DE', color:'#3B6D11', fontSize:'0.78rem', fontWeight:500, padding:'0.35rem 0.9rem', borderRadius:'100px', border:'0.5px solid #C0DD97', marginBottom:'1.2rem' },
  h1: { fontFamily:'DM Serif Display, serif', fontSize:'3.4rem', lineHeight:1.1, color:'#1a2614', marginBottom:'1rem', letterSpacing:'-0.03em' },
  em: { color:'#1D9E75', fontStyle:'italic' },
  sub: { fontSize:'1.05rem', color:'#4a5540', marginBottom:'2rem', fontWeight:300, maxWidth:'440px' },
  btnPrimary: { background:'#3B6D11', color:'#fff', border:'none', padding:'0.85rem 2rem', borderRadius:'100px', fontSize:'1rem', fontWeight:500, cursor:'pointer', marginRight:'1rem' },
  btnSecondary: { background:'transparent', color:'#3B6D11', border:'1.5px solid #639922', padding:'0.85rem 2rem', borderRadius:'100px', fontSize:'1rem', fontWeight:500, cursor:'pointer' },
  section: { padding:'4rem 3rem', maxWidth:'1200px', margin:'0 auto' },
  sectionLabel: { fontSize:'0.78rem', fontWeight:500, color:'#1D9E75', letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:'0.7rem' },
  sectionTitle: { fontFamily:'DM Serif Display, serif', fontSize:'2.4rem', color:'#1a2614', letterSpacing:'-0.02em', marginBottom:'0.8rem', lineHeight:1.15 },
  sectionSub: { fontSize:'1rem', color:'#4a5540', fontWeight:300, maxWidth:'520px', marginBottom:'3rem' },
  grid3: { display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1.5rem' },
  grid2: { display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'1.5rem' },
  featureCard: { background:'#fff', border:'0.5px solid rgba(59,109,17,0.12)', borderRadius:'16px', padding:'1.6rem' },
  featureIcon: { width:'44px', height:'44px', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'1rem', fontSize:'1.3rem' },
  featureTitle: { fontSize:'0.95rem', fontWeight:500, color:'#1a2614', marginBottom:'0.5rem' },
  featureDesc: { fontSize:'0.86rem', color:'#4a5540', fontWeight:300, lineHeight:1.6 },
  pricingSection: { padding:'4rem 3rem', background:'#f0f5eb' },
  pricingInner: { maxWidth:'1000px', margin:'0 auto' },
  pricingGrid: { display:'grid', gridTemplateColumns:'1fr 1.1fr 1fr', gap:'1.2rem', alignItems:'start' },
  priceCard: { background:'#fff', border:'0.5px solid rgba(59,109,17,0.15)', borderRadius:'20px', padding:'2rem 1.6rem' },
  priceCardFeatured: { background:'#3B6D11', border:'none', borderRadius:'20px', padding:'2rem 1.6rem', position:'relative' },
  planName: { fontSize:'0.82rem', fontWeight:500, color:'#888780', marginBottom:'0.4rem', textTransform:'uppercase', letterSpacing:'0.06em' },
  planNameFeatured: { fontSize:'0.82rem', fontWeight:500, color:'rgba(255,255,255,0.7)', marginBottom:'0.4rem', textTransform:'uppercase', letterSpacing:'0.06em' },
  planPrice: { fontFamily:'DM Serif Display, serif', fontSize:'2.4rem', color:'#1a2614', lineHeight:1, marginBottom:'0.2rem' },
  planPriceFeatured: { fontFamily:'DM Serif Display, serif', fontSize:'2.4rem', color:'#fff', lineHeight:1, marginBottom:'0.2rem' },
  planPeriod: { fontSize:'0.8rem', color:'#888780', marginBottom:'1.4rem' },
  planPeriodFeatured: { fontSize:'0.8rem', color:'rgba(255,255,255,0.65)', marginBottom:'1.4rem' },
  featureList: { listStyle:'none', marginBottom:'1.6rem' },
  cta: { background:'#3B6D11', padding:'5rem 3rem', textAlign:'center' },
  ctaTitle: { fontFamily:'DM Serif Display, serif', fontSize:'2.8rem', color:'#fff', marginBottom:'1rem', letterSpacing:'-0.02em' },
  ctaSub: { color:'rgba(255,255,255,0.75)', fontSize:'1rem', fontWeight:300, marginBottom:'2rem' },
  ctaBtn: { background:'#fff', color:'#3B6D11', border:'none', padding:'1rem 2.5rem', borderRadius:'100px', fontSize:'1rem', fontWeight:500, cursor:'pointer' },
  footer: { background:'#1a2614', padding:'2.5rem 3rem', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'1rem' },
  footerLogo: { fontFamily:'DM Serif Display, serif', fontSize:'1.4rem', color:'#C0DD97' },
  footerText: { fontSize:'0.8rem', color:'rgba(255,255,255,0.35)', fontWeight:300 },
}

const features = [
  { icon:'🥗', bg:'#EAF3DE', title:'Planos alimentares personalizados', desc:'A IA analisa seus objetivos, restrições e preferências para criar cardápios únicos, ajustados semanalmente.' },
  { icon:'💬', bg:'#E1F5EE', title:'Consultoria em tempo real', desc:'Converse com a IA a qualquer hora. Tire dúvidas sobre alimentos, receitas e substituições instantaneamente.' },
  { icon:'📊', bg:'#FAEEDA', title:'Análise de macronutrientes', desc:'Acompanhe proteínas, carboidratos e gorduras em tempo real com gráficos visuais e alertas inteligentes.' },
  { icon:'🎯', bg:'#EAF3DE', title:'Metas adaptáveis', desc:'O sistema aprende com seu progresso e ajusta automaticamente as metas para maximizar seus resultados.' },
  { icon:'🛒', bg:'#E1F5EE', title:'Lista de compras inteligente', desc:'Gere listas de mercado otimizadas com base no seu plano alimentar semanal, com foco em custo-benefício.' },
  { icon:'🔬', bg:'#FAEEDA', title:'Análise de exames', desc:'Envie resultados de exames laboratoriais e receba recomendações nutricionais baseadas nos seus dados reais.' },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const [hover, setHover] = useState(null)

  return (
    <div>
      {/* NAV */}
      <nav style={s.nav}>
        <div style={s.logo}>Nutri<span style={{color:'#1D9E75',fontStyle:'italic'}}>Flux</span></div>
        <ul style={s.navLinks}>
          {['Funcionalidades','Planos','Como funciona','Blog'].map(l => (
            <li key={l}><span style={s.navLink}>{l}</span></li>
          ))}
        </ul>
        <button style={s.navCta} onClick={() => navigate('/register')}>Começar grátis</button>
      </nav>

      {/* HERO */}
      <div style={s.hero}>
        <div>
          <div style={s.badge}>
            <span style={{width:'7px',height:'7px',background:'#1D9E75',borderRadius:'50%',display:'inline-block'}}></span>
            IA de nova geração para nutrição
          </div>
          <h1 style={s.h1}>Sua consultora nutricional <em style={s.em}>inteligente</em> 24h</h1>
          <p style={s.sub}>O NutriFlux combina inteligência artificial avançada com ciência nutricional para criar planos alimentares personalizados, análises em tempo real e acompanhamento contínuo da sua saúde.</p>
          <div>
            <button style={s.btnPrimary} onClick={() => navigate('/register')}>Testar gratuitamente</button>
            <button style={s.btnSecondary} onClick={() => navigate('/login')}>Fazer login</button>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:'0.5rem',marginTop:'1.4rem',fontSize:'0.82rem',color:'#888780'}}>
            <span style={{color:'#f4a027'}}>★★★★★</span>
            <span>4.9/5 · Mais de 12.000 usuários ativos</span>
          </div>
        </div>
        <div style={{background:'#fff',borderRadius:'20px',border:'0.5px solid rgba(59,109,17,0.15)',padding:'1.4rem',boxShadow:'0 8px 40px rgba(27,90,17,0.1)'}}>
          <div style={{display:'flex',alignItems:'center',gap:'10px',paddingBottom:'1rem',borderBottom:'0.5px solid #eef2ea',marginBottom:'1rem'}}>
            <div style={{width:'36px',height:'36px',background:'#3B6D11',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:500,fontSize:'0.8rem'}}>NF</div>
            <div><div style={{fontWeight:500,fontSize:'0.88rem'}}>NutriFlux IA</div><div style={{fontSize:'0.75rem',color:'#1D9E75'}}>● Online agora</div></div>
          </div>
          <div style={{background:'#3B6D11',color:'#fff',borderRadius:'14px 14px 4px 14px',padding:'0.65rem 1rem',fontSize:'0.84rem',maxWidth:'85%',marginLeft:'auto',marginBottom:'0.75rem',fontWeight:300}}>O que devo comer antes do treino?</div>
          <div style={{background:'#EAF3DE',color:'#1a2614',borderRadius:'4px 14px 14px 14px',padding:'0.65rem 1rem',fontSize:'0.84rem',maxWidth:'90%',fontWeight:300,lineHeight:1.5,marginBottom:'0.75rem'}}>
            Baseado no seu perfil, recomendo banana + pasta de amendoim 45min antes. Fornece energia rápida e proteína para proteger o músculo.
            <div style={{display:'flex',gap:'6px',flexWrap:'wrap',marginTop:'8px'}}>
              {[['Proteína 8g','#d4edda','#155724'],['Carbs 27g','#fff3cd','#856404'],['Gorduras 8g','#f8d7da','#721c24']].map(([l,bg,c])=>(
                <span key={l} style={{fontSize:'0.72rem',fontWeight:500,padding:'3px 9px',borderRadius:'100px',background:bg,color:c}}>{l}</span>
              ))}
            </div>
          </div>
          <div style={{display:'flex',gap:'4px',padding:'0.65rem 1rem',background:'#EAF3DE',borderRadius:'4px 14px 14px 14px',width:'fit-content'}}>
            {[0,0.2,0.4].map(d=><div key={d} style={{width:'6px',height:'6px',background:'#639922',borderRadius:'50%',animation:`blink 1.4s ${d}s infinite`}}></div>)}
          </div>
          <style>{`@keyframes blink{0%,80%,100%{opacity:0.2}40%{opacity:1}}`}</style>
        </div>
      </div>

      {/* FEATURES */}
      <div style={s.section}>
        <div style={s.sectionLabel}>Funcionalidades</div>
        <h2 style={s.sectionTitle}>Tudo que você precisa para uma nutrição de alta performance</h2>
        <p style={s.sectionSub}>Do diagnóstico inicial ao acompanhamento diário, o NutriFlux cuida da sua saúde nutricional de forma inteligente e personalizada.</p>
        <div style={s.grid3}>
          {features.map(f => (
            <div key={f.title} style={s.featureCard}>
              <div style={{...s.featureIcon,background:f.bg}}>{f.icon}</div>
              <h3 style={s.featureTitle}>{f.title}</h3>
              <p style={s.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* PRICING */}
      <div style={s.pricingSection}>
        <div style={s.pricingInner}>
          <div style={{textAlign:'center',marginBottom:'2.5rem'}}>
            <div style={s.sectionLabel}>Planos e preços</div>
            <h2 style={s.sectionTitle}>Escolha o plano ideal para você</h2>
            <p style={{...s.sectionSub,margin:'0 auto'}}>Sem surpresas na fatura. Cancele a qualquer momento.</p>
          </div>
          <div style={s.pricingGrid}>
            {/* FREE */}
            <div style={s.priceCard}>
              <div style={s.planName}>Starter</div>
              <div style={s.planPrice}>Grátis</div>
              <div style={s.planPeriod}>Para sempre</div>
              <ul style={s.featureList}>
                {['5 consultas por mês','Plano básico semanal','Contagem de macros','Suporte por email'].map(f=>(
                  <li key={f} style={{fontSize:'0.86rem',color:'#4a5540',padding:'0.4rem 0',display:'flex',alignItems:'center',gap:'8px',fontWeight:300}}>
                    <span style={{color:'#1D9E75',fontWeight:500}}>✓</span>{f}
                  </li>
                ))}
              </ul>
              <button style={{width:'100%',padding:'0.8rem',borderRadius:'100px',background:'transparent',border:'1.5px solid #639922',color:'#3B6D11',fontFamily:'DM Sans,sans-serif',fontSize:'0.9rem',fontWeight:500,cursor:'pointer'}} onClick={() => navigate('/register')}>Começar grátis</button>
            </div>
            {/* PRO */}
            <div style={s.priceCardFeatured}>
              <div style={{position:'absolute',top:'-12px',left:'50%',transform:'translateX(-50%)',background:'#1D9E75',color:'#fff',fontSize:'0.72rem',fontWeight:500,padding:'4px 14px',borderRadius:'100px',whiteSpace:'nowrap'}}>Mais popular</div>
              <div style={s.planNameFeatured}>Pro</div>
              <div style={s.planPriceFeatured}>R$49</div>
              <div style={s.planPeriodFeatured}>/mês · cobrado mensalmente</div>
              <ul style={s.featureList}>
                {['Consultas ilimitadas','Planos personalizados','Análise de exames','Lista de compras IA','Integração com wearables','Suporte prioritário'].map(f=>(
                  <li key={f} style={{fontSize:'0.86rem',color:'rgba(255,255,255,0.85)',padding:'0.4rem 0',display:'flex',alignItems:'center',gap:'8px',fontWeight:300}}>
                    <span style={{color:'#9FE1CB',fontWeight:500}}>✓</span>{f}
                  </li>
                ))}
              </ul>
              <button style={{width:'100%',padding:'0.8rem',borderRadius:'100px',background:'#fff',border:'none',color:'#3B6D11',fontFamily:'DM Sans,sans-serif',fontSize:'0.9rem',fontWeight:500,cursor:'pointer'}} onClick={() => navigate('/register?plan=pro')}>Assinar Pro</button>
            </div>
            {/* FAMILY */}
            <div style={s.priceCard}>
              <div style={s.planName}>Família</div>
              <div style={s.planPrice}>R$89</div>
              <div style={s.planPeriod}>/mês · até 4 pessoas</div>
              <ul style={s.featureList}>
                {['Tudo do plano Pro','Até 4 perfis separados','Painel familiar','Metas por integrante'].map(f=>(
                  <li key={f} style={{fontSize:'0.86rem',color:'#4a5540',padding:'0.4rem 0',display:'flex',alignItems:'center',gap:'8px',fontWeight:300}}>
                    <span style={{color:'#1D9E75',fontWeight:500}}>✓</span>{f}
                  </li>
                ))}
              </ul>
              <button style={{width:'100%',padding:'0.8rem',borderRadius:'100px',background:'transparent',border:'1.5px solid #639922',color:'#3B6D11',fontFamily:'DM Sans,sans-serif',fontSize:'0.9rem',fontWeight:500,cursor:'pointer'}} onClick={() => navigate('/register?plan=family')}>Assinar Família</button>
            </div>
          </div>
          <p style={{textAlign:'center',fontSize:'0.8rem',color:'#888780',marginTop:'1.5rem',fontWeight:300}}>Pagamentos processados com segurança via Stripe · SSL 256-bit</p>
        </div>
      </div>

      {/* CTA */}
      <div style={s.cta}>
        <h2 style={s.ctaTitle}>Comece sua jornada nutricional hoje</h2>
        <p style={s.ctaSub}>Mais de 12.000 pessoas já transformaram sua alimentação com o NutriFlux.</p>
        <button style={s.ctaBtn} onClick={() => navigate('/register')}>Criar conta gratuita →</button>
      </div>

      {/* FOOTER */}
      <footer style={s.footer}>
        <div style={s.footerLogo}>Nutri<span style={{color:'#1D9E75',fontStyle:'italic'}}>Flux</span></div>
        <p style={s.footerText}>© 2026 NutriFlux · Todos os direitos reservados</p>
        <div style={{display:'flex',gap:'1.5rem'}}>
          {['Privacidade','Termos','Contato'].map(l=><span key={l} style={{fontSize:'0.82rem',color:'rgba(255,255,255,0.45)',cursor:'pointer',fontWeight:300}}>{l}</span>)}
        </div>
      </footer>
    </div>
  )
}
