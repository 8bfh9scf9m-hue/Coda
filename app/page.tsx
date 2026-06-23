"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  APP_NAME,
  APP_TAGLINE,
  ARTISTS,
  COUNTRIES,
  CURRENCY,
  DEFAULT_SHOW_MINUTES,
} from "@/lib/config";

const STORAGE_KEY = "encore_gigs_v1";

type Gig = {
  id: string;
  artist: string;
  venue: string;
  city: string;
  country: string;
  date: string; // YYYY-MM-DD
  price: number;
  minutes: number;
};

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function fmt(n: number, decimals = 0) {
  return n.toLocaleString("en-GB", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function emptyForm() {
  return { artist: "", venue: "", city: "", country: "United Kingdom", date: "", price: "", hours: 2, mins: 30 };
}

export default function Home() {
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [artistOpen, setArtistOpen] = useState(false);
  const [error, setError] = useState("");
  const artistRef = useRef<HTMLDivElement | null>(null);

  // Load saved gigs
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setGigs(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  // Save on change
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gigs));
    } catch {
      /* ignore */
    }
  }, [gigs, loaded]);

  // Close artist dropdown on outside click
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (artistRef.current && !artistRef.current.contains(e.target as Node)) {
        setArtistOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const artistMatches = useMemo(() => {
    const q = form.artist.trim().toLowerCase();
    if (!q) return ARTISTS.slice(0, 8);
    return ARTISTS.filter((a) => a.toLowerCase().includes(q)).slice(0, 8);
  }, [form.artist]);

  const exactArtistExists = ARTISTS.some(
    (a) => a.toLowerCase() === form.artist.trim().toLowerCase()
  );

  function update(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function stepDuration(unit: "hours" | "mins", dir: 1 | -1) {
    setForm((f) => {
      if (unit === "hours") {
        const next = Math.min(12, Math.max(0, f.hours + dir));
        return { ...f, hours: next };
      }
      // minutes step by 5, wrapping is avoided — clamp 0..55
      let next = f.mins + dir * 5;
      if (next < 0) next = 0;
      if (next > 55) next = 55;
      return { ...f, mins: next };
    });
  }

  function addGig() {
    if (!form.artist.trim()) {
      setError("Add the artist you saw.");
      return;
    }
    if (!form.date) {
      setError("Add the date of the show.");
      return;
    }
    const totalMins = form.hours * 60 + form.mins;
    const gig: Gig = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      artist: form.artist.trim(),
      venue: form.venue.trim(),
      city: form.city.trim(),
      country: form.country,
      date: form.date,
      price: form.price ? Math.max(0, parseFloat(form.price)) || 0 : 0,
      minutes: totalMins > 0 ? totalMins : DEFAULT_SHOW_MINUTES,
    };
    setGigs((prev) => [gig, ...prev]);
    setForm(emptyForm());
    setError("");
    setShowForm(false);
  }

  function removeGig(id: string) {
    setGigs((prev) => prev.filter((g) => g.id !== id));
  }

  function clearAll() {
    if (confirm("Clear your whole gig history? This can't be undone.")) setGigs([]);
  }

  // ---- Stats ----
  const totalShows = gigs.length;
  const uniqueArtists = new Set(gigs.map((g) => g.artist.toLowerCase())).size;
  const uniqueCities = new Set(gigs.filter((g) => g.city).map((g) => g.city.toLowerCase())).size;
  const totalSpend = gigs.reduce((s, g) => s + g.price, 0);
  const totalHours = gigs.reduce((s, g) => s + g.minutes, 0) / 60;

  // ---- Passport: countries -> cities ----
  const passport = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const g of gigs) {
      if (!g.country) continue;
      if (!map.has(g.country)) map.set(g.country, new Set());
      if (g.city) map.get(g.country)!.add(g.city);
    }
    return Array.from(map.entries())
      .map(([country, cities]) => ({ country, cities: Array.from(cities).sort() }))
      .sort((a, b) => a.country.localeCompare(b.country));
  }, [gigs]);

  // ---- Sorted gig list (newest first) ----
  const sortedGigs = useMemo(
    () => [...gigs].sort((a, b) => (a.date < b.date ? 1 : -1)),
    [gigs]
  );

  function dateParts(d: string) {
    const dt = new Date(d + "T00:00:00");
    if (isNaN(dt.getTime())) return { day: "--", mon: "", yr: "" };
    return { day: String(dt.getDate()), mon: MONTHS[dt.getMonth()], yr: String(dt.getFullYear()) };
  }

  return (
    <div className="wrap">
      <div className="topbar">
        <div className="wordmark">
          {APP_NAME}
          <span className="dot">.</span>
        </div>
        <div className="tag">YOUR GIG HISTORY</div>
      </div>

      <div className="hero">
        <h1>
          Every gig you've<br />
          <span className="glow">ever been to.</span>
        </h1>
        <p>Log the shows you've been to and watch your concert stats stack up.</p>

        {!showForm && (
          <div className="add-bar">
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
              + Log a gig
            </button>
          </div>
        )}
      </div>

      {showForm && (
        <div className="form-card">
          <div className="form-grid">
            <div className="field full artist-wrap" ref={artistRef}>
              <label>Artist *</label>
              <input
                value={form.artist}
                placeholder="Search or type an artist…"
                onChange={(e) => {
                  update("artist", e.target.value);
                  setArtistOpen(true);
                }}
                onFocus={() => setArtistOpen(true)}
              />
              {artistOpen && (artistMatches.length > 0 || (form.artist.trim() && !exactArtistExists)) && (
                <div className="artist-results">
                  {artistMatches.map((a) => (
                    <button
                      key={a}
                      className="artist-opt"
                      onClick={() => {
                        update("artist", a);
                        setArtistOpen(false);
                      }}
                    >
                      {a}
                    </button>
                  ))}
                  {form.artist.trim() && !exactArtistExists && (
                    <button
                      className="artist-opt"
                      onClick={() => setArtistOpen(false)}
                    >
                      <span className="add-new">+ Add “{form.artist.trim()}”</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="field full">
              <label>Venue</label>
              <input value={form.venue} placeholder="e.g. The O2" onChange={(e) => update("venue", e.target.value)} />
            </div>

            <div className="field">
              <label>City</label>
              <input value={form.city} placeholder="e.g. London" onChange={(e) => update("city", e.target.value)} />
            </div>

            <div className="field">
              <label>Country</label>
              <select value={form.country} onChange={(e) => update("country", e.target.value)}>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Date *</label>
              <input type="date" value={form.date} onChange={(e) => update("date", e.target.value)} />
            </div>

            <div className="field">
              <label>Ticket price ({CURRENCY})</label>
              <input type="number" min="0" value={form.price} placeholder="0" onChange={(e) => update("price", e.target.value)} />
            </div>

            <div className="field full">
              <label>How long was the show?</label>
              <div className="duration-row">
                <div className="duration-unit">
                  <button type="button" className="stepper-btn" onClick={() => stepDuration("hours", -1)} aria-label="Fewer hours">−</button>
                  <div className="stepper-val">
                    <span className="n">{form.hours}</span>
                    <span className="u">hours</span>
                  </div>
                  <button type="button" className="stepper-btn" onClick={() => stepDuration("hours", 1)} aria-label="More hours">+</button>
                </div>
                <div className="duration-unit">
                  <button type="button" className="stepper-btn" onClick={() => stepDuration("mins", -1)} aria-label="Fewer minutes">−</button>
                  <div className="stepper-val">
                    <span className="n">{form.mins}</span>
                    <span className="u">mins</span>
                  </div>
                  <button type="button" className="stepper-btn" onClick={() => stepDuration("mins", 1)} aria-label="More minutes">+</button>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div style={{ color: "var(--pink)", fontSize: 13, marginTop: 12, fontFamily: "'Space Mono', monospace" }}>
              {error}
            </div>
          )}

          <div className="form-actions">
            <button className="btn btn-primary" onClick={addGig}>Save gig</button>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setShowForm(false);
                setForm(emptyForm());
                setError("");
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {totalShows > 0 && (
        <div className="stat-card">
          <div className="stat-eyebrow">Your live music life</div>
          <div className="stat-hero">
            <div className="num">{fmt(totalShows)}</div>
            <div className="word">{totalShows === 1 ? "Show" : "Shows"}</div>
          </div>
          <div className="stat-row">
            <div className="stat-box">
              <div className="v">{fmt(uniqueArtists)}</div>
              <div className="l">Artists</div>
            </div>
            <div className="stat-box">
              <div className="v">{fmt(uniqueCities)}</div>
              <div className="l">Cities</div>
            </div>
            <div className="stat-box">
              <div className="v">{fmt(totalHours)}</div>
              <div className="l">Hours</div>
            </div>
            <div className="stat-box">
              <div className="v">{CURRENCY}{fmt(totalSpend)}</div>
              <div className="l">Spent</div>
            </div>
          </div>
          <div className="share-hint">📸 screenshot this to share your stats</div>
        </div>
      )}

      <div className="section-head">
        <h2>Passport</h2>
        <span className="count">{passport.length} {passport.length === 1 ? "country" : "countries"}</span>
      </div>
      <div className="passport">
        {passport.length === 0 ? (
          <div className="passport-empty">Log a gig with a city and country to start filling your passport.</div>
        ) : (
          passport.map((p) => (
            <div className="country-block" key={p.country}>
              <div className="country-name">
                <span>{p.country}</span>
                <span className="n">{p.cities.length || "—"} {p.cities.length === 1 ? "city" : "cities"}</span>
              </div>
              {p.cities.length > 0 && (
                <div className="city-stamps">
                  {p.cities.map((c) => (
                    <span className="stamp" key={c}>{c}</span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="section-head">
        <h2>Your gigs</h2>
        {totalShows > 0 ? (
          <button className="clear-btn" onClick={clearAll}>Clear all</button>
        ) : (
          <span className="count">none yet</span>
        )}
      </div>

      {totalShows === 0 ? (
        <div className="empty-state">No gigs logged yet. Hit “Log a gig” to add your first.</div>
      ) : (
        <div className="tickets">
          {sortedGigs.map((g) => {
            const d = dateParts(g.date);
            const meta = [g.venue, g.city, g.country].filter(Boolean).join(" · ");
            return (
              <div className="ticket" key={g.id}>
                <div className="ticket-stub">
                  <span className="day">{d.day}</span>
                  <span className="mon">{d.mon}</span>
                  <span className="yr">{d.yr}</span>
                </div>
                <div className="ticket-body">
                  <div className="ticket-artist">{g.artist}</div>
                  <div className="ticket-meta">{meta || "No location added"}</div>
                </div>
                {g.price > 0 && <div className="ticket-price">{CURRENCY}{fmt(g.price)}</div>}
                <button className="ticket-remove" onClick={() => removeGig(g.id)} aria-label="Remove gig">×</button>
              </div>
            );
          })}
        </div>
      )}

      <div className="footer">
        {APP_NAME} · {APP_TAGLINE}
        <br />
        Your gig history is saved to this browser.
      </div>
    </div>
  );
}
