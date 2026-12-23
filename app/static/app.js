// --- i18n (domyślnie EN, przełącznik PL/EN w nagłówku) ---
const I18N = {
  en: {
    title: "f0coder",
    subtitle: "Source / target audio; CSV optional. Shift+LMB shifts pitch. L/R monitor below.",
    pitchToolToggle: "Pitch extraction",
    pitchToolTitle: "Audio → CSV (independent of session)",
    audio: "Audio",
    model: "Model",
    pitchModelAria: "Pitch extraction model",
    pitchToolRun: "Extract and download CSV",
    sourceAudio: "Source audio",
    targetAudio: "Target audio",
    useCustomCsv: "Use custom .csv pitch",
    pitchCsv: "Pitch (.csv)",
    pitchBackendLabel: "Pitch backend (when no CSV)",
    pitchBackendAria: "Pitch extraction backend",
    load: "Load",
    dlSourcePitch: "Download source CSV",
    dlTargetPitch: "Download target CSV",
    left: "Left",
    right: "Right",
    monLeftAria: "Left channel",
    monRightAria: "Right channel",
    monSourceOrig: "Original source audio",
    monSourceProc: "Processed source audio",
    monTarget: "Target audio",
    monTargetTone: "Target pitch tone",
    leftVolAria: "Left volume",
    rightVolAria: "Right volume",
    offset: "Offset (s)",
    gapModeLabel: "When pitch is missing",
    gapOriginalOpt: "use original",
    gapHoldOpt: "hold last",
    holdLimit: "Hold limit (ms)",
    autoPreview: "Automatically render preview",
    hint: "LMB = pan · click = preview start · Shift+LMB = pitch · space = pause · top strip = range · Ctrl+Z · wheel = zoom",
    legendSource: "source pitch",
    legendTarget: "target pitch",
    playPreview: "Render preview",
    playFromStart: "Play preview from start",
    stopPreviewRender: "Stop preview rendering",
    renderScopeAria: "Render range",
    renderFull: "full file",
    renderPreviewScope: "preview",
    render: "Render",
    stop: "Stop render",
    none: "none",
    saved: "Saved {name}",
    extracting: "Extracting ({backend})…",
    modelReady: "Model ready{cuda}",
    modelError: "Model: {err}",
    modelLoading: "Loading model…{cuda}",
    serverUnavailable: "Server unavailable",
    loadingAlready: "Loading already in progress…",
    loadingExtract: "Loading… pitch extraction ({backend})",
    loadingPreparing: "Loading… preparing session",
    extractSession: "Pitch extraction ({backend}) + session…",
    creatingSession: "Creating session…",
    preparingEditor: "Preparing editor…",
    decodingAudio: "Decoding audio…",
    loadingDone: "Loading: done",
    loadingError: "Loading: {msg}",
    errorWord: "error",
    doneAudio: "Done · {dur} s{note}",
    pitchAutoNote: " · auto pitch ({bits}, {backend})",
    bufferIdle: "Preview buffer: —",
    renderIdle: "File render: —",
    loadIdle: "Loading: —",
    bufferWaiting: "Preview buffer: waiting for session",
    bufferSessionError: "Preview buffer: session error",
    bufferStale: "Preview buffer: stale",
    bufferCancelled: "Preview buffer: cancelled",
    bufferError: "Preview buffer: error",
    bufferQueue: "Preview buffer: queued…",
    bufferMsg: "Preview buffer: {msg}",
    bufferReadyDur: "Preview buffer: ready ({dur} s)",
    bufferReadyFull: "Preview buffer: ready ({ready} / {target} s)",
    bufferProgress: "Preview buffer: {buf} / {target} s · {msg}",
    bufferExtending: "Extending buffer… · {t} s",
    bufferTimeout: "Preview buffer timeout",
    bufferErrorShort: "Buffer error",
    previewError: "Preview error",
    previewAt: "Preview · {t} s",
    previewStart: "Preview start: {t} s",
    previewFrom: "Preview · from {t} s · {ready}/{total} s",
    previewMonitorFrom: "Monitor preview · from {t} s",
    previewFromBuffer: "Preview · from {t} s · buffer {dur} s",
    previewRenderStopped: "Preview rendering stopped",
    renderingPreviewFrom: "Rendering preview from {t} s…",
    renderingScopePreview: "Rendering preview range…",
    renderingFull: "Rendering whole file…",
    renderPreviewFirst: "Press \u201cRender preview\u201d first",
    startExtending: "Starting at {t} s — extending buffer…",
    paused: "Paused · {t} s",
    selPreview: "Preview: {a}–{b} s ({dur} s)",
    previewDrag: "Preview (drag from–to)",
    gapOriginal: "Pitch gaps: original audio",
    gapHoldMax: "Pitch gaps: hold max {ms} ms, then source pitch",
    gapHoldLast: "Pitch gaps: hold last pitch",
    synthesis: "synthesis…",
    fileRenderStopped: "File render stopped",
    renderCancelled: "File render: cancelled",
    renderError: "File render: error",
    renderErrorMsg: "Render error",
    renderQueue: "File render: queued…",
    renderMsg: "File render: {msg}",
    renderSaved: "File render: saved {name}",
    fileRenderAlready: "File render already in progress",
    noFileRender: "No file render in progress",
  },
  pl: {
    title: "f0coder",
    subtitle: "Source / target audio; CSV opcjonalnie. Shift+LPM przesuwa pitch. Monitor L/R poniżej.",
    pitchToolToggle: "Ekstrakcja pitchu",
    pitchToolTitle: "Audio → CSV (niezależnie od sesji)",
    audio: "Audio",
    model: "Model",
    pitchModelAria: "Model ekstrakcji pitchu",
    pitchToolRun: "Wyodrębnij i pobierz CSV",
    sourceAudio: "Source audio",
    targetAudio: "Target audio",
    useCustomCsv: "Użyj własnego pitchu .csv",
    pitchCsv: "Pitch (.csv)",
    pitchBackendLabel: "Backend pitchu (gdy brak CSV)",
    pitchBackendAria: "Backend ekstrakcji pitchu",
    load: "Wczytaj",
    dlSourcePitch: "Pobierz CSV source",
    dlTargetPitch: "Pobierz CSV target",
    left: "Lewa",
    right: "Prawa",
    monLeftAria: "Lewa słuchawka",
    monRightAria: "Prawa słuchawka",
    monSourceOrig: "Source audio oryginalne",
    monSourceProc: "Source audio po przetworzeniu",
    monTarget: "Target audio",
    monTargetTone: "Ton pitchu target",
    leftVolAria: "Głośność lewa",
    rightVolAria: "Głośność prawa",
    offset: "Offset (s)",
    gapModeLabel: "Przy braku pitchu",
    gapOriginalOpt: "użyj oryginału",
    gapHoldOpt: "użyj ostatniego",
    holdLimit: "Limit hold (ms)",
    autoPreview: "Automatycznie renderuj podgląd",
    hint: "LPM = pan · klik = start podglądu · Shift+LPM = pitch · spacja = pauza · pasek u góry = zakres · Ctrl+Z · kółko = zoom",
    legendSource: "source pitch",
    legendTarget: "target pitch",
    playPreview: "Renderuj podgląd",
    playFromStart: "Odtwórz podgląd od początku",
    stopPreviewRender: "Zatrzymaj renderowanie podglądu",
    renderScopeAria: "Zakres renderu",
    renderFull: "całość",
    renderPreviewScope: "podgląd",
    render: "Renderuj",
    stop: "Zatrzymaj render",
    none: "brak",
    saved: "Zapisano {name}",
    extracting: "Ekstrakcja ({backend})…",
    modelReady: "Model gotowy{cuda}",
    modelError: "Model: {err}",
    modelLoading: "Ładowanie modelu…{cuda}",
    serverUnavailable: "Serwer niedostępny",
    loadingAlready: "Wczytywanie już trwa…",
    loadingExtract: "Wczytywanie… ekstrakcja pitchu ({backend})",
    loadingPreparing: "Wczytywanie… przygotowanie sesji",
    extractSession: "Ekstrakcja pitchu ({backend}) + sesja…",
    creatingSession: "Tworzenie sesji…",
    preparingEditor: "Przygotowanie edytora…",
    decodingAudio: "Dekodowanie audio…",
    loadingDone: "Wczytywanie: gotowe",
    loadingError: "Wczytywanie: {msg}",
    errorWord: "błąd",
    doneAudio: "Gotowe · {dur} s{note}",
    pitchAutoNote: " · pitch auto ({bits}, {backend})",
    bufferIdle: "Bufor podglądu: —",
    renderIdle: "Render pliku: —",
    loadIdle: "Wczytywanie: —",
    bufferWaiting: "Bufor podglądu: czekam na sesję",
    bufferSessionError: "Bufor podglądu: błąd sesji",
    bufferStale: "Bufor podglądu: nieaktualny",
    bufferCancelled: "Bufor podglądu: anulowany",
    bufferError: "Bufor podglądu: błąd",
    bufferQueue: "Bufor podglądu: kolejka…",
    bufferMsg: "Bufor podglądu: {msg}",
    bufferReadyDur: "Bufor podglądu: gotowy ({dur} s)",
    bufferReadyFull: "Bufor podglądu: gotowy ({ready} / {target} s)",
    bufferProgress: "Bufor podglądu: {buf} / {target} s · {msg}",
    bufferExtending: "Dokładanie bufora… · {t} s",
    bufferTimeout: "Timeout bufora podglądu",
    bufferErrorShort: "Błąd bufora",
    previewError: "Błąd podglądu",
    previewAt: "Podgląd · {t} s",
    previewStart: "Start podglądu: {t} s",
    previewFrom: "Podgląd · od {t} s · {ready}/{total} s",
    previewMonitorFrom: "Podgląd monitora · od {t} s",
    previewFromBuffer: "Podgląd · od {t} s · bufor {dur} s",
    previewRenderStopped: "Renderowanie podglądu zatrzymane",
    renderingPreviewFrom: "Renderuję podgląd od {t} s…",
    renderingScopePreview: "Renderowanie zakresu podglądu…",
    renderingFull: "Renderowanie całego pliku…",
    renderPreviewFirst: "Najpierw wciśnij \u201eRenderuj podgląd\u201d",
    startExtending: "Start od {t} s — dokładanie bufora…",
    paused: "Pauza · {t} s",
    selPreview: "Podgląd: {a}–{b} s ({dur} s)",
    previewDrag: "Podgląd (przeciągnij od–do)",
    gapOriginal: "Braki pitchu: oryginalne audio",
    gapHoldMax: "Braki pitchu: hold max {ms} ms, potem source pitch",
    gapHoldLast: "Braki pitchu: stały ton z ostatniego",
    synthesis: "synteza…",
    fileRenderStopped: "Render do pliku zatrzymany",
    renderCancelled: "Render pliku: anulowany",
    renderError: "Render pliku: błąd",
    renderErrorMsg: "Błąd renderu",
    renderQueue: "Render pliku: kolejka…",
    renderMsg: "Render pliku: {msg}",
    renderSaved: "Render pliku: zapisano {name}",
    fileRenderAlready: "Render do pliku już trwa",
    noFileRender: "Brak trwającego renderu do pliku",
  },
}

