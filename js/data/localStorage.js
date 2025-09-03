app.saveToLocalStorage = function(saveManager, participantManager, groupAllocator, selectedIndex) {
  const participants = participantManager.participants;
  const breakpoints = groupAllocator.breakpoints;

  saveManager.save({participants: participants, 
                    breakpoints: breakpoints,
                    selectedIndex: selectedIndex});
}

app.loadFromLocalStorage = function(saveManager) {
  const data = saveManager.load();

  const selectedIndex = data.selectedIndex;

  const raw_participants = data.participants;
  // We need to turn the JSON objects into actual instances
  const participants = raw_participants.map(participant_object => new Participant(participant_object));
  const participantManager = new ParticipantManager(participants, false);

  const breakpoints = data.breakpoints;
  const defaultGroupSize = breakpoints.shift().groupSize;
  const groupAllocator = new GroupAllocator(defaultGroupSize, breakpoints);

  const groupCoordinator = new GroupCoordinator(participantManager, groupAllocator);

  return {participantManager: participantManager, 
    groupAllocator: groupAllocator, 
    groupCoordinator: groupCoordinator,
    selectedIndex: selectedIndex}
}

class SaveManager {
  constructor(storageKey = 'app_state', storage = window.localStorage) {
    this.storageKey = storageKey;
    this.storage = storage;
  }

  save(data) {
    try {
      const serialized = JSON.stringify(data);
      this.storage.setItem(this.storageKey, serialized);
    } catch (e) {
      console.error('[SaveManager] Save failed:', e);
    }
  }

  load() {
    try {
      const serialized = this.storage.getItem(this.storageKey);
      return serialized ? JSON.parse(serialized) : null;
    } catch (e) {
      console.error('[SaveManager] Load failed:', e);
      return null;
    }
  } 

  clear() {
    try {
      this.storage.removeItem(this.storageKey); 
    } catch (e) {
      console.error('[SaveManager] Clear failed:', e);
    }
  }

  exists() {
    try {
      return this.storage.getItem(this.storageKey) !== null;
    } catch (e) {
      console.error('[SaveManager] Exists check failed', e);
    }
  }
}