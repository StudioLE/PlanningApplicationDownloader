const getPlanningPortals = () => {
  const manifest = chrome.runtime.getManifest()
  return manifest.content_scripts[0].matches
}

/**
 * Download assets
 */
const downloadAssets = (assets) => {
  assets.forEach((asset) => {
    const dl = { url: asset.href }

    // Use filename if specified. If not let Chrome handle it.
    if (asset.filename) {
      dl.filename = asset.filename
    }

    chrome.downloads.download(dl)
  })
}

/**
 * Create context menu entries on install
 */
chrome.runtime.onInstalled.addListener(() => {
  const planningPortals = getPlanningPortals()

  chrome.contextMenus.create({
    id: 'download-all-documents',
    title: 'Download application documents',
    contexts: ['all'],
    documentUrlPatterns: planningPortals
  })
})

/**
 * Context menu click handler
 */
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'download-all-documents') {
    // Send getAssets message
    chrome.tabs.sendMessage(tab.id, { message: 'getAssets' })
    // Also get summary
    chrome.tabs.sendMessage(tab.id, { message: 'getSummary' })
  }
})

/**
 * Message listener for download requests from content scripts
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.message === 'downloadAssets') {
    downloadAssets(request.assets)
  }
})
