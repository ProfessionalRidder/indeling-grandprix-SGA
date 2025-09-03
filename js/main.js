document.addEventListener('DOMContentLoaded', () => {
  window.addEventListener('keydown', e => {
    if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      if (app.participantManager) {
        app.participantManager.undoRemoveLastParticipant();
        app.renderPage();
      }
    }
  });

  app.saveManager = new SaveManager();
  app.autoSaveManager = new SaveManager('auto_save');
  
  document.getElementById("loading").outerHTML = '';

  app.sessionActive = false;
  
  app.renderPage();
});
