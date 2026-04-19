import { createFileRoute, Link } from '@tanstack/react-router'
import { Flame, Handshake, ShieldCheck, Target, ChevronRight } from 'lucide-react'

export const Route = createFileRoute('/about')({
  component: AboutPage,
  head: () => ({
    meta: [
      { title: 'About Demetrius — Flip the Contract' },
      {
        name: 'description',
        content:
          "Meet Demetrius, founder of Flip the Contract. Five years in wholesale real estate, relationships with hedge funds and private investors, and a mission to teach wholesalers how to build the business the right way — with integrity.",
      },
    ],
  }),
})

const PRINCIPLES = [
  {
    num: 'i.',
    icon: Target,
    title: 'Your Numbers Are Your Reputation',
    body:
      'Investors buy your numbers before they ever buy the property. Accurate ARV. Honest rehab estimates. Clean exit analysis. This is the foundation of every relationship in this business worth building.',
  },
  {
    num: 'ii.',
    icon: Handshake,
    title: 'A Book, Not A List',
    body:
      'You do not need a thousand investors. You need a small group of credible buyers who trust what you tell them. Build the book. Protect the book. The book is the business.',
  },
  {
    num: 'iii.',
    icon: ShieldCheck,
    title: 'Be The Problem Solver You Promised',
    body:
      'Sellers came to you for a reason. You owe them transparency. You owe them consistent communication. You owe them the close you promised. Deliver on that, and the referrals will come on their own.',
  },
]

function AboutPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'transparent' }}>
      {/* Nav */}
      <nav
        style={{
          background: 'rgba(10,10,10,0.95)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid #3d4e65',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 56,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 6,
                background: 'linear-gradient(135deg, #ff7e5f, #ffb347)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 16,
                color: '#000',
              }}
            >
              FTC
            </div>
            <span
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 18,
                letterSpacing: '0.06em',
                color: '#f5f0eb',
              }}
            >
              Flip the Contract
            </span>
          </div>
          <Link to="/" style={{ fontSize: 13, color: '#888', textDecoration: 'none' }}>
            ← Back to Hub
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section
        className="about-hero"
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '64px 20px 40px',
          display: 'grid',
          gridTemplateColumns: '1.1fr 1fr',
          gap: 56,
          alignItems: 'center',
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 12,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#ff7e5f',
              fontWeight: 600,
              marginBottom: 20,
            }}
          >
            <span style={{ width: 28, height: 1, background: '#ff7e5f' }} />
            Founder &amp; Educator
          </div>
          <h1
            className="about-title"
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 'clamp(52px, 8vw, 96px)',
              lineHeight: 0.95,
              letterSpacing: '0.01em',
              margin: '0 0 24px',
              color: '#f5f0eb',
            }}
          >
            I'm{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #ff7e5f, #ffb347)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Demetrius.
            </span>
          </h1>
          <p
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 18,
              color: '#a09890',
              lineHeight: 1.6,
              maxWidth: 520,
              margin: 0,
            }}
          >
            Five years in wholesale real estate. I've built relationships with private
            investors, seasoned operators, and some of the largest hedge funds moving capital
            in this space. Today I teach the next generation of wholesalers how to build this
            business the right way.
          </p>
        </div>

        {/* Portrait Card */}
        <div style={{ position: 'relative', paddingBottom: 28, paddingRight: 28 }}>
          <div
            style={{
              aspectRatio: '4 / 5',
              borderRadius: 16,
              background:
                'linear-gradient(160deg, rgba(255,126,95,0.18), rgba(255,179,71,0.06) 45%, rgba(30,40,55,0.8))',
              border: '1px solid #3d4e65',
              boxShadow: '0 30px 60px -30px rgba(0,0,0,0.6)',
              overflow: 'hidden',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage:
                  'repeating-linear-gradient(45deg, rgba(255,126,95,0.04) 0 12px, transparent 12px 24px)',
                pointerEvents: 'none',
              }}
            />
            <div
              style={{
                position: 'relative',
                textAlign: 'center',
                padding: 32,
                maxWidth: 280,
              }}
            >
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 96,
                  lineHeight: 1,
                  letterSpacing: '0.02em',
                  background: 'linear-gradient(135deg, #ff7e5f, #ffb347)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  marginBottom: 16,
                }}
              >
                D
              </div>
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 20,
                  letterSpacing: '0.08em',
                  color: '#f5f0eb',
                  marginBottom: 8,
                }}
              >
                Demetrius
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: '#a09890',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                }}
              >
                Founder · Flip the Contract
              </div>
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              background: '#0a0a0a',
              border: '1px solid #3d4e65',
              color: '#f5f0eb',
              padding: '12px 18px',
              fontSize: 11,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              fontFamily: "'Bebas Neue', sans-serif",
            }}
          >
            <span style={{ color: '#ffb347', marginRight: 8, fontWeight: 700 }}>§</span>
            Founder, Flip the Contract
          </div>
        </div>
      </section>

      {/* Divider */}
      <div
        style={{
          maxWidth: 1200,
          margin: '24px auto 0',
          padding: '0 20px',
          display: 'flex',
          alignItems: 'center',
          gap: 20,
        }}
      >
        <div style={{ flex: 1, height: 1, background: '#2e3a4d' }} />
        <span
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            color: '#ff7e5f',
            fontSize: 24,
            letterSpacing: '0.1em',
          }}
        >
          §
        </span>
        <div style={{ flex: 1, height: 1, background: '#2e3a4d' }} />
      </div>

      {/* STORY 1 */}
      <section style={{ maxWidth: 780, margin: '0 auto', padding: '64px 20px 24px' }}>
        <div
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            color: '#ff7e5f',
            fontSize: 14,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            marginBottom: 12,
          }}
        >
          My Story
        </div>
        <h2
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 'clamp(32px, 5vw, 52px)',
            lineHeight: 1.05,
            letterSpacing: '0.02em',
            color: '#f5f0eb',
            margin: '0 0 32px',
          }}
        >
          Five years. Thousands of conversations.{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #ff7e5f, #ffb347)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            One lesson that changed everything.
          </span>
        </h2>

        <StoryP>
          I have spent the last five years building a career in wholesale real estate, and the
          business has rewarded me well. But if I am being honest with you, the income is not
          what I am most proud of. The relationships are. Authentic, long standing
          relationships with private investors, seasoned operators, and some of the largest
          hedge funds active in this space.
        </StoryP>
        <StoryP>
          Along the way, I earned the top sales position at an investment brokerage. That
          experience taught me something I did not expect to learn. The professionals who
          consistently succeed in this industry are not the ones generating the most leads.
          They are the ones who understand how to build and protect the right relationships.
        </StoryP>
        <StoryP>
          Here is what most new wholesalers fail to grasp. Wholesale real estate is a numbers
          business, but not in the way most people assume.{' '}
          <strong style={{ color: '#f5f0eb' }}>
            Investors do not buy the property. They buy the numbers you present to them.
          </strong>{' '}
          Your ARV. Your rehab estimate. Your exit strategy. If any part of that analysis is
          inaccurate, you do not simply lose the deal. You lose the investor. And in this
          business, losing an investor costs significantly more than losing a single
          transaction ever could.
        </StoryP>
        <StoryP>
          Here is the truth I want every new wholesaler to understand. You only need{' '}
          <strong style={{ color: '#f5f0eb' }}>two to four serious investors</strong> who
          reliably take your call. That is the entire secret. Not a thousand leads. Not an
          oversized buyer list. A small, trusted circle of credible buyers who respect your
          numbers and value your judgment. Build that foundation, and the rest of your year
          takes care of itself.
        </StoryP>
      </section>

      {/* STATS */}
      <section
        style={{
          maxWidth: 1200,
          margin: '32px auto',
          padding: '40px 20px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
          borderTop: '1px solid #2e3a4d',
          borderBottom: '1px solid #2e3a4d',
          background:
            'linear-gradient(180deg, rgba(255,126,95,0.03), rgba(30,40,55,0.15))',
        }}
      >
        <Stat value="5" label={<>Years In<br />The Industry</>} />
        <Stat value="#1" label={<>Sales Rep At An<br />Investment Brokerage</>} />
        <Stat value="2—4" label={<>Serious Investors<br />Is All It Takes</>} />
      </section>

      {/* STORY 2 */}
      <section style={{ maxWidth: 780, margin: '0 auto', padding: '48px 20px 24px' }}>
        <div
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            color: '#ff7e5f',
            fontSize: 14,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            marginBottom: 12,
          }}
        >
          The Other Side
        </div>
        <h2
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 'clamp(32px, 5vw, 52px)',
            lineHeight: 1.05,
            letterSpacing: '0.02em',
            color: '#f5f0eb',
            margin: '0 0 32px',
          }}
        >
          The part nobody talks about:{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #ff7e5f, #ffb347)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            the seller.
          </span>
        </h2>

        <StoryP>
          Investors are only half of this business. The other half is the person on the
          selling side. The landlord who has grown tired of managing tenants. The owner who
          needs to move on quickly. The family working to settle an estate after a loved one
          has passed. And I must be honest with you about something. Our industry has
          developed a reputation, and it is not a favorable one. Wholesalers are too often
          seen as dishonest. As people who care only about the transaction, not the home or
          the human being sitting across the table.
        </StoryP>
        <StoryP>
          I built my entire career refusing to be that kind of wholesaler.{' '}
          <strong style={{ color: '#f5f0eb' }}>
            Integrity. Transparency. Following through on every commitment I make.
          </strong>{' '}
          I tell sellers the truth about what I am doing and why I am doing it. I provide
          honest feedback throughout the process. I send regular updates without the seller
          ever having to ask for one. And I never forget whose door I walked through to earn
          that contract.
        </StoryP>

        {/* Pull quote */}
        <div
          style={{
            margin: '48px 0',
            padding: '36px 24px',
            borderTop: '1px solid #2e3a4d',
            borderBottom: '1px solid #2e3a4d',
            textAlign: 'center',
            background:
              'linear-gradient(180deg, rgba(255,126,95,0.04), rgba(30,40,55,0.0))',
          }}
        >
          <blockquote
            style={{
              fontFamily: "'Courier Prime', monospace",
              fontStyle: 'italic',
              fontSize: 'clamp(20px, 2.6vw, 28px)',
              lineHeight: 1.4,
              color: '#f5f0eb',
              maxWidth: 620,
              margin: 0,
              display: 'inline-block',
            }}
          >
            <span style={{ color: '#ff7e5f', marginRight: 6, fontWeight: 700 }}>“</span>
            You are selling someone's childhood home. Their first purchase. The investment
            they built to pass something on to their family. That is not a transaction. That
            is a trust.
            <span style={{ color: '#ff7e5f', marginLeft: 6, fontWeight: 700 }}>”</span>
          </blockquote>
        </div>

        <StoryP>
          At the end of the day, that owner chose you for a reason. Perhaps it was the
          language in your contract. Perhaps it was the price you offered. Perhaps it was the
          speed of the close. Perhaps they simply preferred not to work with an agent. The
          reason itself does not matter. Your obligation to them does.{' '}
          <strong style={{ color: '#f5f0eb' }}>
            You owe that seller exactly what you promised them.
          </strong>{' '}
          That is the entire responsibility of this role. That is the entire business.
        </StoryP>
      </section>

      {/* PRINCIPLES */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '64px 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: 44 }}>
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              color: '#ff7e5f',
              fontSize: 14,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              marginBottom: 12,
            }}
          >
            What I Teach
          </div>
          <h2
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 'clamp(32px, 5vw, 52px)',
              lineHeight: 1.05,
              letterSpacing: '0.02em',
              color: '#f5f0eb',
              margin: 0,
            }}
          >
            Three principles.{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #ff7e5f, #ffb347)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Without compromise.
            </span>
          </h2>
        </div>

        <div
          className="about-principles"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 20,
          }}
        >
          {PRINCIPLES.map(({ num, icon: Icon, title, body }) => (
            <div
              key={title}
              style={{
                position: 'relative',
                background: 'rgba(30,40,55,0.5)',
                border: '1px solid #3d4e65',
                borderRadius: 14,
                padding: '28px 22px 24px',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: -14,
                  left: 20,
                  background: 'linear-gradient(135deg, #ff7e5f, #ffb347)',
                  color: '#0a0a0a',
                  fontFamily: "'Bebas Neue', sans-serif",
                  padding: '4px 12px',
                  borderRadius: 6,
                  fontSize: 16,
                  letterSpacing: '0.08em',
                  fontWeight: 700,
                }}
              >
                {num}
              </div>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background:
                    'linear-gradient(135deg, rgba(255,126,95,0.18), rgba(255,179,71,0.08))',
                  border: '1px solid rgba(255,126,95,0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ff7e5f',
                  marginBottom: 16,
                }}
              >
                <Icon size={20} />
              </div>
              <h3
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 22,
                  letterSpacing: '0.03em',
                  color: '#f5f0eb',
                  margin: '0 0 10px',
                  lineHeight: 1.2,
                }}
              >
                {title}
              </h3>
              <p
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 14,
                  color: '#a09890',
                  lineHeight: 1.65,
                  margin: 0,
                }}
              >
                {body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CLOSING */}
      <section
        style={{
          maxWidth: 900,
          margin: '0 auto',
          padding: '72px 20px 48px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            color: '#ff7e5f',
            fontSize: 14,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            marginBottom: 12,
          }}
        >
          Why I Built This
        </div>
        <h2
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 'clamp(36px, 6vw, 60px)',
            lineHeight: 1.05,
            letterSpacing: '0.02em',
            color: '#f5f0eb',
            margin: '0 0 24px',
          }}
        >
          I built Flip the Contract on{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #ff7e5f, #ffb347)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            integrity.
          </span>
        </h2>
        <p
          style={{
            fontFamily: "'DM Sans', sans-serif",
            color: '#a09890',
            fontSize: 17,
            lineHeight: 1.7,
            maxWidth: 580,
            margin: '0 auto 36px',
          }}
        >
          The mission is straightforward. Teach wholesalers how to wholesale properly, and
          teach them how to operate a business with integrity while they do it. Be the
          problem solver you committed to being when you chose this path. That is what Flip
          the Contract was built to deliver. I invite you to look around.
        </p>

        <div style={{ marginBottom: 32 }}>
          <div
            style={{
              display: 'inline-block',
              fontFamily: "'Courier Prime', monospace",
              fontStyle: 'italic',
              fontSize: 38,
              color: '#ffb347',
              transform: 'rotate(-3deg)',
              padding: '8px 32px 12px',
              borderBottom: '1px solid #3d4e65',
              minWidth: 220,
            }}
          >
            Demetrius
          </div>
          <div
            style={{
              fontSize: 11,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: '#6b6560',
              fontWeight: 600,
              marginTop: 14,
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Founder, Flip the Contract
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 12,
            justifyContent: 'center',
            flexWrap: 'wrap',
            marginTop: 12,
          }}
        >
          <Link
            to="/getting-started"
            className="btn-orange"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '14px 28px',
              fontSize: 15,
              textDecoration: 'none',
            }}
          >
            <Flame size={16} /> Start Wholesaling Today
          </Link>
          <Link
            to="/contact"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '14px 24px',
              fontSize: 14,
              background: 'transparent',
              border: '1px solid #3d4e65',
              borderRadius: 10,
              color: '#f5f0eb',
              fontFamily: "'DM Sans', sans-serif",
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            Get In Touch <ChevronRight size={14} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid #2e3a4d',
          background: '#1a2030',
          padding: '24px 20px',
          textAlign: 'center',
        }}
      >
        <span style={{ fontSize: 12, color: '#555', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          © 2026 Flip the Contract · Built On <span style={{ color: '#ff7e5f' }}>Integrity</span>
        </span>
      </footer>

      <style>{`
        @media (max-width: 820px) {
          .about-hero {
            grid-template-columns: 1fr !important;
            gap: 40px !important;
          }
        }
      `}</style>
    </div>
  )
}

function StoryP({ children }: { children: React.ReactNode }) {
  return (
    <p
      style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 17,
        lineHeight: 1.75,
        color: '#a09890',
        margin: '0 0 20px',
      }}
    >
      {children}
    </p>
  )
}

function Stat({ value, label }: { value: string; label: React.ReactNode }) {
  return (
    <div style={{ textAlign: 'center', padding: '16px 12px' }}>
      <div
        style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 'clamp(48px, 6vw, 72px)',
          lineHeight: 1,
          letterSpacing: '0.02em',
          background: 'linear-gradient(135deg, #ff7e5f, #ffb347)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}
      >
        {value}
      </div>
      <div
        style={{
          marginTop: 10,
          fontSize: 11,
          letterSpacing: '0.22em',
          textTransform: 'uppercase',
          color: '#a09890',
          fontWeight: 600,
          lineHeight: 1.5,
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        {label}
      </div>
    </div>
  )
}
