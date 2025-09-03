class GroupCoordinator {
	#groups

	constructor(participantManager, groupAllocator) {
		assert(participantManager instanceof ParticipantManager);
		assert(groupAllocator instanceof GroupAllocator);

		participantManager.addAfterUpdateCallback(this._regenerateGroups.bind(this));
		this.participantManager = participantManager;

		this.groupAllocator = groupAllocator;
		this._regenerateGroups();
	}

	_regenerateGroups() {
		this.#groups = this.groupAllocator.generateGroups(this.participantManager.participants);
	}

	get groups() {
		return [...this.#groups];
	}

	addParticipantToGroup(participant, groupIndex, insertAt, fixGroupSizes=true) {
		assert(participant instanceof Participant);

		assertNonNegativeInteger(groupIndex);
		assert(groupIndex < this.groups.length);
		
		assertNonNegativeInteger(insertAt);
		assert(insertAt <= this.groupAllocator.maxGroupSize(groupIndex));
		assert(insertAt < this.groupAllocator.maxGroupSize(groupIndex) || !fixGroupSizes);

		if (!fixGroupSizes) {
			const currentMaxSize = this.groupAllocator.maxGroupSize(groupIndex);
			this.groupAllocator.updateSingleMaxGroupSize(groupIndex, currentMaxSize+1);
		}

		// Find the offset by the index of the first participant in the desired group. This is easier than
		// going through all groups and adding up all sizes -- although the latter would probably
		// be a little bit cleaner.
		const group = this.groups[groupIndex];
		const offset = this.participantManager.indexOfParticipant(group.participants[0]);
		const globalIndex = offset + insertAt;		
		this.participantManager.addParticipant(participant, globalIndex);
		this._regenerateGroups();
	}

	moveParticipantToGroup(participantIndex, groupIndex) {
		// We calculate the index to which the participant needs to be moved to by finding the first
		// participant that is currently in the group.
		const group = this.groups[groupIndex];
		const groupStartIndex = this.participantManager.indexOfParticipant(group.participants[0]);
		// Then some offset magic, which is optional. 
		// Place participant either at top or bottom of group, depending on where we got the participant from.
		const offset = participantIndex <= groupStartIndex ? 0 : group.size - 1;
		const moveToIndex = groupStartIndex + offset;
		this.participantManager.moveParticipantByIndex(participantIndex, moveToIndex);
	}

	shuffleGroups() {
		let newParticipants = [];
		this.groups.forEach(group => {
			newParticipants.push(...shuffleArray(group.participants));
		});
		this.participantManager.updateParticipants(newParticipants);
	}

	sortGroups(sortFunction) {
		let newParticipants = [];
		this.groups.forEach(group => {
			let group_participants = [...group.participants]
			group_participants.sort(sortFunction);
			newParticipants.push(...group_participants);
		})
		this.participantManager.updateParticipants(newParticipants);
	}

	sortGroupsByRating = () =>
		this.sortGroups((p1, p2) => p2.rating - p1.rating);

	sortGroupsByName = () =>
		this.sortGroups((p1, p2) => p1.name.localeCompare(p2.name));

}