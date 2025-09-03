class GroupParticipantManager {
	constructor(participantManager, getGroups) {
		if (!(participantManager instanceof ParticipantManager)) {
			throw new TypeError('Expected participantManager to be an instance of ParticipantManager');
		}
		this.participantManager = participantManager;
		this.getGroups = getGroups; // Function which returns the groups.
	}

	addParticipantToGroup(participant, groupIndex, insertAt) {
		/** 
		 * Insert a participant at a specific position in a group. 
		 */
		const participants = this.participantManager.participants;

		const groups = this.getGroups();
		if (groupIndex < 0 || groupIndex >= groups.length) {
			throw new RangeError(`Group index ${groupIndex} is out of range`);
		}
		const group = groups[groupIndex];
		const groupSize = group.size;
		if (insertAt < 0 || insertAt > groupSize) {
			throw new RangeError(`insertAt index should lie between 0 and ${groupSize}`);;
		}

		// Find the offset by the index of the first participant in the group. This is easier than
		// going through all groups and adding up all sizes -- although the latter would probably
		// be a little bit cleaner.
		const offset = this.participantManager.indexOfParticipant(group.participants[0]);
		const globalIndex = offset + insertAt;		
		this.participantManager.addParticipant(participant, globalIndex);
		return group;
	}

	removeParticipantByIndex(participantIndex, adjustSizes = false) {
		const participant = this.participantManager.participants[participantIndex];
		const groups = this.getGroups();
		const groupIndex = groups.findIndex(group => group.participants.includes(participant));
		const group = groups[groupIndex];
		const groupSize = group.size;
		this.participantManager.removeParticipant(participant);
		
		if (adjustSizes) {
			this.groupSizeMap.updateSingleGroupSize(groupIndex, groupSize-1);
		}
		return participant;
	}

	swapParticipantsByIndices(index1, index2) {
		this.participantManager.swapParticipantsByIndices(index1, index2);
	}

	moveParticipantToGroup(participantIndex, group) {
		const globalIndex = this.participantManager.indexOfParticipant(group.participants[0]);
		let offset = 0;
		if (participantIndex > globalIndex) {
			offset = group.size - 1;
		}
		const index = globalIndex + offset;
		this.moveParticipantByIndex(participantIndex, index);
	}

	moveParticipantByIndex(participantIndex, moveTo) {
		this.participantManager.moveParticipantByIndex(participantIndex, moveTo);
	}

	shuffleGroups() {
		const groups = this.getGroups();
		let newParticipants = [];
		groups.forEach(group => {
			newParticipants.push(...shuffleArray(group.participants));
		});
		this.participantManager.updateParticipants(newParticipants);
	}

	sortGroups(sortFunction) {
		const groups = this.getGroups();
		let newParticipants = [];
		groups.forEach(group => {
			let group_participants = [...group.participants]
			group_participants.sort(sortFunction);
			newParticipants.push(...group_participants);
		})
		this.participantManager.updateParticipants(newParticipants);
	}
}