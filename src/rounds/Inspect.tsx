import { useEffect, useRef, useState } from 'react';
import { NavBar } from '../components/Nav';
import { CloseX } from '../components/Success';
import { img } from '../assets';
import { FarmMap } from '../components/FarmMap';
import { CheckBadge } from '../components/Icons';
import { FarmerFigure, PartArt, WaterArt } from '../first/art';
import { say, stakeLine, type Call, type Look } from '../first/data';
import { money } from '../money';
import { CallIcon, GuideLine } from '../first/Review';
import { track } from '../first/track';
import { CHECK_COOLDOWN_S, FARMS, ROUND_PARTS, ROUND_PART_LABELS, usesLegacyArt, type Round, type RoundPart } from './data';
import { CALL_GROUPS, CROP_NAME, CYCLE_DAYS, STAGE_LABELS, type CallGroup } from './hazards';
import { PhotoPicture } from '../components/PhotoPicture';
import { photoInfo } from './photos';
import { ScenePart } from './scene';
import { Confetti, FloatUp } from '../minigames/fun';
import { PlankArt } from '../components/Lima';

/* One farm check: Look at five pictures (crop, pests & disease, soil, water, state of the farm) → Judge → Result.
   A picture is a real photo when one has been added for it (see photos.ts), and drawn art until then. */

export type InspectView = 'look' | 'judge' | 'right' | 'wrong';
type Step = InspectView;

export function RoundPicture({ round, part, flag = false, credit = false }: { round: Round; part: RoundPart; flag?: boolean; credit?: boolean }) {
  const photo = photoInfo(round, part);
  const isClue = flag && round.clue.part === part;
  if (photo) {
    const withRing = round.clue.ring ? { ...photo, ring: round.clue.ring } : photo;
    return <PhotoPicture photo={withRing} alt={`${ROUND_PART_LABELS[part]}: a real photo`} clue={isClue} credit={credit} />;
  }
  if (part === 'water') return <WaterArt dry={round.cond === 'drought' || round.hazard === 'plantEarly'} flood={round.hazard === 'flood'} ring={isClue} />;
  if (usesLegacyArt(round)) return <PartArt part={part === 'farm' ? 'layout' : part} crop={round.crop} cond={round.cond} problemRows={round.problemRows} rows={round.rows} ring={isClue} />;
  return <ScenePart round={round} part={part} ring={isClue} />;
}