let lang = (() => {
  try {
    const saved = localStorage.getItem("f0coder-lang")
    return saved === "pl" || saved === "en" ? saved : "en"
  } catch {
    return "en"
  }
})()

function tr(key, vars = {}) {
  let s = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key
  for (const [k, v] of Object.entries(vars)) {
    s = s.replaceAll(`{${k}}`, String(v))
  }
  return s
}

const fileNameLabels = []

const sourceAudioInput = document.querySelector("#source-audio")
const sourcePitchInput = document.querySelector("#source-pitch")
const targetAudioInput = document.querySelector("#target-audio")
const targetPitchInput = document.querySelector("#target-pitch")
const sourceAudioName = document.querySelector("#source-audio-name")
const sourcePitchName = document.querySelector("#source-pitch-name")
const targetAudioName = document.querySelector("#target-audio-name")
const targetPitchName = document.querySelector("#target-pitch-name")
const sourceCsvToggle = document.querySelector("#source-csv-toggle")
const targetCsvToggle = document.querySelector("#target-csv-toggle")
const sourceCsvSlot = document.querySelector("#source-csv-slot")
const targetCsvSlot = document.querySelector("#target-csv-slot")
const pitchBackendSelect = document.querySelector("#pitch-backend")
const loadBtn = document.querySelector("#load")
const dlSourcePitchBtn = document.querySelector("#dl-source-pitch")
const dlTargetPitchBtn = document.querySelector("#dl-target-pitch")
const canvas = document.querySelector("#view")
const ctx2d = canvas.getContext("2d")
const playPreviewBtn = document.querySelector("#play-preview")
const playFromStartBtn = document.querySelector("#play-from-start")
const stopPreviewRenderBtn = document.querySelector("#stop-preview-render")
const stopBtn = document.querySelector("#stop")
const renderBtn = document.querySelector("#render")
const renderScopeSelect = document.querySelector("#render-scope")
const statusEl = document.querySelector("#status")
const modelStatus = document.querySelector("#model-status")
const controls = document.querySelector("#controls")
const viewport = document.querySelector("#viewport")
const selLabel = document.querySelector("#sel-label")
const offsetInput = document.querySelector("#offset-input")
const gapModeSelect = document.querySelector("#gap-mode")
const holdLimitToggle = document.querySelector("#hold-limit-toggle")
const holdLimitMs = document.querySelector("#hold-limit-ms")
const holdLimitWrap = document.querySelector("#hold-limit-wrap")
const autoPreviewCheckbox = document.querySelector("#auto-preview")
const bufferLabel = document.querySelector("#buffer-label")
const bufferBar = document.querySelector("#buffer-bar")
const bufferPct = document.querySelector("#buffer-pct")
const renderLabel = document.querySelector("#render-label")
const renderBar = document.querySelector("#render-bar")
const renderPct = document.querySelector("#render-pct")
const loadRow = document.querySelector("#load-row")
const loadLabel = document.querySelector("#load-label")
const loadBar = document.querySelector("#load-bar")
const loadPct = document.querySelector("#load-pct")
const monLeftSelect = document.querySelector("#mon-left")
const monRightSelect = document.querySelector("#mon-right")
const monLeftVol = document.querySelector("#mon-left-vol")
const monRightVol = document.querySelector("#mon-right-vol")

const PREVIEW_DEFAULT = 5.0
const HANDLE_PX = 7
const MIN_SEL = 0.05
const BUFFER_DEBOUNCE_MS = 420
const POLL_MS = 100
const TONE_GAIN = 0.22

let session = null
let specImage = null
let offset = 0
let viewStart = 0
let viewSpan = 10
let freqBottom = 70
let freqTop = 700
let selStart = 0
let selEnd = 5
let history = []
let historyIdx = -1
let drag = null
let audioCtx = null
let playing = null
// { offset, start, end, gapMode, buffer, complete, chunksFetched, targetSec }
let previewCache = null
let playhead = null
let bufferTimer = null
let bufferJobId = null
let bufferPollTimer = null
let bufferToken = 0
let waitingForBuffer = false
let chunkBuffers = []
let sourceBuffer = null
let targetBuffer = null
let playCursor = 0 // skąd zacząć podgląd (w zakresie zaznaczenia)
let renderAbort = null
let renderJobId = null
let renderPollTimer = null
let previewRenderWanted = false
let syncingOffsetInput = false

function currentGapMode() {
  return gapModeSelect?.value === "original" ? "original" : "hold_last"
}

function currentHoldMaxMs() {
  if (currentGapMode() !== "hold_last") return null
  if (!holdLimitToggle?.checked) return null
  const ms = Number(holdLimitMs?.value)
  if (!Number.isFinite(ms) || ms <= 0) return null
  return ms
}

function updateHoldLimitUI() {
  const hold = currentGapMode() === "hold_last"
  if (holdLimitWrap) holdLimitWrap.hidden = !hold
  if (holdLimitMs) holdLimitMs.disabled = !hold || !holdLimitToggle?.checked
}

function customSourcePitchFile() {
  return sourceCsvToggle?.checked ? sourcePitchInput.files?.[0] : null
}

function customTargetPitchFile() {
  return targetCsvToggle?.checked ? targetPitchInput.files?.[0] : null
}

function monitorKind(side) {
  const el = side === "L" ? monLeftSelect : monRightSelect
  return el?.value || (side === "L" ? "target" : "source_proc")
}

function monitorVolume(side) {
  const el = side === "L" ? monLeftVol : monRightVol
  return (Number(el?.value) || 0) / 100
}

function monitorNeedsProcessed() {
  return monitorKind("L") === "source_proc" || monitorKind("R") === "source_proc"
}

function setStatus(text, kind = "") {
  statusEl.textContent = text || ""
  statusEl.className = "status" + (kind ? ` ${kind}` : "")
}

function setProgressUI(bar, pctEl, labelEl, state, message, progress = 0, fallback = "—") {
  const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100)
  if (pctEl) pctEl.textContent = `${pct}%`
  if (bar) {
    bar.style.width = `${pct}%`
    bar.classList.remove("busy", "ready", "error")
    if (state === "busy") bar.classList.add("busy")
    if (state === "ready") bar.classList.add("ready")
    if (state === "error") bar.classList.add("error")
  }
  if (labelEl) labelEl.textContent = message || fallback
}

function setBufferUI(state, message, progress = 0) {
  setProgressUI(bufferBar, bufferPct, bufferLabel, state, message, progress, tr("bufferIdle"))
}

function setRenderUI(state, message, progress = 0) {
  setProgressUI(renderBar, renderPct, renderLabel, state, message, progress, tr("renderIdle"))
}

function setLoadUI(state, message, progress = 0, { visible = true } = {}) {
  if (loadRow) loadRow.hidden = !visible
  setProgressUI(loadBar, loadPct, loadLabel, state, message, progress, tr("loadIdle"))
}

let sessionLoading = false

function filesReady() {
  return !!(sourceAudioInput.files?.[0] && targetAudioInput.files?.[0])
}

function syncLoadBtn() {
  // Nie wyszarzaj podczas wczytywania — przy obu audio przycisk zostaje dostępny.
  loadBtn.disabled = !filesReady()
}

