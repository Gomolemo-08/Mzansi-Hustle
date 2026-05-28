/* ============================================================
   main.js — Boot sequence. Runs after all other scripts load.
   ============================================================ */

(function init() {
  /* initial renders */
  updateUI();
  renderMarket();
  renderUpgrades();
  renderStaff();

  /* welcome messages */
  addLog('Welcome to Mzansi Hustle! Your spaza shop is open. 🛒', 'good');
  addLog('Tap "Serve Customers" to start earning, or wait for auto-income.', 'event');

  /* start the engine */
  startGame();
})();
