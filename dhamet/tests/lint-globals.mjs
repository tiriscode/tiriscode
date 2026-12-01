const names = (text) => Object.fromEntries(text.trim().split(/\s+/).map((name) => [name, 'readonly']));

export const browserGlobals = names(`
  window document location history navigator screen performance console localStorage sessionStorage
  setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame queueMicrotask
  fetch Request Response Headers URL URLSearchParams AbortController Event CustomEvent TextEncoder TextDecoder
  atob btoa crypto Blob FileReader FormData WebSocket Worker BroadcastChannel MutationObserver
  getComputedStyle matchMedia alert confirm prompt RTCPeerConnection RTCSessionDescription RTCIceCandidate
  MediaStream Audio Image HTMLElement Element Node NodeList IntersectionObserver ResizeObserver
  structuredClone globalThis module DedicatedWorkerGlobalScope
`);

export const workerGlobals = names(`
  console fetch Request Response Headers URL URLSearchParams AbortController Event TextEncoder TextDecoder
  atob btoa crypto Blob WebSocket WebSocketPair WebSocketRequestResponsePair setTimeout clearTimeout
  setInterval clearInterval queueMicrotask structuredClone globalThis
`);

export const webWorkerGlobals = names(`
  self importScripts postMessage console setTimeout clearTimeout performance globalThis module
  DedicatedWorkerGlobalScope
`);

export const nodeGlobals = names(`
  process console Buffer setTimeout clearTimeout setInterval clearInterval setImmediate queueMicrotask
  URL URLSearchParams TextEncoder TextDecoder AbortController fetch Request Response Headers structuredClone globalThis
  require module exports __dirname __filename
`);

export const appGlobals = names(`
  AI Game Input Modal Online Turn UI Visual ZAuth ZShell
  BOARD_N BOT TOP FO_BOT FO_TOP DIAG_A_SEGMENTS DIAG_B_SEGMENTS
  DhametAIConfig DhametControl DhametMatchCoordinator DhametMatchMode DhametPvCController
  DhametPvCSession DhametRulesShared DhametSouflaView PvCResultRecorder SessionGame
  aiSide applyMove applySouflaDecision applyTheme applyLanguage classifyCapture
  completeForcedOpeningPly encodeAction endsOnSouflaWaiver fromViewRC generateCapturesFrom
  getAILevelConfig getForcedOpeningExpectedAction getForcedOpeningInfo getForcedOpeningInfos
  humanSide idxToRC initI18n isForcedOpeningActive legalActions loadSessionSettings
  maybeQueueDeferredPromotion normalizeAILevel pieceKind pieceOwner qs qsa rcStr rcToIdx
  rememberForcedOpeningExchange resetTransientGameState restoreSnapshot saveSessionSettings
  scheduleForcedOpeningAutoIfNeeded shouldShowKillTimerAlert showUiNotice sideLabel
  setupInitialBoard snapshotState syncEndKillAvailability t toViewRC valueAt
`);

export const pageTestGlobals = names(`
  Storage MouseEvent ErrorEvent PromiseRejectionEvent I18N CloudflareAuth DhametGameRoomClient DhametRules
  DhametTurnResolutionShared applyForcedOpeningInfo finishForcedOpeningAppliedTurn boardIdxFromClient
  checkEndConditions Game
`);
