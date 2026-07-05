import React, { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart } from '../../store/cartSlice.js'
import { openCart, showToast } from '../../store/uiSlice.js'
import { fetchProducts, selectProducts } from '../../store/productSlice.js'
import { formatPrice } from '../../utils/helpers.js'

// ── Style quiz questions ───────────────────────────────────────────
const QUIZ = [
  {
    id: 'vibe',
    question: 'What\'s your everyday style vibe?',
    options: [
      { label: 'Streetwear',    value: 'streetwear',    icon: 'ti-shoe' },
      { label: 'Minimalist',    value: 'minimalist',    icon: 'ti-minus' },
      { label: 'Smart Casual',  value: 'smart-casual',  icon: 'ti-briefcase' },
      { label: 'Bold & Expressive', value: 'bold',      icon: 'ti-sparkles' },
    ],
  },
  {
    id: 'occasion',
    question: 'What occasion are you dressing for?',
    options: [
      { label: 'College / Campus',  value: 'college',   icon: 'ti-school' },
      { label: 'Work / Office',     value: 'office',    icon: 'ti-building' },
      { label: 'Night Out',         value: 'nightout',  icon: 'ti-moon' },
      { label: 'Weekend Casual',    value: 'casual',    icon: 'ti-coffee' },
    ],
  },
  {
    id: 'palette',
    question: 'Pick your colour palette',
    options: [
      { label: 'All Black',         value: 'monochrome', icon: 'ti-circle-filled' },
      { label: 'Earth Tones',       value: 'earth',      icon: 'ti-leaf' },
      { label: 'Gold & Cream',      value: 'gold',       icon: 'ti-sun' },
      { label: 'Mixed & Vibrant',   value: 'vibrant',    icon: 'ti-palette' },
    ],
  },
  {
    id: 'budget',
    question: 'What\'s your budget for the full look?',
    options: [
      { label: 'Under ₹2,000',  value: 'budget',   icon: 'ti-coin-rupee' },
      { label: '₹2,000–5,000',  value: 'mid',      icon: 'ti-coin-rupee' },
      { label: '₹5,000–10,000', value: 'premium',  icon: 'ti-diamond' },
      { label: 'No limit',      value: 'luxury',   icon: 'ti-crown' },
    ],
  },
]

const SYSTEM_PROMPT = `You are VIRANZA's AI personal stylist assistant. VIRANZA (ବିରାଞ୍ଜା) is a premium Indian fashion brand — luxury streetwear, dark aesthetic, gold accents, unisex-forward.

When given a user's style preferences, generate a complete outfit recommendation.

ALWAYS respond with a valid JSON object in exactly this format:
{
  "headline": "Short punchy outfit name (4-6 words)",
  "tagline": "One sentence describing the look vibe",
  "occasion": "Best worn for...",
  "items": [
    {
      "category": "Top/Bottom/Outerwear/Footwear/Accessory",
      "name": "Product name",
      "description": "One sentence why this piece works",
      "color": "Color suggestion",
      "price_range": "₹X,XXX–₹X,XXX",
      "viranza_pick": true/false
    }
  ],
  "styling_tip": "One specific styling tip for this look",
  "total_estimate": "₹X,XXX–₹X,XXX",
  "mood": "3 adjectives separated by · "
}

Rules:
- Recommend 4-5 items total (top, bottom, footwear + 1-2 optional accessories)
- Keep items realistic for Indian streetwear/fashion context  
- Set viranza_pick: true for items that match VIRANZA's catalogue (oversized tees, hoodies, cargo pants, co-ords, jackets, caps)
- Set viranza_pick: false for items outside VIRANZA's range (footwear, generic basics)
- Total must match the budget range given
- Tone: confident, direct, editorial — like a premium fashion magazine stylist
- Never output anything outside the JSON object`

