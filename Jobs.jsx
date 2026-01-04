import { useMemo, useState } from "react";

const STORAGE_KEY = "jobs_v1";

function loadJobs() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);

  // default demo job
  const demo = [
    {
      id: crypto.randomUUID(),
      title: "Commercial Electrical Install",
      due: "2026-01-20",
      price: 15000,
      spec: "Install and test commercial electrical system. Requires NICEIC registered contractor. RAMS required.",
      imageDataUrl: "",
      attachments: [],
      offers: []
    },
  ];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
  return demo;
}

function saveJobs(jobs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
}

function money(n) {
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(Number(n || 0));
  } catch {
    return `£${n}`;
  }
}

function formatDate(yyyyMmDd) {
  if (!yyyyMmDd) return "-";
  const d = new Date(yyyyMmDd);
  if (Number.isNaN(d.getTime())) return yyyyMmDd;
  return d.toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "2-digit" });
}

export default function Jobs() {
  const [jobs, setJobs] = useState(() => loadJobs());

  // Offer modal state
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerJobId, setOfferJobId] = useState(null);
  const [biz, setBiz] = useState("");
  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState("");

  const activeJob = useMemo(() => jobs.find((j) => j.id === offerJobId), [jobs, offerJobId]);

  function openOffer(jobId) {
    setOfferJobId(jobId);
    setBiz("");
    setAmount("");
    setPhone("");
    setOfferOpen(true);
  }

  function closeOffer() {
    setOfferOpen(false);
    setOfferJobId(null);
  }

  const canConfirm = biz.trim() && amount.trim() && phone.trim();

  function confirmOffer() {
    if (!canConfirm) return;

    const updated = jobs.map((j) => {
      if (j.id !== offerJobId) return j;
      const newOffer = {
        id: crypto.randomUUID(),
        business: biz.trim(),
        amount: Number(amount),
        phone: phone.trim(),
        createdAt: new Date().toISOString(),
      };
      return { ...j, offers: [...(j.offers || []), newOffer] };
    });

    setJobs(updated);
    saveJobs(updated);
    closeOffer();
  }

  return (
    <div className="container">
      <div className="sectionHeader">
        <h1>Available Jobs</h1>
        <p className="muted">
          This is the public view. Offers made here are stored and visible in Admin (for this demo, using localStorage).
        </p>
      </div>

      <div className="grid">
        {jobs.map((job) => (
          <div className="card" key={job.id}>
            <div className="cardTop">
              <div className="thumb">
                {job.imageDataUrl ? (
                  <img src={job.imageDataUrl} alt="Job" />
                ) : (
                  <div className="thumbPlaceholder">No image</div>
                )}
              </div>

              <div className="cardHead">
                <div className="jobTitle">{job.title}</div>
                <div className="metaRow">
                  <div className="pill">Due: {formatDate(job.due)}</div>
                  <div className="pill strong">{money(job.price)}</div>
                </div>
              </div>
            </div>

            <div className="spec">{job.spec}</div>

            {job.attachments?.length > 0 && (
              <div className="attachments">
                <div className="attachmentsTitle">Attachments</div>
                <ul className="attachList">
                  {job.attachments.map((a) => (
                    <li key={a.id} className="attachItem">
                      <a href={a.dataUrl} download={a.name}>
                        {a.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="offersBlock">
              {(job.offers || []).length > 0 && (
                <div className="offersList">
                  {(job.offers || []).map((o) => (
                    <div className="offerLine" key={o.id}>
                      Offer: <b>{o.business}</b> — {money(o.amount)}
                    </div>
                  ))}
                </div>
              )}

              <button className="btn" onClick={() => openOffer(job.id)}>
                Make Offer
              </button>
            </div>
          </div>
        ))}
      </div>

      {offerOpen && (
        <div className="modalOverlay" onMouseDown={closeOffer}>
          <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="modalTitle">Make an Offer</div>
            <div className="modalSub">
              Job: <b>{activeJob?.title || "Unknown"}</b>
            </div>

            <label className="field">
              <span>Business name</span>
              <input value={biz} onChange={(e) => setBiz(e.target.value)} placeholder="e.g. ABC Electrical Ltd" />
            </label>

            <label className="field">
              <span>Offer amount</span>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 12000"
                inputMode="numeric"
              />
            </label>

            <label className="field">
              <span>Telephone number</span>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 07..." />
            </label>

            <div className="modalActions">
              <button className="btnSecondary" onClick={closeOffer}>
                Cancel
              </button>
              <button className="btn" onClick={confirmOffer} disabled={!canConfirm}>
                Confirm Offer
              </button>
            </div>

            {!canConfirm && <div className="hint">Fill all fields to enable “Confirm Offer”.</div>}
          </div>
        </div>
      )}
    </div>
  );
}