function setPitchDownloadEnabled(enabled) {
  if (dlSourcePitchBtn) dlSourcePitchBtn.disabled = !enabled
  if (dlTargetPitchBtn) dlTargetPitchBtn.disabled = !enabled
}

function fileLabel(input, label) {
  fileNameLabels.push({ input, label })
  input.addEventListener("change", () => {
    label.textContent = input.files?.[0]?.name || tr("none")
    syncLoadBtn()
  })
}

function wireCsvToggle(toggle, slot, input, label) {
  const sync = () => {
    const on = !!toggle?.checked
    if (slot) slot.hidden = !on
    if (!on && input) {
      input.value = ""
      if (label) label.textContent = tr("none")
    }
    syncLoadBtn()
  }
  toggle?.addEventListener("change", sync)
  sync()
}

fileLabel(sourceAudioInput, sourceAudioName)
fileLabel(sourcePitchInput, sourcePitchName)
fileLabel(targetAudioInput, targetAudioName)
fileLabel(targetPitchInput, targetPitchName)
wireCsvToggle(sourceCsvToggle, sourceCsvSlot, sourcePitchInput, sourcePitchName)
wireCsvToggle(targetCsvToggle, targetCsvSlot, targetPitchInput, targetPitchName)
setPitchDownloadEnabled(false)
syncLoadBtn()
updateHoldLimitUI()
setRenderUI("", tr("renderIdle"), 0)

// --- Niezależna ekstrakcja pitchu (nagłówek) ---
const pitchToolToggle = document.querySelector("#pitch-tool-toggle")
const pitchToolPanel = document.querySelector("#pitch-tool-panel")
const pitchToolAudio = document.querySelector("#pitch-tool-audio")
const pitchToolAudioName = document.querySelector("#pitch-tool-audio-name")
const pitchToolBackend = document.querySelector("#pitch-tool-backend")
const pitchToolRun = document.querySelector("#pitch-tool-run")
const pitchToolStatus = document.querySelector("#pitch-tool-status")
let pitchToolBusy = false
fileNameLabels.push({ input: pitchToolAudio, label: pitchToolAudioName })

function setPitchToolStatus(text, kind = "") {
  if (!pitchToolStatus) return
  pitchToolStatus.textContent = text || ""
  pitchToolStatus.className = "pitch-tool-status" + (kind ? ` ${kind}` : "")
}

function syncPitchToolRun() {
  if (pitchToolRun) pitchToolRun.disabled = pitchToolBusy || !pitchToolAudio?.files?.[0]
}

pitchToolToggle?.addEventListener("click", (ev) => {
  ev.stopPropagation()
  if (!pitchToolPanel) return
  const open = pitchToolPanel.hidden
  pitchToolPanel.hidden = !open
  pitchToolToggle.setAttribute("aria-expanded", open ? "true" : "false")
})

document.addEventListener("click", (ev) => {
  const tool = document.querySelector("#pitch-tool")
  if (!tool || !pitchToolPanel || pitchToolPanel.hidden) return
  if (tool.contains(ev.target)) return
  pitchToolPanel.hidden = true
  pitchToolToggle?.setAttribute("aria-expanded", "false")
})

pitchToolAudio?.addEventListener("change", () => {
  if (pitchToolAudioName) {
    pitchToolAudioName.textContent = pitchToolAudio.files?.[0]?.name || tr("none")
  }
  syncPitchToolRun()
})

pitchToolRun?.addEventListener("click", async () => {
  const file = pitchToolAudio?.files?.[0]
  if (!file || pitchToolBusy) return
  pitchToolBusy = true
  syncPitchToolRun()
  const backend = pitchToolBackend?.value || "swiftf0"
  setPitchToolStatus(tr("extracting", { backend }))
  const form = new FormData()
  form.append("audio", file)
  form.append("pitch_backend", backend)
  try {
    const res = await fetch("/api/pitch/extract", { method: "POST", body: form })
    if (!res.ok) throw new Error(await readError(res))
    const blob = await res.blob()
    const cd = res.headers.get("Content-Disposition") || ""
    const m = /filename=\"([^\"]+)\"/.exec(cd)
    const stem = file.name.replace(/\.[^.]+$/, "") || "pitch"
    const name = m ? m[1] : `${stem}_pitch_${backend}.csv`
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = name
    a.click()
    URL.revokeObjectURL(url)
    setPitchToolStatus(tr("saved", { name }), "ok")
  } catch (err) {
    setPitchToolStatus(err.message || String(err), "error")
  } finally {
    pitchToolBusy = false
    syncPitchToolRun()
  }
})

syncPitchToolRun()

function renderModelStatus(data) {
  const cuda = data.ort_cuda ? " · CUDA" : " · CPU"
  if (data.model_ready) {
    modelStatus.textContent = tr("modelReady", { cuda })
    return
  }
  if (data.model_error) {
    modelStatus.textContent = tr("modelError", { err: data.model_error })
    return
  }
  modelStatus.textContent = tr("modelLoading", { cuda })
}

async function pollModel() {
  try {
    const res = await fetch("/api/status")
    const data = await res.json()
    renderModelStatus(data)
    if (data.model_ready || data.model_error) return
  } catch {
    modelStatus.textContent = tr("serverUnavailable")
  }
  setTimeout(pollModel, 1500)
}

function applyLang() {
  document.documentElement.lang = lang
  document.title = tr("title")
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = tr(el.dataset.i18n)
  })
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", tr(el.dataset.i18nAria))
  })
  document.querySelectorAll(".lang-switch button").forEach((btn) => {
    const active = btn.dataset.lang === lang
    btn.classList.toggle("active", active)
    btn.setAttribute("aria-pressed", active ? "true" : "false")
  })
  for (const { input, label } of fileNameLabels) {
    if (label && !input?.files?.[0]) label.textContent = tr("none")
  }
  updateSelLabel()
  if (!bufferJobId && !bufferTimer && previewParamsMatch() && previewCache?.complete) {
    setBufferUI(
      "ready",
      tr("bufferReadyFull", {
        ready: previewCache.buffer.duration.toFixed(2),
        target: (previewCache.targetSec || selEnd - selStart).toFixed(2),
      }),
      1,
    )
  } else if (!bufferJobId && !bufferTimer && bufferPct.textContent.trim() === "0%") {
    setBufferUI("", tr("bufferIdle"), 0)
  }
  if (!renderJobId && renderPct.textContent.trim() === "0%") {
    setRenderUI("", tr("renderIdle"), 0)
  }
  if (!sessionLoading && loadPct.textContent.trim() === "0%") {
    setLoadUI("", tr("loadIdle"), 0, { visible: !loadRow.hidden })
  }
  fetch("/api/status")
    .then((res) => res.json())
    .then((data) => renderModelStatus(data))
    .catch(() => {
      modelStatus.textContent = tr("serverUnavailable")
    })
}

document.querySelectorAll(".lang-switch button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const next = btn.dataset.lang === "pl" ? "pl" : "en"
    if (next === lang) return
    lang = next
    try {
      localStorage.setItem("f0coder-lang", lang)
    } catch {}
    applyLang()
  })
})

applyLang()
pollModel()

async function decodeSessionAudio(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(await readError(res))
  const ab = await res.arrayBuffer()
  return ensureAudio().decodeAudioData(ab.slice(0))
}

loadBtn.addEventListener("click", async () => {
  if (!filesReady()) return
  if (sessionLoading) {
    setStatus(tr("loadingAlready"))
    return
  }
  sessionLoading = true
  syncLoadBtn()
  setPitchDownloadEnabled(false)
  const srcPitch = customSourcePitchFile()
  const tgtPitch = customTargetPitchFile()
  const needExtract = !srcPitch || !tgtPitch
  const backend = pitchBackendSelect?.value || "swiftf0"
  const loadMsg = needExtract
    ? tr("loadingExtract", { backend })
    : tr("loadingPreparing")
  setStatus(loadMsg)
  setLoadUI("busy", loadMsg, 0.08)
  setBufferUI("busy", tr("bufferWaiting"), 0)
  setRenderUI("", tr("renderIdle"), 0)
  const form = new FormData()
  form.append("source_audio", sourceAudioInput.files[0])
  form.append("target_audio", targetAudioInput.files[0])
  form.append("pitch_backend", backend)
  if (srcPitch) form.append("source_pitch", srcPitch)
  if (tgtPitch) form.append("target_pitch", tgtPitch)
  try {
    setLoadUI(
      "busy",
      needExtract
        ? tr("extractSession", { backend })
        : tr("creatingSession"),
      0.25,
    )
    const res = await fetch("/api/session", { method: "POST", body: form })
    if (!res.ok) throw new Error(await readError(res))
    session = await res.json()
    setLoadUI("busy", tr("preparingEditor"), 0.55)
    offset = 0
    viewStart = 0
    viewSpan = Math.min(12, session.duration)
    freqBottom = 70
    freqTop = 700
    selStart = 0
    selEnd = Math.min(PREVIEW_DEFAULT, session.duration)
    playCursor = selStart
    history = [0]
    historyIdx = 0
    sourceBuffer = null
    targetBuffer = null
    invalidatePreviewCache()
    stopPlayback()
    setOffset(0, false)
    updateSelLabel()
    viewport.hidden = false
    controls.hidden = false
    setPitchDownloadEnabled(true)

    specImage = new Image()
    specImage.src = `data:image/png;base64,${session.spectrogram}`
    await specImage.decode().catch(() => {})

    setLoadUI("busy", tr("decodingAudio"), 0.75)
    const [srcBuf, tgtBuf] = await Promise.all([
      decodeSessionAudio(`/api/session/${session.session_id}/audio`),
      decodeSessionAudio(`/api/session/${session.session_id}/target`),
    ])
    sourceBuffer = srcBuf
    targetBuffer = tgtBuf

    const extractedBits = []
    if (session.source_pitch_extracted) extractedBits.push("source")
    if (session.target_pitch_extracted) extractedBits.push("target")
    const extractNote = extractedBits.length
      ? tr("pitchAutoNote", { bits: extractedBits.join("+"), backend: session.pitch_backend || backend })
      : ""
    setLoadUI("ready", tr("loadingDone"), 1)
    setStatus(tr("doneAudio", { dur: session.duration.toFixed(2), note: extractNote }), "ok")
    draw()
  } catch (err) {
    setStatus(err.message || String(err), "error")
    setLoadUI("error", tr("loadingError", { msg: err.message || tr("errorWord") }), 0)
    session = null
    sourceBuffer = null
    targetBuffer = null
    setPitchDownloadEnabled(false)
    setBufferUI("error", tr("bufferSessionError"), 0)
  } finally {
    sessionLoading = false
    syncLoadBtn()
  }
})

