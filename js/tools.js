/**
 * CoreCs.visuals — Tools Registry
 * Adding a new weekend release only requires adding one object to the TOOLS array below.
 *
 * Fields:
 *   id           Unique URL hash slug (for example, 'dsa-visualizer' becomes #dsa-visualizer)
 *   name         Tool title shown on the card
 *   description  One-line description of the problem this tool solves
 *   keywords     Extra words used only by the search bar (optional)
 *   thumbnail    Relative path to the card thumbnail image
 *   badge        'Free' or 'Pro'
 *   openUrl      Relative path or URL to open the tool in the browser (leave '' for unreleased Pro tools)
 *   downloadUrl  Relative path for offline download (never point to private Pro files in this public folder)
 *   dateAdded    ISO date string 'YYYY-MM-DD' — items added in the last 7 days appear in "New This Week"
 */

window.TOOLS = [
  {
    id: 'dsa-visualizer',
    name: 'DSA Visualizer',
    description: 'See concepts step by step with live graphs and side-by-side theory offline in any browser.',
    keywords: 'data structures algorithms tree graph sorting searching visual step animation offline',
    thumbnail: 'assets/tool-dsa.svg',
    badge: 'Free',
    openUrl: 'tools/dsa-visualizer.html',
    downloadUrl: 'tools/dsa-visualizer.html',
    dateAdded: '2026-12-20'
  }

  /*
   * Example template for your next weekly tool release:
   *
   * ,{
   *   id: 'your-tool-slug',
   *   name: 'Your Tool Name',
   *   description: 'One clear line describing the problem this tool solves.',
   *   keywords: 'search words users might type',
   *   thumbnail: 'assets/your-tool-thumb.svg',
   *   badge: 'Free',
   *   openUrl: 'tools/your-tool.html',
   *   downloadUrl: 'tools/your-tool.html',
   *   dateAdded: '2026-12-27'
   * }
   */
];