export function Inspect({
  round,
  name,
  look,
  second,
  points,
  startView = 'look',
  continueLabel,
  onResult,
  onContinue,
  onLeave,
  tag,
  note,
  after,
  voice,
  progress,
  stake,
}: {
  /** what this farm's problem costs if it is left alone (the at-risk amount), shown while it is being read */
  stake?: number;
  /** the visit in the day's round: farms (or beds) read right so far, of how many, and what they are called */
  progress?: { done: number; total: number; unit: string };
  round: Round;
  /** replaces "Round n of 6" (the six farms say "Farm 2 of 6") */
  tag?: string;
  /** replaces the crop and day line */
  note?: string;
  /** a line beside the result: why it happened and what was done about it */
  after?: { right: string; wrong: string };
  /** someone on the farm who says what they have noticed (her guess, never advice): shown beside the captions */
  voice?: { name: string; say: string; remarks: Partial<Record<RoundPart, string>> };
  name: string;
  look: Look;
  /** a second look, after the 30-second wait: the picture that held the clue is highlighted */
  second: boolean;
  /** what a right call pays now (0 when this farm has already paid) */
  points: number;
  startView?: InspectView;
  continueLabel: string;
  /** called once, when the player makes a call */
  onResult: (right: boolean) => void;
  onContinue: () => void;
  onLeave: () => void;
}) {
  const [step, setStep] = useState<Step>(startView);
  const [seen, setSeen] = useState<RoundPart[]>(startView === 'look' ? [] : ROUND_PARTS);
  // what this call pays, fixed when the check starts (the saved result changes `points` as soon as the call is made)
  const [payout] = useState(points);
  // what is at risk on this farm, fixed when the check starts
  const [atStake] = useState(stake);
  const [zoom, setZoom] = useState<RoundPart | null>(null);
  const [group, setGroup] = useState<CallGroup | null>(null);
  const started = useRef(performance.now());
  const t = (line: string) => say(line, name);

  useEffect(() => {
    started.current = performance.now();
  }, [round.id]);

  const allSeen = seen.length === ROUND_PARTS.length;
  const nextPart = ROUND_PARTS.find(p => !seen.includes(p)) ?? null;
  const hintPart = second && !allSeen ? round.clue.part : null;

  const openPart = (p: RoundPart) => {
    setZoom(p);
    if (!seen.includes(p)) {
      setSeen(v => [...v, p]);
      track('round_part_viewed', { round: round.id, part: p });
    }
  };

  const judge = (c: Call) => {
    const right = c === round.correct;
    track('round_call', { round: round.id, call: c, right, second, secs: Math.round((performance.now() - started.current) / 1000) });
    setStep(right ? 'right' : 'wrong');
    onResult(right);
  };

  const steps: [Step[], string][] = [
    [['look'], 'Look'],
    [['judge'], 'Judge'],
    [['right', 'wrong'], 'Result'],
  ];
  const stepAt = steps.findIndex(([s]) => s.includes(step));

  let line: string = '';
  let action: { label: string; onClick: () => void } | undefined;
  if (zoom) {
    line = round.captions[zoom];
    action = allSeen || step !== 'look' ? { label: 'Done looking', onClick: () => setZoom(null) } : { label: 'Next picture', onClick: () => nextPart && openPart(nextPart) };
  } else if (step === 'look') {
    line =
      seen.length === 0
        ? t(second ? 'Second look, {name}. Look at every picture again.' : 'Look at every picture first, {name}.')
        : allSeen
          ? t('Now make your call, {name}.')
          : `${ROUND_PARTS.length - seen.length} more to look at.`;
    if (allSeen) action = { label: 'Make your call', onClick: () => setStep('judge') };
  } else if (step === 'judge') {
    line = group ? t('Which one, {name}?') : t('What is going on in this bed, {name}?');
  } else if (step === 'right') {
    line = t(round.right);
    action = { label: continueLabel, onClick: onContinue };
  } else {
    line = t(round.clue.text);
    action = { label: continueLabel, onClick: onContinue };
  }

  return (
    <div className="abs fs-screen review" style={{ inset: 0 }}>
      <FarmMap dim={0.42} />
      <div className="abs" style={{ left: 336, top: -4, width: 203, height: 58 }}>
        <PlankArt w={203} h={58} />
        <span className="label abs" style={{ left: 0, right: 0, top: 21, textAlign: 'center', fontSize: 8.5 }}>
          {t(round.title)}
        </span>
      </div>
      <span className="rr-roundtag">
        {tag ?? `Round ${round.n} of ${FARMS.length}`}
        {second ? ' · second look' : ''}
      </span>
      <span className="rr-roundtag rr-cropnote">{note ?? `${CROP_NAME[round.crop]} · ${STAGE_LABELS[round.stage]} · day ${round.day + 1} of ${CYCLE_DAYS}`}</span>
      {/* the at-risk amount for this farm, the same number as the button on the farm (src/risk) */}
      {!!atStake && step !== 'right' && (
        <p className="stake is-check" role="note" title={stakeLine(atStake)}>
          <span aria-hidden="true">!</span>
          Will cost you about {money(atStake)} if it is left alone
        </p>
      )}
      <NavBar horizontal onBack={onLeave} style={{ right: 28, top: 8 }} />

      <ol className="review-steps" aria-label="Check steps">
        {steps.map(([, label], i) => (
          <li key={label} className={i === stepAt ? (step === 'wrong' ? 'is-wrong' : 'is-now') : i < stepAt ? 'is-done' : ''}>
            {label}
          </li>
        ))}
      </ol>

      <div className="fs-panel" style={{ left: 30, top: 78, width: 814, height: 246 }}>
        {step === 'look' && (
          <div className="part-row five">
            <p className="rr-progress">
              Tap each picture to look closer · {seen.length} of {ROUND_PARTS.length} seen
            </p>
            {ROUND_PARTS.map(p => (
              <button
                type="button"
                key={p}
                className={`part-tile${p === hintPart ? ' is-next' : ''}${seen.includes(p) ? ' is-seen' : ''}`}
                onClick={() => openPart(p)}
                aria-label={`Look at ${ROUND_PART_LABELS[p]}`}
              >
                <span className="part-img">
                  <RoundPicture round={round} part={p} />
                </span>
                <span className="part-label">
                  {ROUND_PART_LABELS[p]} {seen.includes(p) && <CheckBadge size={12} />}
                </span>
              </button>
            ))}
            <p className="rr-diary">
              <b>Farmer's note:</b> {t(round.diary)}
            </p>
          </div>
        )}

        {step === 'judge' && (
          <>
            <div className="judge-thumbs five">
              {ROUND_PARTS.map(p => (
                <button type="button" key={p} className="part-tile small" onClick={() => setZoom(p)} aria-label={`Look again at ${ROUND_PART_LABELS[p]}`}>
                  <span className="part-img">
                    <RoundPicture round={round} part={p} />
                  </span>
                </button>
              ))}
            </div>
            <p className="rr-diary judge">
              <b>Farmer's note:</b> {t(round.diary)}
            </p>
            <div className={`calls five${group ? ' sub' : ''}`}>
              {group ? (
                <>
                  <button type="button" className="call-back" onClick={() => setGroup(null)}>
                    ← Back
                  </button>
                  {group.calls.map(c => (
                    <button type="button" key={c.id} className="call-btn" onClick={() => judge(c.id)}>
                      <CallIcon id={c.id} />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </>
              ) : (
                CALL_GROUPS.map(g => (
                  <button type="button" key={g.id} className={`call-btn${g.id === 'ok' ? ' wide' : ''}`} onClick={() => (g.calls.length === 1 ? judge(g.calls[0].id) : setGroup(g))}>
                    <CallIcon id={g.icon} />
                    <span>{g.label}</span>
                    {g.calls.length > 1 && <i aria-hidden="true">›</i>}
                  </button>
                ))
              )}
            </div>
          </>
        )}

        {(step === 'right' || step === 'wrong') && (
          <>
            <div className="clue-art">
              <RoundPicture round={round} part={round.clue.part} flag={step === 'wrong'} credit />
              <span className="zoom-label">{ROUND_PART_LABELS[round.clue.part]}</span>
              {step === 'right' && <span className="clue-spotted">✓ Clue spotted</span>}
              {step === 'right' && <Confetti n={28} spread={1.2} />}
              {step === 'right' && <FloatUp tone="gold">⭐ Good eye!</FloatUp>}
            </div>
            {step === 'right' ? (
              <VisitWin round={round} name={t('{name}')} look={look} payout={payout} second={second} after={after?.right} progress={progress} />
            ) : (
            <div className="wrong-note rr-result">
              {(
                <>
                  <p className="wrong-title">Not quite, {name}.</p>
                  <svg viewBox="-40 -100 80 104" width={after?.wrong ? 62 : 92} height={after?.wrong ? 80 : 120} aria-hidden="true">
                    <FarmerFigure look={look} />
                  </svg>
                  <span className="rr-wait">
                    <img src={img.clock} alt="" width={16} height={16} />
                    You can check this bed again in {CHECK_COOLDOWN_S} seconds.
                  </span>
                  {after?.wrong && <p className="tr-after is-wrong">{after.wrong}</p>}
                </>
              )}
            </div>
            )}
          </>
        )}
      </div>

      {zoom && (
        <div className="abs zoom" style={{ inset: 0 }} onClick={() => setZoom(null)} role="dialog" aria-label={ROUND_PART_LABELS[zoom]}>
          <div className="zoom-art" onClick={e => e.stopPropagation()}>
            <CloseX onClick={() => setZoom(null)} />
            <RoundPicture round={round} part={zoom} credit />
            <span className="zoom-label">{ROUND_PART_LABELS[zoom]}</span>
          </div>
          {voice?.remarks[zoom] && (
            <p className="voice-bubble is-side" role="note" onClick={e => e.stopPropagation()}>
              <b>{voice.name}:</b> {voice.remarks[zoom]}
            </p>
          )}
        </div>
      )}

      {voice && (step === 'look' || step === 'judge') && !zoom && (
        <p className="voice-bubble is-top" role="note">
          <b>{voice.name}:</b> {voice.say}
        </p>
      )}

      <GuideLine text={line} action={action} />
    </div>
  );
}

/** The farm visit's success: what was found and what to do next, the points, and how the day's visits stand. */
function VisitWin({
  round,
  name,
  look,
  payout,
  second,
  after,
  progress,
}: {
  round: Round;
  name: string;
  look: Look;
  payout: number;
  second: boolean;
  after?: string;
  progress?: { done: number; total: number; unit: string };
}) {
  const healthy = round.correct === 'healthy';
  return (
    <div className="visit-win" role="status">
      <span className="visit-ribbon">
        <i aria-hidden="true">✓</i> Farm visit complete
      </span>
      <div className="visit-head">
        <svg viewBox="-40 -100 80 104" width={54} height={70} className="cheer" aria-hidden="true">
          <FarmerFigure look={look} pose="cheer" />
        </svg>
        <div>
          <p className="visit-title">Well read, {name}!</p>
          <p className="visit-sub">{healthy ? 'This bed is healthy, and you saw it.' : `You found the problem${second ? ' on your second look' : ' on your first look'}.`}</p>
          <div className="visit-chips">
            <span className={`visit-chip${payout > 0 ? ' is-points' : ''}`}>{payout > 0 ? `+${payout} points` : 'Points already earned'}</span>
            <span className="visit-chip is-look">{second ? 'Second look' : 'First look'}</span>
          </div>
        </div>
      </div>
      <div className="visit-found">
        <div>
          <small>What you found</small>
          <p>{round.what}</p>
        </div>
        <div>
          <small>Do next</small>
          <p>{round.practice}</p>
        </div>
      </div>
      {after && <p className="visit-after">{after}</p>}
      {progress && progress.total > 0 && (
        <div className="visit-progress" aria-label={`${progress.done} of ${progress.total} ${progress.unit}s read right today`}>
          <span className="visit-dots" aria-hidden="true">
            {Array.from({ length: progress.total }, (_, i) => (
              <i key={i} className={i < progress.done ? 'is-done' : ''} />
            ))}
          </span>
          {progress.done} of {progress.total} {progress.unit}s read right today
        </div>
      )}
    </div>
  );
}
