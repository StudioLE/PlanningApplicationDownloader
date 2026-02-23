/**
 * Get application summary
 */
const getSummary = () => {
  const host = window.location.host
  if (host === 'planningregister.londonlegacy.co.uk') {
    console.log('getSummary not configured for Apas')
  } else {
    getIdoxSummary()
  }
}

/**
 * Get application summary
 */
const getIdoxSummary = async () => {
  console.log('Planning Application Downloader is fetching the application summary')

  const summary = {}

  // Determine the URL of the summary page
  const summaryTab = document.querySelector('#tab_summary')
  if (!summaryTab) return

  summary.url = window.location.origin + summaryTab.getAttribute('href')

  try {
    // Get the summary page
    const response = await fetch(summary.url)
    const data = await response.text()

    // Parse the HTML and extract the summary table
    const parser = new DOMParser()
    const docHtml = parser.parseFromString(data, 'text/html')
    const rows = docHtml.querySelectorAll('#simpleDetailsTable tr')

    rows.forEach(row => {
      const th = row.querySelector('th')
      const td = row.querySelector('td')

      if (th && td) {
        // Clean the data
        const key = th.innerHTML.trim()
        const value = td.innerHTML.trim()

        // Store in array
        summary[key] = value
      }
    })

    console.log(summary)

    // Store the summary data as file
    const json = JSON.stringify(summary, undefined, 2)
    const doc = URL.createObjectURL(new Blob([json], { type: 'application/json' }))

    // Use Reference and Address for the filename. Add a prefix so it appears first.
    let filename = '# ' + (summary['Reference'] || 'Unknown').split('/').join('_')
    filename += ' ' + (summary['Address'] || 'Address') + '.json'

    const assets = [{
      href: doc,
      title: 'Application Summary',
      filename: filename
    }]

    console.log('Planning Application Downloader is downloading:', assets)

    // Send the asset as a message to background.js to be downloaded
    chrome.runtime.sendMessage({
      message: 'downloadAssets',
      assets: assets
    })
  } catch (error) {
    console.error('Failed to get Application Summary:', error)
  }
}

/**
 * Message listener
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.message === 'getSummary') {
    getSummary()
  }
})
