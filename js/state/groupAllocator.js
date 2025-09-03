class GroupAllocator {
	#breakpoints

	constructor(defaultGroupSize, breakpoints=[]) {
		// Validate the data
		assertPositiveInteger(defaultGroupSize);
		breakpoints.forEach(({fromIndex: index, groupSize: size}) => {
			assertPositiveInteger(index);
			assertPositiveInteger(size);
		});
		assertNoDuplicates(breakpoints.map(breakpoint => breakpoint.fromIndex));
		// Cleanup
		breakpoints = breakpoints.map(breakpoint => {return {fromIndex: breakpoint.fromIndex, groupSize: breakpoint.groupSize}});
		breakpoints = [...new Set(breakpoints)];
		breakpoints = [{fromIndex: 0, groupSize: defaultGroupSize}, ...breakpoints];

		this.#breakpoints = breakpoints;
		this._sortBreakpoints();
	}

	_sortBreakpoints() {
		this.#breakpoints.sort( (a,b) => a.fromIndex - b.fromIndex );
	}

	generateGroups(items) {
		const groups = [];

		let index = 0, groupIndex = 0;
		while (index < items.length) {
			const size = this.maxGroupSize(groupIndex);
			groups.push(items.slice(index, index + size));
			index += size;
			groupIndex++;
		}
		return groups.map((group, groupIndex) => {
			const segment = this.segment(groupIndex);
			const maxSize = this.maxGroupSize(groupIndex);
			const label = this._generateLabel(groupIndex);
			return new Group(group, groupIndex, segment, maxSize, label);
		});
	}

	get breakpoints() {
		return [...this.#breakpoints];
	}

	maxGroupSize(groupIndex) {
		assertNonNegativeInteger(groupIndex);
		return [...this.#breakpoints]
			.reverse()
			.find(breakpoint => breakpoint.fromIndex <= groupIndex)
			.groupSize;
	}

	segment(groupIndex) {
		assertNonNegativeInteger(groupIndex);
		const reversedIndex = [...this.#breakpoints]
			.reverse()
			.findIndex(breakpoint => breakpoint.fromIndex <= groupIndex);
		return this.#breakpoints.length - 1 - reversedIndex;
	}

	_generateLabel(groupIndex) {
		/*
			Label "Group A", "Group B", "Group C", ... etc, until the first breakpoint.
			At that point, start labeling "Group 1", "Group 2", "Group 3", etc.
		*/
		assertNonNegativeInteger(groupIndex);
		if (this.segment(groupIndex) === 0) {
			// return `Group ${numberToLetter(groupIndex + 1)}`;
			// Just return the number instead, as per request for a special occasion.
			// Maybe make this some configurable option.
			return `Group ${groupIndex + 1}`;
		}
		// If this code runs, then there is at least one non-trivial breakpoint.
		// We need to compute its index as an offset for the numbering.
		const offset = this.#breakpoints[1].fromIndex;
		return `Group ${groupIndex + 1 - offset}`;
	}

	addBreakpoint(fromIndex, groupSize) {
		assertNonNegativeInteger(fromIndex);
		assertNonNegativeInteger(groupSize);
		assertFalse(this.breakpoints.some(breakpoint => breakpoint.fromIndex === fromIndex));

		if (groupSize === 0) {
			// In this case we should come up with a nice 'default' value for the group size.
			// I would like it to be: take the max size of another group size + 2.
			const currentMaxGroupSize = Math.max(...this.breakpoints.map(b => b.groupSize));
			groupSize = currentMaxGroupSize + 2;
		}

		this.#breakpoints.push({fromIndex: fromIndex, groupSize: groupSize});
		this._sortBreakpoints();
	}

	removeBreakpoint(fromIndex) {
		assertPositiveInteger(fromIndex);
		assert(this.breakpoints.some(breakpoint => breakpoint.fromIndex === fromIndex));
		const segment = this.segment(fromIndex);
		this.#breakpoints.splice(segment, 1);
	}

	updateBreakpoint(fromIndex, groupSize) {
		assertNonNegativeInteger(fromIndex);
		assertPositiveInteger(groupSize);
		assert(this.hasBreakpointBefore(fromIndex));
		const segment = this.segment(fromIndex);
		this.#breakpoints[segment] = {fromIndex: fromIndex, groupSize: groupSize};
	}

	hasBreakpointBefore(groupIndex) {
		assertNonNegativeInteger(groupIndex);
		return this.breakpoints.some(breakpoint => breakpoint.fromIndex === groupIndex);
	}

	hasBreakpointAfter(groupIndex){
		assertNonNegativeInteger(groupIndex);
		return this.hasBreakpointBefore(groupIndex+1);
	}

	updateSingleMaxGroupSize(groupIndex, newMaxSize) {
		assertNonNegativeInteger(groupIndex);
		assertPositiveInteger(newMaxSize);
		const hasBreakpointBefore = this.hasBreakpointBefore(groupIndex);
		const hasBreakpointAfter = this.hasBreakpointAfter(groupIndex);

		// If there is no breakpoint after this group, we need to add a breakpoint
		// so as to not change the group sizes that come later on
		if (!hasBreakpointAfter) {
			const nextGroupSize = this.maxGroupSize(groupIndex+1);
			this.addBreakpoint(groupIndex+1, nextGroupSize);
		}
		// Then either add a new breakpoint before, or update it by one
		if (hasBreakpointBefore) {
			this.updateBreakpoint(groupIndex, newMaxSize);
		} else {
			this.addBreakpoint(groupIndex, newMaxSize);
		}
	}
}