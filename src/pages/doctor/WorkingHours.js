import React, { useEffect, useMemo, useState } from "react";
import Button from "../../components/common/Button";
import Spinner from "../../components/common/Spinner";
import { doctorsApi } from "../../api/doctors";
import { useAuth } from "../../hooks/useAuth";

const DAYS = [
  { key: "mon", label: "Monday" },
  { key: "tue", label: "Tuesday" },
  { key: "wed", label: "Wednesday" },
  { key: "thu", label: "Thursday" },
  { key: "fri", label: "Friday" },
  { key: "sat", label: "Saturday" },
  { key: "sun", label: "Sunday" },
];

function normalizeHours(map) {
  const list = [];
  for (const d of DAYS) {
    const row = map[d.key];
    if (!row || !row.enabled) continue;
    if (!row.start || !row.end) continue;
    list.push({ day: d.key, start: row.start, end: row.end });
  }
  return list;
}

function initFromDoctor(doctor) {
  const out = {};
  for (const d of DAYS) out[d.key] = { enabled: false, start: "09:00", end: "17:00" };

  const workingHours = doctor && Array.isArray(doctor.workingHours) ? doctor.workingHours : null;
  if (!workingHours) return out;

  for (const w of workingHours) {
    if (!w || !w.day) continue;
    if (!out[w.day]) continue;
    out[w.day] = { enabled: true, start: w.start || "09:00", end: w.end || "17:00" };
  }
  return out;
}

export default function WorkingHours() {
  const { token } = useAuth();

  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [hoursMap, setHoursMap] = useState(() => initFromDoctor(null));
  const [initialMap, setInitialMap] = useState(() => initFromDoctor(null));

  useEffect(() => {
    let alive = true;
    setBusy(true);
    setError("");
    doctorsApi
      .me({ token })
      .then((me) => {
        if (!alive) return;
        const map = initFromDoctor(me);
        setHoursMap(map);
        setInitialMap(map);
      })
      .catch((err) => {
        if (!alive) return;
        setError(err && err.message ? err.message : "Failed to load working hours");
      })
      .finally(() => {
        if (!alive) return;
        setBusy(false);
      });

    return () => {
      alive = false;
    };
  }, [token]);

  const normalized = useMemo(() => normalizeHours(hoursMap), [hoursMap]);

  async function save() {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await doctorsApi.updateMe({ token, patch: { workingHours: normalized } });
      setInitialMap(hoursMap);
      setSuccess("Saved working hours.");
    } catch (err) {
      setError(err && err.message ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="card reveal">
        <div className="cardInner">
          <div className="chip">Doctor</div>
          <h1 style={{ fontSize: 40, marginTop: 10 }}>Working hours</h1>
          <p style={{ marginTop: 6 }}>
            Set the hours you accept appointments. Patients will see these hours while booking.
          </p>
        </div>
      </div>

      <div className="card reveal" style={{ animationDelay: "120ms" }}>
        <div className="cardInner">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <div className="label">Weekly schedule</div>
              <p style={{ marginTop: 6 }}>Toggle a day on, then choose start and end times.</p>
            </div>
            {busy ? <Spinner size={18} /> : null}
          </div>

          {error ? <div className="error" style={{ marginTop: 10 }}>{error}</div> : null}
          {success ? (
            <div
              className="card"
              style={{
                background: "rgba(22, 163, 74, 0.10)",
                borderColor: "rgba(22, 163, 74, 0.20)",
                boxShadow: "none",
                marginTop: 10,
              }}
            >
              <div className="cardInner">
                <div className="label" style={{ color: "rgba(15, 81, 50, 0.95)" }}>
                  {success}
                </div>
              </div>
            </div>
          ) : null}

          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {DAYS.map((d) => {
              const row = hoursMap[d.key];
              return (
                <div
                  key={d.key}
                  className="card"
                  style={{ background: "rgba(255,255,255,0.55)", boxShadow: "none" }}
                >
                  <div className="cardInner">
                    <div className="row" style={{ justifyContent: "space-between" }}>
                      <div>
                        <div className="label">{d.label}</div>
                        <p style={{ marginTop: 6 }}>{row.enabled ? `${row.start} - ${row.end}` : "Not available"}</p>
                      </div>
                      <label className="row" style={{ gap: 8 }}>
                        <span className="hint">Enable</span>
                        <input
                          type="checkbox"
                          checked={row.enabled}
                          onChange={() => {
                            setHoursMap((prev) => ({
                              ...prev,
                              [d.key]: { ...prev[d.key], enabled: !prev[d.key].enabled },
                            }));
                          }}
                          style={{ width: 18, height: 18 }}
                        />
                      </label>
                    </div>

                    {row.enabled ? (
                      <div className="row" style={{ marginTop: 12 }}>
                        <label className="field" style={{ flex: "1 1 180px" }}>
                          <div className="label">Start</div>
                          <input
                            className="input"
                            type="time"
                            value={row.start}
                            onChange={(e) => {
                              const value = e.target.value;
                              setHoursMap((prev) => ({
                                ...prev,
                                [d.key]: { ...prev[d.key], start: value },
                              }));
                            }}
                          />
                        </label>
                        <label className="field" style={{ flex: "1 1 180px" }}>
                          <div className="label">End</div>
                          <input
                            className="input"
                            type="time"
                            value={row.end}
                            onChange={(e) => {
                              const value = e.target.value;
                              setHoursMap((prev) => ({
                                ...prev,
                                [d.key]: { ...prev[d.key], end: value },
                              }));
                            }}
                          />
                        </label>
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="row" style={{ justifyContent: "flex-end", marginTop: 14 }}>
            <Button variant="secondary" type="button" onClick={() => setHoursMap(initialMap)} disabled={saving}>
              Reset
            </Button>
            <Button variant="primary" type="button" onClick={save} disabled={saving || busy}>
              {saving ? (
                <>
                  <Spinner size={18} /> Saving...
                </>
              ) : (
                "Save working hours"
              )}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