async function downloadPitchCsv(which) {
  if (!session?.session_id) return
  try {
    const res = await fetch(`/api/session/${session.session_id}/pitch/${which}`)
    if (!res.ok) throw new Error(await readError(res))
    const blob = await res.blob()
    const cd = res.headers.get("Content-Disposition") || ""
    const m = /filename=\"([^\"]+)\"/.exec(cd)
    const name = m ? m[1] : `${session.audio_stem || "pitch"}_${which}.csv`
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = name
    a.click()
    URL.revokeObjectURL(url)
    setStatus(tr("saved", { name }), "ok")
  } catch (err) {
    setStatus(err.message || String(err), "error")
  }
}

dlSourcePitchBtn?.addEventListener("click", () => downloadPitchCsv("source"))
dlTargetPitchBtn?.addEventListener("click", () => downloadPitchCsv("target"))

async function readError(res) {
  try {
    const data = await res.json()
    return data.detail || res.statusText
  } catch {
    return res.statusText
  }
}

function setOffset(value, pushHistory) {
  if (!session) return
  const next = clamp(value, session.offset_min, session.offset_max)
  if (Math.abs(next - offset) > 1e-9) invalidatePreviewCache()
  offset = next
  syncingOffsetInput = true
  if (offsetInput) {
    offsetInput.value = next.toFixed(3)
    offsetInput.min = String(session.offset_min)
    offsetInput.max = String(session.offset_max)
  }
  syncingOffsetInput = false
  if (pushHistory) pushHist(next)
  draw()
}

function invalidatePreviewCache() {
  previewCache = null
  chunkBuffers = []
  waitingForBuffer = false
  previewRenderWanted = false
  bufferToken += 1
  if (bufferTimer) {
    clearTimeout(bufferTimer)
    bufferTimer = null
  }
  cancelBufferPoll()
  const jobId = bufferJobId
  bufferJobId = null
  if (jobId) {
    fetch(`/api/preview/jobs/${jobId}/cancel`, { method: "POST" }).catch(() => {})
  }
  setBufferUI("", tr("bufferStale"), 0)
  if (autoPreviewCheckbox?.checked && session) {
    requestPreviewRender(false)
  }
}

function cancelPreviewRender(message = null) {
  previewRenderWanted = false
  waitingForBuffer = false
  bufferToken += 1
  if (bufferTimer) {
    clearTimeout(bufferTimer)
    bufferTimer = null
  }
  cancelBufferPoll()
  const jobId = bufferJobId
  bufferJobId = null
  if (jobId) {
    fetch(`/api/preview/jobs/${jobId}/cancel`, { method: "POST" }).catch(() => {})
  }
  setBufferUI("", tr("bufferCancelled"), 0)
  setStatus(message || tr("previewRenderStopped"))
}

function holdMaxKey(ms = currentHoldMaxMs()) {
  return ms == null ? "none" : String(ms)
}

function previewParamsMatch(cache = previewCache) {
  return (
    !!cache &&
    !!session &&
    Math.abs(cache.offset - offset) < 1e-6 &&
    Math.abs(cache.start - selStart) < 1e-6 &&
    Math.abs(cache.end - selEnd) < 1e-6 &&
    cache.gapMode === currentGapMode() &&
    (cache.holdMaxKey || "none") === holdMaxKey()
  )
}

function previewPlayable() {
  return previewParamsMatch() && previewCache.buffer && previewCache.buffer.duration > 0.05
}

function previewBufferedEnd() {
  if (!previewCache?.buffer) return selStart
  return previewCache.start + previewCache.buffer.duration
}

function cancelBufferPoll() {
  if (bufferPollTimer) {
    clearTimeout(bufferPollTimer)
    bufferPollTimer = null
  }
}

function schedulePreviewBuffer(immediate = false) {
  if (!session || !previewRenderWanted) return
  if (bufferTimer) clearTimeout(bufferTimer)
  const delay = immediate ? 0 : BUFFER_DEBOUNCE_MS
  bufferTimer = setTimeout(() => {
    bufferTimer = null
    startPreviewBuffer()
  }, delay)
}

function requestPreviewRender(immediate = true) {
  if (!session) return
  previewRenderWanted = true
  schedulePreviewBuffer(immediate)
}

function concatAudioBuffers(buffers) {
  const ctx = ensureAudio()
  if (!buffers.length) return null
  const rate = buffers[0].sampleRate
  let total = 0
  for (const b of buffers) total += b.length
  const out = ctx.createBuffer(1, Math.max(1, total), rate)
  const dst = out.getChannelData(0)
  let o = 0
  for (const b of buffers) {
    dst.set(b.getChannelData(0), o)
    o += b.length
  }
  return out
}

function publishPreviewCache(reqOffset, reqStart, reqEnd, reqGapMode, reqHoldKey, complete, targetSec) {
  const buf = concatAudioBuffers(chunkBuffers)
  if (!buf) return
  previewCache = {
    offset: reqOffset,
    start: reqStart,
    end: reqEnd,
    gapMode: reqGapMode,
    holdMaxKey: reqHoldKey,
    buffer: buf,
    complete: !!complete,
    chunksFetched: chunkBuffers.length,
    targetSec: targetSec || (reqEnd - reqStart),
  }
}

function maybeContinueAfterBuffer() {
  if (!waitingForBuffer) return
  const t = playhead?.pausedAt ?? playCursor
  if (t == null) return
  if (monitorNeedsProcessed()) {
    if (!previewPlayable()) return
    if (previewBufferedEnd() <= t + 0.05 && !previewCache.complete) return
  }
  waitingForBuffer = false
  startPreviewFrom(t)
  setStatus(tr("previewAt", { t: t.toFixed(2) }))
}

