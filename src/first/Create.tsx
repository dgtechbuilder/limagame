import { useState } from 'react';
import { COUNTRIES, countryOf, guessCountry, moneyIn } from '../money';
import { placeOf } from '../region/model';
import { initialState } from '../state';
import { GoldButton } from '../components/ui';
import { FarmerFigure, FarmerPortrait } from './art';
import { LOOKS, NAME_SUGGESTIONS } from './data';
import { LANGS, lang, tf, tr, type Lang } from '../i18n/lang';
import { PlankArt } from '../components/Lima';
import { codeKind, type CodeKind } from '../build/codes';
import { track } from './track';

const clean = (raw: string) => {
  const s = raw.replace(/[^\p{L}' -]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, 14);
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/** The first screen a new player sees: name a farmer and pick a look, then say which country they farm in (it sets
    the currency money is shown in). Someone with a code (src/build/codes.ts) can type it here instead: a demo code opens
    the fully built farm at once. */
export function CreateFarmer({ onDone, onCode, country: startCountry, onLang }: { onDone: (name: string, look: number, country: string) => void; onCode: (kind: CodeKind, name: string, look: number) => void; country?: string; onLang?: (l: Lang) => void }) {
  const [name, setName] = useState('');
  const [look, setLook] = useState(0);
  const [step, setStep] = useState<'farmer' | 'country' | 'code'>('farmer');
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);
  const [country, setCountry] = useState(() => startCountry || guessCountry());
  const ready = name.trim().length >= 2;
  const submit = () => {
    if (step === 'code') {
      const kind = codeKind(code);
      track('code_entered', { right: !!kind });
      if (kind) onCode(kind, name.trim() || NAME_SUGGESTIONS[0], look);
      else setWrong(true);
      return;
    }
    if (!ready) return;
    if (step === 'farmer') setStep('country');
    else onDone(name.trim(), look, country);
  };
  const picked = countryOf(country);
  // what the country brings to the farm (src/region): its breeds, its greens, its native trees
  const farm = placeOf(country);

  return (
    <div className="abs fs-screen" style={{ inset: 0 }}>
      <div className="abs" style={{ inset: 0, background: 'rgba(20,30,12,0.45)' }} />
      <svg viewBox="-60 -100 120 112" className="abs create-farmer" style={{ left: 60, top: 70, width: 270, height: 252 }} aria-hidden="true">
        <ellipse cx={0} cy={0} rx={46} ry={8} fill="rgba(0,0,0,0.25)" />
        <FarmerFigure look={LOOKS[look]} />
      </svg>
      {name.trim() && (
        <div className="name-bubble" style={{ left: 150, top: 40 }}>
          {name.trim()}
        </div>
      )}

      <form
        className="fs-panel create-card"
        style={{ left: 380, top: 34, width: 452, height: 334 }}
        onSubmit={e => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="abs" style={{ left: 124, top: -22, width: 203, height: 58 }}>
          <PlankArt w={203} h={58} />
          <span className="label abs" style={{ left: 0, right: 0, top: 21, textAlign: 'center', fontSize: 11 }}>
            Karibu TemoLima
          </span>
        </div>
        {onLang && (
          <div className="lang-switch" role="radiogroup" aria-label="Language · Lugha">
            <span aria-hidden="true">🌍</span>
            {LANGS.map(l => (
              <button type="button" role="radio" aria-checked={lang() === l.id} key={l.id} className={lang() === l.id ? 'is-on' : ''} onClick={() => onLang(l.id)}>
                {l.name}
              </button>
            ))}
          </div>
        )}

        {step === 'farmer' ? (
          <>
        <label className="create-label" htmlFor="farmer-name">
          {tr('Name your farmer')}
        </label>
        <input
          id="farmer-name"
          className="name-input"
          value={name}
          onChange={e => setName(clean(e.target.value))}
          placeholder={tr('Type a name')}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="go"
          maxLength={14}
        />
        <div className="chips" role="group" aria-label={tr('Name ideas')}>
          {NAME_SUGGESTIONS.map(n => (
            <button type="button" key={n} className={`name-chip${name === n ? ' is-on' : ''}`} onClick={() => setName(n)}>
              {n}
            </button>
          ))}
        </div>

        <p className="create-label" style={{ marginTop: 14 }}>
          {tr('Pick a look')}
        </p>
        <div className="looks" role="radiogroup" aria-label={tr('Looks')}>
          {LOOKS.map((l, i) => (
            <button type="button" role="radio" aria-checked={look === i} aria-label={tf('Look {n}', { n: i + 1 })} key={i} className={`look-btn${look === i ? ' is-on' : ''}`} onClick={() => setLook(i)}>
              <FarmerPortrait look={l} size={50} />
            </button>
          ))}
        </div>

        <div className="create-actions">
          <button type="button" className="create-back" onClick={() => setStep('code')}>
            {tr('Have a code?')}
          </button>
          <GoldButton font={13} height={40} style={{ flex: 1, opacity: ready ? 1 : 0.5 }} onClick={submit} ariaLabel={tr('Next')}>
            {tr('Next')}
          </GoldButton>
        </div>
          </>
        ) : step === 'code' ? (
          <>
            <label className="create-label" htmlFor="game-code">
              {tr('Enter your code')}
            </label>
            <input
              id="game-code"
              className="name-input create-code"
              value={code}
              onChange={e => {
                setCode(e.target.value.toUpperCase());
                setWrong(false);
              }}
              placeholder={tr('Type the code')}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              enterKeyHint="go"
              maxLength={24}
              aria-invalid={wrong}
              aria-describedby="code-note"
              autoFocus
            />
            <p id="code-note" className={`code-note${wrong ? ' is-wrong' : ''}`} aria-live="polite">
              {tr(wrong ? 'That code does not open anything. Check the spelling, or start your own farm without one.' : 'A code from the TemoLima team opens a farm that is already built. No code? Start your own farm and build it up.')}
            </p>
            <div className="create-actions">
              <button type="button" className="create-back" onClick={() => setStep('farmer')}>
                {tr(wrong ? 'Start without a code' : '‹ Back')}
              </button>
              <GoldButton font={13} height={40} style={{ flex: 1, opacity: code.trim() ? 1 : 0.5 }} onClick={() => code.trim() && submit()} ariaLabel={tr('Open the farm')}>
                {tr('Open the farm')}
              </GoldButton>
            </div>
          </>
        ) : (
          <>
            <p className="create-label" id="country-label">
              {tr('Where do you farm?')}
            </p>
            <div className="countries" role="radiogroup" aria-labelledby="country-label">
              {COUNTRIES.map(c => (
                <button type="button" role="radio" aria-checked={country === c.id} key={c.id || 'other'} className={`country-btn${country === c.id ? ' is-on' : ''}`} onClick={() => setCountry(c.id)}>
                  <span className="country-flag" aria-hidden="true">
                    {c.flag}
                  </span>
                  <span className="country-name">{tr(c.name)}</span>
                </button>
              ))}
            </div>
            <p className="country-note" aria-live="polite">
              {tr('Money is shown in')} <b>{tr(picked.currency.name)}</b>. {tr('You start with')} <b>{moneyIn(initialState.coins, picked.currency)}</b>.
            </p>
            <p className="country-farm" aria-live="polite">
              {lang() === 'sw' ? (
                <>
                  Shambani kwako: ng'ombe wa <b>{farm.cows.name}</b>, kuku wa <b>{farm.hens.name}</b>, <b>{farm.fish.name}</b>, <b>{farm.greens}</b> na miti ya asili ya <b>{tr(farm.regionName)}</b>.
                </>
              ) : (
                <>
                  On your farm: <b>{farm.cows.name}</b> cows, <b>{farm.hens.name}</b> hens, <b>{farm.fish.name}</b>, <b>{farm.greens}</b> and trees native to <b>{farm.regionName}</b>.
                </>
              )}
            </p>
            <div className="create-actions">
              <button type="button" className="create-back" onClick={() => setStep('farmer')}>
                ‹ {tr('Back')}
              </button>
              <GoldButton font={13} height={40} style={{ flex: 1 }} onClick={submit} ariaLabel={tr("Twende! Let's go")}>
                {tr("Twende! Let's go")}
              </GoldButton>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
