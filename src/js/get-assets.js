/**
 * Get all asset ids
 */
const getAssets = () => {
  const host = window.location.host
  if (host === 'planningregister.londonlegacy.co.uk') {
    getApasAssets()
  } else {
    getIdoxAssets()
  }
}

/**
 * Get all asset ids for Idox pages
 */
const getIdoxAssets = () => {
  const assets = []
  let download_column, title_column

  // Determine which column contains downloads
  // Because for whatever reason this varies between domain
  const headers = document.querySelectorAll('#Documents tr:first-child th')
  headers.forEach((th, index) => {
    if (th.innerHTML === 'View') {
      download_column = index + 1
    } else {
      const a = th.querySelector('a')
      if (a && a.innerHTML === 'Description') {
        title_column = index + 1
      }
    }
  })

  // For each download link
  const links = document.querySelectorAll(`#Documents td:nth-child(${download_column}) a`)
  links.forEach(link => {
    // Add to list
    const tr = link.closest('tr')
    const titleTd = tr.querySelector(`td:nth-child(${title_column})`)
    assets.push({
      href: window.location.origin + link.getAttribute('href'),
      title: titleTd ? titleTd.innerHTML : ''
    })
  })

  console.log('Planning Application Downloader is downloading:', assets)
  // Send message to background.js
  chrome.runtime.sendMessage({
    message: 'downloadAssets',
    assets: assets
  })
}

/**
 * Get all asset ids for Apas pages
 */
const getApasAssets = async () => {
  const assets = []
  const download_column = 2

  // Change to show all downloads
  // @todo fix this
  const select = document.querySelector('#tableMedia_length select')
  if (select) {
    select.value = '-1'
    select.dispatchEvent(new Event('change'))
  }

  // For each download link
  const links = document.querySelectorAll(`#tableMedia td:nth-child(${download_column}) a`)

  const promises = Array.from(links).map(async (link) => {
    const asset = {
      url: window.location.origin + '/swift/apas/run/' + link.getAttribute('href'),
      title: link.innerHTML,
      filename: link.innerHTML
    }

    try {
      const response = await fetch(asset.url)
      const data = await response.text()

      // Example of data:
      // <meta http-equiv="Refresh" content="0; URL=../../MediaTemp/7386-126155.pdf">

      // Extract download url from href:
      asset.href = window.location.origin + '/swift/' + data.substring(49, data.length - 2)

      // Add asset to list
      assets.push(asset)
    } catch (e) {
      console.error('Failed to fetch APAS asset:', e)
    }
  })

  await Promise.all(promises)

  console.log('Planning Application Downloader is downloading:', assets)
  // Send message to background.js
  chrome.runtime.sendMessage({
    message: 'downloadAssets',
    assets: assets
  })
}

/**
 * Message listener
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.message === 'getAssets') {
    getAssets()
  }
})