async function startPreviewBuffer() {
  if (!session) return
  if (previewParamsMatch() && previewCache?.complete) {
    previewRenderWanted = false
    setBufferUI("ready", tr("bufferReadyDur", { dur: previewCache.buffer.duration.toFixed(2) }), 1)
    maybeContinueAfterBuffer()
    return
  }

  const token = ++bufferToken
  const reqStart = selStart
  const reqEnd = selEnd
  const reqOffset = offset
  const reqGapMode = currentGapMode()
  const reqHoldMs = currentHoldMaxMs()
  const reqHoldKey = holdMaxKey(reqHoldMs)
  cancelBufferPoll()
  const resumeWait = waitingForBuffer
  const waitAt = playhead?.pausedAt ?? playCursor
  chunkBuffers = []
  previewCache = null
  if (resumeWait) setPlayCursorMarker(clampToPreview(waitAt), true)
  else waitingForBuffer = false
  setBufferUI("busy", tr("bufferQueue"), 0.02)

  try {
    const payload = {
      session_id: session.session_id,
      offset: reqOffset,
      start: reqStart,
      duration: Math.max(0.1, reqEnd - reqStart),
      gap_mode: reqGapMode,
    }
    if (reqHoldMs != null) payload.hold_max_ms = reqHoldMs
    const res = await fetch("/api/preview/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error(await readError(res))
    const job = await res.json()
    if (token !== bufferToken) return
    bufferJobId = job.job_id
    setBufferUI("busy", tr("bufferMsg", { msg: job.message || tr("synthesis") }), job.progress || 0.02)
    pollPreviewJob(token, reqOffset, reqStart, reqEnd, reqGapMode, reqHoldKey, 0)
  } catch (err) {
    if (token !== bufferToken) return
    previewRenderWanted = false
    setBufferUI("error", tr("bufferError"), 0)
    setStatus(err.message || String(err), "error")
  }
}

async function pollPreviewJob(token, reqOffset, reqStart, reqEnd, reqGapMode, reqHoldKey, chunksFetched) {
  if (!bufferJobId || token !== bufferToken) return
  try {
    const res = await fetch(`/api/preview/jobs/${bufferJobId}`)
    if (!res.ok) throw new Error(await readError(res))
    const job = await res.json()
    if (token !== bufferToken) return

    if (job.status === "cancelled") {
      previewRenderWanted = false
      setBufferUI("", tr("bufferCancelled"), 0)
      return
    }
    if (job.status === "error") {
      previewRenderWanted = false
      setBufferUI("error", tr("bufferError"), job.progress || 0)
      setStatus(job.error || tr("previewError"), "error")
      return
    }

    let nextFetched = chunksFetched
    if (job.chunks_ready > chunksFetched) {
      const ctx = ensureAudio()
      for (let i = chunksFetched; i < job.chunks_ready; i++) {
        const audioRes = await fetch(`/api/preview/jobs/${bufferJobId}/chunks/${i}`)
        if (!audioRes.ok) throw new Error(await readError(audioRes))
        const ab = await audioRes.arrayBuffer()
        if (token !== bufferToken) return
        const buf = await ctx.decodeAudioData(ab.slice(0))
        if (token !== bufferToken) return
        chunkBuffers.push(buf)
      }
      nextFetched = job.chunks_ready
      publishPreviewCache(
        reqOffset,
        reqStart,
        reqEnd,
        reqGapMode,
        reqHoldKey,
        job.status === "ready",
        job.target_sec,
      )
      if (!previewParamsMatch()) {
        setBufferUI("", tr("bufferStale"), 0)
        return
      }
      maybeContinueAfterBuffer()
    }

    const buffered = job.buffered_sec || (previewCache?.buffer?.duration || 0)
    const target = job.target_sec || Math.max(0.1, reqEnd - reqStart)
    const progress = target > 0 ? Math.min(1, buffered / target) : job.progress || 0

    if (job.status === "ready") {
      publishPreviewCache(reqOffset, reqStart, reqEnd, reqGapMode, reqHoldKey, true, target)
      if (!previewParamsMatch()) {
        setBufferUI("", tr("bufferStale"), 0)
        return
      }
      previewRenderWanted = false
      setBufferUI(
        "ready",
        tr("bufferReadyFull", { ready: previewCache.buffer.duration.toFixed(2), target: target.toFixed(2) }),
        1,
      )
      maybeContinueAfterBuffer()
      return
    }

    setBufferUI(
      "busy",
      tr("bufferProgress", { buf: buffered.toFixed(1), target: target.toFixed(1), msg: job.message || tr("synthesis") }),
      progress,
    )
    bufferPollTimer = setTimeout(
      () => pollPreviewJob(token, reqOffset, reqStart, reqEnd, reqGapMode, reqHoldKey, nextFetched),
      POLL_MS,
    )
  } catch (err) {
    if (token !== bufferToken) return
    previewRenderWanted = false
    setBufferUI("error", tr("bufferError"), 0)
    setStatus(err.message || String(err), "error")
  }
}

function describeGapMode() {
  if (currentGapMode() === "original") return tr("gapOriginal")
  const ms = currentHoldMaxMs()
  if (ms != null) return tr("gapHoldMax", { ms })
  return tr("gapHoldLast")
}

gapModeSelect.addEventListener("change", () => {
  updateHoldLimitUI()
  invalidatePreviewCache()
  setStatus(describeGapMode())
})

holdLimitToggle?.addEventListener("change", () => {
  updateHoldLimitUI()
  invalidatePreviewCache()
  setStatus(describeGapMode())
})

holdLimitMs?.addEventListener("change", () => {
  invalidatePreviewCache()
  setStatus(describeGapMode())
})

autoPreviewCheckbox?.addEventListener("change", () => {
  if (autoPreviewCheckbox.checked && session) requestPreviewRender(true)
})

offsetInput?.addEventListener("change", () => {
  if (syncingOffsetInput || !session) return
  const raw = Number(offsetInput.value)
  if (!Number.isFinite(raw)) {
    setOffset(offset, false)
    return
  }
  setOffset(raw, true)
})

offsetInput?.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter") {
    ev.preventDefault()
    offsetInput.blur()
  }
})

function pushHist(value) {
  if (historyIdx >= 0 && Math.abs(history[historyIdx] - value) < 1e-6) return
  history = history.slice(0, historyIdx + 1)
  history.push(value)
  if (history.length > 100) history.shift()
  historyIdx = history.length - 1
}

function undo() {
  if (historyIdx <= 0) return
  historyIdx -= 1
  setOffset(history[historyIdx], false)
}

function redo() {
  if (historyIdx >= history.length - 1) return
  historyIdx += 1
  setOffset(history[historyIdx], false)
}

function updateSelLabel() {
  const dur = Math.max(0, selEnd - selStart)
  selLabel.textContent = tr("selPreview", { a: selStart.toFixed(2), b: selEnd.toFixed(2), dur: dur.toFixed(2) })
}

function setSelection(a, b) {
  if (!session) return
  let lo = Math.min(a, b)
  let hi = Math.max(a, b)
  lo = clamp(lo, 0, session.duration)
  hi = clamp(hi, 0, session.duration)
  if (hi - lo < MIN_SEL) hi = Math.min(session.duration, lo + MIN_SEL)
  if (Math.abs(lo - selStart) > 1e-9 || Math.abs(hi - selEnd) > 1e-9) {
    invalidatePreviewCache()
  }
  selStart = lo
  selEnd = hi
  playCursor = clampToPreview(playCursor)
  updateSelLabel()
  draw()
}

function clampToPreview(t) {
  if (!session) return 0
  if (t < selStart) return selStart
  if (t > selEnd) return Math.max(selStart, selEnd - 0.01)
  return t
}

function setPlayCursorMarker(target, waiting) {
  playCursor = target
  waitingForBuffer = !!waiting
  playhead = {
    ctx: ensureAudio(),
    ctxStart: 0,
    audioStart: target,
    duration: 0,
    raf: 0,
    paused: true,
    pausedAt: target,
    buffer: previewCache?.buffer || null,
    rangeStart: selStart,
    rangeEnd: selEnd,
    kind: "preview",
  }
  stopPlayheadRaf()
  draw()
}

window.addEventListener("keydown", (event) => {
  const tag = (event.target && event.target.tagName) || ""
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return
  const key = event.key.toLowerCase()
  if (key === " " || event.code === "Space") {
    if (isPreviewSession()) {
      event.preventDefault()
      togglePausePreview()
    }
    return
  }
  const mod = event.ctrlKey || event.metaKey
  if (!mod) return
  if (key === "z" && !event.shiftKey) {
    event.preventDefault()
    undo()
  } else if (key === "y" || (key === "z" && event.shiftKey)) {
    event.preventDefault()
    redo()
  }
})

function ensureAudio() {
  audioCtx = audioCtx || new AudioContext()
  if (audioCtx.state === "suspended") audioCtx.resume()
  return audioCtx
}

function stopPlayheadRaf() {
  if (playhead?.raf) cancelAnimationFrame(playhead.raf)
  if (playhead) playhead.raf = 0
}

function clearPlayhead() {
  stopPlayheadRaf()
  playhead = null
}

function stopSource() {
  const src = playing
  playing = null
  if (!src) return
  src.onended = null
  try { src.stop() } catch {}
}

function stopPlayback() {
  waitingForBuffer = false
  stopSource()
  if (session) setPlayCursorMarker(clampToPreview(playCursor || selStart), false)
  else clearPlayhead()
  draw()
}

function isPreviewSession() {
  return !!(playhead && playhead.kind === "preview")
}

function isPreviewPlaying() {
  return isPreviewSession() && !!playing && !playhead.paused && !waitingForBuffer
}

function isPreviewPaused() {
  return isPreviewSession() && (!!playhead.paused || waitingForBuffer) && !playing
}

function playheadTime() {
  if (!playhead) return null
  if (playhead.paused || waitingForBuffer) return playhead.pausedAt
  if (!playing) return null
  const elapsed = playhead.ctx.currentTime - playhead.ctxStart
  if (elapsed < 0 || elapsed > playhead.duration) return null
  return playhead.audioStart + elapsed
}

function startPlayheadTick() {
  stopPlayheadRaf()
  if (!playhead || playhead.paused || waitingForBuffer) return
  const tick = () => {
    if (!playhead || playhead.paused || waitingForBuffer) return
    const elapsed = playhead.ctx.currentTime - playhead.ctxStart
    if (elapsed >= playhead.duration) return
    draw()
    playhead.raf = requestAnimationFrame(tick)
  }
  playhead.raf = requestAnimationFrame(tick)
}

function playbackHorizon() {
  if (monitorNeedsProcessed()) {
    if (!previewPlayable()) return selStart
    return Math.min(selEnd, previewBufferedEnd())
  }
  return selEnd
}

function playbackCanStart() {
  if (!session) return false
  if (!monitorNeedsProcessed()) return !!(sourceBuffer || targetBuffer)
  return previewPlayable()
}

function sampleMono(buffer, absTime, out, gain) {
  if (!buffer || gain <= 0) return
  const rate = buffer.sampleRate
  const data = buffer.getChannelData(0)
  for (let i = 0; i < out.length; i++) {
    const t = absTime + i / rate
    const idx = t * rate
    const i0 = Math.floor(idx)
    if (i0 < 0 || i0 >= data.length - 1) continue
    const frac = idx - i0
    out[i] += (data[i0] * (1 - frac) + data[i0 + 1] * frac) * gain
  }
}