export default function OutfitRecommender() {
  const dispatch = useDispatch()
  const products = useSelector(selectProducts)
  useEffect(() => {
    if (!products.length) dispatch(fetchProducts({ pageSize: 100 }))
  }, [dispatch, products.length])
  const [step, setStep]           = useState('quiz')   // quiz | loading | result | chat
  const [answers, setAnswers]     = useState({})
  const [currentQ, setCurrentQ]   = useState(0)
  const [outfit, setOutfit]       = useState(null)
  const [error, setError]         = useState(null)
  const [chatMessages, setChatMessages] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading]   = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  const handleAnswer = async (questionId, value) => {
    const newAnswers = { ...answers, [questionId]: value }
    setAnswers(newAnswers)

    if (currentQ < QUIZ.length - 1) {
      setCurrentQ(q => q + 1)
    } else {
      // All questions answered — generate outfit
      await generateOutfit(newAnswers)
    }
  }

  const generateOutfit = async (prefs) => {
    setStep('loading')
    setError(null)

    const userPrompt = `Generate a VIRANZA outfit for someone who:
- Style vibe: ${prefs.vibe}
- Occasion: ${prefs.occasion}  
- Colour palette preference: ${prefs.palette}
- Budget: ${prefs.budget}

Create a complete, cohesive look with 4-5 pieces.`

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-6',
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: [{ role: 'user', content: userPrompt }],
        }),
      })

      if (!response.ok) throw new Error(`API error: ${response.status}`)

      const data = await response.json()
      const text = data.content?.[0]?.text || ''

      // Parse JSON from response — strip any markdown fences if present
      const jsonStr = text.replace(/```json\n?|\n?```/g, '').trim()
      const parsed = JSON.parse(jsonStr)

      setOutfit(parsed)
      setStep('result')
      // Seed the chat with outfit context
      setChatMessages([{
        role: 'assistant',
        content: `I've put together "${parsed.headline}" for you! ${parsed.tagline} Feel free to ask me to swap any piece, adjust the budget, or suggest alternatives.`,
      }])
    } catch (err) {
      console.error(err)
      setError('Our stylist is busy right now. Please try again.')
      setStep('quiz')
    }
  }

  const sendChatMessage = async () => {
    if (!chatInput.trim() || chatLoading) return

    const userMsg = chatInput.trim()
    setChatInput('')
    setChatLoading(true)

    const newMessages = [...chatMessages, { role: 'user', content: userMsg }]
    setChatMessages(newMessages)

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-6',
          max_tokens: 1000,
          system: SYSTEM_PROMPT + '\n\nFor follow-up questions, respond conversationally in plain text (not JSON). Keep responses concise and stylist-like.',
          messages: [
            {
              role: 'user',
              content: `Original outfit preferences: ${JSON.stringify(answers)}\nOriginal outfit: ${JSON.stringify(outfit)}`,
            },
            { role: 'assistant', content: 'Got it, I remember your outfit.' },
            ...newMessages,
          ],
        }),
      })

      const data = await response.json()
      const reply = data.content?.[0]?.text || 'Let me think about that...'
      setChatMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Something went wrong — try again.' }])
    } finally {
      setChatLoading(false)
    }
  }

  const handleAddToCart = (item) => {
    const product = products.find(p =>
      p.name.toLowerCase().includes(item.name.toLowerCase().split(' ').slice(0, 2).join(' ').toLowerCase())
    )
    if (product && product.sizes?.length > 0) {
      dispatch(addToCart({
        id: product.id,
        variantId: `${product.id}-M-0`,
        name: product.name + ' — ' + product.subtitle,
        size: 'M',
        color: product.colorNames?.[0] || '',
        price: product.price,
        slug: product.slug,
        image: null,
      }))
      dispatch(showToast({ message: `${product.name} added to bag`, type: 'success' }))
      dispatch(openCart())
    } else {
      dispatch(showToast({ message: 'Visit the store to find this piece', type: 'info' }))
    }
  }

  // ── Render: Quiz ──────────────────────────────────────────────────
  if (step === 'quiz') {
    const q = QUIZ[currentQ]
    return (
      <div style={{ minHeight: '100vh', background: 'var(--black)', padding: '4rem 2rem' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <p className="eyebrow"><i className="ti ti-sparkles" style={{ marginRight: 6 }} />AI Stylist</p>
          <h1 className="font-serif" style={{ fontSize: 36, fontWeight: 300, margin: '8px 0 6px' }}>Complete The Look</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>Answer 4 quick questions — get a personalised outfit</p>
        </div>

        {/* Progress bar */}
        <div style={{ maxWidth: 480, margin: '0 auto 2.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            {QUIZ.map((_, i) => (
              <div
                key={i}
                style={{
                  flex: 1, height: 2, margin: '0 2px',
                  background: i <= currentQ ? 'var(--gold)' : 'var(--dark4)',
                  transition: 'background .3s',
                }}
              />
            ))}
          </div>
          <p style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: '0.2em' }}>
            {currentQ + 1} of {QUIZ.length}
          </p>
        </div>

        {/* Question */}
        <div style={{ maxWidth: 480, margin: '0 auto' }}>
          <p className="font-serif" style={{ fontSize: 26, fontWeight: 300, textAlign: 'center', marginBottom: '2rem' }}>
            {q.question}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {q.options.map(opt => (
              <button
                key={opt.value}
                onClick={() => handleAnswer(q.id, opt.value)}
                style={{
                  padding: '1.4rem 1rem',
                  background: 'var(--dark3)',
                  border: '0.5px solid var(--border)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'border-color .2s, background .2s',
                  display: 'flex', flexDirection: 'column', gap: 8,
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--gold)'; e.currentTarget.style.background = 'var(--dark2)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--dark3)' }}
              >
                <i className={`ti ${opt.icon}`} style={{ fontSize: 22, color: 'var(--gold)' }} />
                <span style={{ fontSize: 13, color: 'var(--cream)', fontWeight: 400 }}>{opt.label}</span>
              </button>
            ))}
          </div>

          {currentQ > 0 && (
            <button
              onClick={() => setCurrentQ(q => q - 1)}
              style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 12, cursor: 'pointer', marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: 4 }}
            >
              <i className="ti ti-arrow-left" />Back
            </button>
          )}

          {error && <p style={{ color: '#E24B4A', fontSize: 12, marginTop: '1rem', textAlign: 'center' }}>{error}</p>}
        </div>
      </div>
    )
  }

  // ── Render: Loading ───────────────────────────────────────────────
  if (step === 'loading') {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--black)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem' }}>
        <div style={{ position: 'relative', width: 64, height: 64 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            border: '1px solid var(--dark4)',
            borderTopColor: 'var(--gold)',
            animation: 'spin 1s linear infinite',
          }} />
        </div>
        <p className="font-serif" style={{ fontSize: 22, fontWeight: 300, color: 'var(--cream)' }}>Curating your look…</p>
        <p style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
          VIRANZA AI Stylist is working
        </p>
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    )
  }

  // ── Render: Result ────────────────────────────────────────────────
  if (step === 'result' && outfit) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--black)', padding: '3rem 2rem' }}>
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          {/* Outfit header */}
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <p className="eyebrow" style={{ marginBottom: 8 }}>
              <i className="ti ti-sparkles" style={{ marginRight: 6 }} />Your Personalised Look
            </p>
            <h1 className="font-serif" style={{ fontSize: 40, fontWeight: 300, color: 'var(--cream)', marginBottom: 8 }}>
              {outfit.headline}
            </h1>
            <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>{outfit.tagline}</p>
            <p style={{ fontSize: 12, color: 'var(--gold)', letterSpacing: '0.2em' }}>{outfit.mood}</p>
          </div>

          {/* Context tags */}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: '2.5rem', flexWrap: 'wrap' }}>
            <Tag icon="ti-calendar" text={outfit.occasion} />
            <Tag icon="ti-coin-rupee" text={`Est. ${outfit.total_estimate}`} highlight />
          </div>

          {/* Outfit items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1, background: 'var(--border)', marginBottom: '2rem' }}>
            {outfit.items?.map((item, i) => (
              <div
                key={i}
                style={{
                  background: 'var(--dark3)',
                  padding: '1.25rem 1.5rem',
                  display: 'flex', alignItems: 'flex-start', gap: '1.25rem',
                }}
              >
                {/* Category icon */}
                <div style={{
                  width: 44, height: 44, flexShrink: 0,
                  background: item.viranza_pick ? 'rgba(212,175,55,0.1)' : 'var(--dark4)',
                  border: `0.5px solid ${item.viranza_pick ? 'var(--gold)' : 'var(--border)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <i className={`ti ${categoryIcon(item.category)}`} style={{ fontSize: 20, color: item.viranza_pick ? 'var(--gold)' : 'var(--muted)' }} />
                </div>

                {/* Item info */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <p style={{ fontSize: 11, letterSpacing: '0.2em', color: 'var(--muted)', textTransform: 'uppercase' }}>
                      {item.category}
                    </p>
                    {item.viranza_pick && (
                      <span style={{ fontSize: 9, padding: '2px 7px', background: 'var(--gold)', color: 'var(--black)', fontWeight: 500, letterSpacing: '0.1em' }}>
                        VIRANZA
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: 15, color: 'var(--cream)', marginBottom: 4, fontWeight: 400 }}>{item.name}</p>
                  <p style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.6, marginBottom: 4 }}>{item.description}</p>
                  <p style={{ fontSize: 11, color: 'var(--gold)' }}>{item.color} · {item.price_range}</p>
                </div>

                {/* CTA */}
                {item.viranza_pick && (
                  <button
                    onClick={() => handleAddToCart(item)}
                    className="btn-gold-outline"
                    style={{ padding: '0.5rem 1rem', fontSize: 9, flexShrink: 0, alignSelf: 'center' }}
                  >
                    Add to Bag
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Styling tip */}
          <div style={{
            border: '0.5px solid var(--border)', padding: '1.25rem 1.5rem',
            background: 'rgba(212,175,55,0.04)', marginBottom: '2rem',
            display: 'flex', gap: '1rem', alignItems: 'flex-start',
          }}>
            <i className="ti ti-bulb" style={{ fontSize: 18, color: 'var(--gold)', flexShrink: 0, marginTop: 2 }} />
            <div>
              <p style={{ fontSize: 10, letterSpacing: '0.2em', color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 4 }}>Stylist Tip</p>
              <p style={{ fontSize: 16, color: 'var(--muted)', lineHeight: 1.7, fontStyle: 'italic', fontFamily: "'Cormorant Garamond', serif" }}>
                "{outfit.styling_tip}"
              </p>
            </div>
          </div>

          {/* Chat with stylist */}
          <div style={{ border: '0.5px solid var(--border)', background: 'var(--dark3)', marginBottom: '2rem' }}>
            <div style={{ padding: '1rem 1.5rem', borderBottom: '0.5px solid var(--border)' }}>
              <p style={{ fontSize: 12, color: 'var(--cream)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
                Chat with your stylist
              </p>
            </div>

            {/* Messages */}
            <div style={{ maxHeight: 280, overflowY: 'auto', padding: '1rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  }}
                >
                  <div style={{
                    maxWidth: '80%',
                    padding: '0.6rem 0.85rem',
                    fontSize: 13,
                    lineHeight: 1.6,
                    background: msg.role === 'user' ? 'var(--gold)' : 'var(--dark4)',
                    color: msg.role === 'user' ? 'var(--black)' : 'var(--cream)',
                    border: msg.role === 'assistant' ? '0.5px solid var(--border)' : 'none',
                  }}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div style={{ display: 'flex', gap: 4, padding: '0.6rem 0.85rem', width: 'fit-content', background: 'var(--dark4)', border: '0.5px solid var(--border)' }}>
                  {[0, 1, 2].map(i => (
                    <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--muted)', display: 'inline-block', animation: `bounce 1.2s ${i * 0.2}s ease-in-out infinite` }} />
                  ))}
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat input */}
            <div style={{ padding: '0.75rem 1rem', borderTop: '0.5px solid var(--border)', display: 'flex', gap: 8 }}>
              <input
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendChatMessage()}
                placeholder="Ask to swap a piece, change colour, adjust budget…"
                style={{
                  flex: 1, background: 'var(--dark2)', border: '0.5px solid var(--border)',
                  padding: '0.6rem 0.85rem', color: 'var(--cream)', fontSize: 12, outline: 'none',
                }}
              />
              <button
                onClick={sendChatMessage}
                disabled={chatLoading}
                className="btn-primary"
                style={{ padding: '0.6rem 1rem', fontSize: 10, opacity: chatLoading ? 0.5 : 1 }}
              >
                <i className="ti ti-send" />
              </button>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => { setStep('quiz'); setCurrentQ(0); setAnswers({}); setOutfit(null) }}
              className="btn-ghost"
              style={{ fontSize: 10 }}
            >
              <i className="ti ti-refresh" />Start Over
            </button>
            <button
              onClick={() => window.location.href = '/products'}
              className="btn-primary"
              style={{ fontSize: 10 }}
            >
              Shop The Look <i className="ti ti-arrow-right" />
            </button>
          </div>
        </div>

        <style>{`
          @keyframes bounce {
            0%, 80%, 100% { transform: scale(0); opacity: .3 }
            40% { transform: scale(1); opacity: 1 }
          }
        `}</style>
      </div>
    )
  }

  return null
}

// ── Helpers ───────────────────────────────────────────────────────
function Tag({ icon, text, highlight }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '4px 12px', fontSize: 11,
      background: highlight ? 'rgba(212,175,55,0.1)' : 'var(--dark3)',
      border: `0.5px solid ${highlight ? 'var(--gold)' : 'var(--border)'}`,
      color: highlight ? 'var(--gold)' : 'var(--muted)',
      letterSpacing: '0.05em',
    }}>
      <i className={`ti ${icon}`} style={{ fontSize: 13 }} />{text}
    </span>
  )
}

function categoryIcon(cat = '') {
  const c = cat.toLowerCase()
  if (c.includes('top') || c.includes('shirt') || c.includes('tee')) return 'ti-shirt'
  if (c.includes('bottom') || c.includes('pant') || c.includes('jean')) return 'ti-hanger'
  if (c.includes('outer') || c.includes('jacket') || c.includes('coat')) return 'ti-coat'
  if (c.includes('foot') || c.includes('shoe') || c.includes('sneaker')) return 'ti-shoe'
  if (c.includes('access') || c.includes('cap') || c.includes('bag')) return 'ti-sunglasses'
  return 'ti-hanger'
}
