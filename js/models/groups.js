class Group {
	#participants;
	#index;
  #segment;
	#maxSize;

	constructor(participants = [], index, segment, maxSize, label) {
		assertNonNegativeInteger(index);
		assertNonNegativeInteger(segment);
		assertNonNegativeInteger(maxSize);
		assert(participants.length <= maxSize);
		this.#participants = participants;
		this.#index = index;
    this.#segment = segment;
		this.#maxSize = maxSize;
		this.label = label;
	}

	// Should this maybe be a function participants?
	get participants() {
		return [...this.#participants];
	}
	get index() {
		return this.#index;
	}
  get segment() {
    return this.#segment;
  }
	get maxSize() {
		return this.#maxSize;
	}

	get size() {
		return this.#participants.length;
	}

	ratingDiff() {
		const ratings = this.#participants.map(p => p.rating);
		return Math.max(...ratings) - Math.min(...ratings);
	}

	amountRated() {
		return this.participants.filter(p => p.rated).length;
	}
}