function f0AtSourceTime(t) {
  if (!session?.times?.length) return 0
  const q = t - offset
  const times = session.times
  const freqs = session.freqs
  if (q < times[0] || q > times[times.length - 1]) return 0
  let lo = 0
  let hi = times.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (times[mid] <= q) lo = mid
    else hi = mid
  }
  const t0 = times[lo]
  const t1 = times[hi]
  const f0 = freqs[lo]
  const f1 = freqs[hi]
  if (!(f0 > 0) || !(f1 > 0)) return 0
  if (t1 <= t0) return f0
  const u = (q - t0) / (t1 - t0)
  return f0 + (f1 - f0) * u
}

function synthPitchTone(absStart, nSamples, sampleRate, gain) {
  const out = new Float32Array(nSamples)
  if (gain <= 0) return out
  let phase = 0
  let env = 0
  for (let i = 0; i < nSamples; i++) {
    const t = absStart + i / sampleRate
    const f0 = f0AtSourceTime(t)
    const target = f0 > 0 ? 1 : 0
    env += (target - env) * 0.02
    if (f0 > 0) {
      phase += (2 * Math.PI * f0) / sampleRate
      if (phase > 2 * Math.PI * 1000) phase -= 2 * Math.PI * 1000
      out[i] = Math.sin(phase) * gain * env * TONE_GAIN
    } else {
      out[i] = 0
    }
  }
  return out
}

function fillMonitorChannel(kind, absStart, nSamples, sampleRate, gain) {
  const out = new Float32Array(nSamples)
  if (gain <= 0) return out
  if (kind === "source_orig") {
    sampleMono(sourceBuffer, absStart, out, gain)
    return out
  }
  if (kind === "source_proc") {
    if (!previewCache?.buffer) return out
    const local = absStart - previewCache.start
    sampleMono(previewCache.buffer, local, out, gain)
    return out
  }
  if (kind === "target") {
    // target aligned so pitch at source time t comes from target time (t - offset)
    sampleMono(targetBuffer, absStart - offset, out, gain)
    return out
  }
  if (kind === "target_tone") {
    return synthPitchTone(absStart, nSamples, sampleRate, gain)
  }
  return out
}

function buildMonitorStereo(absStart, durationSec) {
  const ctx = ensureAudio()
  const rate = ctx.sampleRate
  const n = Math.max(1, Math.floor(durationSec * rate))
  const buf = ctx.createBuffer(2, n, rate)
  const left = fillMonitorChannel(monitorKind("L"), absStart, n, rate, monitorVolume("L"))
  const right = fillMonitorChannel(monitorKind("R"), absStart, n, rate, monitorVolume("R"))
  buf.copyToChannel(left, 0)
  buf.copyToChannel(right, 1)
  return buf
}

function onPreviewSourceEnded(src, playedUntil) {
  if (playing !== src) return
  playing = null
  if (!playhead || playhead.paused) return

  const horizon = playbackHorizon()
  if (playedUntil + 0.02 < horizon) {
    startPreviewFrom(playedUntil)
    return
  }
  if (
    monitorNeedsProcessed() &&
    previewCache &&
    !previewCache.complete &&
    previewParamsMatch() &&
    (bufferJobId || bufferTimer || previewRenderWanted)
  ) {
    waitingForBuffer = true
    playhead.paused = true
    playhead.pausedAt = playedUntil
    playhead.audioStart = playedUntil
    stopPlayheadRaf()
    draw()
    setStatus(tr("bufferExtending", { t: playedUntil.toFixed(2) }))
    return
  }

  clearPlayhead()
  waitingForBuffer = false
  draw()
}

function startPreviewFrom(audioTime) {
  const rangeStart = selStart
  const target = clampToPreview(audioTime)
  playCursor = target
  const horizon = playbackHorizon()

  // jeszcze nie ma bufora do tej pozycji — czekaj tylko gdy render podglądu już trwa
  if (monitorNeedsProcessed()) {
    if (!previewPlayable() || target >= horizon - 0.02) {
      if (previewCache?.complete && target >= selEnd - 0.02) return false
      stopSource()
      if (bufferJobId || bufferTimer || previewRenderWanted) {
        setPlayCursorMarker(target, true)
        setStatus(tr("startExtending", { t: target.toFixed(2) }))
        return true
      }
      setPlayCursorMarker(target, false)
      setStatus(tr("renderPreviewFirst"))
      return false
    }
  } else if (!playbackCanStart()) {
    return false
  }

  waitingForBuffer = false
  const remain = Math.max(0.05, horizon - target)
  const stereo = buildMonitorStereo(target, remain)
  const ctx = ensureAudio()
  stopSource()
  stopPlayheadRaf()

  const src = ctx.createBufferSource()
  src.buffer = stereo
  src.connect(ctx.destination)
  const playedUntil = target + remain
  src.onended = () => onPreviewSourceEnded(src, Math.min(playedUntil, horizon))
  src.start(0)
  playing = src
  playhead = {
    ctx,
    ctxStart: ctx.currentTime,
    audioStart: target,
    duration: remain,
    raf: 0,
    paused: false,
    pausedAt: null,
    buffer: stereo,
    rangeStart,
    rangeEnd: Math.max(horizon, selEnd),
    kind: "preview",
  }
  startPlayheadTick()
  return true
}

function pausePreview() {
  if (!isPreviewPlaying()) return
  const t = playheadTime()
  if (t == null) return
  waitingForBuffer = false
  playhead.paused = true
  playhead.pausedAt = t
  stopPlayheadRaf()
  stopSource()
  draw()
  setStatus(tr("paused", { t: t.toFixed(2) }))
}

function resumePreview() {
  if (!isPreviewPaused()) return
  const t = playhead.pausedAt
  if (!playbackCanStart()) {
    waitingForBuffer = true
    setStatus(tr("bufferExtending", { t: t.toFixed(2) }))
    return
  }
  startPreviewFrom(t)
  setStatus(tr("previewAt", { t: t.toFixed(2) }))
}

function togglePausePreview() {
  if (isPreviewPlaying()) pausePreview()
  else if (isPreviewPaused()) resumePreview()
}

function seekPreview(t, opts = {}) {
  if (!session) return
  const target = clampToPreview(t)
  const resume = opts.resume === true || isPreviewPlaying() || waitingForBuffer
  const keepPaused = opts.resume === false || (isPreviewPaused() && !waitingForBuffer && !isPreviewPlaying())

  stopSource()
  playCursor = target

  if (keepPaused && !resume) {
    setPlayCursorMarker(target, false)
    setStatus(tr("previewStart", { t: target.toFixed(2) }))
    return
  }

  // graj / czekaj na bufor od wskazanego miejsca
  if (startPreviewFrom(target)) {
    if (!waitingForBuffer) setStatus(tr("previewAt", { t: target.toFixed(2) }))
  } else {
    setPlayCursorMarker(target, false)
    setStatus(tr("previewStart", { t: target.toFixed(2) }))
  }
}

function onMonitorChange() {
  if (isPreviewPlaying()) {
    const t = playheadTime()
    if (t != null) startPreviewFrom(t)
  }
}

monLeftSelect?.addEventListener("change", onMonitorChange)
monRightSelect?.addEventListener("change", onMonitorChange)
monLeftVol?.addEventListener("input", onMonitorChange)
monRightVol?.addEventListener("input", onMonitorChange)

function cancelRenderPoll() {
  if (renderPollTimer) {
    clearTimeout(renderPollTimer)
    renderPollTimer = null
  }
}

function cancelFileRender(message = null) {
  cancelRenderPoll()
  const jobId = renderJobId
  renderJobId = null
  if (renderAbort) {
    renderAbort.abort()
    renderAbort = null
  }
  if (jobId) {
    fetch(`/api/render/jobs/${jobId}/cancel`, { method: "POST" }).catch(() => {})
  }
  setRenderUI("", tr("renderCancelled"), 0)
  setStatus(message || tr("fileRenderStopped"))
  renderBtn.disabled = false
}

stopPreviewRenderBtn.addEventListener("click", () => {
  cancelPreviewRender()
})

stopBtn.addEventListener("click", () => {
  if (renderJobId || renderAbort) {
    cancelFileRender()
    return
  }
  setStatus(tr("noFileRender"))
})

