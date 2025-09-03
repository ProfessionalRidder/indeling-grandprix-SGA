class ParticipantManager {
	#participants;
	#removedParticipantsWithIndex;

	#afterUpdate;

	constructor(initialParticipants = [], shouldSort = true) {
		initialParticipants.forEach(participant => 
			assert(participant instanceof Participant, "[ParticipantManager] Expected an array of participants"));
		this.#participants = [];
		this.#removedParticipantsWithIndex = [];

		// This is a list of functions, which will be fired (in order) after every update to
		// the list of participants. For example, once the Group Coordinator has been
		// initialised, we can link it with the Participant Manager by adding in a 
		// 'regenerate Groups' function. That way, we don't need to add a line of code for
		// every function of the Group Coordinator.
		this.#afterUpdate = [
			() => this._flagDuplicates(),
		];

		this.updateParticipants(initialParticipants);
		if (shouldSort) this.sort();
	}

	_fireAfterUpdateCallbacks() {
		this.#afterUpdate.forEach(func => func());
	}

	addAfterUpdateCallback(func) {
		this.#afterUpdate.push(func);
	}

	updateParticipants(newParticipants) {
		this.#participants = [...newParticipants];
		this._fireAfterUpdateCallbacks();
	}

	_flagDuplicates() {
		const nameCounts = new Map();
		const knsbnrCounts = new Map();
		// Count names, and knsbnrs
		for (const p of this.#participants) {
			nameCounts.set(p.name, (nameCounts.get(p.name) || 0) + 1);
			knsbnrCounts.set(p.knsbnr, (knsbnrCounts.get(p.knsbnr) || 0) + 1);
		}
		for (const p of this.#participants) {
			let is_possible_duplicate = nameCounts.get(p.name) > 1 || (p.knsbnr !== "" && knsbnrCounts.get(p.knsbnr) > 1);
			const msg = "Possible duplicate. "
			if (is_possible_duplicate && !p.warningmsg.includes(msg)) {
				p.warningmsg += msg;
			}
		}
	}

	get participants() {
		return [...this.#participants];
	}

	get removedParticipantsWithIndex() {
		return [...removedParticipantsWithIndex];
	}

	findByName(name) {
		name = name.toLowerCase();
		const matches = this.participants.filter(p => p.name.toLowerCase().startsWith(name) 
															|| p.lastname.toLowerCase().startsWith(name));
		return matches.find(p => p.firstname.toLowerCase() === name 
								|| p.lastname.toLowerCase() === name 
								|| p.name.toLowerCase() === name) || matches[0] || undefined;
	}

	get count() {
		return this.#participants.length;
	}

	get countRemovedParticipants() {
		return this.#removedParticipantsWithIndex.length;
	}

	addParticipant(participant, index = null) {
		if (!(participant instanceof Participant)) {
			throw new TypeError('Expected participant to be an instance of Participant');
		}
		if (index < 0 || index > this.count) {
			throw new RangeError(`Index must be between 0 and ${this.#participants.length}`);
		}

		if (index === null) {
			this.#participants.push(participant);
			this._fireAfterUpdateCallbacks();
			return participant;
		} 
		this.#participants.splice(index, 0, participant);
		this._fireAfterUpdateCallbacks();
	}

	removeParticipantByIndex(index) {
		assertNonNegativeInteger(index);
		if (index < 0 || index >= this.#participants.length) {
			throw new RangeError(`Index must be between 0 and ${this.#participants.length - 1}`);
		}
		const participant = this.#participants.splice(index, 1)[0];
		this.#removedParticipantsWithIndex.push([participant, index]);
		this._fireAfterUpdateCallbacks();		
		return participant;
	}

	removeParticipant(participant) {
		if (!(participant instanceof Participant)) {
			throw TypeError('Expected participant to be an instance of Participant');
		}
		const index = this.#participants.indexOf(participant);
		if (index === -1) {
			throw new Error(`Participant ${participant} not found.`);
		}
		return this.removeParticipantByIndex(index);
	}

	undoRemoveParticipant(removedParticipantIndex) {
		if (this.#removedParticipantsWithIndex.length === 0) {
			return null;
		}
		assertNonNegativeInteger(removedParticipantIndex); // This check happens second, since then removedParticipantIndex may equal -1.
		const [participant, index] = this.#removedParticipantsWithIndex.splice(removedParticipantIndex, 1)[0];
		this.addParticipant(participant, index);
		return participant;
	}

	undoRemoveLastParticipant = () => this.undoRemoveParticipant( this.#removedParticipantsWithIndex.length - 1 );

	editParticipant(participant, data) {
		if (!(participant instanceof Participant)) {
			throw TypeError("Expected participant to be an instance of Participant");
		}
		participant.update(data);
		this._flagDuplicates();
	}

	editParticipantByIndex(participantIndex, data) {
		const participant = this.#participants[participantIndex];
		this.editParticipant(participant, data);
	}

	swapParticipants(participant1, participant2) {
		const index1 = this.indexOfParticipant(participant1);
		const index2 = this.indexOfParticipant(participant2);
		this.swapParticipantsByIndices(index1, index2);
	}

	swapParticipantsByIndices(index1, index2) {
		assertNonNegativeInteger(index1, 'index');
		assertNonNegativeInteger(index2, 'index');
		assert(index1 < this.count);
		assert(index2 < this.count);
		[this.#participants[index1], this.#participants[index2]] = [this.#participants[index2], this.#participants[index1]];
		this._fireAfterUpdateCallbacks();
	}

	moveParticipantByIndex(participantIndex, moveTo) {
		assertNonNegativeInteger(participantIndex, 'ParticipantIndex');
		assertNonNegativeInteger(moveTo, 'MoveTo');
		assert(participantIndex < this.count);
		assert(moveTo < this.count);
		const participant = this.#participants[participantIndex];
		this.#participants.splice(participantIndex, 1);
		this.#participants.splice(moveTo, 0, participant);
		this._fireAfterUpdateCallbacks();
	}

	moveParticipant(participant, moveTo) {
		if (!(participant instanceof Participant)) {
			throw TypeError("Expected participant to be an instance of Participant");
		}
		assertNonNegativeInteger(moveTo, 'MoveTo');
		const participantIndex = this.indexOfParticipant(participant);
		this.moveParticipantByIndex(participantIndex, moveTo);
	}

	indexOfParticipant = (participant) => this.#participants.indexOf(participant);

	sort() {
		// Make some default ordering of participants.
		// First order by tournament, then by rating, then by first name.
		function compareFunction(p1, p2) {
			if (p1.tournament !== p2.tournament) {
				// Anti-alphabetical order ensures that "Super-GP" comes BEFORE the "Grand-Prix"
				return p2.tournament.localeCompare(p1.tournament);
			}
			if (p1.rating !== p2.rating) return p2.rating - p1.rating;
			return p1.firstname.localeCompare(p2.firstname);
		}
		this.#participants.sort(compareFunction);
		this._fireAfterUpdateCallbacks();
	}
}