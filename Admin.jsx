import { useMemo, useState } from "react";

const STORAGE_KEY = "jobs_v1";

function loadJobs() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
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

export default function Admin() {
  const [jobs, setJobs] = useState(() => loadJobs());

  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [price, setPrice] = useState("");
  const [spec, setSpec] = useState("");

  const [imageFile, setImageFile] = useState(null);
  const [attachmentFiles, setAttachmentFiles] = useState([]);

  const totalOffers = useMemo(
    () => jobs.reduce((sum, j) => sum + (j.offers?.length || 0), 0),
    [jobs]
  );

  function refreshFromStorage() {
    const fresh = loadJobs();
    setJobs(fresh);
  }

  async function fileToDataUrl(file) {
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function addJob() {
    if (!title.trim()) return alert("Please enter a job title.");

    const imageDataUrl = imageFile ? await fileToDataUrl(imageFile) : "";

    const attachments = [];
    for (const f of attachmentFiles) {
      const dataUrl = await fileToDataUrl(f);
      attachments.push({ id: crypto.randomUUID(), name: f.name, dataUrl });
    }

    const newJob = {
      id: crypto.randomUUID(),
      title: title.trim(),
      due: due || "",
      price: Number(price || 0),
      spec: spec || "",
      imageDataUrl,
      attachments,
      offers: [],
    };

    const updated = [newJob, ...jobs];
    setJobs(updated);
    saveJobs(updated);

    // reset form
    setTitle("");
    setDue("");
    setPrice("");
    setSpec("");
    setImageFile(null);
    setAttachmentFiles([]);
    const imgInput = document.getElementById("imageInput");
    const docInput = document.getElementById("docInput");
    if (imgInput) imgInput.value = "";
    if (docInput) docInput.value = "";
  }

  function deleteJob(jobId) {
    if (!confirm("Delete this job?")) return;
    const updated = jobs.filter((j) => j.id !== jobId);
    setJobs(updated);
    saveJobs(updated);
  }

  function clearAll() {
    if (!confirm("This will delete ALL jobs and offers in this browser. Continue?")) return;
    localStorage.removeItem(STORAGE_KEY);
    setJobs([]);
  }

  return (
    <div className="container">
      <div className="sectionHeader">
        <h1>Admin (Back Office)</h1>
        <p className="muted">
          Demo admin. Creates jobs, uploads an image + documents, and shows offers (business + phone) tied to each job.
        </p>
      </div>

      <div className="adminStats">
        <div className="stat">
          <div className="statNum">{jobs.length}</div>
          <div className="statLabel">Jobs</div>
        </div>
        <div className="stat">
          <div className="statNum">{totalOffers}</div>
          <div className="statLabel">Offers</div>
        </div>
        <button className="btnSecondary" onClick={refreshFromStorage}>Reload</button>
        <button className="btnDanger" onClick={clearAll}>Clear all</button>
      </div>

      <div className="adminCard">
        <h2>Create a Job</h2>

        <div className="formGrid">
          <label className="field">
            <span>Title</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Warehouse rewire" />
          </label>

          <label className="field">
            <span>Completion / Delivery date</span>
            <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
          </label>

          <label className="field">
            <span>Listed price</span>
            <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 25000" />
          </label>

          <label className="field fieldFull">
            <span>Job spec</span>
            <textarea value={spec} onChange={(e) => setSpec(e.target.value)} rows={5} placeholder="Describe scope, requirements, qualifications..." />
          </label>

          <label className="field">
            <span>Image next to title (upload)</span>
            <input id="imageInput" type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
          </label>

          <label className="field">
            <span>Documents (upload multiple)</span>
            <input
              id="docInput"
              type="file"
              multiple
              onChange={(e) => setAttachmentFiles(Array.from(e.target.files || []))}
            />
          </label>
        </div>

        <button className="btn" onClick={addJob}>Add Job</button>
        <div className="hint">
          Note: This demo stores files (image/docs) in <b>your browser</b> using localStorage, so it’s only for testing.
        </div>
      </div>

      <div className="adminList">
        <h2>Jobs & Offers</h2>

        {jobs.length === 0 && <div className="muted">No jobs yet. Create one above.</div>}

        {jobs.map((job) => (
          <div className="adminJob" key={job.id}>
            <div className="adminJobTop">
              <div>
                <div className="adminJobTitle">{job.title}</div>
                <div className="muted">
                  Due: {job.due || "-"} • Price: {money(job.price)} • Attachments: {job.attachments?.length || 0}
                </div>
              </div>

              <button className="btnDanger" onClick={() => deleteJob(job.id)}>
                Delete
              </button>
            </div>

            <div className="adminSpec">{job.spec}</div>

            {job.offers?.length > 0 ? (
              <div className="offersAdmin">
                <div className="offersAdminTitle">Offers (with phone numbers)</div>
                <div className="offersAdminGrid">
                  {job.offers.map((o) => (
                    <div className="offerCard" key={o.id}>
                      <div><b>{o.business}</b></div>
                      <div>Amount: {money(o.amount)}</div>
                      <div>Phone: <b>{o.phone}</b></div>
                      <div className="mutedSmall">{new Date(o.createdAt).toLocaleString("en-GB")}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mutedSmall">No offers yet.</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