async function renderAndPlayPreview(startAt) {
  if (!session) return

  if (
    previewParamsMatch() &&
    previewCache?.complete &&
    playbackCanStart() &&
    (!monitorNeedsProcessed() || previewBufferedEnd() > startAt + 0.05)
  ) {
    stopPlayback()
    startPreviewFrom(startAt)
    if (monitorNeedsProcessed() && previewCache) {
      const ready = previewCache.buffer.duration.toFixed(2)
      const total = (previewCache.targetSec || (selEnd - selStart)).toFixed(2)
      setStatus(tr("previewFrom", { t: startAt.toFixed(2), ready, total }), "ok")
    } else {
      setStatus(tr("previewMonitorFrom", { t: startAt.toFixed(2) }), "ok")
    }
    return
  }

  playPreviewBtn.disabled = true
  if (playFromStartBtn) playFromStartBtn.disabled = true
  setStatus(tr("renderingPreviewFrom", { t: startAt.toFixed(2) }))
  requestPreviewRender(true)
  stopSource()
  setPlayCursorMarker(startAt, true)
  const started = Date.now()
  try {
    while (true) {
      if (!monitorNeedsProcessed() && playbackCanStart()) break
      if (
        previewPlayable() &&
        (previewBufferedEnd() > startAt + 0.05 || previewCache.complete)
      ) break
      if (!previewRenderWanted && !bufferJobId && !bufferTimer) {
        throw new Error(tr("previewRenderStopped"))
      }
      if (Date.now() - started > 120000) throw new Error(tr("bufferTimeout"))
      if (bufferBar.classList.contains("error")) {
        throw new Error(statusEl.textContent || tr("bufferErrorShort"))
      }
      await new Promise((r) => setTimeout(r, 100))
    }
    stopSource()
    startPreviewFrom(startAt)
    setStatus(
      tr("previewFromBuffer", { t: startAt.toFixed(2), dur: previewCache?.buffer?.duration?.toFixed(2) || "?" }),
      "ok",
    )
  } catch (err) {
    setStatus(err.message || String(err), "error")
  } finally {
    playPreviewBtn.disabled = false
    if (playFromStartBtn) playFromStartBtn.disabled = false
  }
}

playPreviewBtn.addEventListener("click", async () => {
  if (!session) return
  await renderAndPlayPreview(clampToPreview(playCursor || selStart))
})

playFromStartBtn?.addEventListener("click", async () => {
  if (!session) return
  playCursor = selStart
  await renderAndPlayPreview(selStart)
})

renderBtn.addEventListener("click", async () => {
  if (!session) return
  if (renderJobId || renderAbort) {
    setStatus(tr("fileRenderAlready"))
    return
  }
  stopPlayback()
  renderBtn.disabled = true
  stopBtn.disabled = false
  const scope = renderScopeSelect?.value === "preview" ? "preview" : "full"
  const holdMs = currentHoldMaxMs()
  const body = {
    session_id: session.session_id,
    offset,
    gap_mode: currentGapMode(),
    scope,
  }
  if (holdMs != null) body.hold_max_ms = holdMs
  if (scope === "preview") {
    body.start = selStart
    body.duration = Math.max(0.1, selEnd - selStart)
    setStatus(tr("renderingScopePreview"))
  } else {
    setStatus(tr("renderingFull"))
  }
  setRenderUI("busy", tr("renderQueue"), 0.02)
  cancelRenderPoll()
  try {
    const res = await fetch("/api/render/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error(await readError(res))
    const job = await res.json()
    renderJobId = job.job_id
    setRenderUI("busy", tr("renderMsg", { msg: job.message || tr("synthesis") }), job.progress || 0.02)
    await pollRenderJob(job.job_id)
  } catch (err) {
    if (err?.name === "AbortError") setStatus(tr("fileRenderStopped"))
    else {
      setRenderUI("error", tr("renderError"), 0)
      setStatus(err.message || String(err), "error")
    }
    renderJobId = null
    renderBtn.disabled = false
  }
})

async function pollRenderJob(jobId) {
  if (renderJobId !== jobId) return
  try {
    const res = await fetch(`/api/render/jobs/${jobId}`)
    if (!res.ok) throw new Error(await readError(res))
    const job = await res.json()
    if (renderJobId !== jobId) return

    if (job.status === "cancelled") {
      setRenderUI("", tr("renderCancelled"), 0)
      renderJobId = null
      renderBtn.disabled = false
      return
    }
    if (job.status === "error") {
      setRenderUI("error", tr("renderError"), job.progress || 0)
      setStatus(job.error || tr("renderErrorMsg"), "error")
      renderJobId = null
      renderBtn.disabled = false
      return
    }

    setRenderUI(
      "busy",
      tr("renderMsg", { msg: job.message || tr("synthesis") }),
      job.progress || 0,
    )

    if (job.status === "ready") {
      const dl = await fetch(`/api/render/jobs/${jobId}/download`)
      if (!dl.ok) throw new Error(await readError(dl))
      const blob = await dl.blob()
      const cd = dl.headers.get("Content-Disposition") || ""
      const m = /filename=\"([^\"]+)\"/.exec(cd)
      const name = m ? m[1] : (job.filename || `${session.audio_stem}_resynth.wav`)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = name
      a.click()
      URL.revokeObjectURL(url)
      setRenderUI("ready", tr("renderSaved", { name }), 1)
      setStatus(tr("saved", { name }), "ok")
      renderJobId = null
      renderBtn.disabled = false
      return
    }

    renderPollTimer = setTimeout(() => pollRenderJob(jobId), POLL_MS)
  } catch (err) {
    if (renderJobId !== jobId) return
    setRenderUI("error", tr("renderError"), 0)
    setStatus(err.message || String(err), "error")
    renderJobId = null
    renderBtn.disabled = false
  }
}

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v))
}

function layout() {
  const w = canvas.clientWidth || canvas.width
  const h = Math.max(240, Math.min(280, Math.round(w * 0.22)))
  const dpr = window.devicePixelRatio || 1
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
  const padL = 52
  const padR = 12
  const padT = 4
  const padB = 20
  const selH = 28
  const gap = 4
  const plotY = padT + selH + gap
  const plotH = h - plotY - padB
  return {
    x: padL,
    w: w - padL - padR,
    cssW: w,
    cssH: h,
    sel: { y: padT, h: selH },
    plot: { y: plotY, h: plotH },
  }
}

function timeToX(t, L) {
  return L.x + ((t - viewStart) / viewSpan) * L.w
}

function xToTime(x, L) {
  return viewStart + ((x - L.x) / L.w) * viewSpan
}

function freqToY(f, L) {
  const logB = Math.log(freqBottom)
  const logT = Math.log(freqTop)
  const u = (Math.log(clamp(f, freqBottom, freqTop)) - logB) / (logT - logB)
  return L.plot.y + L.plot.h * (1 - u)
}

function drawPitch(times, freqs, timeOffset, L, color, width) {
  ctx2d.strokeStyle = color
  ctx2d.lineWidth = width
  ctx2d.beginPath()
  let drawing = false
  for (let i = 0; i < times.length; i++) {
    const f = freqs[i]
    const t = times[i] + timeOffset
    if (!(f > 0) || t < viewStart - 0.05 || t > viewStart + viewSpan + 0.05) {
      drawing = false
      continue
    }
    const x = timeToX(t, L)
    const y = freqToY(f, L)
    if (!drawing) {
      ctx2d.moveTo(x, y)
      drawing = true
    } else {
      ctx2d.lineTo(x, y)
    }
  }
  ctx2d.stroke()
}

function drawSelectionStrip(L) {
  const { sel } = L
  ctx2d.fillStyle = "#151922"
  ctx2d.fillRect(L.x, sel.y, L.w, sel.h)
  ctx2d.strokeStyle = "#2c3340"
  ctx2d.strokeRect(L.x + 0.5, sel.y + 0.5, L.w - 1, sel.h - 1)

  ctx2d.fillStyle = "#6a7384"
  ctx2d.font = "11px IBM Plex Sans, sans-serif"
  ctx2d.fillText(tr("previewDrag"), L.x + 6, sel.y + 12)

  const s0 = timeToX(selStart, L)
  const s1 = timeToX(selEnd, L)
  const left = Math.min(s0, s1)
  const right = Math.max(s0, s1)

  ctx2d.fillStyle = "rgba(230, 184, 77, 0.35)"
  ctx2d.fillRect(left, sel.y + 1, Math.max(2, right - left), sel.h - 2)

  ctx2d.fillStyle = "#e6b84d"
  ctx2d.fillRect(left - 2, sel.y + 3, 4, sel.h - 6)
  ctx2d.fillRect(right - 2, sel.y + 3, 4, sel.h - 6)

  ctx2d.strokeStyle = "rgba(230, 184, 77, 0.55)"
  ctx2d.lineWidth = 1
  ctx2d.setLineDash([3, 3])
  ctx2d.beginPath()
  ctx2d.moveTo(left, sel.y + sel.h)
  ctx2d.lineTo(left, L.plot.y + L.plot.h)
  ctx2d.moveTo(right, sel.y + sel.h)
  ctx2d.lineTo(right, L.plot.y + L.plot.h)
  ctx2d.stroke()
  ctx2d.setLineDash([])
}

