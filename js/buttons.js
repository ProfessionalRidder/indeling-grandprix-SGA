window.app = window.app || {};
app.selectedIndex = null;

app.setupEventListeners = function() {

  // // Event Listener for the Button for inputting the registrations
  // const fileInput = document.getElementById('fileInput');
  // fileInput.addEventListener('change', e => {
  //   const file = e.target.files[0];
  //   if(!file) return;

  //   app.loadDataFromFile(file);
  // });

  // // Button that undoes the deletion of a participant
  // document.getElementById('undoBtn').addEventListener('click', () => {
  //   if (!app.participantManager) return;
  //   app.participantManager.undoRemoveLastParticipant();
  //   app.renderPage();
  // });

  // document.getElementById('pairingBtn').addEventListener('click', () => {
  //   groupAllocator = app.groupAllocator;
  //   proposed_pairing = app.proposePairing(groupAllocator);
  //   app.participantManager = proposed_pairing.participantManager;
  //   app.groupAllocator = proposed_pairing;
  //   app.renderGroups();
  // });

  // document.getElementById('sortBtn').addEventListener('click', () => {
  //   app.participantManager.sort();
  //   app.renderPage();
  // });

  // document.getElementById('shuffleGroupsBtn').addEventListener('click', () => {
  //   app.groupAllocator.shuffleGroups();
  //   app.renderPage();
  // });

  // document.getElementById('sortGroupsBtn').addEventListener('click', () => {
  //   app.groupAllocator.sortGroupsByRating();
  //   app.renderPage();
  // });

  // document.getElementById('exportInWelkeGroepZitIkBtn').addEventListener('click', () => {
  //   app.Export.InWelkeGroepZitIk();
  // });

  // document.getElementById('exportPairingBtn').addEventListener('click', () => {
  //   app.Export.allPairingsPDF();
  // });

  document.getElementById('firstSegmentSize').addEventListener('input', e => {
    const val = parseInt(e.target.value);
    if(isNaN(val) || val < 1) return;
    app.groupAllocator.updateGroupSizes(0, val);
    app.renderGroups();
  });

  // Strictly speaking not a button
  
};
