import { useEffect, useMemo, useRef, useState, type Dispatch, type Ref } from 'react';
import { Page } from '../components/Page';
import { NavBar } from '../components/Nav';
import { CloseX } from '../components/Success';
import { TERMS } from '../learn/glossary';
import { openTerm } from '../learn/Info';
import type { Action } from '../state';
import { SHELVES, shelfOf, subjectOf } from './shelves';
import { termsFor } from './links';
import type { Marker, Question, ShelfId, Subject, View } from './types';
import { AtlasStage, type Dot } from './viewer';

/* The Farm atlas page (src/atlas/types.ts): shelves down the left, a shelf's subjects as tiles; a subject opens over
   the page with its 3D model on the left and Parts, About, Lesson and Quiz on the right. */

export function AtlasPage({ dispatch, shelf = 'seeds', item }: { dispatch: Dispatch<Action>; shelf?: ShelfId; item?: string }) {
  const here = shelfOf(shelf);
  const subject = item ? subjectOf(shelf, item) : undefined;
  const go = (sh: ShelfId, it?: string) => dispatch({ type: 'open', modal: { kind: 'atlas', shelf: sh, item: it } });
  const tabs = SHELVES.map(x => ({ id: x.id, label: x.label, icon: x.icon }));
  if (subject) return <SubjectScreen key={subject.id} subject={subject} onBack={() => go(here.id)} onClose={() => dispatch({ type: 'close' })} />;
  return (
    <>
      <Page title="Farm atlas" className="at-page" icon="🔎" tabs={tabs} tab={here.id} onTab={t => go(t)} dispatch={dispatch} foot="Turn each model, tap its numbered parts, then try the quiz.">
        <p className="pg-lead">
          <b>{here.label}.</b> {here.lead}
        </p>
        <ul className="at-tiles">
          {here.subjects.map(x => (
            <li key={x.id}>
              <button type="button" className="at-tile" onClick={() => go(here.id, x.id)} data-subject={x.id}>
                <span className="at-tile-pic" aria-hidden="true">
                  {x.photo ? <img src={x.photo} alt="" loading="lazy" /> : <i>{x.icon}</i>}
                </span>
                <b>{x.name}</b>
                <small>{x.kind}</small>
                <span className="at-tile-count">
                  {x.views.length > 1 ? `${x.views.length} views · ` : ''}
                  {x.views.reduce((n, v) => n + v.markers.length, 0)} parts
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Page>
    </>
  );
}

type Tab = 'parts' | 'about' | 'lesson' | 'quiz';

function SubjectScreen({ subject, onBack, onClose }: { subject: Subject; onBack: () => void; onClose: () => void }) {
  const [viewId, setViewId] = useState(subject.views[0].id);
  const view = subject.views.find(v => v.id === viewId) ?? subject.views[0];
  const [tab, setTab] = useState<Tab>('parts');
  const [picked, setPicked] = useState<string | null>(null);
  const [find, setFind] = useState<FindRound | null>(null);
  const stage = useRef<StageApi>(null);
  const pick = (id: string) => {
    if (find) return setFind(f => (f ? answerFind(f, id) : f));
    setPicked(id);
    setTab('parts');
    stage.current?.focus(id);
  };
  const changeView = (id: string) => {
    setViewId(id);
    setPicked(null);
    setFind(null);
  };
  const words = termsFor(subject.shelf, subject.id).filter(t => TERMS[t]);
  const tabs: { id: Tab; label: string }[] = [
    { id: 'parts', label: 'Parts' },
    { id: 'about', label: 'About' },
    { id: 'lesson', label: 'Lesson' },
    { id: 'quiz', label: 'Quiz' },
  ];
  return (
    <div className="abs at-subject" style={{ inset: 0 }} role="dialog" aria-modal="true" aria-label={`${subject.name} in 3D`}>
      <div className="scrim" onClick={onBack} />
      <div className="fs-panel at-panel" style={{ left: 24, top: 46, width: 826, height: 334 }}>
        <div className="at-left">
          <Stage ref={stage} view={view} picked={find ? find.shown : picked} find={find} onPick={pick} />
          {subject.views.length > 1 && (
            <div className="at-views" role="group" aria-label="Views">
              {subject.views.map(v => (
                <button key={v.id} type="button" className={`at-view${v.id === view.id ? ' is-on' : ''}`} aria-pressed={v.id === view.id} onClick={() => changeView(v.id)}>
                  {v.thumb && <img src={v.thumb} alt="" />}
                  {v.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <section className="at-right" aria-label={subject.name}>
          <header className="at-head">
            <span className="at-head-icon" aria-hidden="true">
              {subject.icon}
            </span>
            <span>
              <small>{subject.kind}</small>
              <b>{subject.name}</b>
              <em>{subject.sub}</em>
            </span>
          </header>
          <nav className="at-tabs" aria-label="Sections">
            {tabs.map(t => (
              <button key={t.id} type="button" className={`at-tab${tab === t.id ? ' is-on' : ''}`} aria-current={tab === t.id ? 'page' : undefined} onClick={() => (setTab(t.id), t.id !== 'quiz' && setFind(null))}>
                {t.label}
              </button>
            ))}
          </nav>
          <div className="at-body">
            {tab === 'parts' && <Parts view={view} picked={picked} onPick={pick} />}
            {tab === 'about' && <About subject={subject} words={words} />}
            {tab === 'lesson' && <Lesson subject={subject} />}
            {tab === 'quiz' && <Quiz key={view.id} subject={subject} view={view} find={find} setFind={setFind} />}
          </div>
        </section>
      </div>
      <NavBar horizontal onBack={onBack} style={{ right: 62, top: 8 }} />
      <CloseX className="page-x" onClick={onClose} />
      <p className="set-title-bar">
        <span aria-hidden="true">🔎</span> Farm atlas · <b>{subject.name}</b>
      </p>
    </div>
  );
}

/* ---------------- the 3D stage and its dots ---------------- */

interface StageApi {
  focus: (id: string) => void;
}

function Stage({ ref, view, picked, find, onPick }: { ref: Ref<StageApi>; view: View; picked: string | null; find: FindRound | null; onPick: (id: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const dots = useRef(new Map<string, HTMLButtonElement>());
  const st = useRef<AtlasStage | null>(null);
  const [ready, setReady] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let stage: AtlasStage;
    try {
      stage = new AtlasStage(canvas.current!, (list: Dot[]) => {
        for (const d of list) {
          const el = dots.current.get(d.id);
          if (!el) continue;
          el.style.transform = `translate(${d.x.toFixed(1)}px, ${d.y.toFixed(1)}px)`;
          el.style.opacity = String(d.alpha);
          el.style.pointerEvents = d.alpha > 0.3 ? 'auto' : 'none';
        }
      });
    } catch {
      setFailed(true);
      return;
    }
    st.current = stage;
    return () => {
      stage.dispose();
      st.current = null;
    };
  }, []);
  useEffect(() => {
    setReady(null);
    setFailed(false);
    const s = st.current;
    if (!s) return;
    let live = true;
    s.show(view).then(
      () => live && setReady(view.id),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [view]);
  useEffect(() => {
    if (ready) st.current?.redraw();
  }, [ready, picked, find]);
  if (ref && typeof ref === 'object') (ref as { current: StageApi | null }).current = { focus: id => st.current?.focus(id) };
  const shown = ready === view.id;
  return (
    <div className={`at-stage${find ? ' is-find' : ''}`} data-ready={shown ? view.id : undefined} data-want={find && !find.tapped ? find.order[find.i]?.id : undefined}>
      <canvas ref={canvas} className="at-canvas" aria-label={`3D model: ${view.label}. Drag to turn, pinch or scroll to zoom.`} />
      {shown &&
        view.markers.map((m, i) => {
          const state = find ? findState(find, m.id) : picked === m.id ? 'is-on' : '';
          return (
            <button
              key={m.id}
              ref={el => {
                if (el) dots.current.set(m.id, el);
                else dots.current.delete(m.id);
              }}
              type="button"
              className={`at-dot ${state}`}
              data-marker={m.id}
              onClick={() => onPick(m.id)}
              aria-label={find ? `Part ${i + 1}` : `${i + 1}. ${m.title}`}
              style={{ opacity: 0 }}
            >
              <span className="at-dot-n">{find ? '' : i + 1}</span>
              {!find && picked === m.id && <span className="at-dot-label">{m.title}</span>}
            </button>
          );
        })}
      {!shown && !failed && <p className="at-loading">Bringing out the {view.label.toLowerCase()}…</p>}
      {failed && <p className="at-loading">This phone could not show the 3D model. The parts are listed on the right.</p>}
      {!find && shown && <p className="at-hint">Drag to turn · pinch to zoom</p>}
    </div>
  );
}

/* ---------------- Parts ---------------- */

function Parts({ view, picked, onPick }: { view: View; picked: string | null; onPick: (id: string) => void }) {
  return (
    <>
      <p className="at-caption">
        <b>{view.label}.</b> {view.caption}
      </p>
      <ol className="at-parts">
        {view.markers.map((m, i) => (
          <li key={m.id}>
            <button type="button" className={`at-part${picked === m.id ? ' is-on' : ''}`} onClick={() => onPick(m.id)} aria-expanded={picked === m.id}>
              <span className="at-part-n">{i + 1}</span>
              <span>
                <b>{m.title}</b>
                <small>{m.sub}</small>
                {picked === m.id && <span className="at-part-detail">{m.detail}</span>}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}

/* ---------------- About ---------------- */

function About({ subject, words }: { subject: Subject; words: string[] }) {
  return (
    <>
      {subject.blurb.map((p, i) => (
        <p key={i} className="at-p">
          {p}
        </p>
      ))}
      <ul className="at-facts">
        {subject.facts.map(f => (
          <li key={f.label}>
            <i aria-hidden="true">{f.icon}</i>
            <small>{f.label}</small>
            <b>{f.value}</b>
          </li>
        ))}
      </ul>
      {subject.cards.map(c => (
        <article key={c.id} className="at-card">
          {c.image && <img src={c.image} alt="" loading="lazy" />}
          <div>
            <h4>
              <span aria-hidden="true">{c.icon}</span> {c.title}
            </h4>
            <p>{c.body}</p>
            {c.steps && (
              <ol className="at-steps">
                {c.steps.map(s => (
                  <li key={s.label}>
                    <b>{s.label}.</b> {s.detail}
                  </li>
                ))}
              </ol>
            )}
            {c.list && (
              <ul className="at-list">
                {c.list.map(x => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            )}
            {!!c.chips?.length && (
              <p className="at-chips">
                {c.chips.map(x => (
                  <span key={x}>{x}</span>
                ))}
              </p>
            )}
            {c.video && (
              <a className="at-video" href={`https://www.youtube.com/watch?v=${c.video.id}`} target="_blank" rel="noreferrer">
                ▶ Watch: {c.video.title} ({c.video.channel})
              </a>
            )}
          </div>
        </article>
      ))}
      {words.length > 0 && (
        <p className="at-words">
          <b>Farm words:</b>
          {words.map(t => (
            <button key={t} type="button" className="at-word" onClick={() => openTerm(t)}>
              {TERMS[t].icon} {TERMS[t].name}
            </button>
          ))}
        </p>
      )}
    </>
  );
}

/* ---------------- Lesson ---------------- */

function Lesson({ subject }: { subject: Subject }) {
  return (
    <div className="at-lesson">
      {subject.lesson.map(s => (
        <section key={s.heading}>
          <h4>{s.heading}</h4>
          {s.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {s.points && (
            <ul className="at-list">
              {s.points.map(x => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

/* ---------------- Quiz: questions, and finding parts on the model ---------------- */

interface FindRound {
  order: Marker[];
  i: number;
  right: number;
  /** the part tapped for this question, and whether it was right */
  tapped: string | null;
  /** the part shown as the answer */
  shown: string | null;
}

function shuffle<T>(xs: T[]) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function answerFind(f: FindRound, id: string): FindRound {
  if (f.tapped || f.i >= f.order.length) return f;
  const ok = f.order[f.i].id === id;
  return { ...f, tapped: id, shown: f.order[f.i].id, right: f.right + (ok ? 1 : 0) };
}

function findState(f: FindRound, id: string) {
  if (!f.tapped) return '';
  if (id === f.shown) return f.tapped === id ? 'is-right' : 'is-answer';
  return id === f.tapped ? 'is-wrong' : '';
}

function Quiz({ subject, view, find, setFind }: { subject: Subject; view: View; find: FindRound | null; setFind: (f: FindRound | null) => void }) {
  const [mode, setMode] = useState<'ask' | 'find'>(find ? 'find' : 'ask');
  const startFind = () => {
    setMode('find');
    setFind({ order: shuffle(view.markers).slice(0, 5), i: 0, right: 0, tapped: null, shown: null });
  };
  return (
    <>
      <div className="at-modes" role="group" aria-label="Quiz">
        <button type="button" className={`at-mode${mode === 'ask' ? ' is-on' : ''}`} onClick={() => (setMode('ask'), setFind(null))}>
          ✏️ Questions
        </button>
        <button type="button" className={`at-mode${mode === 'find' ? ' is-on' : ''}`} onClick={startFind}>
          👆 Find it on the model
        </button>
      </div>
      {mode === 'ask' ? <Ask questions={subject.quiz} onFind={startFind} /> : find && <Find f={find} view={view} next={() => setFind({ ...find, i: find.i + 1, tapped: null, shown: null })} again={startFind} />}
    </>
  );
}

function Ask({ questions, onFind }: { questions: Question[]; onFind: () => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  if (i >= questions.length)
    return (
      <div className="at-result">
        <b>
          {right} of {questions.length} right
        </b>
        <p>{right === questions.length ? 'Every one. Well done!' : 'Read the lesson again, or try the parts on the model.'}</p>
        <button type="button" className="mg-plain" onClick={() => (setI(0), setRight(0), setPicked(null))}>
          Try again
        </button>{' '}
        <button type="button" className="gold-btn at-go" onClick={onFind}>
          Find parts on the model
        </button>
      </div>
    );
  const q = questions[i];
  return (
    <div className="at-q">
      <small>
        Question {i + 1} of {questions.length}
      </small>
      <p className="at-q-prompt">{q.prompt}</p>
      <ul className="at-options">
        {q.options.map((o, k) => {
          const st = picked === null ? '' : k === q.answer ? ' is-right' : k === picked ? ' is-wrong' : ' is-off';
          return (
            <li key={o}>
              <button
                type="button"
                className={`at-option${st}`}
                disabled={picked !== null}
                onClick={() => {
                  setPicked(k);
                  if (k === q.answer) setRight(r => r + 1);
                }}
              >
                {o}
              </button>
            </li>
          );
        })}
      </ul>
      {picked !== null && (
        <>
          <p className={`at-explain${picked === q.answer ? ' is-right' : ''}`}>
            <b>{picked === q.answer ? 'Right.' : 'Not quite.'}</b> {q.explanation}
          </p>
          <button type="button" className="gold-btn at-go" onClick={() => (setI(i + 1), setPicked(null))}>
            {i + 1 < questions.length ? 'Next question' : 'See my score'}
          </button>
        </>
      )}
    </div>
  );
}

function Find({ f, view, next, again }: { f: FindRound; view: View; next: () => void; again: () => void }) {
  const byId = useMemo(() => new Map(view.markers.map(m => [m.id, m])), [view]);
  if (f.i >= f.order.length)
    return (
      <div className="at-result">
        <b>
          {f.right} of {f.order.length} found
        </b>
        <p>{f.right === f.order.length ? 'You know where every part is.' : 'Each wrong tap showed you where the part really is.'}</p>
        <button type="button" className="gold-btn at-go" onClick={again}>
          Play again
        </button>
      </div>
    );
  const want = f.order[f.i];
  const ok = f.tapped === want.id;
  return (
    <div className="at-q">
      <small>
        Part {f.i + 1} of {f.order.length} · {view.label}
      </small>
      <p className="at-q-prompt">
        Tap the <b>{want.title}</b> on the model.
      </p>
      {!f.tapped && <p className="at-p">The numbers are hidden. Turn the model if you need to.</p>}
      {f.tapped && (
        <>
          <p className={`at-explain${ok ? ' is-right' : ''}`}>
            <b>{ok ? 'Found it.' : `That was the ${byId.get(f.tapped)?.title}. The ${want.title} is the gold dot.`}</b> {want.detail}
          </p>
          <button type="button" className="gold-btn at-go" onClick={next}>
            {f.i + 1 < f.order.length ? 'Next part' : 'See my score'}
          </button>
        </>
      )}
    </div>
  );
}
