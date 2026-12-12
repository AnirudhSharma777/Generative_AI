import { BookMarked, BookOpenCheck, Clock3, Code2, ImagePlus, Info, KeyRound, Layers, MessageSquareText, Network, Rocket, Settings2, ShieldCheck, Terminal, TriangleAlert, UserRound } from 'lucide-react'
import type { ComponentType, ReactNode } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useOutletContext } from 'react-router-dom'
import { WorkspaceHeader } from '../components/common/WorkspaceHeader'
import type { WorkspaceContext } from './WorkspaceLayout'

/* ---------- Small presentational helpers ---------- */

function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="inline-flex min-w-[1.6rem] items-center justify-center rounded-md border border-line-strong bg-night px-1.5 py-0.5 font-mono text-[11px] font-semibold text-paper shadow-[inset_0_-1px_0_rgba(255,255,255,0.06)]">{children}</kbd>
}

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-md bg-paper/[0.06] px-1.5 py-0.5 font-mono text-[12.5px] text-mint">{children}</code>
}

function Callout({ tone = 'info', title, children }: { tone?: 'info' | 'warning'; title: string; children: ReactNode }) {
  const Icon = tone === 'warning' ? TriangleAlert : Info
  const toneClass = tone === 'warning' ? 'border-danger/25 bg-danger/[0.06] text-danger' : 'border-mint/20 bg-mint/[0.06] text-mint'
  return (
    <div className={`mt-5 flex gap-3 rounded-xl border p-4 ${toneClass}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="text-sm leading-6">
        <p className="font-semibold">{title}</p>
        <div className="mt-1 text-muted">{children}</div>
      </div>
    </div>
  )
}

function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="mt-5 space-y-3">
      {items.map((item, index) => (
        <li key={index} className="flex gap-3 text-sm leading-6 text-muted">
          <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-mint/10 text-xs font-bold text-mint ring-1 ring-inset ring-mint/20">{index + 1}</span>
          <span className="min-w-0 pt-px">{item}</span>
        </li>
      ))}
    </ol>
  )
}

function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="mt-4 space-y-2.5">
      {items.map((item, index) => (
        <li key={index} className="flex gap-3 text-sm leading-6 text-muted">
          <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-mint" aria-hidden="true" />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  )
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="mt-5 overflow-x-auto rounded-xl border border-line">
      <table className="w-full min-w-[520px] border-collapse text-left text-sm">
        <thead className="bg-night-card">
          <tr>{head.map((cell) => <th key={cell} scope="col" className="border-b border-line px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{cell}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-b border-line last:border-b-0">
              {row.map((cell, cellIndex) => <td key={cellIndex} className={`px-4 py-3 align-top leading-6 ${cellIndex === 0 ? 'font-medium text-paper' : 'text-muted'}`}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Pre({ children }: { children: string }) {
  return <pre className="mt-4 overflow-x-auto rounded-xl border border-line bg-night p-4 font-mono text-[12.5px] leading-6 text-paper/90">{children}</pre>
}

function H3({ children }: { children: ReactNode }) {
  return <h3 className="mt-8 text-[15px] font-semibold text-paper">{children}</h3>
}

function P({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-sm leading-7 text-muted">{children}</p>
}

/* ---------- Content ---------- */

interface DocSection {
  id: string
  title: string
  icon: ComponentType<{ className?: string }>
  summary: string
  body: ReactNode
}

const userGuide: DocSection[] = [
  {
    id: 'getting-started',
    title: 'Getting started',
    icon: Rocket,
    summary: 'Use Orbit as a guest right away, or create an account to keep your work.',
    body: (
      <>
        <P>Orbit has three tools, all in the sidebar: <strong className="text-paper">Chat</strong> for open conversation, <strong className="text-paper">Image studio</strong> for turning text into pictures, and <strong className="text-paper">Document assistant</strong> for asking questions about your own files.</P>
        <Table
          head={['', 'Guest', 'Account']}
          rows={[
            ['Chat', 'Yes', 'Yes'],
            ['Chat history', 'This browser tab only, up to 24 hours', 'Kept in your account, on any device'],
            ['Image studio', 'No', 'Yes, 5 images a day'],
            ['Document assistant', 'No', 'Yes'],
          ]}
        />
        <P>The header always shows where you stand: a <strong className="text-paper">Guest · temporary</strong> badge with Log in and Sign up buttons, or your avatar once you're signed in.</P>
      </>
    ),
  },
  {
    id: 'chat',
    title: 'Chat',
    icon: MessageSquareText,
    summary: 'Ask anything, follow up, and pick up old conversations from the sidebar.',
    body: (
      <>
        <Steps items={[
          <>Click <strong className="text-paper">New chat</strong> in the sidebar, or just start typing on the welcome screen. The suggestion cards (Explore, Learn, Write) fill in a starter prompt for you.</>,
          <>Press <Kbd>Enter</Kbd> to send. Use <Kbd>Shift</Kbd> + <Kbd>Enter</Kbd> for a new line.</>,
          <>While Orbit is replying you'll see a typing indicator. The send button stays disabled until the reply arrives, so a message can't be sent twice.</>,
        ]} />
        <H3>Replies</H3>
        <Bullets items={[
          'Replies support formatting: headings, lists, tables, links and code blocks with syntax highlighting.',
          <>Hover a reply and click <strong className="text-paper">Copy</strong> to copy it to your clipboard.</>,
          'Orbit remembers the earlier messages in the same conversation (up to the last 100), so you can ask follow-up questions naturally. Each conversation is separate.',
        ]} />
        <H3>Managing conversations</H3>
        <Bullets items={[
          'A new conversation is named automatically after your first message. You can rename it at any time.',
          <>Use <strong className="text-paper">Search conversations</strong> in the sidebar to filter by title.</>,
          <>Open the <strong className="text-paper">⋯</strong> menu on a conversation to <strong className="text-paper">rename</strong> or <strong className="text-paper">delete</strong> it. Deleting removes the conversation and all its messages permanently.</>,
          'On a large screen you can collapse the sidebar to icons with the button next to the logo. On a phone, open it with the menu button at the top left.',
        ]} />
        <Callout title="Making images from chat">
          If your message contains the word “image” or “images”, Orbit treats it as an image request and draws one for you in the chat. This uses your daily image allowance. Guests are taken to the login page first, and the message is kept so you don't have to retype it.
        </Callout>
      </>
    ),
  },
  {
    id: 'guest-mode',
    title: 'Guest mode',
    icon: Clock3,
    summary: 'Chat without an account. Your chats stay private to the tab you are using.',
    body: (
      <>
        <P>You can use Chat without signing up. Guest chats appear in the sidebar under <strong className="text-paper">Temporary chats</strong> and work just like normal ones: you can rename, delete and search them.</P>
        <Bullets items={[
          'Guest chats belong to the current browser tab. Opening Orbit in a new tab or window starts a fresh, empty session.',
          'Closing the tab ends the session, and its chats can no longer be opened.',
          'Guest chats are deleted automatically 24 hours after their last message.',
        ]} />
        <Callout title="Keep your guest chats">
          Log in or sign up from the same tab and every chat from that tab moves into your account. A message confirms how many were saved.
        </Callout>
      </>
    ),
  },
  {
    id: 'accounts',
    title: 'Accounts & signing in',
    icon: UserRound,
    summary: 'Create an account with your email, verify it with a code, and log in.',
    body: (
      <>
        <H3>Creating an account</H3>
        <Steps items={[
          <>Go to <Link to="/register" className="font-medium text-mint hover:underline">Sign up</Link> and enter your name, email and a password of at least 8 characters.</>,
          'We email you a 6-digit verification code. It is valid for 10 minutes.',
          'Enter the code to verify your email. You are signed in straight away.',
        ]} />
        <Bullets items={[
          'You have 5 attempts per code. After that, request a new one.',
          'You can ask for a new code once every 60 seconds.',
          'You must verify your email before you can log in.',
        ]} />
        <H3>Logging in and out</H3>
        <P>Log in with your email and password. You stay signed in until your session expires, then you'll be asked to log in again. To log out, use the button next to your name at the bottom of the sidebar, or open your avatar menu in the header. Logging out takes you back to guest chat.</P>
      </>
    ),
  },
  {
    id: 'image-studio',
    title: 'Image studio',
    icon: ImagePlus,
    summary: 'Describe a picture in words and Orbit generates it. Requires an account.',
    body: (
      <>
        <Steps items={[
          <>Open <strong className="text-paper">Image studio</strong> from the sidebar.</>,
          'Describe what you want to see, between 3 and 1,000 characters. Details about subject, style, lighting and mood give better results.',
          <>Click <strong className="text-paper">Generate image</strong>. You can also start from one of the suggestion chips. The new image appears in the preview and is added to your library.</>,
        ]} />
        <Bullets items={[
          <>You can create <strong className="text-paper">5 images per day</strong>. The meter at the top shows how many you have left. It resets at midnight UTC.</>,
          'If a generation fails, it does not count toward your limit.',
          <>Every image you make is saved in your library. Select one to preview it, or open the full-size version. Use <strong className="text-paper">Refresh library</strong> to reload the list.</>,
        ]} />
      </>
    ),
  },
  {
    id: 'document-assistant',
    title: 'Document assistant',
    icon: BookOpenCheck,
    summary: 'Upload your files and ask questions. Answers come only from what you uploaded.',
    body: (
      <>
        <Steps items={[
          <>Open <strong className="text-paper">Document assistant</strong> from the sidebar.</>,
          'Drag a file into the upload area or click to choose one: PDF, TXT or Markdown (.md), up to 10 MB.',
          'Wait for it to finish processing, then ask a question in the box at the bottom.',
        ]} />
        <Bullets items={[
          'Answers are based only on your own documents. If nothing relevant is found, Orbit says the information is not available rather than guessing.',
          'Questions search across every document you have uploaded, not only the ones listed on screen.',
          'Each question is answered on its own, so include the full context instead of relying on a previous question.',
          'Uploading the same file twice is rejected.',
        ]} />
        <Callout title="After a page reload">
          The file list and the questions on this page clear when you reload, but the documents you uploaded stay in your account and can still be searched.
        </Callout>
      </>
    ),
  },
]

const technicalGuide: DocSection[] = [
  {
    id: 'architecture',
    title: 'Architecture',
    icon: Layers,
    summary: 'A React single-page app talking to a FastAPI backend.',
    body: (
      <>
        <Table
          head={['Layer', 'Technology']}
          rows={[
            ['Frontend', 'React 18, TypeScript, Vite, Tailwind CSS, React Router'],
            ['Backend', 'FastAPI (Python) with async MongoDB (Motor)'],
            ['Chat model', <>Google Gemini, with fallback models set by <Code>GEMINI_FALLBACK_MODELS</Code></>],
            ['Documents (RAG)', <>Gemini embeddings (<Code>gemini-embedding-001</Code>) stored in PostgreSQL with pgvector</>],
            ['Images', 'Cloudflare Workers AI for generation, Cloudinary for storage'],
            ['Email', 'SMTP for verification codes'],
          ]}
        />
        <H3>Frontend layout</H3>
        <Bullets items={[
          <><Code>src/lib/api.ts</Code>: the single API client. It adds auth headers, parses errors and owns every endpoint path.</>,
          <><Code>src/context/AuthContext.tsx</Code>: login, registration, verification and token state.</>,
          <><Code>src/hooks/useChat.ts</Code>, <Code>useImages.ts</Code>, <Code>useRag.ts</Code>: state and API calls for each tool.</>,
          <><Code>src/pages/WorkspaceLayout.tsx</Code>: the sidebar shell shared by Chat, Image studio, Document assistant and these docs.</>,
        ]} />
      </>
    ),
  },
  {
    id: 'auth-sessions',
    title: 'Authentication & guest sessions',
    icon: ShieldCheck,
    summary: 'JWT bearer tokens for accounts and a per-tab session ID for guests.',
    body: (
      <>
        <H3>Signed-in users</H3>
        <P>Login and OTP verification return a JWT access token. The client stores it with its expiry and sends it on every request as <Code>Authorization: Bearer &lt;token&gt;</Code>. A <Code>401</Code> on a request that carried a token signs the user out.</P>
        <H3>Guests</H3>
        <Bullets items={[
          <>On the first conversation request, the client creates an ID with <Code>crypto.randomUUID()</Code> and stores it in <strong className="text-paper">sessionStorage</strong> under <Code>anonymous_session_id</Code>. It is never written to localStorage, which is why guest chats are per tab.</>,
          <>Conversation requests without a token send it as the <Code>X-Session-ID</Code> header. Creating a conversation also sends it in the body as <Code>session_id</Code>, which is where the create endpoint reads it.</>,
          <>Guest conversations are saved with <Code>is_temporary: true</Code> and an <Code>expires_at</Code> 24 hours ahead. A MongoDB TTL index deletes them, and their messages, once that time passes.</>,
        ]} />
        <H3>Claiming guest chats</H3>
        <P>Right after a successful login or verification, and before the conversation list reloads, the client calls <Code>POST /conversations/claim-anonymous</Code> with both the new token and the tab's <Code>X-Session-ID</Code>. The backend moves those conversations to the user and makes them permanent. If the claim fails, the user stays signed in.</P>
      </>
    ),
  },
  {
    id: 'api-reference',
    title: 'API reference',
    icon: Network,
    summary: 'Every endpoint the frontend uses. All paths start with /api/v1.',
    body: (
      <>
        <H3>Auth</H3>
        <Table
          head={['Endpoint', 'Purpose', 'Access']}
          rows={[
            [<Code>POST /auth/register</Code>, 'Create an account and email a verification code', 'Public'],
            [<Code>POST /auth/verify-otp</Code>, 'Verify the code; returns an access token', 'Public'],
            [<Code>POST /auth/resend-otp</Code>, 'Send a new code (once per 60 s)', 'Public'],
            [<Code>POST /auth/login</Code>, 'Exchange email and password for an access token', 'Public'],
          ]}
        />
        <H3>Conversations</H3>
        <Table
          head={['Endpoint', 'Purpose', 'Access']}
          rows={[
            [<Code>POST /conversations/</Code>, 'Create a conversation', 'Token or session'],
            [<Code>GET /conversations/</Code>, 'List your conversations', 'Token or session'],
            [<Code>GET /conversations/{'{id}'}</Code>, 'Get a conversation with its messages', 'Token or session'],
            [<Code>PATCH /conversations/{'{id}'}</Code>, 'Rename a conversation', 'Token or session'],
            [<Code>DELETE /conversations/{'{id}'}</Code>, 'Delete a conversation and its messages', 'Token or session'],
            [<Code>POST /conversations/{'{id}'}/messages</Code>, 'Save a message without generating a reply', 'Token or session'],
            [<Code>POST /conversations/{'{id}'}/chat</Code>, 'Send a message and get the AI reply', 'Token or session'],
            [<Code>POST /conversations/claim-anonymous</Code>, 'Move guest chats into the signed-in account', 'Token and session'],
          ]}
        />
        <P>Every conversation endpoint checks ownership: users only see their own conversations, and guests only those created with their session ID. Anything else returns <Code>404</Code>.</P>
        <H3>Images and documents</H3>
        <Table
          head={['Endpoint', 'Purpose', 'Access']}
          rows={[
            [<Code>POST /images/generate</Code>, 'Generate an image from a prompt', 'Token'],
            [<Code>GET /images/</Code>, 'List your generated images', 'Token'],
            [<Code>GET /images/usage</Code>, "Today's usage: used, limit, remaining", 'Token'],
            [<Code>POST /rag/upload</Code>, 'Upload a document (multipart form field file)', 'Token'],
            [<Code>POST /rag/ask</Code>, 'Ask a question about your documents', 'Token'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'limits',
    title: 'Limits & rules',
    icon: KeyRound,
    summary: 'Validation rules and quotas, enforced by the backend.',
    body: (
      <Table
        head={['Rule', 'Value']}
        rows={[
          ['Name', '2–100 characters'],
          ['Password', '8–128 characters'],
          ['Verification code', '6 digits, valid 10 minutes, 5 attempts, resend after 60 s'],
          ['Guest chat lifetime', '24 hours after the last message'],
          ['Chat memory', 'Last 100 messages of the conversation'],
          ['Image prompt', '3–1,000 characters'],
          ['Images per day', '5 per account, reset at midnight UTC; failed attempts are refunded'],
          ['Document upload', 'PDF, TXT or MD; up to 10 MB; duplicates rejected'],
          ['Document question', 'Up to 2,000 characters'],
        ]}
      />
    ),
  },
  {
    id: 'configuration',
    title: 'Configuration',
    icon: Settings2,
    summary: 'Environment variables for the frontend and backend.',
    body: (
      <>
        <H3>Frontend (frontend/.env)</H3>
        <Table
          head={['Variable', 'Purpose']}
          rows={[
            [<Code>VITE_API_BASE_URL</Code>, <>Backend URL, for example <Code>http://127.0.0.1:8000</Code>. It is the only place the URL is set.</>],
          ]}
        />
        <H3>Backend (.env in the project root)</H3>
        <Table
          head={['Variable', 'Purpose']}
          rows={[
            [<><Code>MONGODB_URI</Code>, <Code>MONGODB_DB</Code></>, 'Users, conversations, messages and images'],
            [<><Code>POSTGRES_HOST</Code>, <Code>POSTGRES_PORT</Code>, <Code>POSTGRES_DB</Code>, <Code>POSTGRES_USER</Code>, <Code>POSTGRES_PASSWORD</Code></>, 'Document chunks and embeddings (pgvector)'],
            [<><Code>JWT_SECRET_KEY</Code>, <Code>JWT_ALGORITHM</Code>, <Code>JWT_ACCESS_TOKEN_EXPIRE_HOURS</Code></>, 'Access token signing and lifetime'],
            [<Code>OTP_SECRET</Code>, 'Hashes verification codes'],
            [<><Code>GEMINI_APIKEY</Code>, <Code>GEMINI_MODEL</Code>, <Code>GEMINI_FALLBACK_MODELS</Code></>, 'Chat, document answers and embeddings'],
            [<><Code>CLOUDFLARE_ACCOUNT_ID</Code>, <Code>CLOUDFLARE_API_TOKEN</Code>, <Code>CLOUDFLARE_IMAGE_MODEL</Code></>, 'Image generation'],
            [<><Code>CLOUDINARY_CLOUD_NAME</Code>, <Code>CLOUDINARY_API_KEY</Code>, <Code>CLOUDINARY_API_SECRET</Code></>, 'Image hosting'],
            [<><Code>SMTP_HOST</Code>, <Code>SMTP_PORT</Code>, <Code>SMTP_EMAIL</Code>, <Code>SMTP_PASSWORD</Code></>, 'Sending verification emails'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'running-locally',
    title: 'Running locally',
    icon: Terminal,
    summary: 'Start the backend and frontend in two terminals.',
    body: (
      <>
        <H3>Backend</H3>
        <Pre>{`# from the project root, with your virtual environment active
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000`}</Pre>
        <H3>Frontend</H3>
        <Pre>{`cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and production build`}</Pre>
        <Callout tone="warning" title="CORS">
          The backend only accepts requests from <Code>http://localhost:5173</Code> and <Code>http://127.0.0.1:5173</Code>. If you serve the frontend from another address, add it to <Code>allow_origins</Code> in <Code>app/main.py</Code>.
        </Callout>
        <Callout title="Changed the Tailwind config?">
          Restart <Code>npm run dev</Code>. A running dev server keeps the old config, which can cause errors such as “class does not exist”.
        </Callout>
      </>
    ),
  },
]

const parts = [
  { id: 'user-guide', label: 'User guide', icon: BookMarked, sections: userGuide },
  { id: 'technical', label: 'Technical reference', icon: Code2, sections: technicalGuide },
]
const allSections = [...userGuide, ...technicalGuide]

/* ---------- Page ---------- */

const SCROLL_OFFSET = 24

export function DocsPage() {
  const workspace = useOutletContext<WorkspaceContext>()
  const location = useLocation()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = useState(allSections[0].id)

  // Scroll only the docs pane (scrollIntoView would also shift the app shell around it).
  const scrollToSection = useCallback((id: string, behavior: ScrollBehavior = 'auto') => {
    const root = scrollRef.current
    const element = document.getElementById(id)
    if (!root || !element) return
    const top = element.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - SCROLL_OFFSET
    root.scrollTo({ top, behavior })
  }, [])

  // Jump to a deep-linked section (e.g. /docs#guest-mode) once the page has rendered.
  useEffect(() => {
    const id = location.hash.slice(1)
    if (!id) return
    scrollToSection(id)
    setActiveId(id)
  }, [location.hash, scrollToSection])

  // Highlight the last section whose heading has scrolled past the top of the pane.
  useEffect(() => {
    const root = scrollRef.current
    if (!root) return
    const update = () => {
      const rootTop = root.getBoundingClientRect().top
      let current = allSections[0].id
      for (const section of allSections) {
        const element = document.getElementById(section.id)
        if (element && element.getBoundingClientRect().top - rootTop <= SCROLL_OFFSET + 40) current = section.id
      }
      // At the very bottom, the last short sections can never reach the top: select the final one.
      if (root.scrollTop + root.clientHeight >= root.scrollHeight - 4) current = allSections[allSections.length - 1].id
      setActiveId(current)
    }
    root.addEventListener('scroll', update, { passive: true })
    return () => root.removeEventListener('scroll', update)
  }, [])

  const jumpTo = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault()
    scrollToSection(id, 'smooth')
    window.history.replaceState(null, '', `#${id}`)
    setActiveId(id)
  }

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-night">
      <WorkspaceHeader
        icon={<BookMarked className="h-4 w-4" />}
        title="Docs"
        subtitle="How every feature works"
        onOpenSidebar={() => workspace.setSidebarOpen(true)}
      />

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-6xl gap-10 px-4 py-8 sm:px-8 sm:py-10">
          {/* Table of contents */}
          <nav aria-label="On this page" className="sticky top-6 hidden max-h-[calc(100dvh-8rem)] w-56 shrink-0 self-start overflow-y-auto lg:block">
            {parts.map((part) => (
              <div key={part.id} className="mb-6">
                <p className="section-label flex items-center gap-2 px-3"><part.icon className="h-3.5 w-3.5" /> {part.label}</p>
                <ul className="mt-2 space-y-0.5 border-l border-line">
                  {part.sections.map((section) => {
                    const isActive = activeId === section.id
                    return (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          onClick={(event) => jumpTo(event, section.id)}
                          aria-current={isActive ? 'location' : undefined}
                          className={`-ml-px block border-l-2 py-1.5 pl-4 pr-2 text-[13px] transition ${isActive ? 'border-mint font-medium text-mint' : 'border-transparent text-muted hover:border-line-strong hover:text-paper'}`}
                        >
                          {section.title}
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <article className="min-w-0 max-w-3xl flex-1">
            <div className="animate-fade-up">
              <p className="eyebrow">Documentation</p>
              <h2 className="page-title mt-2">Everything Orbit can do.</h2>
              <p className="mt-3 max-w-xl text-[15px] leading-7 text-muted">A guide to each feature for everyday use, followed by a technical reference for developers working on the project.</p>
            </div>

            {/* Mobile section jump list */}
            <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
              {allSections.map((section) => (
                <a key={section.id} href={`#${section.id}`} onClick={(event) => jumpTo(event, section.id)} className="chip shrink-0">
                  <section.icon className="h-3.5 w-3.5" /> {section.title}
                </a>
              ))}
            </div>

            {parts.map((part) => (
              <div key={part.id} className="mt-12">
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-mint text-ink"><part.icon className="h-4 w-4" /></span>
                  <h2 className="text-lg font-semibold text-paper">{part.label}</h2>
                  <span className="h-px flex-1 bg-line" aria-hidden="true" />
                </div>
                {part.sections.map((section) => (
                  <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="card mt-5 scroll-mt-6 p-5 sm:p-7">
                    <div className="flex items-start gap-3.5">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mint/10 text-mint ring-1 ring-inset ring-mint/20"><section.icon className="h-5 w-5" /></span>
                      <div className="min-w-0">
                        <h2 id={`${section.id}-title`} className="text-xl font-semibold tracking-[-0.01em] text-paper">
                          <a href={`#${section.id}`} onClick={(event) => jumpTo(event, section.id)} className="hover:text-mint">{section.title}</a>
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-muted">{section.summary}</p>
                      </div>
                    </div>
                    <div className="mt-2">{section.body}</div>
                  </section>
                ))}
              </div>
            ))}

            <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-night-panel p-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <MessageSquareText className="h-5 w-5 text-mint" />
                <p className="text-sm text-muted">Ready to try it? Start a conversation, no account needed.</p>
              </div>
              <Link to="/" className="btn btn-primary btn-md">Open chat</Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