function draw() {
  if (!session) return
  const L = layout()
  ctx2d.clearRect(0, 0, L.cssW, L.cssH)
  ctx2d.fillStyle = "#0c0e13"
  ctx2d.fillRect(0, 0, L.cssW, L.cssH)

  drawSelectionStrip(L)

  ctx2d.save()
  ctx2d.beginPath()
  ctx2d.rect(L.x, L.plot.y, L.w, L.plot.h)
  ctx2d.clip()

  if (specImage && specImage.complete) {
    const sx0 = (viewStart / session.duration) * specImage.width
    const sx1 = ((viewStart + viewSpan) / session.duration) * specImage.width
    ctx2d.globalAlpha = 0.35
    ctx2d.drawImage(
      specImage,
      sx0, 0, Math.max(1, sx1 - sx0), specImage.height,
      L.x, L.plot.y, L.w, L.plot.h,
    )
    ctx2d.globalAlpha = 1
    ctx2d.fillStyle = "rgba(8,10,14,0.55)"
    ctx2d.fillRect(L.x, L.plot.y, L.w, L.plot.h)
  } else {
    ctx2d.fillStyle = "#151922"
    ctx2d.fillRect(L.x, L.plot.y, L.w, L.plot.h)
  }

  const s0 = timeToX(selStart, L)
  const s1 = timeToX(selEnd, L)
  ctx2d.fillStyle = "rgba(230, 184, 77, 0.10)"
  ctx2d.fillRect(Math.min(s0, s1), L.plot.y, Math.abs(s1 - s0), L.plot.h)

  drawPitch(session.ref_times, session.ref_freqs, 0, L, "#6ec8ff", 1.7)
  drawPitch(session.times, session.freqs, offset, L, "#d4e35a", 1.9)
  ctx2d.restore()

  const ph = playheadTime()
  if (ph != null && ph >= viewStart && ph <= viewStart + viewSpan) {
    const px = timeToX(ph, L)
    const color = playhead?.paused ? "#ffb86b" : "#ff6b6b"
    ctx2d.strokeStyle = color
    ctx2d.lineWidth = 1.5
    ctx2d.beginPath()
    ctx2d.moveTo(px, L.sel.y)
    ctx2d.lineTo(px, L.plot.y + L.plot.h)
    ctx2d.stroke()
    ctx2d.fillStyle = color
    ctx2d.beginPath()
    ctx2d.moveTo(px, L.sel.y)
    ctx2d.lineTo(px - 5, L.sel.y + 8)
    ctx2d.lineTo(px + 5, L.sel.y + 8)
    ctx2d.closePath()
    ctx2d.fill()
  }

  ctx2d.strokeStyle = "#2c3340"
  ctx2d.strokeRect(L.x + 0.5, L.plot.y + 0.5, L.w - 1, L.plot.h - 1)

  ctx2d.fillStyle = "#9aa3b2"
  ctx2d.font = "11px IBM Plex Sans, sans-serif"
  ctx2d.textAlign = "right"
  for (const f of [100, 150, 200, 300, 400, 600]) {
    if (f < freqBottom || f > freqTop) continue
    const y = freqToY(f, L)
    ctx2d.fillText(`${f}`, L.x - 6, y + 3)
  }
  ctx2d.textAlign = "left"

  const step = niceStep(viewSpan / 8)
  const t0 = Math.ceil(viewStart / step) * step
  for (let t = t0; t <= viewStart + viewSpan + 1e-9; t += step) {
    const x = timeToX(t, L)
    ctx2d.fillRect(x, L.plot.y + L.plot.h, 1, 4)
    ctx2d.fillText(formatTime(t), x + 3, L.plot.y + L.plot.h + 14)
  }
}

function niceStep(raw) {
  const pow = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1e-6))))
  const n = raw / pow
  if (n < 1.5) return pow
  if (n < 3.5) return 2 * pow
  if (n < 7.5) return 5 * pow
  return 10 * pow
}

function formatTime(t) {
  if (Math.abs(t) >= 60) {
    const m = Math.floor(t / 60)
    const s = t - m * 60
    return `${m}:${s.toFixed(1).padStart(4, "0")}`
  }
  return `${t.toFixed(2)}s`
}

function eventX(event) {
  const rect = canvas.getBoundingClientRect()
  return event.clientX - rect.left
}

function eventY(event) {
  const rect = canvas.getBoundingClientRect()
  return event.clientY - rect.top
}

function hitSelHandle(x, L) {
  const s0 = timeToX(selStart, L)
  const s1 = timeToX(selEnd, L)
  const left = Math.min(s0, s1)
  const right = Math.max(s0, s1)
  if (Math.abs(x - left) <= HANDLE_PX) return "left"
  if (Math.abs(x - right) <= HANDLE_PX) return "right"
  if (x > left && x < right) return "move"
  return null
}

canvas.addEventListener("pointerdown", (event) => {
  if (!session || event.button !== 0) return
  canvas.setPointerCapture(event.pointerId)
  const L = layout()
  const x = eventX(event)
  const y = eventY(event)
  const t = clamp(xToTime(x, L), 0, session.duration)

  if (y >= L.sel.y && y <= L.sel.y + L.sel.h) {
    const handle = hitSelHandle(x, L)
    if (handle === "left") {
      drag = { mode: "sel-left", x, start: selStart, end: selEnd }
      canvas.classList.add("selecting")
      return
    }
    if (handle === "right") {
      drag = { mode: "sel-right", x, start: selStart, end: selEnd }
      canvas.classList.add("selecting")
      return
    }
    if (handle === "move") {
      drag = { mode: "sel-move", x, start: selStart, end: selEnd }
      canvas.classList.add("selecting")
      return
    }
    drag = { mode: "sel-new", x, anchor: t }
    setSelection(t, t + MIN_SEL)
    canvas.classList.add("selecting")
    return
  }

  if (event.shiftKey) {
    canvas.classList.add("shifting")
    drag = { mode: "offset", x, y, offset, moved: false }
    return
  }

  // klik na plot = ustaw start podglądu; przeciągnięcie = pan
  if (y >= L.plot.y && y <= L.plot.y + L.plot.h) {
    drag = {
      mode: "plot",
      x,
      y,
      t,
      viewStart,
      logBottom: Math.log(freqBottom),
      logTop: Math.log(freqTop),
      span: viewSpan,
      moved: false,
    }
    return
  }

  canvas.classList.add("panning")
  drag = {
    mode: "pan",
    x,
    y,
    viewStart,
    logBottom: Math.log(freqBottom),
    logTop: Math.log(freqTop),
    span: viewSpan,
    moved: false,
  }
})

canvas.addEventListener("pointermove", (event) => {
  if (!session) return
  const L = layout()
  const x = eventX(event)
  const y = eventY(event)

  if (!drag) {
    if (y >= L.sel.y && y <= L.sel.y + L.sel.h) {
      const handle = hitSelHandle(x, L)
      canvas.style.cursor = handle === "left" || handle === "right"
        ? "ew-resize"
        : handle === "move"
          ? "grab"
          : "crosshair"
    } else {
      canvas.style.cursor = ""
    }
    return
  }

  if (drag.mode === "sel-new") {
    const t = clamp(xToTime(x, L), 0, session.duration)
    setSelection(drag.anchor, t)
    return
  }
  if (drag.mode === "sel-left") {
    setSelection(xToTime(x, L), drag.end)
    return
  }
  if (drag.mode === "sel-right") {
    setSelection(drag.start, xToTime(x, L))
    return
  }
  if (drag.mode === "sel-move") {
    const dt = ((x - drag.x) / L.w) * viewSpan
    const dur = drag.end - drag.start
    let a = drag.start + dt
    let b = drag.end + dt
    if (a < 0) {
      a = 0
      b = dur
    }
    if (b > session.duration) {
      b = session.duration
      a = session.duration - dur
    }
    setSelection(a, b)
    return
  }

  if (Math.abs(x - drag.x) > 2 || Math.abs(y - drag.y) > 2) drag.moved = true

  if (drag.mode === "plot" && drag.moved) {
    drag.mode = "pan"
    canvas.classList.add("panning")
  }

  if (drag.mode === "offset") {
    if (!drag.moved) return
    const dt = ((x - drag.x) / L.w) * viewSpan
    setOffset(drag.offset + dt, false)
    return
  }

  if (drag.mode === "pan") {
    if (!drag.moved) return
    viewStart = drag.viewStart + ((drag.x - x) / L.w) * drag.span
    const logSpan = drag.logTop - drag.logBottom
    const dLog = ((y - drag.y) / L.plot.h) * logSpan
    freqBottom = Math.exp(drag.logBottom + dLog)
    freqTop = Math.exp(drag.logTop + dLog)
    if (freqBottom < 40) {
      const shift = Math.log(40) - Math.log(freqBottom)
      freqBottom = 40
      freqTop = Math.exp(Math.log(freqTop) + shift)
    }
    if (freqTop > 2000) {
      const shift = Math.log(2000) - Math.log(freqTop)
      freqTop = 2000
      freqBottom = Math.exp(Math.log(freqBottom) + shift)
    }
    draw()
  }
})

canvas.addEventListener("pointerup", () => {
  if (!drag) return
  canvas.classList.remove("panning", "shifting", "selecting")
  const was = drag
  drag = null
  if (was.mode === "plot" && !was.moved) {
    // klik przed zakresem podglądu → start od początku zaznaczenia
    const resume = isPreviewPlaying() || waitingForBuffer
    seekPreview(was.t, { resume })
  }
  if (was.mode === "offset" && was.moved) {
    pushHist(offset)
  }
  canvas.style.cursor = ""
})

canvas.addEventListener("pointercancel", () => {
  drag = null
  canvas.classList.remove("panning", "shifting", "selecting")
  canvas.style.cursor = ""
})

canvas.addEventListener("wheel", (event) => {
  if (!session) return
  event.preventDefault()
  const L = layout()
  const t = xToTime(eventX(event), L)
  const factor = event.deltaY > 0 ? 1.15 : 1 / 1.15
  const next = clamp(viewSpan * factor, 0.5, Math.max(session.duration, 1))
  const ratio = (t - viewStart) / viewSpan
  viewSpan = next
  viewStart = t - ratio * viewSpan
  draw()
}, { passive: false })

window.addEventListener("resize", () => {
  if (session) draw()
})
